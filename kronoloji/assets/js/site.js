const DATA_URL = "assets/data/chronology_public.json";
// A copy of the live data that the hourly site build saves next to the pages
// (tools/refresh_chronology_snapshot.mjs). With it a record is shown at once instead of
// after the live response. DATA_URL stays: it is the fallback, and the table that maps
// old record IDs (TV00021) to today's records.
const SNAPSHOT_URL = "assets/data/chronology_snapshot.json";
const CONTENT_URL = "assets/data/site_content.json";

const KIND_LABELS = {
  event: "Etkinlik",
  publication: "Yayın",
  organizational: "Kurumsal gelişme",
  project: "Proje",
  chronology: "Kronoloji",
  unknown: "Belirsiz",
};

// What the table knows about a record is said in two separate things (raf-art.js says the
// same on the front page): how exactly its date is known, and whether an editor still has
// to look at it. The sheet's status "verified" only ever meant "has a full date and nothing
// is flagged", so it is not shown as a claim about sources; "uncertain_date" covered both
// "Ocak 2006" and "2006", which are now told apart.
const PRECISION_ORDER = ["day", "month", "approx"];
const PRECISION_LABELS = {
  day: "Tam tarihli",
  month: "Ay ve yıl belli",
  approx: "Tarihi yaklaşık",
};
const PRECISION_COLORS = {
  day: "#4f7b5b",
  month: "#86a590",
  approx: "#b9c9bd",
};
const REVIEW_LABELS = {
  needs_review: "Editör incelemesi bekliyor",
  uncertain_category: "Türü henüz kesinleşmedi",
};
const MONTH_NAMES = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
// A note the endpoint adds to every date without a day. The page says the same thing under
// "Tarih kesinliği", so the sentence is not repeated as a warning.
const DATE_PRECISION_NOTE = /\s*Tarih kesin gün bilgisi içermiyor\.\s*/g;

const KIND_COLORS = {
  event: "#4d6475",
  publication: "#8a2f2f",
  organizational: "#626b45",
  project: "#6f5f8f",
  chronology: "#a26f26",
  unknown: "#7b7169",
};


const ACTIVITY_GROUPS = ["Toplantılar", "Yayınlar", "Toplantı ve yayın dışı etkinlikler", "Projeler", "BBM"];

const ACTIVITY_GROUP_LABELS = {
  Toplantılar: "Toplantılar",
  Yayınlar: "Yayınlar",
  "Toplantı ve yayın dışı etkinlikler": "Öteki etkinlikler",
  Projeler: "Projeler",
  BBM: "Bilgi-Belge Merkezi",
  "Bilgi-Belge Merkezi": "Bilgi-Belge Merkezi",
};

const ACTIVITY_GROUP_COLORS = {
  Toplantılar: "#4d6475",
  Yayınlar: "#8a2f2f",
  "Toplantı ve yayın dışı etkinlikler": "#a26f26",
  Projeler: "#626b45",
  BBM: "#6f5f8f",
  "Bilgi-Belge Merkezi": "#6f5f8f",
};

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

const PAGE_SIZE = 100;
const LIVE_REFRESH_TIMEOUT_MS = 35000;
const PUBLIC_CONTACT_EMAIL_PARTS = {
  local: "arif.solmaz",
  host: "gmail",
  tld: "com",
};
const PERIOD_LABELS_BY_NUMBER = {
  1: "1. Dönem (1991–1995)",
  2: "2. Dönem (1996–2000)",
  3: "3. Dönem (2001–2005)",
  4: "4. Dönem (2006–2010)",
  5: "5. Dönem (2011–2015)",
  6: "6. Dönem (2016–2020)",
  7: "7. Dönem (2021–2026)",
};
// Texts whose default wording changed while the editors' "Site Metinleri" tab still holds the
// old sentence: a cell that contains one of these phrases is ignored and the page shows the
// current default. A cell the editors rewrite is used as before.
const LEGACY_CONTENT_GUARDS = {
  "archive.footer.note": ["kayıt ID, erişim tarihi", "kayıt ID, kaynak, URL"],
  "archive.hero.lead": ["doğrulama durumu ile"],
  "archive.result_count": ["{start}-{end} arası gösteriliyor"],
  "citation.format": ["kayıt {id}, erişim tarihi", "kaynak: {source}"],
  "record.copy_citation": ["Atıfı kopyala"],
  "home.use.archive.text": ["atıfı kopyalanabilir"],
  "filters.all_activity_codes": ["Tüm faaliyet kodları"],
  "contribute.form.text": ["Google Form bağlantısı kesinleştiğinde", "kayıt ID'si ve başlık"],
  "contribute.hero.lead": ["kayıt ID'siyle birlikte toplanmalıdır"],
  "contribute.footer.archive": ["Kayıt ID bulmak"],
  "contribute.email.text": ["kayıt ID, önerilen düzeltme"],
  "metrics.organizational": ["Örgütsel iş"],
  "dashboard.hero.lead": ["örgütsel işler"],
  "dashboard.chart.year.title": ["kayıt yoğunluğu"],
  "dashboard.chart.year.text": ["toplam kayıt hacmini"],
  "dashboard.chart.period.text": ["projeler, BBM ve diğer"],
  "dashboard.selected.text": ["Dashboard filtreleriyle"],
  "dashboard.footer.note": ["Dashboard özetler"],
  "item.not_found": ["Bu kimlikle kayıt bulunamadı"],
};
let allRecords = [];
let siteContent = {};
let archivePage = 1;
let dashboardPage = 1;
// a single month ("1997-09") the archive is narrowed to; it comes from the month chart of Görsel Özet
let archiveMonth = "";
// the month chart of Görsel Özet counts every activity, or leaves publications out
let monthChartSkipsPublications = false;
let archiveView = "cards";
let currentPage = "";
let liveRefreshAttempted = false;
let staticAliasRecords = [];
let staticAliasRows = null;
let snapshotContent = {};
let liveRequest = null;
let retiredRecords = new Map();
let groupIndex = null; // rows that share one text and date, by group key (see groupRows)

document.addEventListener("DOMContentLoaded", () => {
  markCurrentNav();
  if (document.body.dataset.page === "about") initAboutMenu();
  if (getLiveSource()) requestLiveData();
  boot().catch((error) => {
    // the about page is text that needs no data; only its figures and the code list stay empty
    if (document.body.dataset.page === "about") {
      const codes = document.getElementById("aboutCodes");
      if (codes) codes.innerHTML = `<tr><td colspan="4">Kod listesi şu anda yüklenemedi.</td></tr>`;
      return;
    }
    (document.querySelector("main") || document.querySelector(".page-shell"))?.insertAdjacentHTML(
      "afterbegin",
      `<div class="error">Veri yüklenemedi. Siteyi yerel olarak görüntülerken <code>python3 -m http.server</code> ile açmayı deneyin.<br>${escapeHtml(error.message)}</div>`,
    );
  });
});

async function boot() {
  currentPage = document.body.dataset.page;
  const [records, content] = await Promise.all([loadData(), loadSiteContent()]);
  allRecords = records;
  groupIndex = null;
  siteContent = { ...content, ...snapshotContent };
  applySiteContent();
  if (currentPage === "home") initHome();
  if (currentPage === "timeline") initTimeline();
  if (currentPage === "archive") initArchive();
  if (currentPage === "dashboard") initDashboard();
  if (currentPage === "item") initItem();
  if (currentPage === "contribute") initContribute();
  if (currentPage === "about") initAbout();
  refreshLiveDataInBackground();
}

async function loadData() {
  const staticSource = { label: "static", url: DATA_URL, options: {} };
  const snapshotSource = { label: "snapshot", url: SNAPSHOT_URL, options: {} };
  let staticError;
  // The two files arrive together. The snapshot can be missing or empty (a build that
  // could not reach the live data); the page then starts from the checked-in file, as it
  // did before the snapshot existed.
  const [staticRows, snapshotPayload] = await Promise.all([
    loadRowsFromSource(staticSource).catch((error) => {
      staticError = error;
      console.warn("Chronology data source failed", error);
      return null;
    }),
    fetchPayload(snapshotSource).catch(() => null),
  ]);
  staticAliasRows = staticRows;

  const snapshotRows = extractRows(snapshotPayload);
  if (Array.isArray(snapshotRows) && snapshotRows.length) {
    rememberRetiredRecords(snapshotPayload);
    if (snapshotPayload.content) snapshotContent = extractContent(snapshotPayload);
    window.TVK_CHRONOLOGY_DATA_SOURCE = "snapshot";
    // Old record IDs are matched to these records when the live data arrives; doing it
    // here as well would hold the first drawing back by about a second.
    return normalizeRows(snapshotRows);
  }
  if (staticRows) {
    window.TVK_CHRONOLOGY_DATA_SOURCE = "static";
    return staticAliases();
  }
  if (!getLiveSource()) throw staticError || new Error("No chronology data source available");
  const payload = await requestLiveData();
  rememberRetiredRecords(payload);
  const rows = extractRows(payload);
  if (!Array.isArray(rows)) throw new Error("live: response does not contain a record array");
  window.TVK_CHRONOLOGY_DATA_SOURCE = "live";
  return attachStaticAliases(normalizeRows(rows), staticAliases());
}

// The checked-in records, prepared on first use: when the page starts from the snapshot
// they are only needed for an old link, or later, when the live data arrives.
function staticAliases() {
  if (staticAliasRows) {
    staticAliasRecords = normalizeRows(staticAliasRows);
    staticAliasRows = null;
  }
  return staticAliasRecords;
}

// The live request is sent once, as soon as the page starts, and shared by whoever needs
// its answer. It used to be sent only after the checked-in data had been read and drawn.
function requestLiveData() {
  if (!liveRequest) {
    const liveSource = getLiveSource();
    liveRequest = liveSource ? fetchPayload(liveSource) : Promise.reject(new Error("No live chronology source configured"));
    liveRequest.catch(() => {}); // a failure is reported where the answer is awaited
  }
  return liveRequest;
}

async function loadRowsFromSource(source) {
  const payload = await fetchPayload(source);
  rememberRetiredRecords(payload);
  const rows = extractRows(payload);
  if (!Array.isArray(rows)) {
    throw new Error(`${source.label}: response does not contain a record array`);
  }
  return rows;
}

async function loadSiteContent() {
  try {
    const response = await fetch(CONTENT_URL);
    if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
    const payload = await response.json();
    return extractContent(payload);
  } catch (error) {
    console.warn("Site content source failed", error);
    return {};
  }
}

function getLiveSource() {
  const config = window.TVK_CHRONOLOGY_CONFIG || {};
  if (!config.liveDataUrl || config.preferLiveData === false) return null;
  return {
    label: "live",
    url: appendCacheBust(config.liveDataUrl),
    options: { cache: "no-store" },
    timeoutMs: LIVE_REFRESH_TIMEOUT_MS,
  };
}

async function fetchPayload(source) {
  const response = await fetchWithTimeout(source.url, source.options || {}, source.timeoutMs);
  if (!response.ok) {
    throw new Error(`${source.label}: ${response.status} ${response.statusText}`);
  }
  return response.json();
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 0) {
  if (!timeoutMs) return fetch(url, options);
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    window.clearTimeout(timeout);
  }
}

async function refreshLiveDataInBackground() {
  if (!getLiveSource() || window.TVK_CHRONOLOGY_DATA_SOURCE === "live") return;
  liveRefreshAttempted = true;
  try {
    const payload = await requestLiveData();
    rememberRetiredRecords(payload);
    const rows = extractRows(payload);
    if (!Array.isArray(rows)) {
      throw new Error("live: response does not contain a record array");
    }
    allRecords = attachStaticAliases(normalizeRows(rows), staticAliases());
    groupIndex = null;
    const liveContent = extractContent(payload);
    if (Object.keys(liveContent).length) {
      siteContent = { ...siteContent, ...liveContent };
      applySiteContent();
    }
    window.TVK_CHRONOLOGY_DATA_SOURCE = "live";
    refreshCurrentPage();
  } catch (error) {
    console.warn("Chronology live refresh failed", error);
    if (currentPage === "item") initItem();
  }
}

function refreshCurrentPage() {
  if (currentPage === "home") {
    initHome();
  }
  if (currentPage === "timeline") {
    setupFilterOptions("timeline", allRecords);
    renderTimeline();
  }
  if (currentPage === "archive") {
    setupFilterOptions("archive", allRecords);
    renderArchive();
  }
  if (currentPage === "dashboard") {
    setupFilterOptions("dashboard", allRecords);
    renderDashboard();
  }
  if (currentPage === "item") initItem();
  if (currentPage === "contribute") initContribute();
  if (currentPage === "about") initAbout();
}

// IDs of records that were removed from the source sheet. Record IDs are never
// reused, so an old link can say the record was removed instead of failing.
function rememberRetiredRecords(payload) {
  if (!payload || !Array.isArray(payload.retired)) return;
  retiredRecords = new Map(payload.retired.map((row) => [normalizeRecordId(row.id), row]));
}

function extractRows(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.records)) return payload.records;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.chronology_public)) return payload.chronology_public;
  return null;
}

function extractContent(payload) {
  if (!payload || Array.isArray(payload)) return {};
  const source = payload.content || payload.siteContent || payload.site_content || payload;
  if (!source || Array.isArray(source) || typeof source !== "object") return {};
  return Object.entries(source).reduce((acc, [key, value]) => {
    const cleanKey = String(key || "").trim();
    if (cleanKey && value !== undefined && value !== null && !isLegacyContentValue(cleanKey, value)) {
      acc[cleanKey] = sanitizePublicContent(value);
    }
    return acc;
  }, {});
}

function isLegacyContentValue(key, value) {
  const needles = LEGACY_CONTENT_GUARDS[key];
  if (!needles) return false;
  const text = String(value || "").toLocaleLowerCase("tr-TR");
  return needles.some((needle) => text.includes(needle.toLocaleLowerCase("tr-TR")));
}

