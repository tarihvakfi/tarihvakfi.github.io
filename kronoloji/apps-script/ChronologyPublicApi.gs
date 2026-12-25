/**
 * Tarih Vakfı Dijital Kronolojisi public-safe JSON endpoint.
 *
 * Mirror setup:
 * 1. XlsxMirrorSync.gs keeps a stable native Google Sheet mirror refreshed from
 *    the editor .xlsx file.
 * 2. Save that mirror Sheet ID as the CHRONOLOGY_SOURCE_SPREADSHEET_ID
 *    script property.
 * 3. Deploy this Apps Script as a Web App that executes as you.
 * 4. Paste the Web App URL into kronoloji/assets/js/config.js.
 *
 * This endpoint reads values only. It does not publish comments, notes, editor
 * metadata, private Drive links, or the original workbook.
 */

const SOURCE_SPREADSHEET_ID_PROPERTY = "CHRONOLOGY_SOURCE_SPREADSHEET_ID";
const CORRECTION_NOTIFICATION_EMAILS_PROPERTY = "CHRONOLOGY_CORRECTION_EMAILS";
const PUBLIC_DATA_FILE_ID_PROPERTY = "CHRONOLOGY_PUBLIC_DATA_FILE_ID";
const PUBLIC_DATA_REFRESH_AT_PROPERTY = "CHRONOLOGY_PUBLIC_DATA_REFRESH_AT";
const PUBLIC_DATA_RECORD_COUNT_PROPERTY = "CHRONOLOGY_PUBLIC_DATA_RECORD_COUNT";
const SITE_CONTENT_SHEET_NAME = "Site Metinleri";
const ACTIVITY_CODE_SHEET_NAME = "Faaliyet Kodları";
const CORRECTION_SHEET_NAME = "Düzeltme Önerileri";
const PUBLIC_DATA_FILE_NAME = "TV KRONOLOJI PUBLIC DATA.json";
const ID_REGISTRY_FILE_ID_PROPERTY = "CHRONOLOGY_ID_REGISTRY_FILE_ID";
const ID_REGISTRY_FILE_NAME = "TV KRONOLOJI ID REGISTRY.json";
const LAST_REFRESH_REPORT_PROPERTY = "CHRONOLOGY_LAST_REFRESH_REPORT";
// Record IDs are permanent. Each refresh matches sheet rows to previously
// published IDs by content (period, date, text), so inserting, deleting or
// reordering rows never changes an existing record's ID. New rows get new IDs
// from this sequence; removed rows are kept as "retired" IDs.
const NEW_ID_SEQUENCE_START = 5001;
const ID_FUZZY_MIN_SCORE = 0.75;
const ID_FUZZY_MIN_MARGIN = 0.1;
const ID_FUZZY_MAX_PAIRS = 4000000;
// Safety guard: if one refresh would retire more than this share of the
// currently published records (e.g. a tab was renamed or emptied by mistake),
// the public data is NOT updated. Run forceRefreshPublicDataCache() to accept.
const MAX_RETIRED_SHARE_PER_REFRESH = 0.2;

const UPDATED_CHRONOLOGY_COLUMNS = {
  day: 0,
  month: 1,
  year: 2,
  text: 3,
  code: 4,
};

const ITEM_COLUMNS = {
  organizational: { text: 1, category: 3, count: 4 },
  event: { text: 2, category: 3, count: 4 },
  publication: { text: 5, category: 6, count: 7 },
};

const KIND_ID_PREFIXES = {
  organizational: "org",
  event: "eve",
  publication: "pub",
  project: "pro",
  chronology: "chr",
  unknown: "unk",
};

const EXPECTED_PERIOD_YEAR_RANGES = {
  1: [1990, 1995],
  2: [1996, 2000],
  3: [2001, 2005],
  4: [2006, 2010],
  5: [2011, 2015],
  6: [2016, 2020],
  7: [2021, 2035],
};

const TURKISH_MONTHS = {
  ocak: 1,
  subat: 2,
  "şubat": 2,
  mart: 3,
  nisan: 4,
  mayis: 5,
  "mayıs": 5,
  haziran: 6,
  temmuz: 7,
  agustos: 8,
  "ağustos": 8,
  eylul: 9,
  "eylül": 9,
  ekim: 10,
  kasim: 11,
  "kasım": 11,
  aralik: 12,
  "aralık": 12,
};

const REVIEW_MARKERS = ["???", "??", "xxxx", "xxx", "say4", "npt", "belirtilmemiş", "yanlış"];

const ACTIVITY_CODE_INFO = {
  "İÇ": ["Toplantılar", "Kurum içi özel buluşmalar"],
  "İKO": ["Toplantılar", "Kongre"],
  KON: ["Toplantılar", "Konuşma / konferans / söyleşi"],
  PAN: ["Toplantılar", "Panel"],
  ATL: ["Toplantılar", "Atölye / çalıştay / workshop"],
  ATL_YTT: ["Toplantılar", "Atölye / Yerel Tarih Toplantıları"],
  ATL_STT: ["Toplantılar", "Atölye / Sözlü Tarih Toplantıları"],
  ATA: ["Toplantılar", "Atölye / çalıştay / workshop"],
  SMN: ["Toplantılar", "Seminer / kurs"],
  SEM: ["Toplantılar", "Sempozyum"],
  SEM_STK: ["Toplantılar", "Sempozyum"],
  FES: ["Toplantı ve yayın dışı etkinlikler", "Festival / şenlik"],
  YTT: ["Toplantılar", "Yerel Tarih Toplantıları"],
  STT: ["Toplantılar", "Sözlü Tarih Toplantıları"],
  "ÖTT": ["Toplantılar", "Öteki toplantı"],
  YYA: ["Yayınlar", "Yurt Yayınları"],
  TVY: ["Yayınlar", "Tarih Vakfı yayınları"],
  ANS: ["Yayınlar", "Ansiklopediler"],
  DER: ["Yayınlar", "Dergiler"],
  "İST": ["Yayınlar", "İstanbul dergisi"],
  TT: ["Yayınlar", "Toplumsal Tarih"],
  TTA: ["Yayınlar", "Toplumsal Tarih Akademi"],
  NPT: ["Yayınlar", "New Perspectives on Turkey"],
  "BÜL": ["Yayınlar", "Bültenler"],
  TVH: ["Yayınlar", "Tarih Vakfı’ndan Haberler Bülteni"],
  TVHB: ["Yayınlar", "Tarih Vakfı’ndan Haberler Bülteni"],
  THV: ["Yayınlar", "Tarih Vakfı’ndan Haberler Bülteni"],
  "DŞE": ["Yayınlar", "Deniz Şenliği Bülteni"],
  YTB: ["Yayınlar", "Yerel Tarih Bülteni"],
  "TÇE": ["Yayınlar", "Tarihçe Gençler Tarih Yazıyor Yarışması Bülteni"],
  BRO: ["Yayınlar", "Broşürler"],
  BEL: ["Yayınlar", "Belgeseller"],
  "ÖTY": ["Yayınlar", "Öteki yayın"],
  SER: ["Toplantı ve yayın dışı etkinlikler", "Sergiler"],
  GEZ: ["Toplantı ve yayın dışı etkinlikler", "Kültür gezileri"],
  YAR: ["Toplantı ve yayın dışı etkinlikler", "Yarışmalar"],
  ANM: ["Toplantı ve yayın dışı etkinlikler", "Anma"],
  KNS: ["Toplantı ve yayın dışı etkinlikler", "Konser"],
  "SİN": ["Toplantı ve yayın dışı etkinlikler", "Sinema gösterimi"],
  "ÖTG": ["Toplantı ve yayın dışı etkinlikler", "Öteki gösteri"],
  RAP: ["Toplantı ve yayın dışı etkinlikler", "Raporlar"],
  "ÖTF": ["Toplantı ve yayın dışı etkinlikler", "Öteki faaliyetler / etkinlikler"],
  YER: ["Projeler", "Yerel tarih projesi"],
  KUT: ["Projeler", "Kurum tarihi projesi"],
  KNT: ["Projeler", "Kent tarihi projesi"],
  TEP: ["Projeler", "Tarih eğitimi projesi"],
  MZP: ["Projeler", "Müze projesi"],
  CD: ["Yayınlar", "CD-ROM"],
  "ÖTP": ["Projeler", "Öteki proje"],
  ARB: ["BBM", "Arşiv bağışı"],
  "KİB": ["BBM", "Kitap bağışı"],
  "ÖTB": ["BBM", "Öteki bağış"],
};

