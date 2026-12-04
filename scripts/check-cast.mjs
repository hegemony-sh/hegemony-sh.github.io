// SPDX-FileCopyrightText: 2026 Rexonix s.r.o.
// SPDX-FileContributor: Jakub Trávník <jakub.travnik@gmail.com>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Check that a file is a terminal recording the home page's player can play:
// asciicast v2, a JSON header line with the terminal size, then one JSON
// event per line ([time, type, data]). The deploy workflow runs it on the
// recording it downloads from hegemony-demo before serving it.
//
//   node scripts/check-cast.mjs <file.cast>
import { readFileSync } from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("usage: node scripts/check-cast.mjs <file.cast>");
  process.exit(2);
}

function fail(message) {
  console.error(`${file}: ${message}`);
  process.exit(1);
}

const lines = readFileSync(file, "utf8")
  .split("\n")
  .filter((line) => line !== "");
if (lines.length < 2) fail("no events");

let header;
try {
  header = JSON.parse(lines[0]);
} catch {
  fail("the first line is not a JSON header");
}
if (header.version !== 2) fail(`asciicast version ${header.version}, expected 2`);
const isSize = (value) => Number.isInteger(value) && value > 0;
if (!isSize(header.width) || !isSize(header.height)) {
  fail("the header has no positive terminal width and height");
}

let last = 0;
for (const [index, line] of lines.slice(1).entries()) {
  let event;
  try {
    event = JSON.parse(line);
  } catch {
    fail(`event ${index + 1} is not JSON`);
  }
  const [time, type, data] = Array.isArray(event) ? event : [];
  if (
    typeof time !== "number" ||
    time < last ||
    typeof type !== "string" ||
    typeof data !== "string"
  ) {
    fail(`event ${index + 1} is not [time, type, data] in time order`);
  }
  last = time;
}

console.log(
  `${file}: asciicast v2, ${header.width}x${header.height}, ${lines.length - 1} events, ${last.toFixed(0)} s`,
);