// A row whose whole text is the confidential marker has nothing to show. The front page
// leaves such rows out (raf-art.js, isSecret); the other pages follow the same rule, so that
// every page lists and counts the same records.
function isWithheld(row) {
  return /^\[?\s*gizli bilgi/i.test(cleanRecordValue(row.description || row.title || row.raw_text));
}

function normalizeRows(rows) {
  return rows.filter((row) => !isWithheld(row)).map((row) => {
    const enriched = row.activity_code ? row : { ...row, ...assignActivityCode(row.item_kind, row.category, row.raw_text, row.description) };
    const activityCode = normalizeActivityCode(enriched.activity_code);
    const visibleBaseCode = normalizeActivityCode(enriched.activity_code_base || activityCode.split("_")[0]);
    const activityCodeBase = ACTIVITY_CODE_ALIASES[visibleBaseCode] || visibleBaseCode;
    const info = ACTIVITY_CODE_INFO[activityCode] || ACTIVITY_CODE_INFO[activityCodeBase] || [];
    const activityGroup = normalizeActivityGroup(enriched.activity_group || info[0] || "");
    const activityLabel = cleanRecordValue(enriched.activity_label || info[1] || "");
    const sourceSheet = cleanRecordValue(enriched.source_sheet || enriched.sheet_name || enriched.period);
    const sourceRow = Number(enriched.source_row || 0);
    const period = normalizePeriodLabel(enriched.period || sourceSheet);
    const itemKind = cleanRecordValue(enriched.item_kind || "unknown");
    const text = cleanRecordValue(enriched.description || enriched.title || enriched.raw_text);
    const dateLabel = cleanRecordValue(enriched.date_display || enriched.year);
    const normalized = {
      ...enriched,
      period,
      source_sheet: sourceSheet,
      source_row: sourceRow || enriched.source_row,
      item_kind: itemKind,
      activity_code: activityCode || enriched.activity_code,
      activity_code_base: activityCodeBase || enriched.activity_code_base,
      activity_group: activityGroup,
      activity_label: activityLabel,
    };
    return {
      ...normalized,
      _aliases: recordAliases(normalized),
      _year: /^\d+$/.test(normalized.year || "") ? Number(normalized.year) : null,
      _sourceRow: Number(normalized.source_row || 0),
      _text: text,
      // how exactly the date is known: to the day, to the month, or more loosely
      _precision: /^\d{4}-\d{2}-\d{2}$/.test(cleanRecordValue(normalized.start_date))
        ? "day"
        : MONTH_NAMES.some((month) => dateLabel.includes(month))
          ? "month"
          : "approx",
      _review: REVIEW_LABELS[normalized.verification_status] ? normalized.verification_status : "",
      // Rows that repeat one text under one date are one record (see groupRows). The key is
      // the front page's own (raf-art.js), so the shelf and the archive count the same
      // records; the second form is only for a page where that script did not load.
      _groupKey:
        (window.TVKArt && typeof window.TVKArt.recordKey === "function" && window.TVKArt.recordKey(normalized)) ||
        `${normalized.year || ""}|${dateLabel}|${foldText(text)}`,
      // What a search looks through: what the reader sees of the record. The working sheet's
      // name, the period label (it holds years of its own) and status codes are left out, so
      // "1995" finds 1995 and not the whole first period.
      _search: foldText(
        [
          normalized.id,
          normalized.title,
          normalized.description,
          normalized.date_display,
          normalized.year,
          normalized.category,
          normalized.activity_code,
          normalized.activity_code_base,
          normalized.activity_label,
        ].join(" "),
      ),
    };
  });
}

function cleanRecordValue(value) {
  return String(value || "").trim();
}

function normalizeActivityCode(value) {
  return cleanRecordValue(value)
    .toLocaleUpperCase("tr-TR")
    .replace(/\s*_\s*/g, "_")
    .replace(/\s+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function normalizeActivityGroup(value) {
  const group = cleanRecordValue(value);
  if (codeKey(group) === "bilgi belge merkezi") return "BBM";
  return group;
}

function normalizePeriodLabel(value) {
  const periodNumber = periodNumberFromText(value);
  return periodNumber && PERIOD_LABELS_BY_NUMBER[periodNumber] ? PERIOD_LABELS_BY_NUMBER[periodNumber] : cleanRecordValue(value);
}

function periodNumberFromText(value) {
  const match = cleanRecordValue(value).match(/^([1-7])(?:\.\s*D[öoÖO]NEM|[_-])/i);
  return match ? Number(match[1]) : null;
}

function recordAliases(row) {
  return unique([row.id, row.legacy_id, row.legacyId].filter(Boolean).map(normalizeRecordId));
}

function normalizeRecordId(value) {
  try {
    return decodeURIComponent(String(value || "").trim()).toLocaleLowerCase("en-US");
  } catch {
    return String(value || "").trim().toLocaleLowerCase("en-US");
  }
}

function findRecordById(id) {
  const normalizedId = normalizeRecordId(id);
  if (!normalizedId) return null;
  const matches = (row) => (row._aliases || recordAliases(row)).includes(normalizedId);
  // Until the live data arrives the snapshot's records do not carry their old IDs yet, so
  // an old link (TV00021) is answered from the checked-in file, as it always was.
  return allRecords.find(matches) || (window.TVK_CHRONOLOGY_DATA_SOURCE === "snapshot" ? staticAliases().find(matches) : null) || null;
}

// Old static IDs (e.g. TV00001) come from an earlier export whose sheet rows no
// longer line up with the live reviewer tabs, so they are matched to live records
// by content (same period, similar text), never by row number. A match is only
// accepted when it is clearly better than the runner-up; otherwise the old ID
// stays unresolved rather than pointing at the wrong record.
const STATIC_ALIAS_MIN_SCORE = 0.7;
const STATIC_ALIAS_MIN_MARGIN = 0.1;
const STATIC_ALIAS_YEAR_PENALTY = 0.15;

function attachStaticAliases(records, staticRecords) {
  if (!staticRecords.length) return records;
  const liveIds = new Map(records.map((row) => [normalizeRecordId(row.id), row]));
  const aliasesByRecord = new Map(records.map((row) => [row, [...(row._aliases || recordAliases(row))]]));
  const candidatesByPeriod = new Map();
  records.forEach((row) => {
    const periodNumber = periodNumberFromText(row.period || row.source_sheet || row.sheet_name);
    if (!periodNumber) return;
    if (!candidatesByPeriod.has(periodNumber)) candidatesByPeriod.set(periodNumber, []);
    candidatesByPeriod.get(periodNumber).push({ row, tokens: aliasMatchTokens(row.description || row.title || row.raw_text) });
  });

  staticRecords.forEach((staticRecord) => {
    const aliases = [staticRecord.id, staticRecord.legacy_id, staticRecord.legacyId].filter(Boolean).map(normalizeRecordId);
    if (!aliases.length) return;
    const target = liveIds.get(aliases[0]) || bestContentMatch(staticRecord, candidatesByPeriod);
    if (!target) return;
    aliasesByRecord.set(target, unique([...(aliasesByRecord.get(target) || []), ...aliases]));
  });

  return records.map((row) => ({ ...row, _aliases: aliasesByRecord.get(row) || row._aliases || recordAliases(row) }));
}

function bestContentMatch(staticRecord, candidatesByPeriod) {
  const periodNumber = periodNumberFromText(staticRecord.period || staticRecord.source_sheet || staticRecord.sheet_name);
  const candidates = candidatesByPeriod.get(periodNumber) || [];
  const tokens = aliasMatchTokens(staticRecord.description || staticRecord.title || staticRecord.raw_text);
  if (!tokens.size) return null;
  let best = null;
  let bestScore = 0;
  let secondScore = 0;
  candidates.forEach((candidate) => {
    let score = aliasMatchScore(tokens, candidate.tokens);
    if (staticRecord.year && candidate.row.year && String(staticRecord.year) !== String(candidate.row.year)) {
      score -= STATIC_ALIAS_YEAR_PENALTY;
    }
    if (score > bestScore) {
      secondScore = bestScore;
      bestScore = score;
      best = candidate.row;
    } else if (score > secondScore) {
      secondScore = score;
    }
  });
  if (bestScore < STATIC_ALIAS_MIN_SCORE || bestScore - secondScore < STATIC_ALIAS_MIN_MARGIN) return null;
  return best;
}

function aliasMatchTokens(value) {
  return new Set(
    normalize(value)
      .replace(/tv(?=yay)/g, "")
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .split(" ")
      .filter((token) => token.length > 1),
  );
}

function aliasMatchScore(a, b) {
  if (!a.size || !b.size) return 0;
  let shared = 0;
  a.forEach((token) => {
    if (b.has(token)) shared += 1;
  });
  const dice = (2 * shared) / (a.size + b.size);
  const smaller = Math.min(a.size, b.size);
  const containment = smaller >= 3 ? (0.9 * shared) / smaller : 0;
  return Math.max(dice, containment);
}

function shouldWaitForLiveRecord(id) {
  return Boolean(id && getLiveSource() && window.TVK_CHRONOLOGY_DATA_SOURCE !== "live" && !liveRefreshAttempted);
}

function appendCacheBust(url) {
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}v=${Date.now()}`;
}

function markCurrentNav() {
  const page = document.body.dataset.page;
  document.querySelectorAll(".nav-links a").forEach((link) => {
    if (link.dataset.page === page) link.setAttribute("aria-current", "page");
  });
}

function applySiteContent() {
  const pageTitle = contentText(`${currentPage}.meta.title`, document.title);
  if (pageTitle) document.title = pageTitle;

  const metaDescription = document.querySelector('meta[name="description"]');
  if (metaDescription) {
    metaDescription.setAttribute("content", contentText(`${currentPage}.meta.description`, contentText("site.description", metaDescription.getAttribute("content") || "")));
  }

  document.querySelectorAll(".brand").forEach((brand) => {
    const mark = brand.querySelector(".brand-mark");
    brand.textContent = contentText("nav.brand", "Tarih Vakfı Dijital Kronolojisi");
    if (mark) brand.prepend(mark, " ");
  });

  const navLabels = {
    timeline: "nav.timeline",
    archive: "nav.archive",
    dashboard: "nav.dashboard",
  };
  Object.entries(navLabels).forEach(([pageName, key]) => {
    document.querySelectorAll(`.nav-links a[data-page="${pageName}"]`).forEach((link) => {
      link.textContent = contentText(key, link.textContent);
    });
  });

  document.querySelectorAll("[data-content]").forEach((element) => {
    const key = element.getAttribute("data-content") || "";
    element.textContent = contentText(key, compactText(element.textContent));
  });
  document.querySelectorAll("[data-content-html]").forEach((element) => {
    const key = element.getAttribute("data-content-html") || "";
    element.innerHTML = contentText(key, element.innerHTML);
  });
  document.querySelectorAll("[data-content-placeholder]").forEach((element) => {
    const key = element.getAttribute("data-content-placeholder") || "";
    element.setAttribute("placeholder", contentText(key, element.getAttribute("placeholder") || ""));
  });
  document.querySelectorAll("[data-content-aria-label]").forEach((element) => {
    const key = element.getAttribute("data-content-aria-label") || "";
    element.setAttribute("aria-label", contentText(key, element.getAttribute("aria-label") || ""));
  });
}

function contentText(key, fallback = "") {
  const value = siteContent[key];
  if (value === undefined || value === null || value === "") return sanitizePublicContent(fallback);
  return sanitizePublicContent(value);
}

function sanitizePublicContent(value) {
  return String(value || "")
    .replace(/\s*,\s*arif\.solmaz@gmail\.com/gi, "")
    .replace(/\s+ve\s+arif\.solmaz@gmail\.com/gi, "")
    .replace(/Bildirimler\s+info@tarihvakfi\.org\.tr\s+adreslerine gider\./gi, "Bildirimler Tarih Vakfı ekibine gider.");
}

function contentFormat(key, values, fallback = "") {
  return formatTemplate(contentText(key, fallback), values);
}

function formatTemplate(template, values) {
  return String(template || "").replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name) => {
    return values[name] === undefined || values[name] === null ? match : values[name];
  });
}

function compactText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function initHome() {
  if (window.renderEditorialHome) return window.renderEditorialHome();
  renderMetrics("homeMetrics", allRecords);
  renderOverviewText();
  renderPeriodStrip("homePeriodStrip", allRecords);
  renderYearChart("homeYearChart", allRecords);
  renderPeriodChart("homePeriodChart", allRecords);
  renderKindChart("homeKindChart", allRecords);
  renderQualityChart("homeQualityChart", allRecords);
  renderRecentRecords("homeRecords", sortRecords(allRecords).slice(0, 8));
}

function initTimeline() {
  if (window.initEditorialTimeline) return window.initEditorialTimeline();
  setupFilterOptions("timeline", allRecords);
  addFilterListeners(["timelineSearch", "timelineKind", "timelinePeriod", "timelineStatus", "timelineCode", "timelineYearFrom", "timelineYearTo"], renderTimeline);
  renderTimeline();
}

function initArchive() {
  setupFilterOptions("archive", allRecords);
  readUrlState("archive");
  addFilterListeners(["archiveSearch", "archiveKind", "archivePeriod", "archiveStatus", "archiveCode", "archiveYearFrom", "archiveYearTo", "archiveSort"], () => {
    archivePage = 1;
    renderArchive();
  });
  document.querySelectorAll("[data-archive-view]").forEach((button) => {
    button.addEventListener("click", () => {
      setArchiveView(button.dataset.archiveView);
      renderArchive();
    });
  });
  renderArchive();
  restoreScroll();
}

function setArchiveView(view) {
  archiveView = view === "table" ? "table" : "cards";
  document.querySelectorAll("[data-archive-view]").forEach((item) => {
    const active = item.dataset.archiveView === archiveView;
    item.classList.toggle("active", active);
    item.setAttribute("aria-pressed", String(active));
  });
}

function initDashboard() {
  initChartTips();
  setupFilterOptions("dashboard", allRecords);
  readUrlState("dashboard");
  addFilterListeners(["dashboardSearch", "dashboardKind", "dashboardPeriod", "dashboardStatus", "dashboardCode", "dashboardYearFrom", "dashboardYearTo"], () => {
    dashboardPage = 1;
    renderDashboard();
  });
  document.querySelectorAll("[data-month-chart]").forEach((button) => {
    button.addEventListener("click", () => {
      monthChartSkipsPublications = button.dataset.monthChart === "no-publications";
      renderMonthChart("dashboardMonthChart", filterRecords("dashboard", allRecords));
    });
  });
  // the year chart is drawn to the width it has, so it is drawn again when that changes
  let resizeTimer = 0;
  let lastWidth = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth === lastWidth) return;
    lastWidth = window.innerWidth;
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      const filtered = filterRecords("dashboard", allRecords);
      renderYearChart("dashboardYearChart", filtered);
      renderMonthChart("dashboardMonthChart", filtered);
    }, 150);
  });
  renderDashboard();
}

// The search and the filters are kept in the page's address, so a result can be shared,
// bookmarked, and found again with the back button. Values that are the page's defaults are
// left out of the address.
const URL_FILTERS = [
  ["Search", "q"],
  ["Kind", "kind"],
  ["Period", "period"],
  ["Status", "status"],
  ["Code", "code"],
  ["YearFrom", "from"],
  ["YearTo", "to"],
];

function readUrlState(prefix) {
  const params = new URLSearchParams(window.location.search);
  URL_FILTERS.forEach(([name, key]) => {
    const element = document.getElementById(`${prefix}${name}`);
    let value = params.get(key);
    if (!element || value === null) return;
    if (name === "Period") {
      // the address carries the period's number; the list holds its full name
      const option = [...element.options].find((item) => periodNumberFromText(item.value) === Number(value));
      value = option ? option.value : "";
    }
    if (element.tagName === "SELECT" && ![...element.options].some((option) => option.value === value)) return;
    if (element.type === "number" && !/^\d{4}$/.test(value)) return;
    element.value = value;
  });
  const page = Number(params.get("page"));
  if (prefix === "archive") {
    const sort = document.getElementById("archiveSort");
    if (sort && [...sort.options].some((option) => option.value === params.get("sort"))) sort.value = params.get("sort");
    setArchiveView(params.get("view"));
    const month = params.get("month") || "";
    archiveMonth = /^\d{4}-(0[1-9]|1[0-2])$/.test(month) ? month : "";
    if (page > 1) archivePage = Math.floor(page);
  }
  if (prefix === "dashboard" && page > 1) dashboardPage = Math.floor(page);
}

// The filters chosen on a page, as they are written into an address.
function filterParams(prefix) {
  const params = new URLSearchParams();
  URL_FILTERS.forEach(([name, key]) => {
    const element = document.getElementById(`${prefix}${name}`);
    let value = element ? element.value.trim() : "";
    if (!value) return;
    if (name === "Period") value = String(periodNumberFromText(value) || "");
    if (name === "YearFrom" && value === element.min) return;
    if (name === "YearTo" && value === element.max) return;
    if (value) params.set(key, value);
  });
  return params;
}

// The archive, opened with the filters chosen on Görsel Özet and narrowed further by what was
// clicked in a chart (a year, a period, an activity code, a date precision).
function dashboardArchiveHref(extra = {}) {
  const params = filterParams("dashboard");
  Object.entries(extra).forEach(([key, value]) => {
    if (value === "" || value == null) params.delete(key);
    else params.set(key, String(value));
  });
  const query = params.toString();
  return `archive.html${query ? `?${query}` : ""}`;
}

function writeUrlState(prefix) {
  const params = new URLSearchParams();
  URL_FILTERS.forEach(([name, key]) => {
    const element = document.getElementById(`${prefix}${name}`);
    let value = element ? element.value.trim() : "";
    if (!value) return;
    if (name === "Period") value = String(periodNumberFromText(value) || "");
    if (name === "YearFrom" && value === element.min) return;
    if (name === "YearTo" && value === element.max) return;
    if (value) params.set(key, value);
  });
  if (prefix === "archive") {
    const sort = document.getElementById("archiveSort")?.value || "chronological";
    if (sort !== "chronological") params.set("sort", sort);
    if (archiveView === "table") params.set("view", "table");
    if (archiveMonth) params.set("month", archiveMonth);
    if (archivePage > 1) params.set("page", String(archivePage));
  }
  const query = params.toString();
  try {
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
  } catch {
    // the address is a convenience; the page works without it
  }
  if (prefix === "dashboard") {
    // "Arşivde ara" opens the archive with the search and filters chosen here
    params.delete("page");
    const filters = params.toString();
    document.querySelectorAll("[data-archive-link]").forEach((link) => {
      link.setAttribute("href", `archive.html${filters ? `?${filters}` : ""}`);
    });
  }
}

// Coming back from a record (back button), the list is where it was left. The browser cannot
// do this by itself, because the list is drawn after the data has been read.
const SCROLL_KEY = "tvk-archive-scroll";

function restoreScroll() {
  window.addEventListener("pagehide", () => {
    try {
      window.sessionStorage.setItem(SCROLL_KEY, JSON.stringify({ url: window.location.href, y: Math.round(window.scrollY) }));
    } catch {
      // private browsing: nothing is remembered, nothing breaks
    }
  });
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(SCROLL_KEY) || "null");
    const navigation = performance.getEntriesByType("navigation")[0];
    if (saved && saved.url === window.location.href && navigation && navigation.type === "back_forward") {
      // after the drawings have been added to the cards (raf-enhance.js), which changes their height
      window.requestAnimationFrame(() => window.scrollTo(0, saved.y));
    }
  } catch {
    // see above
  }
}

function addFilterListeners(ids, handler) {
  ids.forEach((id) => {
    const element = document.getElementById(id);
    if (!element) return;
    element.addEventListener("input", handler);
    element.addEventListener("change", handler);
  });
}

function initItem() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const record = findRecordById(id);
  const target = document.getElementById("itemDetail");
  if (!target) return;
  if (!record) {
    if (shouldWaitForLiveRecord(id)) {
      target.innerHTML = `<div class="loading">${escapeHtml(contentText("item.loading_live", "Canlı veri kontrol ediliyor."))}</div>`;
      return;
    }
    const retired = retiredRecords.get(normalizeRecordId(id));
    if (retired) {
      const message = contentFormat(
        "item.retired",
        { id: retired.id, title: retired.title || "" },
        `Bu kayıt (${retired.id}) kaynak tablodan kaldırılmış veya başka bir kayıtla birleştirilmiş: “${retired.title || ""}”`,
      );
      target.innerHTML = `<div class="note">${escapeHtml(message)} <a href="archive.html">${escapeHtml(contentText("item.footer.archive", "Arşive dön"))}</a></div>`;
      return;
    }
    if (!id) {
      target.innerHTML = `<div class="note">${escapeHtml(contentText("item.no_id", "Bu sayfa tek bir kaydı gösterir; bağlantıda kayıt numarası yok."))} <a href="archive.html">${escapeHtml(contentText("item.footer.archive", "Arşive dön"))}</a></div>`;
      return;
    }
    target.innerHTML = `<div class="error">${escapeHtml(contentFormat("item.not_found", { id: id || "" }, `Bu numarayla kayıt bulunamadı: ${id || ""}`))}</div>`;
    return;
  }
  const rows = rowsOfRecord(record);
  const { title, rest, short } = titleParts(record);
  const note = cleanRecordValue(String(record.public_note || "").replace(DATE_PRECISION_NOTE, " "));
  const categoryDiffers = record.category && record.category !== record.activity_label;
  document.title = `${short} | Tarih Vakfı Dijital Kronolojisi`;
  setPageDescription(`${dateText(record)}. ${KIND_LABELS[record.item_kind] || ""}: ${record._text || record.title || ""}`);
  const citation = makeCitation(record);
  target.innerHTML = `
    <section class="record-detail">
      <article class="detail-box">
        <p class="eyebrow">${escapeHtml(dateText(record))}</p>
        <h1 class="${lengthClass(title)}">${escapeHtml(title)}</h1>
        ${cardMeta(rows, false)}
        ${rest ? `<p class="lead">${escapeHtml(rest)}</p>` : ""}
        ${
          rows.length > 1
            ? `<div class="record-group">
          <p>${escapeHtml(contentFormat("item.group.text", { count: formatCount(rows.length) }, "Bu kayıt {count} faaliyeti tek metinde özetler. Çalışma tablosunda her faaliyet ayrı bir satırdır ve kendi koduyla sayılır:"))}</p>
          <ul>${activityBreakdown(rows)
            .map(([label, count]) => `<li><span>${escapeHtml(label)}</span><b>${formatCount(count)}</b></li>`)
            .join("")}</ul>
        </div>`
            : ""
        }
        ${note ? `<div class="note">${escapeHtml(note)}</div>` : ""}
      </article>
      <aside class="detail-box">
        <h2>${escapeHtml(contentText("item.info.title", "Kayıt Bilgisi"))}</h2>
        <dl class="detail-list">
          ${detailRow(contentText("item.field.record_no", "Kayıt no"), record.id)}
          ${detailRow(contentText("item.field.date", "Tarih"), dateText(record))}
          ${detailRow(contentText("item.field.date_precision", "Tarih kesinliği"), PRECISION_LABELS[record._precision])}
          ${record._review ? detailRow(contentText("item.field.review", "İnceleme"), REVIEW_LABELS[record._review]) : ""}
          ${detailRow(contentText("item.field.kind", "Tür"), KIND_LABELS[record.item_kind] || record.item_kind)}
          ${detailRow(contentText("item.field.activity", "Faaliyet türü"), rows.length > 1 ? activityBreakdown(rows).map(([label]) => label).join(", ") : activityText(record))}
          ${categoryDiffers ? detailRow(contentText("item.field.category", "Kategori"), record.category) : ""}
          ${detailRow(contentText("item.field.period", "Dönem"), record.period)}
          ${detailRow(contentText("item.field.table_place", "Çalışma tablosundaki yeri"), tablePlace(record, rows))}
        </dl>
        <p class="mini-note"><a href="about.html#duzen">${escapeHtml(contentText("item.fields_help", "Bu alanlar ne anlama geliyor?"))}</a></p>
        <button class="button" type="button" data-copy="${escapeAttr(citation)}">${escapeHtml(contentText("record.copy_citation", "Atfı kopyala"))}</button>
        <p class="copy-status" id="copyStatus" role="status"></p>
        <p><a href="${escapeAttr(correctionUrl(record))}">${escapeHtml(contentText("item.suggest_correction", "Bu kayıt için düzeltme öner"))}</a></p>
      </aside>
    </section>
  `;
  attachCopyButtons();
}

// Where the record stands in the editors' working sheet. It is not a source: it only helps
// an editor find the row, and it moves when rows are added above it.
function tablePlace(record, rows) {
  const sheet = shortPeriodLabel(record.period);
  const place = `${sheet} sayfası, ${sourceAddress(record)}`;
  return rows.length > 1 ? `${place} ve ${formatCount(rows.length - 1)} satır daha` : place;
}

// The page's description, for search engines and link previews that run the page's script.
function setPageDescription(text) {
  const value = trimText(compactText(text), 200);
  document.querySelectorAll('meta[name="description"], meta[property="og:description"]').forEach((meta) => meta.setAttribute("content", value));
  document.querySelector('meta[property="og:title"]')?.setAttribute("content", document.title);
}

function initAboutMenu() {
  const mobileToc = document.querySelector(".mobile-toc");
  if (!mobileToc) return;
  mobileToc.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    mobileToc.open = false;
  });
  mobileToc.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mobileToc.open) {
      mobileToc.open = false;
      mobileToc.querySelector("summary").focus();
    }
  });
}

// The about page explains how the chronology is kept; the figures in its sentences are
// counted from the data the visitor is looking at, so they never go stale.
function initAbout() {
  const rows = allRecords;
  if (!rows.length) return;
  const entries = groupRows(rows);
  const repeated = entries.filter((entry) => entry.length > 1);
  const precision = countBy(rows, (row) => row._precision);
  const [minYear, maxYear] = getYearRange(rows);
  const first = sortRecords(rows)[0];
  // The example in the text describes one panel and one exhibition. Only show it
  // while those two activities share a record, including in the older static data.
  const example = repeated.find((group) =>
    group.length === 2 &&
    group.some((row) => row.id === "tvk-05-0271-eve" || row.id === "TV01366") &&
    group[0]._text.includes("Sınırları Aşmak") &&
    group.some((row) => row.activity_code_base === "PAN" || row.category === "Panel") &&
    group.some((row) => row.activity_code_base === "SER" || row.category === "Sergi")
  );
  const stats = {
    records: formatCount(entries.length),
    activities: formatCount(rows.length),
    year_from: minYear,
    year_to: maxYear,
    day: precision.day ? formatCount(precision.day) : "",
    month: precision.month ? formatCount(precision.month) : "",
    approx: precision.approx ? formatCount(precision.approx) : "",
    review: rows.some((row) => row._review) ? formatCount(rows.filter((row) => row._review).length) : "",
    repeated: repeated.length ? formatCount(repeated.length) : "",
    first_date: first ? first.date_display || first.year : "",
    example_date: example ? (window.TVKArt?.fixLabel?.(example[0].date_display) || example[0].date_display) : "",
    citation: first ? makeCitation(first) : "",
  };
  document.querySelectorAll("[data-stat]").forEach((element) => {
    const value = stats[element.dataset.stat];
    if (value !== undefined && value !== "") element.textContent = value;
  });
  const links = { first, example: example && example[0] };
  document.querySelectorAll("[data-stat-link]").forEach((element) => {
    const row = links[element.dataset.statLink];
    if (row) element.setAttribute("href", `item.html?id=${encodeURIComponent(row.id)}`);
  });
  document.querySelectorAll("[data-stat-if]").forEach((element) => {
    element.hidden = !stats[element.dataset.statIf];
  });

  // one drawing of each kind, taken from the records themselves
  const arts = document.getElementById("aboutArts");
  const art = window.TVKArt;
  if (arts && art) {
    const names = { book: "Kitap", mag: "Dergi", ticket: "Toplantı", poster: "Sergi ya da gösteri", folder: "Proje" };
    const prepared = art.prepareRecords(rows);
    arts.innerHTML = Object.keys(names)
      .map((type) => {
        const record = art.signature(prepared.filter((item) => art.artType(item) === type && !item.slip && item.title.length < 80));
        return record
          ? `<a class="about-art" href="item.html?id=${encodeURIComponent(record.id)}">${art.artHTML(record)}<span class="about-art-name">${escapeHtml(names[type])}<span class="about-sr">: ${escapeHtml(record.title)}</span></span></a>`
          : "";
      })
      .join("");
  }

  // the activity codes in use, with the names the editors' code list gives them
  const table = document.getElementById("aboutCodes");
  if (!table) return;
  const codes = new Map();
  rows.forEach((row) => {
    const code = row.activity_code_base || row.activity_code;
    if (!code) return;
    if (!codes.has(code)) codes.set(code, { code, count: 0, labels: {}, group: row.activity_group || "" });
    const item = codes.get(code);
    item.count += 1;
    if (row.activity_label) item.labels[row.activity_label] = (item.labels[row.activity_label] || 0) + 1;
  });
  const groupOrder = (group) => (ACTIVITY_GROUPS.indexOf(group) + 1 || ACTIVITY_GROUPS.length + 1);
  table.innerHTML = [...codes.values()]
    .map((item) => ({ ...item, label: Object.entries(item.labels).sort((a, b) => b[1] - a[1])[0]?.[0] || "" }))
    .filter((item) => item.label)
    .sort((a, b) => groupOrder(a.group) - groupOrder(b.group) || b.count - a.count || a.code.localeCompare(b.code, "tr"))
    .map(
      (item) =>
        `<tr><td class="record-no">${escapeHtml(item.code)}</td><td>${escapeHtml(item.label)}</td><td>${escapeHtml(item.group === "BBM" ? "Bilgi-Belge Merkezi" : item.group)}</td><td class="num">${formatCount(item.count)}</td></tr>`,
    )
    .join("");
}

function initContribute() {
  const form = document.getElementById("correctionForm");
  if (!form) return;

  const endpoint = correctionEndpointUrl();
  form.action = endpoint || "";
  setText("correctionEndpointStatus", endpoint ? "Form gönderimi açık" : "E-posta yedeği açık");
  hydrateCorrectionForm();
  updateCorrectionMailFallback();

  if (form.dataset.ready === "1") return;
  form.dataset.ready = "1";
  form.addEventListener("input", updateCorrectionMailFallback);
  form.addEventListener("change", updateCorrectionMailFallback);
  // a suggestion for a record that is missing has no record number to give
  const syncRecordNumber = () => {
    const field = document.getElementById("correctionRecordId");
    const isNew = Boolean(form.querySelector('input[name="topics"][data-new-record]:checked'));
    if (field) field.required = !isNew;
    form.classList.toggle("is-new-record", isNew);
  };
  form.addEventListener("change", syncRecordNumber);
  syncRecordNumber();
  form.addEventListener("reset", () => {
    window.setTimeout(() => {
      hydrateCorrectionForm(true);
      updateCorrectionMailFallback();
      setText("correctionStatus", "");
      form.dispatchEvent(new Event("change"));
    });
  });
  form.addEventListener("submit", handleCorrectionSubmit);
}

function hydrateCorrectionForm(force = false) {
  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get("id") || params.get("record_id") || params.get("record") || "";
  const record = findRecordById(requestedId);
  const title = record?.title || params.get("title") || "";
  const currentValue = record
    ? [
        record.date_display || record.year || "",
        record.title || "",
        record.category ? `Kategori: ${record.category}` : "",
        record.period || "",
      ]
        .filter(Boolean)
        .join("\n")
    : "";

  setFormValue("correctionRecordId", record?.id || requestedId, force);
  setFormValue("correctionCurrentValue", currentValue, force);
  setFormValue("correctionRecordTitle", title, true);
  setFormValue("correctionPageUrl", window.location.href, true);
}

function setFormValue(id, value, force = false) {
  const field = document.getElementById(id);
  if (!field || value === undefined || value === null || value === "") return;
  if (force || !field.value || field.dataset.autofilled === "1") {
    field.value = value;
    field.dataset.autofilled = "1";
  }
}

function handleCorrectionSubmit(event) {
  const form = event.currentTarget;
  if (!form.querySelector('input[name="topics"]:checked')) {
    event.preventDefault();
    setText("correctionStatus", "Lütfen en az bir konu seçin.");
    return;
  }

  hydrateCorrectionForm();
  updateCorrectionMailFallback();

  const endpoint = correctionEndpointUrl();
  if (!endpoint) {
    event.preventDefault();
    window.location.href = buildCorrectionMailto();
    setText("correctionStatus", "Form şu anda gönderilemiyor; e-posta taslağı açıldı.");
    return;
  }

  // The form is sent from here, not through the hidden frame, so that the answer can be read:
  // "gönderildi" is said only when the chronology's sheet confirms it has the suggestion.
  // (Without fetch the form still posts into the frame, as it always did.)
  if (typeof window.fetch !== "function" || typeof window.URLSearchParams !== "function") {
    setText("correctionStatus", "Öneri gönderiliyor...");
    return;
  }
  event.preventDefault();
  if (form.dataset.sending === "1") return;
  form.dataset.sending = "1";
  const submitButton = form.querySelector('[type="submit"]');
  if (submitButton) submitButton.disabled = true;
  setText("correctionStatus", "Öneri gönderiliyor...");

  const failed = () => {
    setText(
      "correctionStatus",
      "Öneri gönderilemedi ya da ulaştığı doğrulanamadı. Yazdıklarınız duruyor: biraz sonra yeniden deneyebilir ya da bu sayfadaki e-posta düğmesiyle aynı bilgileri e-postayla iletebilirsiniz.",
    );
  };
  sendCorrection(endpoint, new URLSearchParams(new FormData(form)))
    .then((result) => {
      if (!result || result.ok !== true) {
        if (result && result.error) console.warn("Correction endpoint refused the suggestion", result.error);
        failed();
        return;
      }
      // Cleared so that a second press does not send the same suggestion twice; the record
      // the visitor came for is filled in again by the form's own reset handler.
      form.reset();
      window.setTimeout(() => {
        setText("correctionStatus", "Öneriniz ulaştı, teşekkürler. Kronoloji ekibi öneriyi inceleyecek.");
      }, 50);
    })
    .catch((error) => {
      console.warn("Correction could not be sent", error);
      failed();
    })
    .finally(() => {
      form.dataset.sending = "";
      if (submitButton) submitButton.disabled = false;
    });
}

async function sendCorrection(endpoint, body) {
  const controller = typeof AbortController === "function" ? new AbortController() : null;
  const timer = controller ? window.setTimeout(() => controller.abort(), 30000) : 0;
  try {
    const response = await fetch(endpoint, { method: "POST", body, signal: controller ? controller.signal : undefined });
    if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
    return await response.json();
  } finally {
    if (timer) window.clearTimeout(timer);
  }
}

function correctionEndpointUrl() {
  const config = window.TVK_CHRONOLOGY_CONFIG || {};
  return cleanRecordValue(config.correctionFormUrl || config.correctionSubmitUrl || config.liveDataUrl || "");
}

function updateCorrectionMailFallback() {
  const link = document.getElementById("correctionMailFallback");
  if (link) link.href = buildCorrectionMailto();
}

function buildCorrectionMailto() {
  const subject = "Tarih Vakfı Dijital Kronoloji Düzeltme Önerisi";
  const topics = [...document.querySelectorAll('input[name="topics"]:checked')].map((item) => item.value).join(", ");
  const lines = [
    `Kayıt no: ${formValue("correctionRecordId")}`,
    `Kayıt başlığı: ${formValue("correctionRecordTitle")}`,
    `Konu: ${topics}`,
    "",
    "Mevcut bilgi:",
    formValue("correctionCurrentValue"),
    "",
    "Öneri:",
    formValue("correctionProposed"),
    "",
    "Kaynak / kanıt:",
    formValue("correctionEvidence"),
    "",
    `Kaynak bağlantısı veya künyesi: ${formValue("correctionSourceLink")}`,
    `Ad soyad: ${formValue("correctionName")}`,
    `E-posta: ${formValue("correctionEmail")}`,
    "",
    "Not:",
    formValue("correctionNote"),
    "",
    `Sayfa: ${formValue("correctionPageUrl") || window.location.href}`,
  ];
  return `mailto:${publicContactEmail()}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
}

function publicContactEmail() {
  return `${PUBLIC_CONTACT_EMAIL_PARTS.local}@${PUBLIC_CONTACT_EMAIL_PARTS.host}.${PUBLIC_CONTACT_EMAIL_PARTS.tld}`;
}

function formValue(id) {
  return document.getElementById(id)?.value?.trim() || "";
}

function correctionUrl(row) {
  const url = new URL("contribute.html", window.location.href);
  if (row?.id) url.searchParams.set("id", row.id);
  if (row?.title) url.searchParams.set("title", row.title);
  return url.href;
}

function renderOverviewText() {
  const total = allRecords.length;
  const yearRange = getYearRange(allRecords).join("-");
  setText(
    "overviewSentence",
    contentFormat(
      "home.overview_sentence",
      { total: total.toLocaleString("tr-TR"), year_range: yearRange },
      `${total.toLocaleString("tr-TR")} kayıt, ${yearRange} aralığındaki dönemler ve kaynak satırları korunarak yayınlanıyor.`,
    ),
  );
}

function renderPeriodStrip(targetId, records) {
  const target = document.getElementById(targetId);
  if (!target) return;
  const periods = unique(records.map((row) => row.period)).sort((a, b) => a.localeCompare(b, "tr"));
  const totals = periods.map((period) => ({
    period,
    label: shortPeriodLabel(period),
    years: periodRangeLabel(period),
    total: records.filter((row) => row.period === period).length,
  }));
  const max = Math.max(...totals.map((item) => item.total), 1);
  target.innerHTML = totals
    .map((item) => {
      const href = `timeline.html?period=${encodeURIComponent(item.period)}`;
      const years = item.years ? ` · ${item.years}` : "";
      return `
        <a class="ps-item" href="${escapeAttr(href)}">
          <div class="ps-years">${escapeHtml(item.label)}${escapeHtml(years)}</div>
          <div class="ps-total">${item.total.toLocaleString("tr-TR")}</div>
          <div class="ps-label">kayıt</div>
          <div class="ps-bar"><div class="ps-bar-fill" style="width:${Math.round((item.total / max) * 100)}%"></div></div>
        </a>
      `;
    })
    .join("");
}

function renderMetrics(targetId, records) {
  const target = document.getElementById(targetId);
  if (!target) return;
  const counts = countBy(records, (row) => row.item_kind);
  const [minYear, maxYear] = getYearRange(records);
  // The figures count activities (table rows); the number of records, where rows that
  // repeat one text are one, is given beside them. Only rows an editor has flagged count
  // as waiting for review: a date known to the month is not a fault.
  const cards = [
    [contentText("metrics.activities", "Faaliyet"), formatCount(records.length)],
    [contentText("metrics.records", "Kayıt"), formatCount(groupRows(records).length)],
    [contentText("metrics.year_range", "Yıl aralığı"), minYear && maxYear ? `${minYear}–${maxYear}` : "–"],
    [contentText("metrics.events", "Etkinlik"), formatCount(counts.event)],
    [contentText("metrics.publications", "Yayın"), formatCount(counts.publication)],
    [contentText("metrics.organizational", "Kurumsal gelişme"), formatCount(counts.organizational)],
    [contentText("metrics.projects", "Proje"), formatCount(counts.project)],
    [contentText("metrics.needs_review", "İnceleme bekleyen"), formatCount(records.filter((row) => row._review).length)],
  ];
  target.innerHTML = cards
    .map(([label, value]) => `<div class="metric${/–/.test(value) ? " metric-range" : ""}"><strong>${escapeHtml(value)}</strong><span>${escapeHtml(label)}</span></div>`)
    .join("");
}

function setupFilterOptions(prefix, records) {
  fillSelect(`${prefix}Kind`, unique(records.map((row) => row.item_kind)), contentText("filters.all_kinds", "Tüm türler"), KIND_LABELS);
  fillSelect(`${prefix}Period`, unique(records.map((row) => row.period)), contentText("filters.all_periods", "Tüm dönemler"));
  fillStatusSelect(`${prefix}Status`, records);
  fillSelect(
    `${prefix}Code`,
    unique(records.map((row) => row.activity_code_base || row.activity_code)),
    contentText("filters.all_activity_codes", "Tüm kodlar"),
    activityCodeLabels(records),
  );
  setYearRangeDefaults(prefix, records);
}

// "Durum" lists two things a record can be picked by: how exactly its date is known, and
// whether it waits for an editor. Only what occurs in the data is offered.
function fillStatusSelect(id, records) {
  const select = document.getElementById(id);
  if (!select) return;
  const selected = select.value;
  const precisions = PRECISION_ORDER.filter((key) => records.some((row) => row._precision === key));
  const hasReview = records.some((row) => row._review);
  select.innerHTML = `<option value="">${escapeHtml(contentText("filters.all_statuses", "Tüm durumlar"))}</option>
    <optgroup label="${escapeAttr(contentText("filters.group.precision", "Tarih kesinliği"))}">${precisions
      .map((key) => `<option value="${key}">${escapeHtml(PRECISION_LABELS[key])}</option>`)
      .join("")}</optgroup>
    ${hasReview ? `<optgroup label="${escapeAttr(contentText("filters.group.review", "İnceleme"))}"><option value="review">${escapeHtml(REVIEW_LABELS.needs_review)}</option></optgroup>` : ""}`;
  if ([...select.options].some((option) => option.value === selected)) select.value = selected;
}

function setYearRangeDefaults(prefix, records) {
  const [minYear, maxYear] = getYearRange(records);
  const from = document.getElementById(`${prefix}YearFrom`);
  const to = document.getElementById(`${prefix}YearTo`);
  if (from && minYear) {
    from.min = minYear;
    from.max = maxYear || minYear;
    if (!from.dataset.readyDefaultApplied && !from.value) {
      from.value = minYear;
      from.dataset.readyDefaultApplied = "true";
    }
  }
  if (to && maxYear) {
    to.min = minYear || maxYear;
    to.max = maxYear;
    if (!to.dataset.readyDefaultApplied && !to.value) {
      to.value = maxYear;
      to.dataset.readyDefaultApplied = "true";
    }
  }
}

function renderTimeline() {
  if (window.renderEditorialTimeline) return window.renderEditorialTimeline();
  const filtered = sortRecords(filterRecords("timeline", allRecords));
  const target = document.getElementById("timelineList");
  setText(
    "timelineCount",
    contentFormat(
      "timeline.result_count",
      { count: filtered.length.toLocaleString("tr-TR") },
      `${filtered.length.toLocaleString("tr-TR")} kayıt gösteriliyor. Filtre uygulanmadığında tüm kamu verisi listelenir.`,
    ),
  );
  if (!target) return;
  if (!filtered.length) {
    target.innerHTML = `<div class="error">${escapeHtml(contentText("common.no_results", "Bu filtrelerle kayıt bulunamadı."))}</div>`;
    return;
  }
  const groups = groupBy(filtered, (row) => row.year || "Tarihsiz");
  target.innerHTML = Object.entries(groups)
    .map(([year, rows]) => `
      <section class="year-group">
        <div class="year-sticky">${escapeHtml(year)}</div>
        <div class="year-items">
          ${rows.map(renderItemCard).join("")}
        </div>
      </section>
    `)
    .join("");
}

function archiveRows() {
  return sortRecords(filterRecords("archive", allRecords), document.getElementById("archiveSort")?.value || "chronological");
}

function renderArchive() {
  const rows = archiveRows();
  const entries = groupRows(rows);
  const pageCount = Math.max(1, Math.ceil(entries.length / PAGE_SIZE));
  archivePage = Math.min(archivePage, pageCount);
  const start = (archivePage - 1) * PAGE_SIZE;
  const visible = entries.slice(start, start + PAGE_SIZE);
  setText("archiveCount", resultCountText(entries.length, rows.length, start));
  renderArchiveMonthChip();
  writeUrlState("archive");
  const target = document.getElementById("archiveResults");
  if (!target) return;
  if (!entries.length) {
    // nothing found: say what can be done about it, and offer to start over
    target.innerHTML = `<div class="empty-note">
      <p>${escapeHtml(contentText("archive.empty.text", "Aramayı kısaltmayı ya da bir süzgeci kaldırmayı deneyin. Arama, yazdığınız sözcüklerin hepsini içeren kayıtları bulur."))}</p>
      <button class="button secondary" type="button" data-clear-filters>${escapeHtml(contentText("archive.empty.clear", "Aramayı ve süzgeçleri temizle"))}</button>
    </div>`;
    target.querySelector("[data-clear-filters]")?.addEventListener("click", () => {
      clearFilters("archive");
      archivePage = 1;
      renderArchive();
      document.getElementById("archiveSearch")?.focus();
    });
    renderPagination("archivePagination", 1, 1, () => {});
    return;
  }
  target.innerHTML = archiveView === "table" ? renderArchiveTable(visible) : `<div class="archive-grid">${visible.map(renderItemCardWithActions).join("")}</div>`;
  renderPagination("archivePagination", archivePage, pageCount, (page) => {
    archivePage = page;
    renderArchive();
    document.getElementById("archiveCount")?.scrollIntoView({ block: "start" });
  });
  attachCopyButtons();
}

// The month the list is narrowed to, said beside the count, with a way to lift it.
function renderArchiveMonthChip() {
  const target = document.getElementById("archiveCount");
  if (!target || !archiveMonth) return;
  const [year, month] = archiveMonth.split("-");
  target.insertAdjacentHTML("beforeend", ` <span class="month-chip">${escapeHtml(`Yalnızca ${MONTH_NAMES[Number(month) - 1]} ${year}`)} <button type="button" data-clear-month>${escapeHtml("bütün aylar")}</button></span>`);
  target.querySelector("[data-clear-month]")?.addEventListener("click", () => {
    archiveMonth = "";
    archivePage = 1;
    renderArchive();
  });
}

// Back to the whole list: no search, no filter, the full span of years.
function clearFilters(prefix) {
  if (prefix === "archive") archiveMonth = "";
  URL_FILTERS.forEach(([name]) => {
    const element = document.getElementById(`${prefix}${name}`);
    if (!element) return;
    element.value = name === "YearFrom" ? element.min : name === "YearTo" ? element.max : "";
  });
}

// "3.308 kayıt bulundu; 1–100 arası gösteriliyor. Bunlar tabloda 3.584 faaliyet satırıdır."
function resultCountText(entryCount, rowCount, start) {
  if (!entryCount) return contentText("archive.result_none", "Bu arama ve süzgeçlerle eşleşen kayıt yok.");
  const values = {
    count: formatCount(entryCount),
    start: formatCount(start + 1),
    end: formatCount(Math.min(start + PAGE_SIZE, entryCount)),
    rows: formatCount(rowCount),
  };
  const found =
    entryCount > PAGE_SIZE
      ? contentFormat("archive.result_count", values, "{count} kayıt bulundu; {start}–{end} arası gösteriliyor.")
      : contentFormat("archive.result_all", values, "{count} kayıt bulundu.");
  return rowCount === entryCount ? found : `${found} ${contentFormat("archive.result_activities", values, "Bunlar tabloda {rows} faaliyet satırıdır.")}`;
}

function renderDashboard() {
  const filtered = filterRecords("dashboard", allRecords);
  const entryCount = groupRows(filtered).length;
  renderMetrics("dashboardMetrics", filtered);
  // the figures on this page count activities (table rows); records are given beside them
  setText("dbHeroCount", formatCount(filtered.length));
  setText("dbRecordCount", formatCount(entryCount));
  renderYearChart("dashboardYearChart", filtered);
  renderMonthChart("dashboardMonthChart", filtered);
  renderPeriodChart("dashboardPeriodChart", filtered);
  renderCategoryChart("dashboardCategoryChart", filtered);
  renderQualityChart("dashboardQualityChart", filtered);
  renderDashboardNotes(filtered);
  renderDashboardTable(filtered);
  writeUrlState("dashboard");
}

// A short sample of the records the charts count; the whole list is the archive's job.
const DASHBOARD_SAMPLE_SIZE = 10;

function renderDashboardTable(records) {
  const entries = groupRows(sortRecords(records));
  const visible = entries.slice(0, DASHBOARD_SAMPLE_SIZE);
  const target = document.getElementById("dashboardTable");
  if (!target) return;
  target.innerHTML = entries.length
    ? renderArchiveTable(visible)
    : `<div class="error">${escapeHtml(contentText("common.no_results", "Bu filtrelerle kayıt bulunamadı."))}</div>`;
  const more = document.getElementById("dashboardPagination");
  if (more) {
    more.innerHTML = entries.length > visible.length
      ? `<span>${escapeHtml(formatTemplate("İlk {shown} kayıt gösteriliyor.", { shown: formatCount(visible.length) }))}</span> <a href="${escapeAttr(dashboardArchiveHref())}">${escapeHtml(formatTemplate("{count} kaydın tümünü Arşiv’de görün", { count: formatCount(entries.length) }))}</a>`
      : "";
  }
}

// What a chart says, in a sentence under it: the busiest year and period, and how many
// types the list of the most frequent ones is taken from.
function renderDashboardNotes(records) {
  const top = (counts) => Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  const byYear = countBy(records.filter((row) => row.year), (row) => row.year);
  const byPeriod = countBy(records.filter((row) => row.period), (row) => row.period);
  const typeCount = new Set(records.map(baseActivityLabel)).size;
  const year = top(byYear);
  const period = top(byPeriod);
  const click = "Bir çubuğa tıklayınca o yılın kayıtları açılır.";
  setText("dashboardYearNote", year && Object.keys(byYear).length > 1
    ? `${formatTemplate("En yoğun yıl {year}: {count} faaliyet.", { year: year[0], count: formatCount(year[1]) })} ${click}`
    : (year ? click : ""));
  setText("dashboardPeriodNote", period && Object.keys(byPeriod).length > 1
    ? formatTemplate("En yoğun dönem {period}: {count} faaliyet. Bir döneme tıklayınca o dönemin kayıtları Arşiv’de açılır.", { period: shortPeriodLabel(period[0]), count: formatCount(period[1]) })
    : "");
  const open = "Bir türe tıklayınca o türün kayıtları Arşiv’de açılır.";
  setText("dashboardCategoryNote", typeCount > CATEGORY_CHART_SIZE
    ? `${formatTemplate("{total} türün en sık {shown} tanesi gösteriliyor.", { total: formatCount(typeCount), shown: CATEGORY_CHART_SIZE })} ${open}`
    : (typeCount ? open : ""));
}

function filterRecords(prefix, records) {
  const terms = searchTerms(document.getElementById(`${prefix}Search`)?.value || "");
  const kind = document.getElementById(`${prefix}Kind`)?.value || "";
  const period = document.getElementById(`${prefix}Period`)?.value || "";
  const status = document.getElementById(`${prefix}Status`)?.value || "";
  const activityCode = document.getElementById(`${prefix}Code`)?.value || "";
  const yearFrom = Number(document.getElementById(`${prefix}YearFrom`)?.value || "");
  const yearTo = Number(document.getElementById(`${prefix}YearTo`)?.value || "");
  return records.filter((row) => {
    if (terms.length && !terms.every((term) => termMatches(row._search, term))) return false;
    if (kind && row.item_kind !== kind) return false;
    if (period && row.period !== period) return false;
    if (status === "review" ? !row._review : status && row._precision !== status) return false;
    if (activityCode && (row.activity_code_base || row.activity_code) !== activityCode) return false;
    if (yearFrom && (!row._year || row._year < yearFrom)) return false;
    if (yearTo && (!row._year || row._year > yearTo)) return false;
    if (prefix === "archive" && archiveMonth && `${row._year}-${String(monthOf(row)).padStart(2, "0")}` !== archiveMonth) return false;
    return true;
  });
}

function sortRecords(records, sort = "chronological") {
  const rows = [...records];
  rows.sort((a, b) => {
    if (sort === "reverse") return dateSortValue(b) - dateSortValue(a) || b._sourceRow - a._sourceRow || a.id.localeCompare(b.id, "tr");
    if (sort === "category") return (a.category || "").localeCompare(b.category || "", "tr") || dateSortValue(a) - dateSortValue(b);
    if (sort === "period") return (a.period || "").localeCompare(b.period || "", "tr") || dateSortValue(a) - dateSortValue(b);
    return dateSortValue(a) - dateSortValue(b) || (a.period || "").localeCompare(b.period || "", "tr") || a._sourceRow - b._sourceRow;
  });
  return rows;
}

// Where a record stands in time, as one number (yyyymmdd). A full date is itself. A date that
// names only a month ("Mart 1993", "Şubat-Mart 1991") stands at the start of that month, and
// one that names only a year or a span of years at the start of its year, so the months of a
// year follow each other whether or not the day is known. (The front page orders its records
// the same way: raf-art.js, dateOrder.)
const SORT_MONTHS = ["ocak", "subat", "mart", "nisan", "mayis", "haziran", "temmuz", "agustos", "eylul", "ekim", "kasim", "aralik"];
function dateSortValue(row) {
  if (row.start_date && /^\d{4}-\d{2}-\d{2}$/.test(row.start_date)) {
    return Number(row.start_date.replaceAll("-", ""));
  }
  if (!row._year) return 99999999;
  const label = foldText(row.date_display || "");
  let month = 0;
  let at = Infinity;
  SORT_MONTHS.forEach((name, index) => {
    const found = label.indexOf(name);
    if (found !== -1 && found < at) {
      at = found;
      month = index + 1;
    }
  });
  return row._year * 10000 + month * 100;
}

// The month a row is dated to, 1–12; 0 when its date names no month.
function monthOf(row) {
  if (!row._year) return 0;
  return Math.floor(dateSortValue(row) / 100) % 100;
}

// The date as it is said on every page: "Yaklaşık" before a date that names no month.
function dateText(row) {
  const date = row.date_display || row.year || contentText("common.unspecified", "Belirtilmemiş");
  return row._precision === "approx" && (row.date_display || row.year) ? `Yaklaşık ${date}` : String(date);
}

// A record's text, said once. Most records are one short sentence: that is the title and
// there is nothing to add. A long text ends, as a rule, in a note in brackets; the front page
// shows the part before it as the title and the note under it (raf-art.js: splitNote), and
// so do these pages. Otherwise the title is the sheet's shortened one and the full text
// follows it.
// A record's text as it is shown: `title` is the whole text (the endpoint's own title field
// stops at 140 characters, and showing that cut title above the full text said the opening
// twice), `rest` the long bracketed note a text may close with, and `short` the title kept to
// one line's worth for table rows, citations and the browser tab.
function titleParts(row) {
  const text = cleanRecordValue(row._text || row.description || row.title || row.raw_text || row.id).replace(/\s+/g, " ");
  const split = window.TVKArt && typeof window.TVKArt.splitNote === "function" ? window.TVKArt.splitNote(text) : null;
  const title = split && split[1] ? split[0] : text;
  return { title, rest: split && split[1] ? split[1] : "", short: shortText(title, 140) };
}

// Cuts a long text at a word, never inside one.
function shortText(value, max) {
  const text = String(value || "");
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:.\-–—(]+$/, "")}…`;
}

// Long texts are set in a smaller heading size instead of being cut.
function lengthClass(text) {
  const length = String(text || "").length;
  return length > 280 ? "is-xlong" : length > 140 ? "is-long" : "";
}

function cardMeta(rows, withDate = true) {
  const row = rows[0];
  return `
      <div class="item-meta">
        ${withDate ? `<span class="badge">${escapeHtml(dateText(row))}</span>` : ""}
        ${badge(row.item_kind, "kind")}
        ${rows.length > 1 ? `<span class="badge badge-count">${escapeHtml(activityCountText(rows.length))}</span>` : activityBadge(row)}
        <span class="badge">${escapeHtml(row.period || "")}</span>
        ${reviewBadge(rows.find((item) => item._review) || row)}
      </div>`;
}

function activityCountText(count) {
  return contentFormat("record.activity_count", { count: formatCount(count) }, "{count} faaliyet");
}

// "Öteki faaliyetler / etkinlikler 120 · Konuşma / konferans / söyleşi 7 · Atölye / çalıştay / workshop 2"
function breakdownText(rows, limit = 0) {
  const parts = activityBreakdown(rows);
  const shown = (limit ? parts.slice(0, limit) : parts).map(([label, count]) => `${label} ${formatCount(count)}`);
  if (limit && parts.length > limit) shown.push("…");
  return shown.join(" · ");
}

function renderItemCard(row) {
  const { title, rest } = titleParts(row);
  return `
    <a class="item-card" href="item.html?id=${encodeURIComponent(row.id)}">
      ${cardMeta([row])}
      <p class="item-title">${escapeHtml(title)}</p>
      ${rest ? `<p class="item-description">${escapeHtml(trimText(rest, 260))}</p>` : ""}
    </a>
  `;
}

// One record of the archive list: a table row, or the rows that repeat one text.
function renderItemCardWithActions(entry) {
  const rows = Array.isArray(entry) ? entry : [entry];
  const row = rows[0];
  const { title, rest } = titleParts(row);
  return `
    <article class="item-card">
      ${cardMeta(rows)}
      <p class="item-title"><a href="item.html?id=${encodeURIComponent(row.id)}">${escapeHtml(title)}</a></p>
      ${rest ? `<p class="item-description">${escapeHtml(trimText(rest, 320))}</p>` : ""}
      ${rows.length > 1 ? `<p class="item-breakdown">${escapeHtml(breakdownText(rows))}</p>` : ""}
      <div class="hero-actions">
        <a class="button secondary" href="item.html?id=${encodeURIComponent(row.id)}">${escapeHtml(contentText("record.open", "Kaydı aç"))}</a>
        <button class="button ghost" type="button" data-copy="${escapeAttr(makeCitation(row))}">${escapeHtml(contentText("record.copy_citation", "Atfı kopyala"))}</button>
      </div>
    </article>
  `;
}

function renderArchiveTable(entries) {
  return `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>${escapeHtml(contentText("table.date", "Tarih"))}</th>
            <th>${escapeHtml(contentText("table.title", "Başlık"))}</th>
            <th>${escapeHtml(contentText("table.kind", "Tür"))}</th>
            <th>${escapeHtml(contentText("table.activity", "Faaliyet"))}</th>
            <th>${escapeHtml(contentText("table.period", "Dönem"))}</th>
            <th>${escapeHtml(contentText("table.status", "Durum"))}</th>
            <th>${escapeHtml(contentText("table.record_no", "Kayıt no"))}</th>
          </tr>
        </thead>
        <tbody>
          ${entries
            .map((entry) => {
              const rows = Array.isArray(entry) ? entry : [entry];
              const row = rows[0];
              const review = rows.find((item) => item._review);
              return `
                <tr>
                  <td>${escapeHtml(dateText(row))}</td>
                  <td><a href="item.html?id=${encodeURIComponent(row.id)}">${escapeHtml(titleParts(row).short)}</a></td>
                  <td class="nowrap">${escapeHtml(KIND_LABELS[row.item_kind] || row.item_kind)}</td>
                  <td>${rows.length > 1 ? `${escapeHtml(activityCountText(rows.length))}<small>${escapeHtml(breakdownText(rows, 3))}</small>` : escapeHtml(activityText(row))}</td>
                  <td class="nowrap">${escapeHtml(shortPeriodLabel(row.period))}</td>
                  <td>${escapeHtml(PRECISION_LABELS[row._precision] || "")}${review ? `<small>${escapeHtml(REVIEW_LABELS[review._review])}</small>` : ""}</td>
                  <td class="record-no">${escapeHtml(row.id)}</td>
                </tr>
              `;
            })
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderRecentRecords(targetId, rows) {
  const target = document.getElementById(targetId);
  if (!target) return;
  target.innerHTML = `<div class="archive-grid">${rows.map(renderItemCard).join("")}</div>`;
}

function renderPagination(targetId, current, total, onChange) {
  const target = document.getElementById(targetId);
  if (!target) return;
  if (total <= 1) {
    // one page: nothing to turn
    target.innerHTML = "";
    return;
  }
  target.innerHTML = `
    <button class="button ghost" type="button" data-page-prev ${current <= 1 ? "disabled" : ""}>${escapeHtml(contentText("pagination.previous", "Önceki"))}</button>
    <span>${current} / ${total}</span>
    <button class="button ghost" type="button" data-page-next ${current >= total ? "disabled" : ""}>${escapeHtml(contentText("pagination.next", "Sonraki"))}</button>
  `;
  target.querySelector("[data-page-prev]")?.addEventListener("click", () => onChange(Math.max(1, current - 1)));
  target.querySelector("[data-page-next]")?.addEventListener("click", () => onChange(Math.min(total, current + 1)));
}

// The activity areas the charts are drawn in. One list and one colour for each, on every
// chart of the page: a row whose group is not one of the five is counted under "Öteki".
const CHART_GROUPS = [...ACTIVITY_GROUPS, "Öteki"];
const CHART_GROUP_LABELS = { ...ACTIVITY_GROUP_LABELS, "Öteki": "Öteki" };
const CHART_GROUP_COLORS = { ...ACTIVITY_GROUP_COLORS, "Öteki": "#b3aca3" };

function chartGroupOf(row) {
  const group = row.activity_group === "Bilgi-Belge Merkezi" ? "BBM" : row.activity_group;
  return ACTIVITY_GROUPS.includes(group) ? group : "Öteki";
}

function chartGroupsIn(records) {
  const present = new Set(records.map(chartGroupOf));
  return CHART_GROUPS.filter((group) => group !== "Öteki" || present.has(group));
}

function renderYearChart(targetId, records) {
  const target = document.getElementById(targetId);
  if (!target) return;
  const present = records.map((row) => Number(row.year)).filter(Boolean);
  // every year between the first and the last, so a year without records shows as a gap
  const years = [];
  if (present.length) for (let year = Math.min(...present); year <= Math.max(...present); year += 1) years.push(String(year));
  const groups = chartGroupsIn(records);
  const byYear = new Map(years.map((year) => [year, Object.fromEntries(groups.map((group) => [group, 0]))]));
  records.forEach((row) => {
    const values = byYear.get(String(row.year));
    if (values) values[chartGroupOf(row)] += 1;
  });
  const data = years.map((year) => ({ label: year, values: byYear.get(year), href: `index.html#y${year}` }));
  const available = Math.floor(target.getBoundingClientRect().width);
  target.innerHTML = stackedBarSvg(data, groups, {
    labels: CHART_GROUP_LABELS,
    colors: CHART_GROUP_COLORS,
    height: 300,
    // all the years side by side at any width: on a phone the bars are thinner and the
    // figures above them are left to the box that opens under a finger
    minWidth: 280,
    fitWidth: available,
    labelEvery: years.length > 18 ? (available < 560 ? 10 : 5) : 1,
    showValues: true,
    unit: "faaliyet",
    ariaLabel: "Yıllara göre faaliyet sayısı grafiği",
  });
}

// Years across, months down: one box for each month, darker the more activities are dated
// to it. Rows whose date names no month cannot be placed and are counted under the chart.
const MONTH_CHART_STEPS = [
  [3, "#ead9d4", "1–3"],
  [7, "#d6aeaa", "4–7"],
  [15, "#bd7b79", "8–15"],
  [30, "#9a4443", "16–30"],
  [Infinity, "#6e1f24", "30+"],
];

function renderMonthChart(targetId, records) {
  const target = document.getElementById(targetId);
  if (!target) return;
  document.querySelectorAll("[data-month-chart]").forEach((button) => {
    button.setAttribute("aria-pressed", String((button.dataset.monthChart === "no-publications") === monthChartSkipsPublications));
  });
  const counted = monthChartSkipsPublications ? records.filter((row) => row.item_kind !== "publication") : records;
  const all = new Map();
  const shown = new Map();
  let unplaced = 0;
  const key = (row) => row._year * 100 + monthOf(row);
  records.forEach((row) => {
    if (row._year && monthOf(row)) all.set(key(row), (all.get(key(row)) || 0) + 1);
  });
  counted.forEach((row) => {
    if (row._year && monthOf(row)) shown.set(key(row), (shown.get(key(row)) || 0) + 1);
    else unplaced += 1;
  });
  const note = document.getElementById("dashboardMonthNote");
  if (!shown.size) {
    target.innerHTML = `<div class="loading">Bu filtrelerle grafik verisi yok.</div>`;
    if (note) note.textContent = "";
    return;
  }
  // the grid runs from the first dated month to the last one, of all the selected rows
  const keys = [...all.keys()];
  const first = Math.min(...keys);
  const last = Math.max(...keys);
  const years = [];
  for (let year = Math.floor(first / 100); year <= Math.floor(last / 100); year += 1) years.push(year);
  const available = Math.floor(target.getBoundingClientRect().width);
  const left = 40;
  const top = 24;
  // on a wide page the years run across; on a phone they run down, twelve months to a row,
  // so that every box stays large enough to read and to touch
  const tall = available < left + years.length * 17;
  const cell = tall
    ? Math.max(16, Math.min(30, Math.floor((available - left - 4) / 12)))
    : Math.max(17, Math.min(30, Math.floor((available - left - 4) / years.length)));
  const rowHeight = tall ? 20 : Math.min(cell, 24);
  const width = left + (tall ? 12 : years.length) * cell + 4;
  const height = top + (tall ? years.length : 12) * rowHeight + 4;
  const labelEvery = !tall && years.length > 12 ? 5 : 1;
  const unit = monthChartSkipsPublications ? "faaliyet (yayınlar hariç)" : "faaliyet";
  let cells = "";
  years.forEach((year, index) => {
    if (tall) cells += `<text class="axis-tick" x="${left - 7}" y="${top + index * rowHeight + rowHeight / 2 + 3}" text-anchor="end">${year}</text>`;
    else if (labelEvery === 1 || year % labelEvery === 0) cells += `<text class="axis-tick" x="${left + index * cell + (cell - 2) / 2}" y="14" text-anchor="middle">${year}</text>`;
    for (let month = 1; month <= 12; month += 1) {
      const id = year * 100 + month;
      if (id < first || id > last) continue;
      const value = shown.get(id) || 0;
      const total = all.get(id) || 0;
      const step = MONTH_CHART_STEPS.find((item) => value <= item[0]);
      const name = `${MONTH_NAMES[month - 1]} ${year}`;
      const tip = value
        ? `${name}: ${formatCount(value)} ${unit}${monthChartSkipsPublications && total > value ? `\nYayınlarla birlikte: ${formatCount(total)}` : ""}`
        : `${name}: kayıt yok${total ? `\nYayınlarla birlikte: ${formatCount(total)}` : ""}`;
      const x = left + (tall ? month - 1 : index) * cell;
      const y = top + (tall ? index : month - 1) * rowHeight;
      const rect = `<rect x="${x}" y="${y}" width="${cell - 2}" height="${rowHeight - 2}" rx="3" ${value ? `fill="${step[1]}"` : 'class="month-empty"'} />`;
      cells += total
        ? `<a class="month-cell" href="${escapeAttr(dashboardArchiveHref({ month: `${year}-${String(month).padStart(2, "0")}` }))}" data-tip="${escapeAttr(tip)}" aria-label="${escapeAttr(tip.replace(/\n/g, ", "))}">${rect}</a>`
        : `<g class="month-cell" data-tip="${escapeAttr(tip)}">${rect}</g>`;
    }
  });
  const rowsLabels = MONTH_NAMES.map((name, index) => (tall
    ? `<text class="axis-tick" x="${left + index * cell + (cell - 2) / 2}" y="14" text-anchor="middle">${name.slice(0, cell < 24 ? 1 : 3)}</text>`
    : `<text class="axis-tick" x="${left - 7}" y="${top + index * rowHeight + rowHeight / 2 + 3}" text-anchor="end">${name.slice(0, 3)}</text>`)).join("");
  target.innerHTML = `
    <div class="chart-scroll">
      <svg class="chart month-chart" style="width:${width}px;min-height:0" viewBox="0 0 ${width} ${height}" role="group" aria-label="Yıllara ve aylara göre faaliyet sayısı">
        ${rowsLabels}
        ${cells}
      </svg>
    </div>
    <div class="legend">${MONTH_CHART_STEPS.map((item) => `<span><i class="swatch" style="background:${item[1]}"></i>${item[2]}</span>`).join("")}<span><i class="swatch month-empty-swatch"></i>kayıt yok</span></div>
  `;
  if (note) {
    const busiest = [...shown.entries()].sort((a, b) => b[1] - a[1])[0];
    const parts = [formatTemplate("En yoğun ay {month}: {count} faaliyet.", { month: `${MONTH_NAMES[(busiest[0] % 100) - 1]} ${Math.floor(busiest[0] / 100)}`, count: formatCount(busiest[1]) })];
    if (unplaced) parts.push(formatTemplate("Ayı belli olmayan {count} faaliyet bu çizimde yer almıyor.", { count: formatCount(unplaced) }));
    parts.push("Bir kutuya tıklayınca o ayın kayıtları Arşiv’de açılır.");
    note.textContent = parts.join(" ");
  }
}

function renderPeriodChart(targetId, records) {
  const target = document.getElementById(targetId);
  if (!target) return;
  const periods = unique(records.map((row) => row.period)).sort((a, b) => a.localeCompare(b, "tr"));
  const groups = chartGroupsIn(records);
  const data = periods.map((period) => {
    const rows = records.filter((row) => row.period === period);
    return {
      label: shortPeriodLabel(period),
      detail: periodRangeLabel(period),
      href: dashboardArchiveHref({ period: periodNumberFromText(period) || "" }),
      values: Object.fromEntries(groups.map((group) => [group, rows.filter((row) => chartGroupOf(row) === group).length])),
    };
  });
  target.innerHTML = stackedHorizontalBarSvg(data, groups, {
    labels: CHART_GROUP_LABELS,
    colors: CHART_GROUP_COLORS,
    unit: "faaliyet",
    ariaLabel: "Dönemlere göre faaliyet alanları grafiği",
  });
}

function renderKindChart(targetId, records) {
  const target = document.getElementById(targetId);
  if (!target) return;
  const counts = countBy(records, (row) => row.item_kind);
  const data = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([key, value]) => ({ label: KIND_LABELS[key] || key, value, color: KIND_COLORS[key] || "#7b7169" }));
  target.innerHTML = kindDonutSvg(data);
}

const CATEGORY_CHART_SIZE = 16;

// A type's name as the code filter lists it: one name for a base code, whatever place or
// series suffix a row carries, so a bar and the archive list it opens count the same rows.
function baseActivityLabel(row) {
  const code = row.activity_code_base || row.activity_code || "";
  return activityChartLabel({ ...row, activity_code: code });
}

function renderCategoryChart(targetId, records) {
  const target = document.getElementById(targetId);
  if (!target) return;
  const byLabel = records.reduce((acc, row) => {
    const label = baseActivityLabel(row);
    if (!acc[label]) acc[label] = { value: 0, code: row.activity_code_base || row.activity_code || "", group: chartGroupOf(row) };
    acc[label].value += 1;
    return acc;
  }, {});
  const data = Object.entries(byLabel)
    .sort((a, b) => b[1].value - a[1].value)
    .slice(0, CATEGORY_CHART_SIZE)
    .map(([label, item]) => ({
      label,
      value: item.value,
      color: CHART_GROUP_COLORS[item.group],
      detail: CHART_GROUP_LABELS[item.group],
      href: item.code ? dashboardArchiveHref({ code: item.code }) : "",
    }));
  const groups = CHART_GROUPS.filter((group) => data.some((item) => item.detail === CHART_GROUP_LABELS[group]));
  target.innerHTML = horizontalBarSvg(data, { unit: "faaliyet", ariaLabel: "En sık faaliyet türleri grafiği" })
    + (data.length ? legend(groups.map((group) => ({ label: CHART_GROUP_LABELS[group], color: CHART_GROUP_COLORS[group] }))) : "");
}

function renderQualityChart(targetId, records) {
  const target = document.getElementById(targetId);
  if (!target) return;
  // how exactly the dates are known, as shares of one whole; rows waiting for an editor
  // are a separate, small count
  const counts = countBy(records, (row) => row._precision);
  const total = records.length;
  const data = PRECISION_ORDER.filter((key) => counts[key]).map((key) => ({
    label: PRECISION_LABELS[key],
    value: counts[key],
    color: PRECISION_COLORS[key],
    href: dashboardArchiveHref({ status: key }),
  }));
  target.innerHTML = shareBarHtml(data, total, { unit: "faaliyet", ariaLabel: "Tarih kesinliği grafiği" });
  setText(
    "dashboardReviewNote",
    contentFormat("dashboard.chart.precision.review", { count: formatCount(records.filter((row) => row._review).length) }, "Editör incelemesi bekleyen: {count} faaliyet"),
  );
}

// Parts of one whole: a single bar divided by share, and under it each part with its count
// and percentage.
function shareBarHtml(data, total, options = {}) {
  if (!data.length || !total) return `<div class="loading">Bu filtrelerle grafik verisi yok.</div>`;
  const percent = (value) => `%${String(Math.round((value / total) * 1000) / 10).replace(".", ",")}`;
  const unit = options.unit ? ` ${options.unit}` : "";
  return `
    <div class="share-chart" role="img" aria-label="${escapeAttr(`${options.ariaLabel || "Dağılım"}: ${data.map((item) => `${item.label} ${percent(item.value)}`).join(", ")}`)}">
      <div class="share-bar">${data.map((item) => `<span style="width:${(item.value / total) * 100}%;background:${escapeAttr(item.color)}" data-tip="${escapeAttr(`${item.label}: ${formatCount(item.value)}${unit} (${percent(item.value)})`)}"></span>`).join("")}</div>
    </div>
    <ul class="share-list">
      ${data.map((item) => `
        <li>
          <i class="swatch" style="background:${escapeAttr(item.color)}"></i>
          ${item.href ? `<a href="${escapeAttr(item.href)}">${escapeHtml(item.label)}</a>` : `<span>${escapeHtml(item.label)}</span>`}
          <strong>${escapeHtml(formatCount(item.value))}</strong>
          <small>${escapeHtml(percent(item.value))}</small>
        </li>`).join("")}
    </ul>
  `;
}

function shortPeriodLabel(period) {
  const match = String(period || "").match(/^(\d+)\.\s*Dönem/i);
  return match ? `${match[1]}. Dönem` : String(period || "Dönem");
}

function periodRangeLabel(period) {
  const match = String(period || "").match(/\(([^)]+)\)/);
  return match ? match[1] : "";
}