const ACTIVITY_CODE_ALIASES = {
  ATA: "ATL",
  TVHB: "TVH",
  THV: "TVH",
};

const FALLBACK_ACTIVITY_CODES = {
  meeting: ["ÖTY", "Toplantılar", "Öteki toplantı"],
  publication: ["ÖTY", "Yayınlar", "Öteki yayın"],
  event: ["ÖTG", "Toplantı ve yayın dışı etkinlikler", "Öteki gösteri / etkinlik"],
  project: ["ÖTP", "Projeler", "Öteki proje"],
  bbm: ["ÖTB", "BBM", "Öteki BBM faaliyeti"],
};

function doGet(event) {
  try {
    if (event && event.parameter && event.parameter.health === "1") {
      return jsonResponse({
        ok: true,
        generatedAt: new Date().toISOString(),
        mirror: typeof getMirrorStatus === "function" ? getMirrorStatus() : {},
        cache: getPublicDataCacheStatus(),
        lastRefresh: readLastRefreshReport(),
      });
    }
    const cachedJson = readPublicDataCache();
    if (cachedJson) return rawJsonResponse(cachedJson);
    const payload = buildChronologyPayload();
    delete payload.idRegistry;
    delete payload.idStats;
    return jsonResponse(payload);
  } catch (error) {
    return jsonResponse({
      ok: false,
      error: String(error && error.message ? error.message : error),
    });
  }
}

function refreshPublicDataCache() {
  return refreshPublicDataCache_(false);
}

/** Run manually to publish even when the mass-removal guard blocked a refresh. */
function forceRefreshPublicDataCache() {
  return refreshPublicDataCache_(true);
}

function refreshPublicDataCache_(force) {
  const lock = LockService.getScriptLock();
  lock.waitLock(5 * 60 * 1000);
  try {
    const props = PropertiesService.getScriptProperties();
    const registry = readIdRegistry(props);
    const payload = buildChronologyPayload(registry);
    const report = {
      at: payload.generatedAt,
      recordCount: payload.recordCount,
      ids: payload.idStats,
      warnings: payload.warnings,
    };

    const previouslyActive = payload.idStats.previouslyActive;
    const newlyRetired = payload.idStats.retired;
    if (!force && previouslyActive > 0 && newlyRetired / previouslyActive > MAX_RETIRED_SHARE_PER_REFRESH) {
      report.ok = false;
      report.blocked = `${newlyRetired} of ${previouslyActive} published records would disappear; public data was NOT updated. Check the sheet, or run forceRefreshPublicDataCache().`;
      props.setProperty(LAST_REFRESH_REPORT_PROPERTY, JSON.stringify(report));
      console.warn(report.blocked);
      return report;
    }

    writeIdRegistry(props, payload.idRegistry);
    delete payload.idRegistry;
    delete payload.idStats;
    const json = JSON.stringify(payload);
    const file = getOrCreatePublicDataFile(props);
    file.setContent(json);
    props.setProperties({
      [PUBLIC_DATA_FILE_ID_PROPERTY]: file.getId(),
      [PUBLIC_DATA_REFRESH_AT_PROPERTY]: payload.generatedAt,
      [PUBLIC_DATA_RECORD_COUNT_PROPERTY]: String(payload.recordCount),
    });
    report.ok = true;
    report.fileId = file.getId();
    report.size = json.length;
    props.setProperty(LAST_REFRESH_REPORT_PROPERTY, JSON.stringify(report));
    return report;
  } finally {
    lock.releaseLock();
  }
}

function buildChronologyPayload(registry) {
  PARSE_WARNINGS.length = 0;
  const records = normalizeChronology();
  const content = readSiteContent();
  const generatedAt = new Date().toISOString();
  const result = assignStableIds(records, registry || readIdRegistry(PropertiesService.getScriptProperties()), generatedAt);
  return {
    generatedAt,
    recordCount: result.records.length,
    content,
    records: result.records,
    retired: result.retired,
    warnings: PARSE_WARNINGS.slice(),
    idStats: result.stats,
    idRegistry: result.registry,
  };
}

function readPublicDataCache() {
  const fileId = cleanText(
    PropertiesService
      .getScriptProperties()
      .getProperty(PUBLIC_DATA_FILE_ID_PROPERTY),
  );
  if (!fileId) return "";

  try {
    const text = DriveApp.getFileById(fileId).getBlob().getDataAsString("UTF-8");
    return text && text.trim().charAt(0) === "{" ? text : "";
  } catch (error) {
    console.warn("Public data cache read failed", error);
    return "";
  }
}

function getOrCreatePublicDataFile(props) {
  const existingFileId = cleanText(props.getProperty(PUBLIC_DATA_FILE_ID_PROPERTY));
  if (existingFileId) {
    try {
      return DriveApp.getFileById(existingFileId);
    } catch (error) {
      console.warn("Public data cache file was not accessible; creating a new one.", error);
    }
  }

  const file = DriveApp.createFile(PUBLIC_DATA_FILE_NAME, "{}", MimeType.PLAIN_TEXT);
  props.setProperty(PUBLIC_DATA_FILE_ID_PROPERTY, file.getId());
  return file;
}

function getPublicDataCacheStatus() {
  const props = PropertiesService.getScriptProperties();
  const fileId = cleanText(props.getProperty(PUBLIC_DATA_FILE_ID_PROPERTY));
  return {
    fileId,
    refreshedAt: cleanText(props.getProperty(PUBLIC_DATA_REFRESH_AT_PROPERTY)),
    recordCount: cleanText(props.getProperty(PUBLIC_DATA_RECORD_COUNT_PROPERTY)),
    exists: Boolean(fileId),
  };
}

