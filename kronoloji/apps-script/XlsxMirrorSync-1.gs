/**
 * Mirrors the working Drive .xlsx file into a stable native Google Sheet.
 *
 * Editors keep working in the original .xlsx. This script periodically converts
 * that latest .xlsx to a temporary Google Sheet, copies its sheets into the
 * stable mirror, and trashes the temporary conversion file.
 *
 * Requires the Advanced Google service "Drive API" enabled in Apps Script.
 */

const SOURCE_XLSX_FILE_ID = "15s6QgajLC_p0SDP0yUhMi-LpsgseKsDo";
const MIRROR_SPREADSHEET_ID = "1_UxaP20_KQjjhBhOKY-UBX2DdnkMMelAQh7dIPcCUFs";
const PRESERVED_MIRROR_SHEET_NAMES = ["Site Metinleri"];
// Tabs that exist only in the mirror (written by the website, e.g. correction
// suggestions from ChronologyPublicApi.gs). They are never deleted or
// overwritten by refreshMirror, and same-named tabs in the .xlsx are ignored.
const MIRROR_ONLY_SHEET_NAMES = ["Düzeltme Önerileri"];

function refreshMirror() {
  if (!SOURCE_XLSX_FILE_ID || SOURCE_XLSX_FILE_ID.indexOf("PASTE_") === 0) {
    throw new Error("Set SOURCE_XLSX_FILE_ID to the current Drive .xlsx file ID.");
  }
  if (!MIRROR_SPREADSHEET_ID || MIRROR_SPREADSHEET_ID.indexOf("PASTE_") === 0) {
    throw new Error("Set MIRROR_SPREADSHEET_ID to the stable native Google Sheet mirror ID.");
  }

  // A run that was cut short (Apps Script stops a run after six minutes) never reaches its
  // own clean-up, and used to leave its conversion copy in Drive for good. Each copy is
  // therefore written down before it is used, and every run first removes what an earlier
  // run left behind.
  trashPendingTempFiles_();

  const tempTitle = `${TEMP_FILE_PREFIX} ${Utilities.formatDate(new Date(), "Europe/Istanbul", "yyyy-MM-dd HH:mm:ss")}`;
  const tempFile = Drive.Files.copy(
    {
      title: tempTitle,
      name: tempTitle,
      mimeType: "application/vnd.google-apps.spreadsheet",
    },
    SOURCE_XLSX_FILE_ID,
  );
  rememberTempFile_(tempFile.id);

  try {
    // Named here as well: depending on the Drive API version the copy call reads "title" or
    // "name", and a copy that kept the workbook's own name looks like the real file.
    try {
      DriveApp.getFileById(tempFile.id).setName(tempTitle);
    } catch (error) {
      console.warn("Temp conversion file could not be renamed", error);
    }
    const tempSpreadsheet = SpreadsheetApp.openById(tempFile.id);
    const mirrorSpreadsheet = SpreadsheetApp.openById(MIRROR_SPREADSHEET_ID);
    replaceMirrorSheets_(tempSpreadsheet, mirrorSpreadsheet);
    PropertiesService.getScriptProperties().setProperties({
      LAST_MIRROR_REFRESH_AT: new Date().toISOString(),
      LAST_MIRROR_SOURCE_FILE_ID: SOURCE_XLSX_FILE_ID,
      LAST_MIRROR_TEMP_FILE_ID: tempFile.id,
    });
    // The copy is no longer needed once the mirror is written; it is removed before the
    // slower public-data step so that a time-out there cannot strand it.
    trashTempFile_(tempFile.id);
    const publicDataCache = refreshPublicDataCacheAfterMirror_();
    return {
      ok: true,
      mirrorSpreadsheetId: MIRROR_SPREADSHEET_ID,
      refreshedAt: new Date().toISOString(),
      sheetCount: mirrorSpreadsheet.getSheets().length,
      publicDataCache,
    };
  } finally {
    trashTempFile_(tempFile.id);
  }
}

const TEMP_FILE_PREFIX = "TV KRONOLOJI temp conversion";
const PENDING_TEMP_FILES_PROPERTY = "MIRROR_PENDING_TEMP_FILE_IDS";

function pendingTempFileIds_() {
  const raw = PropertiesService.getScriptProperties().getProperty(PENDING_TEMP_FILES_PROPERTY) || "";
  return raw.split(",").map((id) => id.trim()).filter(Boolean);
}

function savePendingTempFileIds_(ids) {
  PropertiesService.getScriptProperties().setProperty(PENDING_TEMP_FILES_PROPERTY, ids.slice(-50).join(","));
}

function rememberTempFile_(fileId) {
  const ids = pendingTempFileIds_();
  if (ids.indexOf(fileId) === -1) ids.push(fileId);
  savePendingTempFileIds_(ids);
}