function activityChartLabel(row) {
  const fullCode = row.activity_code || "";
  const baseCode = row.activity_code_base || row.activity_code || "";
  const compactLabels = {
    "İÇ": "Kurum içi buluşma",
    "İKO": "Kongre",
    KON: "Konferans / söyleşi",
    PAN: "Panel",
    ATL: "Atölye / çalıştay",
    ATL_YTT: "Yerel tarih atölyesi",
    ATL_STT: "Sözlü tarih atölyesi",
    ATA: "Atölye / çalıştay",
    SMN: "Seminer / kurs",
    SEM: "Sempozyum",
    SEM_STK: "STK sempozyumu",
    YTT: "Yerel tarih toplantısı",
    STT: "Sözlü tarih toplantısı",
    "ÖTT": "Öteki toplantılar",
    YYA: "Yurt Yayınları",
    TVY: "Tarih Vakfı yayınları",
    ANS: "Ansiklopediler",
    DER: "Dergiler",
    "İST": "İstanbul dergisi",
    TT: "Toplumsal Tarih",
    TTA: "Toplumsal Tarih Akademi",
    NPT: "New Perspectives on Turkey",
    "BÜL": "Bültenler",
    TVH: "Haberler bülteni",
    TVHB: "Haberler bülteni",
    THV: "Haberler bülteni",
    "DŞE": "Deniz Şenliği bülteni",
    YTB: "Yerel Tarih bülteni",
    "TÇE": "Tarihçe bülteni",
    BRO: "Broşürler",
    BEL: "Belgeseller",
    SER: "Sergiler",
    GEZ: "Kültür gezileri",
    FES: "Festival / şenlik",
    YAR: "Yarışmalar",
    ANM: "Anma",
    KNS: "Konser",
    "SİN": "Sinema gösterimi",
    "ÖTG": "Öteki gösteri / etkinlik",
    RAP: "Raporlar",
    "ÖTF": "Öteki faaliyetler",
    YER: "Yerel tarih projesi",
    KUT: "Kurum tarihi projesi",
    KNT: "Kent tarihi projesi",
    TEP: "Tarih eğitimi projesi",
    MZP: "Müze projesi",
    AKEMP: "Antalya Kent Müzesi Projesi",
    "İKEMP": "İstanbul Kent Müzesi Projesi",
    CD: "CD-ROM",
    ARB: "Arşiv bağışı",
    "KİB": "Kitap bağışı",
    "ÖTY": "Öteki yayınlar",
    "ÖTP": "Öteki projeler",
    "ÖTB": "Öteki bağışlar",
  };
  if (baseCode === "ÖTY" && row.activity_group === "Yayınlar") return "Öteki yayınlar";
  if (baseCode === "ÖTY" && row.activity_group === "Toplantılar") return "Öteki toplantılar";
  // One name for one activity type. A row with a place suffix (KON_ANK) used to fall through
  // to the sheet's longer label and was drawn as a second bar beside its own type.
  return compactLabels[fullCode] || compactLabels[baseCode] || row.activity_label || baseCode || "Kod belirtilmemiş";
}