function rawJsonResponse(json) {
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function doPost(event) {
  try {
    const parameters = event && event.parameter ? event.parameter : {};
    if (parameters.form_type !== "chronology_correction") {
      return jsonResponse({
        ok: false,
        error: "Unsupported form type.",
      });
    }
    const submission = normalizeCorrectionSubmission(event);
    const result = appendCorrectionSubmission(submission);
    notifyCorrectionSubmission(submission);
    return jsonResponse({
      ok: true,
      row: result.row,
      receivedAt: submission.received_at,
    });
  } catch (error) {
    return jsonResponse({
      ok: false,
      error: String(error && error.message ? error.message : error),
    });
  }
}

function normalizeCorrectionSubmission(event) {
  const parameters = event && event.parameter ? event.parameter : {};
  const parameterLists = event && event.parameters ? event.parameters : {};
  return {
    received_at: new Date().toISOString(),
    record_id: cleanText(parameters.record_id),
    record_title: cleanText(parameters.record_title),
    topics: fieldList(parameterLists, parameters, "topics").join(", "),
    current_value: cleanText(parameters.current_value),
    proposed_correction: cleanText(parameters.proposed_correction),
    evidence: cleanText(parameters.evidence),
    source_link: cleanText(parameters.source_link),
    name: cleanText(parameters.name),
    email: cleanText(parameters.email),
    note: cleanText(parameters.note),
    consent: cleanText(parameters.consent),
    page_url: cleanText(parameters.page_url),
  };
}

function fieldList(parameterLists, parameters, key) {
  const values = parameterLists && parameterLists[key] ? parameterLists[key] : [parameters[key]];
  return values.map(cleanText).filter(Boolean);
}

function getSourceSpreadsheetId() {
  const sheetId = getOptionalSourceSpreadsheetId();
  if (!sheetId) {
    throw new Error("Set CHRONOLOGY_SOURCE_SPREADSHEET_ID in Script Properties.");
  }
  return sheetId;
}

function getOptionalSourceSpreadsheetId() {
  const configuredSheetId = cleanText(
    PropertiesService
      .getScriptProperties()
      .getProperty(SOURCE_SPREADSHEET_ID_PROPERTY),
  );
  if (configuredSheetId) return configuredSheetId;

  if (typeof getMirrorStatus === "function") {
    const status = getMirrorStatus();
    const mirrorSpreadsheetId = cleanText(status && status.mirrorSpreadsheetId);
    if (mirrorSpreadsheetId && mirrorSpreadsheetId.indexOf("PASTE_") !== 0) return mirrorSpreadsheetId;
  }

  return "";
}

function getCorrectionNotificationEmails() {
  return cleanText(
    PropertiesService
      .getScriptProperties()
      .getProperty(CORRECTION_NOTIFICATION_EMAILS_PROPERTY),
  );
}

function appendCorrectionSubmission(submission) {
  const spreadsheet = SpreadsheetApp.openById(getSourceSpreadsheetId());
  const sheet = ensureCorrectionSheet(spreadsheet);
  sheet.appendRow([
    submission.received_at,
    submission.record_id,
    submission.record_title,
    submission.topics,
    submission.current_value,
    submission.proposed_correction,
    submission.evidence,
    submission.source_link,
    submission.name,
    submission.email,
    submission.note,
    submission.consent,
    submission.page_url,
  ]);
  return { row: sheet.getLastRow() };
}

function ensureCorrectionSheet(spreadsheet) {
  let sheet = spreadsheet.getSheetByName(CORRECTION_SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(CORRECTION_SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "Alınma zamanı",
      "Kayıt ID",
      "Kayıt başlığı",
      "Düzeltme konusu",
      "Mevcut bilgi",
      "Önerilen düzeltme",
      "Kaynak / kanıt",
      "Kaynak bağlantısı veya künyesi",
      "Ad soyad",
      "E-posta",
      "Not",
      "İzin",
      "Sayfa URL",
    ]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function notifyCorrectionSubmission(submission) {
  try {
    const recipients = getCorrectionNotificationEmails();
    if (!recipients) return;
    MailApp.sendEmail({
      to: recipients,
      subject: `Kronoloji düzeltme önerisi: ${submission.record_id || "kayıt ID yok"}`,
      body: [
        `Kayıt ID: ${submission.record_id}`,
        `Kayıt başlığı: ${submission.record_title}`,
        `Düzeltme konusu: ${submission.topics}`,
        "",
        "Mevcut bilgi:",
        submission.current_value,
        "",
        "Önerilen düzeltme:",
        submission.proposed_correction,
        "",
        "Kaynak / kanıt:",
        submission.evidence,
        "",
        `Kaynak bağlantısı veya künyesi: ${submission.source_link}`,
        `Ad soyad: ${submission.name}`,
        `E-posta: ${submission.email}`,
        "",
        "Not:",
        submission.note,
        "",
        `Sayfa URL: ${submission.page_url}`,
        `Alınma zamanı: ${submission.received_at}`,
      ].join("\n"),
    });
  } catch (error) {
    console.warn("Correction notification email failed", error);
  }
}

function normalizeChronology() {
  const spreadsheet = SpreadsheetApp.openById(getSourceSpreadsheetId());
  const activityCodeMap = readActivityCodeMap(spreadsheet);
  const records = [];
  selectChronologySheets(spreadsheet).forEach((source) => {
    const rows = source.format === "updated"
      ? normalizeUpdatedChronologySheet(source.sheet, source.periodNumber, activityCodeMap)
      : normalizeLegacyChronologySheet(source.sheet, source.periodNumber, activityCodeMap);
    rows.forEach((row) => records.push(row));
  });
  return records;
}

function selectChronologySheets(spreadsheet) {
  const byPeriod = {};
  spreadsheet.getSheets().forEach((sheet) => {
    const name = sheet.getName();
    const updatedMatch = name.match(/^\s*([1-7])[_-].+/i);
    const legacyMatch = name.match(/^\s*([1-7])\.\s*D[ÖO]NEM\s*$/i);
    if (updatedMatch) {
      const periodNumber = Number(updatedMatch[1]);
      byPeriod[periodNumber] = { sheet, periodNumber, format: "updated" };
      return;
    }
    if (legacyMatch) {
      const periodNumber = Number(legacyMatch[1]);
      if (!byPeriod[periodNumber]) {
        byPeriod[periodNumber] = { sheet, periodNumber, format: "legacy" };
      }
    }
  });
  return Object.keys(byPeriod)
    .map(Number)
    .sort((a, b) => a - b)
    .map((periodNumber) => byPeriod[periodNumber]);
}

function normalizeUpdatedChronologySheet(sheet, periodNumber, activityCodeMap) {
  const records = [];
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return records;

  const lastColumn = Math.max(sheet.getLastColumn(), 5);
  const range = sheet.getRange(1, 1, lastRow, lastColumn);
  const values = range.getValues();
  const displays = range.getDisplayValues();
  const columns = detectUpdatedColumns(displays[0], sheet.getName());
  let currentDate = { display: "", start_date: "", end_date: "", year: "", note: "missing", exact: false };
  let currentYear = "";

  for (let rowIndex = 1; rowIndex < values.length; rowIndex += 1) {
    const sourceRow = rowIndex + 1;
    const day = cleanText(displays[rowIndex][columns.day]);
    const month = cleanText(displays[rowIndex][columns.month]);
    const yearDisplay = cleanText(displays[rowIndex][columns.year]);
    const rawText = cleanText(displays[rowIndex][columns.text]);
    const rawCode = cleanText(displays[rowIndex][columns.code]);
    const image = columns.image >= 0 ? cleanText(displays[rowIndex][columns.image]) : "";
    const imageCredit = columns.image_credit >= 0 ? cleanText(displays[rowIndex][columns.image_credit]) : "";
    const hasDateParts = Boolean(day || month || yearDisplay);

    if (hasDateParts) {
      const parsedContextYear = firstYearInText(yearDisplay);
      if (parsedContextYear) currentYear = parsedContextYear;
      currentDate = parseDateValue(
        values[rowIndex][columns.year],
        buildUpdatedDateDisplay(day, month, yearDisplay, currentYear),
        currentYear,
      );
      if (currentDate.year) currentYear = currentDate.year;
    }
    if (!rawText) continue;

    const inheritedDate = !hasDateParts;
    const description = publicText(rawText);
    const explicitActivity = activityFromExplicitCode(rawCode, rawText, activityCodeMap);
    const activity = explicitActivity || assignActivityCode("event", "", rawText, description);
    const itemKind = itemKindFromActivity(activity);
    const category = activity.activity_label || activity.activity_group || "";
    const title = makeTitle(description);
    const outsideExpectedPeriod = yearOutsideExpectedPeriod(periodNumber, currentDate.year);
    let status = verificationStatus(rawText, category, currentDate, inheritedDate);
    if (!rawCode || outsideExpectedPeriod || activity.activity_code_status === "needs_review") {
      status = "needs_review";
    }

    const publicNotes = [];
    if (inheritedDate) publicNotes.push("Tarih bilgisi önceki satır bağlamından taşındı.");
    if (["month_year", "month_range", "season_or_broad_range", "broad_date", "year_only"].indexOf(currentDate.note) >= 0) {
      publicNotes.push("Tarih kesin gün bilgisi içermiyor.");
    }
    if (!rawCode) publicNotes.push("Faaliyet kodu boş; kod otomatik önerildi.");
    if (activity.activity_code_note) publicNotes.push(activity.activity_code_note);
    if (hasReviewMarker(rawText, category)) publicNotes.push("Kaynak hücrede inceleme işareti var.");
    if (outsideExpectedPeriod) publicNotes.push("Yıl, dönem için beklenen aralığın dışında görünüyor.");

    records.push({
      id: `tvk-${pad(periodNumber, 2)}-${pad(sourceRow, 4)}-${KIND_ID_PREFIXES[itemKind] || "unk"}`,
      period: `${periodNumber}. DÖNEM`,
      sheet_name: sheet.getName(),
      item_kind: itemKind,
      category,
      ...activity,
      title,
      description,
      date_display: currentDate.display,
      start_date: currentDate.start_date,
      end_date: currentDate.end_date,
      year: currentDate.year,
      source_sheet: sheet.getName(),
      source_row: sourceRow,
      source_cell: sheet.getRange(sourceRow, columns.text + 1).getA1Notation(),
      verification_status: status,
      public_note: unique(publicNotes.filter(Boolean)).join(" "),
      raw_text: rawText,
      gorsel: image,
      gorsel_kaynak: imageCredit,
    });
  }
  return records;
}

function normalizeLegacyChronologySheet(sheet, periodNumber, activityCodeMap) {
  const records = [];
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return records;

  const range = sheet.getRange(1, 1, lastRow, 8);
  const values = range.getValues();
  const displays = range.getDisplayValues();
  let currentDate = { display: "", start_date: "", end_date: "", year: "", note: "missing", exact: false };
  let currentYear = "";

  for (let rowIndex = 1; rowIndex < values.length; rowIndex += 1) {
    const sourceRow = rowIndex + 1;
    const rawDateValue = values[rowIndex][0];
    const rawDateDisplay = cleanText(displays[rowIndex][0]);
    const inheritedDate = !rawDateDisplay;
    if (!inheritedDate) {
      currentDate = parseDateValue(rawDateValue, rawDateDisplay, currentYear);
      if (currentDate.year) currentYear = currentDate.year;
    }

    Object.keys(ITEM_COLUMNS).forEach((itemKind) => {
      const columns = ITEM_COLUMNS[itemKind];
      const rawText = cleanText(displays[rowIndex][columns.text]);
      if (!rawText) return;

      const category = publicText(displays[rowIndex][columns.category]);
      const description = publicText(rawText);
      const activity = assignActivityCode(itemKind, category, rawText, description, activityCodeMap);
      const title = makeTitle(description);
      const id = `tvk-${pad(periodNumber, 2)}-${pad(sourceRow, 4)}-${KIND_ID_PREFIXES[itemKind] || itemKind.slice(0, 3)}`;
      const outsideExpectedPeriod = yearOutsideExpectedPeriod(periodNumber, currentDate.year);
      let status = verificationStatus(rawText, category, currentDate, inheritedDate);
      if (outsideExpectedPeriod) status = "needs_review";

      const publicNotes = [];
      if (inheritedDate) publicNotes.push("Tarih bilgisi önceki satır bağlamından taşındı.");
      if (["month_year", "month_range", "season_or_broad_range", "broad_date", "year_only"].indexOf(currentDate.note) >= 0) {
        publicNotes.push("Tarih kesin gün bilgisi içermiyor.");
      }
      if (status === "uncertain_category") publicNotes.push("Kategori elle gözden geçirilmeli.");
      if (hasReviewMarker(rawText, category)) publicNotes.push("Kaynak hücrede inceleme işareti var.");
      if (outsideExpectedPeriod) publicNotes.push("Yıl, dönem için beklenen aralığın dışında görünüyor.");

      records.push({
        id,
        period: sheet.getName(),
        sheet_name: sheet.getName(),
        item_kind: itemKind,
        category,
        ...activity,
        title,
        description,
        date_display: currentDate.display,
        start_date: currentDate.start_date,
        end_date: currentDate.end_date,
        year: currentDate.year,
        source_sheet: sheet.getName(),
        source_row: sourceRow,
        source_cell: sheet.getRange(sourceRow, columns.text + 1).getA1Notation(),
        verification_status: status,
        public_note: publicNotes.join(" "),
        raw_text: rawText,
      });
    });
  }
  return records;
}

function readActivityCodeMap(spreadsheet) {
  const sheet = spreadsheet.getSheetByName(ACTIVITY_CODE_SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) return {};

  const values = sheet.getRange(1, 1, sheet.getLastRow(), 5).getDisplayValues();
  const map = {};
  let currentGroup = "";
  values.slice(1).forEach((row) => {
    const writtenGroup = normalizeActivityGroup(row[0]);
    const code = normalizeActivityCodeValue(row[2]);
    const label = publicText(row[3]);
    const description = publicText(row[4]);
    if (writtenGroup) currentGroup = writtenGroup;
    if (!code) return;
    let group = writtenGroup || currentGroup;
    // Codes added at the foot of the list without a group (CD, ÖTF) sit under "Yer ekleri"
    // only by position. They are not place suffixes: keep them, with the group this script
    // knows for the code, instead of dropping them as if they were.
    if (!writtenGroup && (group === "Yer ekleri" || group === "Taslak soruları")) {
      if (isLocationSuffix(code)) return;
      const known = ACTIVITY_CODE_INFO[code];
      group = known ? known[0] : "";
    } else if (group === "Yer ekleri" || group === "Taslak soruları") {
      return;
    }
    map[code] = { group, label, description };
  });
  return map;
}

function activityFromExplicitCode(rawCode, rawText, activityCodeMap) {
  const fullCode = normalizeActivityCodeValue(rawCode);
  if (!fullCode) return null;

  const parts = fullCode.split("_").filter(Boolean);
  const visibleBase = parts[0] || fullCode;
  const baseCode = ACTIVITY_CODE_ALIASES[visibleBase] || visibleBase;
  const suffixCode = parts.length > 1 ? parts.slice(1).join("_") : "";
  const info = activityInfoForCode(fullCode, baseCode, activityCodeMap);
  const locationCode = isLocationSuffix(suffixCode) ? suffixCode : "";
  const suffixInfo = suffixCode ? activityCodeMap[suffixCode] : null;

  if (!info) {
    return {
      activity_code: fullCode,
      activity_code_base: baseCode,
      activity_location_code: locationCode,
      activity_suffix_code: suffixCode,
      activity_group: "",
      activity_label: "",
      activity_code_status: "needs_review",
      activity_code_note: `Faaliyet kodu "${rawCode}" kod listesinde bulunamadı.`,
    };
  }

  const noteParts = [];
  if (suffixInfo && suffixInfo.group === "Yer ekleri") noteParts.push(`Kod eki: ${suffixInfo.label}.`);
  return {
    activity_code: fullCode,
    activity_code_base: baseCode,
    activity_location_code: locationCode,
    activity_suffix_code: suffixCode,
    activity_group: normalizeActivityGroup(info.group),
    activity_label: info.label,
    activity_code_status: "mapped",
    activity_code_note: noteParts.join(" "),
  };
}

function activityInfoForCode(fullCode, baseCode, activityCodeMap) {
  const fullInfo = activityCodeMap[fullCode] || arrayActivityInfo(ACTIVITY_CODE_INFO[fullCode]);
  if (fullInfo) return fullInfo;
  return activityCodeMap[baseCode] || arrayActivityInfo(ACTIVITY_CODE_INFO[baseCode]);
}

function arrayActivityInfo(info) {
  if (!info) return null;
  return { group: info[0], label: info[1], description: "" };
}

function normalizeActivityCodeValue(value) {
  return cleanText(value)
    .toLocaleUpperCase("tr-TR")
    .replace(/\s*_\s*/g, "_")
    .replace(/\s+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function normalizeActivityGroup(value) {
  const group = cleanText(value);
  if (!group) return "";
  const key = activityKey(group);
  if (key === "bilgi belge merkezi") return "BBM";
  return group;
}

function isLocationSuffix(value) {
  return ["ANK", "İZM", "ANT", "ÖTE", "O"].indexOf(value) >= 0;
}

function itemKindFromActivity(activity) {
  const group = normalizeActivityGroup(activity && activity.activity_group);
  const baseCode = activity && activity.activity_code_base;
  if (group === "Yayınlar") return "publication";
  if (group === "Projeler") return "project";
  if (group === "BBM") return "organizational";
  if (["İÇ", "İKO", "ÖTT"].indexOf(baseCode) >= 0) return "organizational";
  return "event";
}

function buildUpdatedDateDisplay(day, month, yearDisplay, currentYear) {
  const year = firstYearInText(yearDisplay) || currentYear || yearDisplay;
  if (day && month) return cleanText(`${day} ${month} ${year}`);
  if (month && yearDisplay) return cleanText(`${month} ${yearDisplay}`);
  if (month && currentYear) return cleanText(`${month} ${currentYear}`);
  if (day && yearDisplay) return cleanText(`${day} ${yearDisplay}`);
  return yearDisplay || month || day || "";
}

function firstYearInText(value) {
  const match = cleanText(value).match(/\b(19|20)\d{2}\b/);
  return match ? match[0] : "";
}

function readSiteContent() {
  const spreadsheetId = getOptionalSourceSpreadsheetId();
  if (!spreadsheetId) return {};
  const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  const sheet = spreadsheet.getSheetByName(SITE_CONTENT_SHEET_NAME);
  if (!sheet) return {};
  const values = sheet.getDataRange().getDisplayValues();
  const content = {};
  values.slice(1).forEach((row) => {
    const key = cleanText(row[0]);
    const value = cleanText(row[1]);
    if (!key || key.indexOf("#") === 0) return;
    content[key] = value;
  });
  return content;
}

function activityKey(value) {
  return cleanText(value)
    .toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function hasAnyCodeTerm(haystack) {
  const terms = Array.prototype.slice.call(arguments, 1);
  return terms.some((term) => {
    const key = activityKey(term);
    return key && new RegExp(`\\b${escapeRegExp(key)}\\b`).test(haystack);
  });
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function detectLocationCode(haystack) {
  if (hasAnyCodeTerm(haystack, "ankara")) return "ANK";
  if (hasAnyCodeTerm(haystack, "izmir")) return "İZM";
  if (hasAnyCodeTerm(haystack, "antalya")) return "ANT";
  if (hasAnyCodeTerm(haystack, "yurtdışı", "yurt dışı", "diyarbakır", "eskişehir", "adana", "bodrum", "çanakkale")) return "ÖTE";
  return "";
}

function activityChoice(baseCode, haystack, group, label, status, note) {
  const normalizedBase = ACTIVITY_CODE_ALIASES[normalizeActivityCodeValue(baseCode)] || normalizeActivityCodeValue(baseCode);
  const info = ACTIVITY_CODE_INFO[normalizedBase] || ["", ""];
  const locationCode = detectLocationCode(haystack);
  return {
    activity_code: locationCode ? `${normalizedBase}_${locationCode}` : normalizedBase,
    activity_code_base: normalizedBase,
    activity_location_code: locationCode,
    activity_group: group || info[0],
    activity_label: label || info[1],
    activity_code_status: status || "mapped",
    activity_code_note: note || "",
  };
}

function fallbackActivity(kind, haystack, note) {
  const fallback = FALLBACK_ACTIVITY_CODES[kind];
  return activityChoice(fallback[0], haystack, fallback[1], fallback[2], "needs_review", note);
}

function assignActivityCode(itemKind, category, rawText, description) {
  const haystack = activityKey([itemKind, category, rawText, description].join(" "));
  const fallbackNote = "Kod, kaynak kategori/metinden otomatik önerildi; elle kontrol edilmeli.";

  if (itemKind === "publication") {
    if (hasAnyCodeTerm(haystack, "toplumsal tarih akademi", "tta")) return activityChoice("TTA", haystack);
    if (hasAnyCodeTerm(haystack, "toplumsal tarih", "d toplumsal tarih", "d toplumsal tarihi")) return activityChoice("TT", haystack);
    if (hasAnyCodeTerm(haystack, "istanbul dergisi", "d istanbul dergisi")) return activityChoice("İST", haystack);
    if (hasAnyCodeTerm(haystack, "new perspectives", "npt")) return activityChoice("NPT", haystack);
    if (hasAnyCodeTerm(haystack, "tarih vakfindan haberler", "haberler bulteni")) return activityChoice("TVH", haystack);
    if (hasAnyCodeTerm(haystack, "deniz senligi bulteni")) return activityChoice("DŞE", haystack);
    if (hasAnyCodeTerm(haystack, "yerel tarih bulteni")) return activityChoice("YTB", haystack);
    if (hasAnyCodeTerm(haystack, "tarihce gencler", "tarihce")) return activityChoice("TÇE", haystack);
    if (hasAnyCodeTerm(haystack, "bulten")) return activityChoice("BÜL", haystack);
    if (hasAnyCodeTerm(haystack, "yurt yayinlari", "yurt yayin")) return activityChoice("YYA", haystack);
    if (hasAnyCodeTerm(haystack, "vakif yayinlari", "tarih vakfi yayinlari")) return activityChoice("TVY", haystack);
    if (hasAnyCodeTerm(haystack, "ansiklopedi")) return activityChoice("ANS", haystack);
    if (hasAnyCodeTerm(haystack, "brosur")) return activityChoice("BRO", haystack);
    if (hasAnyCodeTerm(haystack, "belgesel")) return activityChoice("BEL", haystack);
    if (hasAnyCodeTerm(haystack, "dergi")) return activityChoice("DER", haystack);
    return fallbackActivity("publication", haystack, fallbackNote);
  }

  if (hasAnyCodeTerm(haystack, "arsiv")) return activityChoice("ARB", haystack);
  if (hasAnyCodeTerm(haystack, "kitap bagisi", "kitap bagis")) return activityChoice("KİB", haystack);
  if (hasAnyCodeTerm(haystack, "bagis")) return fallbackActivity("bbm", haystack, fallbackNote);

  if (hasAnyCodeTerm(haystack, "kurum tarihi", "p kurum")) return activityChoice("KUT", haystack);
  if (hasAnyCodeTerm(haystack, "yerel tarih projesi", "yerel tarih")) return activityChoice("YER", haystack);
  if (hasAnyCodeTerm(haystack, "kent muzesi", "kent tarihi", "kent bellegi")) return activityChoice("KNT", haystack);
  if (hasAnyCodeTerm(haystack, "tarih egitimi", "ders kitabi", "ders kitaplari", "ogrenci")) return activityChoice("TEP", haystack);
  if (hasAnyCodeTerm(haystack, "proje", "p diger", "arastirma")) return fallbackActivity("project", haystack, fallbackNote);

  if (hasAnyCodeTerm(haystack, "ic toplanti")) return activityChoice("İÇ", haystack);
  if (hasAnyCodeTerm(haystack, "genel kurul", "olagan genel kurul", "ic kongre")) return activityChoice("İKO", haystack);
  if (hasAnyCodeTerm(haystack, "kongre")) return activityChoice("İKO", haystack);
  if (hasAnyCodeTerm(haystack, "konferans", "konusma", "soylesi")) return activityChoice("KON", haystack);
  if (hasAnyCodeTerm(haystack, "panel", "forum", "acik oturum")) return activityChoice("PAN", haystack);
  if (hasAnyCodeTerm(haystack, "atolye", "calistay", "workshop")) return activityChoice("ATL", haystack);
  if (hasAnyCodeTerm(haystack, "seminer", "kurs")) return activityChoice("SMN", haystack);
  if (hasAnyCodeTerm(haystack, "sempozyum")) return activityChoice("SEM", haystack);
  if (hasAnyCodeTerm(haystack, "sergi")) return activityChoice("SER", haystack);
  if (hasAnyCodeTerm(haystack, "gezi")) return activityChoice("GEZ", haystack);
  if (hasAnyCodeTerm(haystack, "festival", "senlik")) return activityChoice("FES", haystack);
  if (hasAnyCodeTerm(haystack, "yarisma", "yaris", "odul")) {
    return activityChoice("YAR", haystack, null, null, hasAnyCodeTerm(haystack, "odul") ? "needs_review" : "mapped");
  }
  if (hasAnyCodeTerm(haystack, "anma")) return activityChoice("ANM", haystack);
  if (hasAnyCodeTerm(haystack, "konser")) return activityChoice("KNS", haystack);
  if (hasAnyCodeTerm(haystack, "sinema", "film gosterimi")) return activityChoice("SİN", haystack);

  if (itemKind === "organizational") return fallbackActivity("meeting", haystack, fallbackNote);
  return fallbackActivity("event", haystack, fallbackNote);
}

function parseDateValue(value, displayValue, contextYear) {
  const display = cleanText(displayValue || value);
  if (!display) return { display: "", start_date: "", end_date: "", year: "", note: "missing", exact: false };
  if (Object.prototype.toString.call(value) === "[object Date]" && !Number.isNaN(value.getTime())) {
    const iso = Utilities.formatDate(value, "UTC", "yyyy-MM-dd");
    return { display: iso, start_date: iso, end_date: "", year: iso.slice(0, 4), note: "", exact: true };
  }
  const yearMatch = display.match(/\b(19|20)\d{2}\b/);
  const year = yearMatch ? yearMatch[0] : String(contextYear || "");
  const lower = display.toLocaleLowerCase("tr-TR");

  const dayMonth = display.match(/\b(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?\s+([A-Za-zÇĞİÖŞÜçğıöşü]+)(?:\s+((?:19|20)\d{2}))?\b/);
  if (dayMonth) {
    const month = monthNumber(dayMonth[3]);
    const parsedYear = dayMonth[4] || year;
    if (month && parsedYear) {
      const start = isoDate(parsedYear, month, dayMonth[1]);
      const end = dayMonth[2] && dayMonth[2] !== dayMonth[1] ? isoDate(parsedYear, month, dayMonth[2]) : "";
      return {
        display,
        start_date: start,
        end_date: end,
        year: String(parsedYear),
        note: dayMonth[4] ? "" : "year_from_context",
        exact: Boolean(start),
      };
    }
  }

  const monthHits = Object.keys(TURKISH_MONTHS).filter((month) => new RegExp(`\\b${month}\\b`, "i").test(lower));
  if (monthHits.length && year) {
    const distinctMonths = {};
    monthHits.forEach((month) => { distinctMonths[TURKISH_MONTHS[month]] = true; });
    return {
      display,
      start_date: "",
      end_date: "",
      year: String(year),
      note: Object.keys(distinctMonths).length > 1 ? "month_range" : "month_year",
      exact: false,
    };
  }

  if (yearMatch && display === yearMatch[0]) {
    return { display, start_date: "", end_date: "", year: yearMatch[0], note: "year_only", exact: false };
  }
  if (yearMatch) {
    return { display, start_date: "", end_date: "", year: yearMatch[0], note: "broad_date", exact: false };
  }
  return { display, start_date: "", end_date: "", year: "", note: "unparsed", exact: false };
}

function verificationStatus(rawText, category, parsedDate, inheritedDate) {
  if (!rawText) return "empty_or_invalid";
  if (!parsedDate.year || parsedDate.note === "unparsed" || parsedDate.note === "missing") return "uncertain_date";
  if (!category) return "uncertain_category";
  if (hasReviewMarker(rawText, category)) return "needs_review";
  if (inheritedDate && !parsedDate.exact) return "uncertain_date";
  if (["month_year", "month_range", "season_or_broad_range", "broad_date", "year_only"].indexOf(parsedDate.note) >= 0) return "uncertain_date";
  return "verified";
}

function yearOutsideExpectedPeriod(periodNumber, year) {
  if (!year || !String(year).match(/^\d+$/)) return false;
  const range = EXPECTED_PERIOD_YEAR_RANGES[periodNumber];
  if (!range) return false;
  const parsedYear = Number(year);
  return parsedYear < range[0] || parsedYear > range[1];
}

function hasReviewMarker() {
  const text = Array.prototype.slice.call(arguments).join(" ").toLocaleLowerCase("tr-TR");
  return REVIEW_MARKERS.some((marker) => text.indexOf(marker) >= 0);
}

function publicText(value) {
  let text = cleanText(value);
  text = text.replace(/[xX]{4,}/g, "[gizli bilgi]");
  const replacements = {
    TVyayINLAR: "YAYINLAR",
    "TV YAYINLAR": "YAYINLAR",
    "TVyayınları": "yayınları",
    "TVyayınlar": "yayınlar",
    "TVyayına": "yayına",
    "TVyayını": "yayını",
    "TVyayın": "yayın",
    "TVyayımlandı": "yayımlandı",
    "TVyayımlan": "yayımlan",
  };
  Object.keys(replacements).forEach((bad) => {
    text = text.split(bad).join(replacements[bad]);
  });
  return text;
}

function makeTitle(description) {
  const text = publicText(description);
  if (text.length <= 140) return text;
  return `${text.slice(0, 137).trim()}...`;
}

function monthNumber(token) {
  return TURKISH_MONTHS[String(token || "").toLocaleLowerCase("tr-TR")];
}

function isoDate(year, month, day) {
  const parsed = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (Number.isNaN(parsed.getTime())) return "";
  return Utilities.formatDate(parsed, "UTC", "yyyy-MM-dd");
}

function cleanText(value) {
  return String(value === null || value === undefined ? "" : value).replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
}

function pad(value, length) {
  return String(value).padStart(length, "0");
}

function unique(values) {
  return Array.from(new Set(values));
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}

// ---------------------------------------------------------------------------
// Column detection: reviewer tabs are read by header name, so inserting,
// deleting or moving columns does not break parsing.
// ---------------------------------------------------------------------------

const PARSE_WARNINGS = [];

function detectUpdatedColumns(headerRow, sheetName) {
  const keys = (headerRow || []).map(activityKey);
  const find = (test) => keys.findIndex(test);
  let text = find((key) => key.indexOf("uretim") >= 0);
  if (text < 0) text = find((key) => key.indexOf("etkinlik") === 0);
  const found = {
    day: find((key) => key === "gun"),
    month: find((key) => key === "ay"),
    year: find((key) => key === "yil"),
    text,
    code: find((key) => key === "kod" || key === "faaliyet kodu" || key === "kodu"),
  };
  // Optional image columns: a file name in kronoloji/assets/img/kayitlar/ (or a
  // full URL) and its credit line. Missing columns are simply skipped.
  const imageColumn = find((key) => key === "gorsel" || key === "gorsel dosyasi");
  const imageCreditColumn = find((key) => key === "gorsel kaynagi" || key === "gorsel kaynak");
  const columns = {};
  const missing = [];
  Object.keys(UPDATED_CHRONOLOGY_COLUMNS).forEach((name) => {
    if (found[name] >= 0) {
      columns[name] = found[name];
    } else {
      columns[name] = UPDATED_CHRONOLOGY_COLUMNS[name];
      missing.push(name);
    }
  });
  if (missing.length) {
    PARSE_WARNINGS.push(`${sheetName}: başlık bulunamadı (${missing.join(", ")}); varsayılan sütun kullanıldı.`);
  }
  columns.image = imageColumn;
  columns.image_credit = imageCreditColumn;
  return columns;
}

// ---------------------------------------------------------------------------
// Permanent record IDs
// ---------------------------------------------------------------------------

function readIdRegistry(props) {
  const fileId = cleanText(props.getProperty(ID_REGISTRY_FILE_ID_PROPERTY));
  if (!fileId) return emptyIdRegistry();
  const text = DriveApp.getFileById(fileId).getBlob().getDataAsString("UTF-8");
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed.entries !== "object") throw new Error("ID registry file is not valid.");
  return parsed;
}

function writeIdRegistry(props, registry) {
  const json = JSON.stringify(registry);
  const fileId = cleanText(props.getProperty(ID_REGISTRY_FILE_ID_PROPERTY));
  if (fileId) {
    DriveApp.getFileById(fileId).setContent(json);
    return fileId;
  }
  const file = DriveApp.createFile(ID_REGISTRY_FILE_NAME, json, MimeType.PLAIN_TEXT);
  props.setProperty(ID_REGISTRY_FILE_ID_PROPERTY, file.getId());
  return file.getId();
}

function readLastRefreshReport() {
  try {
    return JSON.parse(PropertiesService.getScriptProperties().getProperty(LAST_REFRESH_REPORT_PROPERTY) || "{}");
  } catch (error) {
    return {};
  }
}

function emptyIdRegistry() {
  return { version: 1, nextSeq: {}, entries: {} };
}

/**
 * Gives every record a permanent ID.
 * - First run (empty registry): records keep their current row-based IDs, so
 *   every link published so far stays valid.
 * - Later runs: rows are matched to known IDs by content, in passes from the
 *   strictest to the loosest (exact text + date + period, then text without
 *   date/period, then similar text within the same period). Retired IDs can
 *   be matched again if a deleted row comes back.
 * - Unmatched rows get a new ID; unmatched known IDs become "retired".
 * Pure function: no Apps Script services used (testable outside Apps Script).
 */
function assignStableIds(records, registry, nowIso) {
  const reg = registry && registry.entries ? JSON.parse(JSON.stringify(registry)) : emptyIdRegistry();
  reg.nextSeq = reg.nextSeq || {};
  const entries = reg.entries;
  const knownIds = Object.keys(entries);
  const stats = { seeded: 0, exact: 0, moved: 0, fuzzy: 0, created: 0, retired: 0, revived: 0, previouslyActive: 0 };
  knownIds.forEach((id) => { if (entries[id].status !== "retired") stats.previouslyActive += 1; });

  const prints = records.map(stableIdFingerprint);
  const assigned = new Array(records.length).fill(null);
  const taken = {};

  if (!knownIds.length) {
    records.forEach((record, index) => {
      if (record.id && !taken[record.id]) {
        assigned[index] = record.id;
        taken[record.id] = true;
        stats.seeded += 1;
      }
    });
  } else {
    const entryPrint = (id) => entries[id];
    const passes = [
      (f) => `${f.p}|${f.d}|${f.t}`,
      (f) => `${f.d}|${f.t}`,
      (f) => `${f.p}|${f.t}`,
      (f) => f.t,
    ];
    passes.forEach((keyOf, passIndex) => {
      const pool = {};
      knownIds
        .filter((id) => !taken[id])
        .sort((a, b) => stableIdEntryOrder(entries[a], entries[b]))
        .forEach((id) => {
          const key = keyOf(entryPrint(id));
          (pool[key] = pool[key] || []).push(id);
        });
      records.forEach((record, index) => {
        if (assigned[index]) return;
        const list = pool[keyOf(prints[index])];
        if (!list) return;
        while (list.length && taken[list[0]]) list.shift();
        if (!list.length) return;
        const id = list.shift();
        assigned[index] = id;
        taken[id] = true;
        if (passIndex === 0) stats.exact += 1; else stats.moved += 1;
      });
    });
    stats.fuzzy = fuzzyAssignStableIds(records, prints, assigned, taken, entries);
  }

  records.forEach((record, index) => {
    if (assigned[index]) return;
    const periodKey = pad(prints[index].p || 0, 2);
    let seq = Math.max(Number(reg.nextSeq[periodKey]) || 0, NEW_ID_SEQUENCE_START);
    let id = "";
    do {
      id = `tvk-${periodKey}-${seq}-${KIND_ID_PREFIXES[record.item_kind] || "unk"}`;
      seq += 1;
    } while (entries[id] || taken[id]);
    reg.nextSeq[periodKey] = seq;
    assigned[index] = id;
    taken[id] = true;
    stats.created += 1;
  });

  const outRecords = records.map((record, index) => {
    const id = assigned[index];
    const previous = entries[id];
    if (previous && previous.status === "retired") stats.revived += 1;
    entries[id] = {
      p: prints[index].p,
      d: prints[index].d,
      t: prints[index].t,
      title: record.title || "",
      sheet: record.source_sheet || "",
      row: record.source_row || 0,
      status: "active",
      first_seen: (previous && previous.first_seen) || nowIso,
      last_seen: nowIso,
    };
    return Object.assign({}, record, { id });
  });

  Object.keys(entries).forEach((id) => {
    const entry = entries[id];
    if (taken[id] || entry.status === "retired") return;
    entry.status = "retired";
    entry.retired_at = nowIso;
    stats.retired += 1;
  });

  const retired = Object.keys(entries)
    .filter((id) => entries[id].status === "retired")
    .sort()
    .map((id) => ({ id, title: entries[id].title, period: entries[id].p, retired_at: entries[id].retired_at || "" }));

  reg.updatedAt = nowIso;
  return { records: outRecords, retired, registry: reg, stats };
}

function fuzzyAssignStableIds(records, prints, assigned, taken, entries) {
  const recordsByPeriod = {};
  records.forEach((record, index) => {
    if (assigned[index]) return;
    const p = prints[index].p;
    (recordsByPeriod[p] = recordsByPeriod[p] || []).push(index);
  });
  const idsByPeriod = {};
  Object.keys(entries).forEach((id) => {
    if (taken[id]) return;
    const p = entries[id].p;
    (idsByPeriod[p] = idsByPeriod[p] || []).push(id);
  });

  let matched = 0;
  Object.keys(recordsByPeriod).forEach((p) => {
    const recordIndexes = recordsByPeriod[p];
    const ids = idsByPeriod[p] || [];
    if (!ids.length || recordIndexes.length * ids.length > ID_FUZZY_MAX_PAIRS) return;
    const idTokens = ids.map((id) => stableIdTokens(entries[id].t));
    const proposals = [];
    recordIndexes.forEach((recordIndex) => {
      const tokens = stableIdTokens(prints[recordIndex].t);
      let best = -1;
      let bestScore = 0;
      let secondScore = 0;
      idTokens.forEach((candidate, candidateIndex) => {
        let score = stableIdSimilarity(tokens, candidate);
        if (prints[recordIndex].d && prints[recordIndex].d === entries[ids[candidateIndex]].d) score += 0.05;
        if (score > bestScore) {
          secondScore = bestScore;
          bestScore = score;
          best = candidateIndex;
        } else if (score > secondScore) {
          secondScore = score;
        }
      });
      if (best >= 0 && bestScore >= ID_FUZZY_MIN_SCORE && bestScore - secondScore >= ID_FUZZY_MIN_MARGIN) {
        proposals.push({ recordIndex, id: ids[best], score: bestScore });
      }
    });
    proposals
      .sort((a, b) => b.score - a.score)
      .forEach((proposal) => {
        if (assigned[proposal.recordIndex] || taken[proposal.id]) return;
        assigned[proposal.recordIndex] = proposal.id;
        taken[proposal.id] = true;
        matched += 1;
      });
  });
  return matched;
}

function stableIdFingerprint(record) {
  const periodMatch = String(record.period || "").match(/^\s*(\d+)/);
  return {
    p: periodMatch ? Number(periodMatch[1]) : 0,
    d: record.start_date || stableIdTextKey(record.date_display) || String(record.year || ""),
    t: stableIdTextKey(record.raw_text || record.description || record.title).slice(0, 300),
  };
}

function stableIdEntryOrder(a, b) {
  const activeA = a.status === "retired" ? 1 : 0;
  const activeB = b.status === "retired" ? 1 : 0;
  if (activeA !== activeB) return activeA - activeB;
  if ((a.p || 0) !== (b.p || 0)) return (a.p || 0) - (b.p || 0);
  return (a.row || 0) - (b.row || 0);
}

function stableIdTextKey(value) {
  return cleanText(value)
    .toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/tv(?=yay)/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function stableIdTokens(textKey) {
  const set = {};
  String(textKey || "").split(" ").forEach((token) => {
    if (token.length > 1) set[token] = true;
  });
  return set;
}

function stableIdSimilarity(a, b) {
  const aKeys = Object.keys(a);
  const bKeys = Object.keys(b);
  if (!aKeys.length || !bKeys.length) return 0;
  let shared = 0;
  aKeys.forEach((token) => { if (b[token]) shared += 1; });
  const dice = (2 * shared) / (aKeys.length + bKeys.length);
  const smaller = Math.min(aKeys.length, bKeys.length);
  const containment = smaller >= 3 ? (0.9 * shared) / smaller : 0;
  return Math.max(dice, containment);
}
