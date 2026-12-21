#!/usr/bin/env node
// Saves a copy of the live chronology data next to the pages:
//   kronoloji/assets/data/chronology_snapshot.json
//
// The chronology pages look a record up in this file first. When it is fresh, a record
// page opens at once instead of waiting for the live Apps Script response, which takes
// several seconds; the live data is still requested in the background and brings the
// latest edits.
//
// Run by the hourly site build (.github/workflows/deploy.yml). The copy is not committed.
// If the live endpoint does not answer, or answers with too little, the file is left
// alone and the script exits with an error: the empty file from the repository is
// published and the pages wait for the live data, as they did before.
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CONFIG_PATH = path.join(ROOT, "kronoloji", "assets", "js", "config.js");
const SNAPSHOT_PATH = path.join(ROOT, "kronoloji", "assets", "data", "chronology_snapshot.json");
// The live sheet holds several thousand records; fewer than this means a broken read.
const MIN_RECORDS = 1000;
const TIMEOUT_MS = 60000;
const ATTEMPTS = 2;

async function main() {
  const endpoint = readEndpointUrl();
  const payload = await fetchLivePayload(endpoint);
  const records = Array.isArray(payload?.records) ? payload.records : null;
  if (!records) throw new Error("The live response has no record list.");
  if (records.length < MIN_RECORDS) {
    throw new Error(`The live response has only ${records.length} records (at least ${MIN_RECORDS} expected).`);
  }
  if (records.some((row) => !row || typeof row !== "object" || !String(row.id || "").trim())) {
    throw new Error("The live response has a record without an id.");
  }

  // What the pages read from a live response; the editors' warnings are left out.
  const snapshot = {
    generatedAt: payload.generatedAt || null,
    savedAt: new Date().toISOString(),
    content: payload.content && typeof payload.content === "object" ? payload.content : {},
    records,
    retired: Array.isArray(payload.retired) ? payload.retired : [],
  };

  // Written to a temporary file first, so a half-written file is never published.
  const temporaryPath = `${SNAPSHOT_PATH}.tmp`;
  fs.writeFileSync(temporaryPath, JSON.stringify(snapshot));
  fs.renameSync(temporaryPath, SNAPSHOT_PATH);
  const megabytes = (fs.statSync(SNAPSHOT_PATH).size / 1e6).toFixed(1);
  console.log(`Chronology snapshot saved: ${records.length} records, ${megabytes} MB.`);
}

function readEndpointUrl() {
  const config = fs.readFileSync(CONFIG_PATH, "utf8");
  const match = config.match(/liveDataUrl\s*:\s*"([^"]+)"/);
  if (!match) throw new Error("Could not find liveDataUrl in kronoloji/assets/js/config.js");
  return match[1];
}

async function fetchLivePayload(endpoint) {
  let lastError;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
    try {
      const url = new URL(endpoint);
      url.searchParams.set("v", String(Date.now()));
      const response = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (!response.ok) throw new Error(`The live endpoint answered ${response.status}.`);
      return await response.json();
    } catch (error) {
      lastError = error;
      console.warn(`Attempt ${attempt}/${ATTEMPTS} failed: ${error.message}`);
    }
  }
  throw lastError;
}

main().catch((error) => {
  console.error(error.stack || error);
  process.exitCode = 1;
});