function codeKey(value) {
  return String(value || "")
    .toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function hasAnyCodeTerm(haystack, ...terms) {
  return terms.some((term) => {
    const key = codeKey(term);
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

function activityChoice(baseCode, haystack, group, label, status = "mapped", note = "") {
  const normalizedBase = ACTIVITY_CODE_ALIASES[normalizeActivityCode(baseCode)] || normalizeActivityCode(baseCode);
  const info = ACTIVITY_CODE_INFO[normalizedBase] || ["", ""];
  const locationCode = detectLocationCode(haystack);
  return {
    activity_code: locationCode ? `${normalizedBase}_${locationCode}` : normalizedBase,
    activity_code_base: normalizedBase,
    activity_location_code: locationCode,
    activity_group: group || info[0],
    activity_label: label || info[1],
    activity_code_status: status,
    activity_code_note: note,
  };
}

function fallbackActivity(kind, haystack, note) {
  const fallback = FALLBACK_ACTIVITY_CODES[kind];
  return activityChoice(fallback[0], haystack, fallback[1], fallback[2], "needs_review", note);
}

function assignActivityCode(itemKind, category, rawText, description) {
  const haystack = codeKey([itemKind, category, rawText, description].join(" "));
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

// Round steps for a value axis: 0, 50, 100, 150… rather than quarters of the largest value.
function niceTicks(max, count = 4) {
  const rough = Math.max(1, max) / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = Math.max(1, [1, 2, 2.5, 5, 10].map((m) => m * power).find((value) => value >= rough));
  const ticks = [];
  for (let value = 0; value < max + step; value += step) ticks.push(value);
  return ticks;
}

// The text of the box shown over a bar: a heading line, then one line for each part.
function chartTip(title, parts) {
  return [title, ...parts.filter((part) => part[1]).map((part) => `${part[0]}: ${formatCount(part[1])}`)].join("\n");
}

function stackedBarSvg(data, keys, options = {}) {
  if (!data.length) return `<div class="loading">Bu filtrelerle grafik verisi yok.</div>`;
  const height = options.height || 280;
  const labels = options.labels || KIND_LABELS;
  const colors = options.colors || KIND_COLORS;
  const minWidth = options.minWidth || 760;
  const fits = options.fitWidth >= minWidth;
  const width = fits ? options.fitWidth : Math.max(minWidth, data.length * (options.stepWidth || 30) + 92);
  const unit = options.unit ? ` ${options.unit}` : "";
  const chartTop = 24;
  const chartBottom = height - 46;
  const chartLeft = 44;
  const chartRight = width - 8;
  const chartHeight = chartBottom - chartTop;
  const step = (chartRight - chartLeft) / data.length;
  const gap = options.gap == null ? (step < 12 ? 1.5 : step < 26 ? 4 : 7) : options.gap;
  const barWidth = Math.max(2, step - gap);
  // three figures side by side need about 26 units; below that the totals are set smaller,
  // and on a phone they are left to the box that opens over a bar
  const valueStyle = step < 26 ? ' style="font-size:10px"' : "";
  const showValues = options.showValues !== false && step >= 19;
  const totals = data.map((item) => keys.reduce((sum, key) => sum + (item.values[key] || 0), 0));
  const tickValues = niceTicks(Math.max(...totals, 1));
  const max = tickValues[tickValues.length - 1];
  const labelEvery = Math.max(1, Number(options.labelEvery || 1));
  const ticks = tickValues
    .map((value) => {
      const y = chartBottom - (value / max) * chartHeight;
      return `
        ${value ? `<line x1="${chartLeft}" y1="${y}" x2="${chartRight}" y2="${y}" stroke="#eadfce" stroke-width="1" />` : ""}
        <text class="axis-tick" x="${chartLeft - 8}" y="${y + 4}" text-anchor="end">${formatCount(value)}</text>
      `;
    })
    .join("");
  const bars = data
    .map((item, index) => {
      let y = chartBottom;
      const x = chartLeft + index * step + gap / 2;
      const total = totals[index];
      const parts = keys
        .map((key) => {
          const value = item.values[key] || 0;
          if (!value) return "";
          const h = (value / max) * chartHeight;
          y -= h;
          return `<rect x="${x}" y="${y}" width="${barWidth}" height="${h}" fill="${colors[key] || "#7b7169"}" />`;
        })
        .join("");
      const labelY = chartBottom + 20;
      const numericLabel = Number(item.label);
      // with a label every five or ten bars, the round years carry them
      const shouldShowLabel = labelEvery === 1
        || (Number.isFinite(numericLabel) ? numericLabel % labelEvery === 0 : index % labelEvery === 0);
      const label = shouldShowLabel
        ? `<text class="bar-label" x="${x + barWidth / 2}" y="${labelY}" text-anchor="middle">${escapeHtml(item.label)}</text>`
        : "";
      const value = showValues && total
        ? `<text class="bar-value"${valueStyle} x="${x + barWidth / 2}" y="${Math.max(12, y - 5)}" text-anchor="middle">${total}</text>`
        : "";
      const tip = chartTip(`${item.label}: ${formatCount(total)}${unit}`, keys.map((key) => [labels[key] || key, item.values[key] || 0]));
      // the whole column answers to the pointer, also above a short bar
      const hit = `<rect class="bar-hit" x="${chartLeft + index * step}" y="${chartTop}" width="${step}" height="${chartHeight}" fill="transparent" />`;
      const column = `${hit}${parts}${value}${label}`;
      return item.href && total
        ? `<a class="bar-col" href="${escapeAttr(item.href)}" data-tip="${escapeAttr(tip)}" aria-label="${escapeAttr(tip.replace(/\n/g, ", "))}">${column}</a>`
        : `<g class="bar-col" data-tip="${escapeAttr(tip)}">${column}</g>`;
    })
    .join("");
  return `
    <div class="chart-scroll">
      <svg class="chart" style="${fits ? "width:100%" : `min-width:${width}px`}" viewBox="0 0 ${width} ${height}" role="group" aria-label="${escapeAttr(options.ariaLabel || "Kayıt sayısı grafiği")}">
        ${ticks}
        <line x1="${chartLeft}" y1="${chartBottom}" x2="${chartRight}" y2="${chartBottom}" stroke="#cfc6b8" />
        ${bars}
      </svg>
    </div>
    ${legend(keys.map((key) => ({ label: labels[key] || key, color: colors[key] || "#7b7169" })))}
  `;
}

function stackedHorizontalBarSvg(data, keys, options = {}) {
  if (!data.length) return `<div class="loading">Bu filtrelerle grafik verisi yok.</div>`;
  const labels = options.labels || KIND_LABELS;
  const colors = options.colors || KIND_COLORS;
  const unit = options.unit ? ` ${options.unit}` : "";
  const totals = data.map((item) => keys.reduce((sum, key) => sum + (item.values[key] || 0), 0));
  const max = Math.max(...totals, 1);
  const rows = data
    .map((item, index) => {
      const total = totals[index];
      const scaledWidth = Math.max(3, (total / max) * 100);
      const segments = keys
        .filter((key) => item.values[key])
        .map((key) => {
          const value = item.values[key] || 0;
          const percent = total ? (value / total) * 100 : 0;
          return `<span class="stacked-segment" style="width:${percent}%;background:${escapeAttr(colors[key] || "#7b7169")}"></span>`;
        })
        .join("");
      const tip = chartTip(`${item.label}${item.detail ? ` (${item.detail})` : ""}: ${formatCount(total)}${unit}`, keys.map((key) => [labels[key] || key, item.values[key] || 0]));
      const tag = item.href ? "a" : "div";
      return `
        <${tag} class="stacked-row"${item.href ? ` href="${escapeAttr(item.href)}"` : ""} data-tip="${escapeAttr(tip)}">
          <span class="stacked-label"><strong>${escapeHtml(item.label)}</strong>${item.detail ? `<small>${escapeHtml(item.detail)}</small>` : ""}</span>
          <span class="stacked-track">
            <span class="stacked-scale" style="width:${scaledWidth}%">${segments}</span>
          </span>
          <strong class="stacked-value">${total.toLocaleString("tr-TR")}</strong>
        </${tag}>
      `;
    })
    .join("");
  return `
    <div class="stacked-list" role="group" aria-label="${escapeAttr(options.ariaLabel || "Katmanlı yatay çubuk grafik")}">
      ${rows}
    </div>
    ${legend(keys.map((key) => ({ label: labels[key] || key, color: colors[key] || "#7b7169" })))}
  `;
}

function kindDonutSvg(data) {
  if (!data.length) return `<div class="loading">Bu filtrelerle grafik verisi yok.</div>`;
  const total = data.reduce((sum, item) => sum + Number(item.value || 0), 0);
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const segments = data
    .map((item) => {
      const value = Number(item.value || 0);
      const length = total ? (value / total) * circumference : 0;
      const segment = `
        <circle class="kind-donut-segment"
          cx="64" cy="64" r="${radius}"
          stroke="${escapeAttr(item.color)}"
          stroke-dasharray="${Math.max(0, length - 1.5)} ${circumference}"
          stroke-dashoffset="${-offset}">
          <title>${escapeHtml(item.label)}: ${value.toLocaleString("tr-TR")}</title>
        </circle>`;
      offset += length;
      return segment;
    })
    .join("");
  const rows = data
    .map((item) => {
      const value = Number(item.value || 0);
      const percent = total ? Math.round((value / total) * 1000) / 10 : 0;
      return `
        <div class="kind-donut-row">
          <span class="swatch" style="background:${escapeAttr(item.color)}"></span>
          <span>${escapeHtml(item.label)}</span>
          <strong>${value.toLocaleString("tr-TR")}</strong>
          <small>%${String(percent).replace(".", ",")}</small>
        </div>`;
    })
    .join("");
  return `
    <div class="kind-donut" role="img" aria-label="Kayıt türü dağılımı">
      <div class="kind-donut-figure">
        <svg class="kind-donut-svg" viewBox="0 0 128 128" aria-hidden="true">
          <circle class="kind-donut-bg" cx="64" cy="64" r="${radius}"></circle>
          <g transform="rotate(-90 64 64)">${segments}</g>
        </svg>
        <div class="kind-donut-center">
          <strong>${total.toLocaleString("tr-TR")}</strong>
          <span>kayıt</span>
        </div>
      </div>
      <div class="kind-donut-list">${rows}</div>
    </div>
  `;
}

function horizontalBarSvg(data, options = {}) {
  if (!data.length) return `<div class="loading">Bu filtrelerle grafik verisi yok.</div>`;
  const max = Math.max(...data.map((item) => item.value), 1);
  const unit = options.unit ? ` ${options.unit}` : "";
  return `
    <div class="bar-list" role="group" aria-label="${escapeAttr(options.ariaLabel || "Yatay çubuk grafik")}">
      ${data
    .map((item) => {
      const percent = Math.max(1.5, (item.value / max) * 100);
      const value = Number(item.value).toLocaleString("tr-TR");
      const tip = `${item.label}: ${value}${unit}${item.detail ? `\n${item.detail}` : ""}`;
      const tag = item.href ? "a" : "div";
      return `
        <${tag} class="bar-row"${item.href ? ` href="${escapeAttr(item.href)}"` : ""} data-tip="${escapeAttr(tip)}">
          <span class="bar-list-label">${escapeHtml(trimText(item.label, options.labelMax || 34))}</span>
          <span class="bar-track">
            <span class="bar-fill" style="width:${percent}%; background:${escapeAttr(item.color)}"></span>
          </span>
          <strong class="bar-list-value">${escapeHtml(value)}</strong>
        </${tag}>
      `;
    })
    .join("")}
    </div>
  `;
}

// One box for every chart on the page: it opens over whatever carries data-tip, under the
// pointer, on keyboard focus, and under a finger.
function initChartTips() {
  if (document.getElementById("chartTip")) return;
  const tip = document.createElement("div");
  tip.id = "chartTip";
  tip.className = "chart-tip";
  tip.hidden = true;
  document.body.appendChild(tip);
  let current = null;
  const hide = () => {
    tip.hidden = true;
    current = null;
  };
  const show = (target, x, y) => {
    if (current !== target) {
      const [head, ...rest] = String(target.dataset.tip || "").split("\n");
      tip.innerHTML = `<strong>${escapeHtml(head)}</strong>${rest.map((line) => `<span>${escapeHtml(line)}</span>`).join("")}`;
      current = target;
    }
    tip.hidden = false;
    const box = tip.getBoundingClientRect();
    const left = Math.min(Math.max(8, x + 14), window.innerWidth - box.width - 8);
    const top = y + 18 + box.height > window.innerHeight ? y - box.height - 12 : y + 18;
    tip.style.left = `${left}px`;
    tip.style.top = `${Math.max(8, top)}px`;
  };
  document.addEventListener("pointermove", (event) => {
    const target = event.target.closest ? event.target.closest("[data-tip]") : null;
    if (target) show(target, event.clientX, event.clientY);
    else if (current) hide();
  });
  document.addEventListener("focusin", (event) => {
    const target = event.target.closest ? event.target.closest("[data-tip]") : null;
    if (!target) return;
    const box = target.getBoundingClientRect();
    show(target, box.left + box.width / 2, box.top + Math.min(box.height, 40));
  });
  document.addEventListener("focusout", hide);
  window.addEventListener("scroll", hide, { passive: true });
}

function legend(items) {
  return `<div class="legend">${items.map((item) => `<span><i class="swatch" style="background:${item.color}"></i>${escapeHtml(item.label)}</span>`).join("")}</div>`;
}

function fillSelect(id, values, allLabel, labels = {}) {
  const select = document.getElementById(id);
  if (!select) return;
  const selected = select.value;
  const sorted = values.filter(Boolean).sort((a, b) => String(a).localeCompare(String(b), "tr"));
  select.innerHTML = `<option value="">${escapeHtml(allLabel)}</option>${sorted
    .map((value) => `<option value="${escapeAttr(value)}">${escapeHtml(labels[value] || value)}</option>`)
    .join("")}`;
  if ([...select.options].some((option) => option.value === selected)) select.value = selected;
}

function badge(value, type) {
  const label = type === "kind" ? KIND_LABELS[value] || value : value;
  const css = type === "kind" ? `kind-${value}` : `status-${value}`;
  return `<span class="badge ${css}">${escapeHtml(label || "")}</span>`;
}

// Only a record an editor has flagged carries a status badge: a date known to the month is
// said by the date itself, and a loose one by the word "yaklaşık" before it.
function reviewBadge(row) {
  return row._review ? `<span class="badge status-review">${escapeHtml(REVIEW_LABELS[row._review])}</span>` : "";
}

function activityBadge(row) {
  if (!row.activity_code) return `<span class="badge">Kod yok</span>`;
  const review = row.activity_code_status === "needs_review" ? " kod-review" : "";
  const label = row.activity_label || activityChartLabel(row) || row.activity_code;
  const detail = row.activity_code && label !== row.activity_code ? `${row.activity_code} - ${label}` : row.activity_code;
  return `<span class="badge activity-code${review}" title="${escapeAttr(detail || "")}">${escapeHtml(label)}</span>`;
}

function activityText(row) {
  if (!row.activity_code) return row.activity_label || "";
  return row.activity_label ? `${row.activity_label} (${row.activity_code})` : row.activity_code;
}

function activityCodeLabels(records) {
  return records.reduce((labels, row) => {
    const code = row.activity_code_base || row.activity_code;
    // The filter lists base codes, so it is named for the base code: the first row met may
    // carry a narrower one (ATL_STT, "Sözlü tarih atölyesi") that does not stand for all of ATL.
    if (code && !labels[code]) labels[code] = `${activityChartLabel({ ...row, activity_code: code })} (${code})`;
    return labels;
  }, {});
}

function detailRow(label, value) {
  return `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value || "")}</dd></div>`;
}

function sourceAddress(row) {
  const cell = cleanRecordValue(row.source_cell);
  // Older snapshots have no column information; do not invent a cell address.
  return cell || `Satır ${row.source_row || "?"}`;
}

function makeCitation(row) {
  const accessed = new Date().toLocaleDateString("tr-TR");
  // The citation puts the title in quotation marks; a title that is itself one quoted name
  // (“Sözlü Tarih Atölyesi-I”) would otherwise be quoted twice.
  const { short } = titleParts(row);
  const inner = short.slice(1, -1);
  const title = /^["“”][^"“”]+["“”]$/.test(short) ? inner : short;
  const date = row.date_display || row.year || contentText("common.unspecified", "Belirtilmemiş");
  const kind = KIND_LABELS[row.item_kind] || row.item_kind || "";
  const source = sourceAddress(row);
  const url = new URL(`item.html?id=${encodeURIComponent(row.id)}`, window.location.href).href;
  // The record number is permanent; the sheet cell is not (rows move), so it is not cited.
  const fallback = `Tarih Vakfı Dijital Kronolojisi, "{title}", {date}, {kind}, kayıt no {id}, {url}, erişim tarihi {accessed}.`;
  const configured = contentText("citation.format", fallback);
  const template = /\{(title|date|kind|source|url)\}/.test(configured) ? configured : fallback;
  return formatTemplate(template, { id: row.id, title, date, kind, source, url, accessed });
}

function attachCopyButtons() {
  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const text = button.getAttribute("data-copy") || "";
      try {
        await navigator.clipboard.writeText(text);
        setText("copyStatus", contentText("copy.success", "Atıf kopyalandı."));
      } catch {
        setText("copyStatus", text);
      }
    });
  });
}

function getYearRange(records) {
  const years = records.map((row) => row._year).filter(Boolean).sort((a, b) => a - b);
  return years.length ? [years[0], years[years.length - 1]] : ["", ""];
}

function countBy(records, fn) {
  return records.reduce((acc, row) => {
    const key = fn(row) || "";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
}

function groupBy(records, fn) {
  return records.reduce((acc, row) => {
    const key = fn(row);
    if (!acc[key]) acc[key] = [];
    acc[key].push(row);
    return acc;
  }, {});
}

function unique(values) {
  return [...new Set(values.filter((value) => value !== undefined && value !== null && value !== ""))];
}

function normalize(value) {
  return String(value || "").toLocaleLowerCase("tr-TR").normalize("NFKD").replace(/\p{Diacritic}/gu, "");
}

// Search text: lower case, Turkish letters to their plain forms (ı and İ to i, ö to o…) and
// curly quotes to straight ones, one character for one. The front page folds the same way
// (raf-art.js), so a search finds the same records on both pages, typed with or without a
// Turkish keyboard.
function foldText(value) {
  let out = "";
  for (const char of String(value || "")) {
    let lower = char.toLocaleLowerCase("tr");
    if (lower.length !== 1) lower = lower[0] || "";
    if (lower === "ı") out += "i";
    else if (lower === "’" || lower === "‘") out += "'";
    else if (lower === "“" || lower === "”") out += '"';
    else out += lower.normalize("NFD")[0] || "";
  }
  return out;
}

// Numbers are matched whole at their start, so "1 mayıs" is not found in "11 Mayıs" or
// "21 Mayıs"; a short number on its own (a day, an issue number) is matched whole at both
// ends, so "1" is not found inside "1991" or "15". Words are matched anywhere, as before.
// (The front page searches the same way: raf-art.js, termIn.)
function termMatches(haystack, term) {
  if (!/^\d/.test(term)) return haystack.includes(term);
  const end = /^\d{1,3}$/.test(term) ? "([^0-9]|$)" : "";
  return new RegExp(`(^|[^0-9])${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}${end}`).test(haystack);
}

// A search is its words, all of which must occur; words in quotes must occur together.
function searchTerms(query) {
  const terms = [];
  foldText(query).replace(/"([^"]*)"?|(\S+)/g, (match, phrase, word) => {
    const term = (phrase !== undefined ? phrase : word).trim().replace(/\s+/g, " ");
    if (term) terms.push(term);
    return "";
  });
  return terms;
}

// One line of the table can stand for several activities: the editors repeat it once for
// each activity it sums up, each row with its own code (a line that says "129 etkinlik" is
// 129 rows). Listed, those rows are one record; counted, they are 129 activities.
function groupRows(rows) {
  const groups = new Map();
  rows.forEach((row) => {
    const key = row._groupKey || row.id;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  });
  return [...groups.values()];
}

// Every row that shares this row's text and date, in the whole data set.
function rowsOfRecord(row) {
  if (!groupIndex) {
    groupIndex = new Map();
    allRecords.forEach((item) => {
      const key = item._groupKey || item.id;
      if (!groupIndex.has(key)) groupIndex.set(key, []);
      groupIndex.get(key).push(item);
    });
  }
  return groupIndex.get(row._groupKey || row.id) || [row];
}

// "Öteki faaliyetler / etkinlikler 120, Konuşma / konferans / söyleşi 7, …"
function activityBreakdown(rows) {
  const counts = countBy(rows, (row) => row.activity_label || activityChartLabel(row));
  return Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "tr"));
}

function formatCount(value) {
  return Number(value || 0).toLocaleString("tr-TR");
}

function trimText(value, max) {
  const text = String(value || "");
  return text.length > max ? `${text.slice(0, max - 3).trim()}...` : text;
}

function setText(id, value) {
  const target = document.getElementById(id);
  if (target) target.textContent = value;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttr(value) {
  return escapeHtml(value).replaceAll("`", "&#096;");
}