function trashTempFile_(fileId) {
  if (pendingTempFileIds_().indexOf(fileId) === -1) return;
  try {
    DriveApp.getFileById(fileId).setTrashed(true);
    savePendingTempFileIds_(pendingTempFileIds_().filter((id) => id !== fileId));
  } catch (error) {
    console.warn("Temp conversion file could not be trashed; the next run will try again", fileId, error);
  }
}

function trashPendingTempFiles_() {
  pendingTempFileIds_().forEach((fileId) => {
    if (fileId !== MIRROR_SPREADSHEET_ID && fileId !== SOURCE_XLSX_FILE_ID) trashTempFile_(fileId);
  });
}

/**
 * One-time clean-up of the conversion copies that earlier runs left in Drive.
 *
 * A leftover is a Google Sheet that you own and that is named either like the editors'
 * workbook without ".xlsx" (the old copies) or with the temp prefix (the new ones). The
 * mirror and the workbook itself are never touched. Files go to the Drive trash, where they
 * stay recoverable for 30 days.
 *
 * Run listLeftoverConversions first: it only counts and logs. Then run
 * cleanupLeftoverConversions; if it reports "more: true", run it again.
 */
function listLeftoverConversions() {
  return sweepLeftoverConversions_(false);
}

function cleanupLeftoverConversions() {
  return sweepLeftoverConversions_(true);
}

function sweepLeftoverConversions_(trash) {
  const startedAt = Date.now();
  const me = Session.getEffectiveUser().getEmail();
  const workbookName = DriveApp.getFileById(SOURCE_XLSX_FILE_ID).getName().replace(/\.xlsx?$/i, "");
  const protectedIds = [MIRROR_SPREADSHEET_ID, SOURCE_XLSX_FILE_ID];
  const result = { trashed: 0, found: 0, more: false, workbookName, oldest: "", newest: "" };

  const consider = (file) => {
    if (protectedIds.indexOf(file.getId()) !== -1) return;
    if (file.isTrashed() || file.getMimeType() !== MimeType.GOOGLE_SHEETS) return;
    const owner = file.getOwner();
    if (!owner || owner.getEmail() !== me) return;
    const name = file.getName();
    if (name !== workbookName && name.indexOf(TEMP_FILE_PREFIX) !== 0) return;
    result.found += 1;
    const created = file.getDateCreated().toISOString();
    if (!result.oldest || created < result.oldest) result.oldest = created;
    if (!result.newest || created > result.newest) result.newest = created;
    if (trash) {
      file.setTrashed(true);
      result.trashed += 1;
    }
  };

  const queries = [
    `title = "${workbookName.replace(/"/g, '\\"')}" and trashed = false`,
    `title contains "${TEMP_FILE_PREFIX}" and trashed = false`,
  ];
  for (let q = 0; q < queries.length && !result.more; q += 1) {
    const files = DriveApp.searchFiles(queries[q]);
    while (files.hasNext()) {
      // Stop well inside the six-minute limit; a second run picks up the rest.
      if (Date.now() - startedAt > 4.5 * 60 * 1000) {
        result.more = true;
        break;
      }
      consider(files.next());
    }
  }
  if (trash) savePendingTempFileIds_([]);
  console.log(JSON.stringify(result));
  return result;
}

function refreshPublicDataCacheAfterMirror_() {
  if (typeof refreshPublicDataCache !== "function") {
    return { ok: false, skipped: true, reason: "refreshPublicDataCache is not installed." };
  }
  try {
    return refreshPublicDataCache();
  } catch (error) {
    console.warn("Public data cache refresh failed", error);
    return { ok: false, error: String(error && error.message ? error.message : error) };
  }
}

function installHourlyMirrorRefresh() {
  ScriptApp.getProjectTriggers()
    .filter((trigger) => trigger.getHandlerFunction() === "refreshMirror")
    .forEach((trigger) => ScriptApp.deleteTrigger(trigger));

  ScriptApp.newTrigger("refreshMirror")
    .timeBased()
    .everyHours(1)
    .create();
}

function getMirrorStatus() {
  const props = PropertiesService.getScriptProperties().getProperties();
  return {
    mirrorSpreadsheetId: MIRROR_SPREADSHEET_ID,
    sourceXlsxFileId: SOURCE_XLSX_FILE_ID,
    lastMirrorRefreshAt: props.LAST_MIRROR_REFRESH_AT || "",
  };
}

function replaceMirrorSheets_(sourceSpreadsheet, mirrorSpreadsheet) {
  const placeholder = mirrorSpreadsheet.insertSheet(`_refresh_${Date.now()}`);

  mirrorSpreadsheet.getSheets().forEach((sheet) => {
    const shouldKeepPreservedSheet = PRESERVED_MIRROR_SHEET_NAMES.indexOf(sheet.getName()) !== -1
      || MIRROR_ONLY_SHEET_NAMES.indexOf(sheet.getName()) !== -1;
    if (sheet.getSheetId() !== placeholder.getSheetId() && !shouldKeepPreservedSheet) {
      mirrorSpreadsheet.deleteSheet(sheet);
    }
  });

  sourceSpreadsheet.getSheets().forEach((sourceSheet) => {
    if (MIRROR_ONLY_SHEET_NAMES.indexOf(sourceSheet.getName()) !== -1) return;
    if (PRESERVED_MIRROR_SHEET_NAMES.indexOf(sourceSheet.getName()) !== -1) {
      copySiteContentSheet_(sourceSheet, mirrorSpreadsheet);
      return;
    }
    const copied = sourceSheet.copyTo(mirrorSpreadsheet);
    copied.setName(uniqueSheetName_(mirrorSpreadsheet, sourceSheet.getName(), copied.getSheetId()));
  });

  ensurePreservedMirrorSheets_(mirrorSpreadsheet);
  mirrorSpreadsheet.deleteSheet(placeholder);

  const firstSheet = mirrorSpreadsheet.getSheets()[0];
  if (firstSheet) {
    mirrorSpreadsheet.setActiveSheet(firstSheet);
  }
}

function copySiteContentSheet_(sourceSheet, mirrorSpreadsheet) {
  let target = mirrorSpreadsheet.getSheetByName(sourceSheet.getName());
  const existingValues = target ? readFirstColumns_(target, 3) : [];
  if (!target) {
    target = mirrorSpreadsheet.insertSheet(sourceSheet.getName());
  }

  const values = normalizeSiteContentRows_(readFirstColumns_(sourceSheet, 3), existingValues);
  if (target.getMaxRows() < values.length) {
    target.insertRowsAfter(target.getMaxRows(), values.length - target.getMaxRows());
  }
  const rowsToClear = Math.max(target.getLastRow(), values.length, 1);
  target.getRange(1, 1, rowsToClear, 3).clearContent();
  target.getRange(1, 1, values.length, 3).setValues(values);
  target.setFrozenRows(1);
  target.setColumnWidth(1, 260);
  target.setColumnWidth(2, 620);
  target.setColumnWidth(3, 320);
}

function readFirstColumns_(sheet, columnCount) {
  const lastRow = Math.max(sheet.getLastRow(), 1);
  return sheet.getRange(1, 1, lastRow, columnCount).getDisplayValues();
}

function normalizeSiteContentRows_(values, existingValues) {
  if (!values || !values.length) {
    return [["key", "value", "note"]];
  }

  const header = values[0].map((cell) => String(cell || "").trim().toLocaleLowerCase("tr-TR"));
  const keyIndex = header.indexOf("key");
  const valueIndex = header.indexOf("value");
  const noteIndex = header.indexOf("note");
  const rows = [["key", "value", "note"]];

  if (keyIndex < 0 && valueIndex === 0 && existingValues && existingValues.length) {
    const previousRows = normalizeSiteContentRows_(existingValues, []);
    values.slice(1).forEach((row, index) => {
      const previous = previousRows[index + 1] || ["", "", ""];
      const value = row[valueIndex];
      if (String(previous[0] || "").trim() || String(value || "").trim() || String(previous[2] || "").trim()) {
        rows.push([previous[0] || "", value || "", previous[2] || ""]);
      }
    });
    return rows.length > 1 ? rows : [["key", "value", "note"]];
  }

  values.slice(1).forEach((row) => {
    const key = keyIndex >= 0 ? row[keyIndex] : row[0];
    const value = valueIndex >= 0 ? row[valueIndex] : row[1];
    const note = noteIndex >= 0 ? row[noteIndex] : row[2];
    if (String(key || "").trim() || String(value || "").trim() || String(note || "").trim()) {
      rows.push([key || "", value || "", note || ""]);
    }
  });

  return rows.length > 1 ? rows : [["key", "value", "note"]];
}

function ensurePreservedMirrorSheets_(spreadsheet) {
  PRESERVED_MIRROR_SHEET_NAMES.forEach((sheetName) => {
    let sheet = spreadsheet.getSheetByName(sheetName);
    if (!sheet) {
      sheet = spreadsheet.insertSheet(sheetName);
    }
    const headerValues = sheet.getRange(1, 1, 1, 3).getDisplayValues()[0].join("");
    if (!headerValues) {
      sheet.getRange(1, 1, 1, 3).setValues([["key", "value", "note"]]);
      sheet.setFrozenRows(1);
    }
  });
}

function uniqueSheetName_(spreadsheet, desiredName, copiedSheetId) {
  const cleanName = String(desiredName || "Sheet").slice(0, 90);
  const existing = spreadsheet
    .getSheets()
    .filter((sheet) => sheet.getSheetId() !== copiedSheetId)
    .map((sheet) => sheet.getName());

  if (existing.indexOf(cleanName) === -1) return cleanName;

  let index = 2;
  let candidate = `${cleanName.slice(0, 85)} ${index}`;
  while (existing.indexOf(candidate) !== -1) {
    index += 1;
    candidate = `${cleanName.slice(0, 85)} ${index}`;
  }
  return candidate;
}
