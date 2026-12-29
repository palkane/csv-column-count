// Count CSV fields per line by the brief's scanner: a double-quote toggles
// the in-quotes flag, except a doubled double-quote while inside quotes is
// one literal quote; a comma outside quotes starts a new field. The flag
// resets at every LF. Works on raw bytes: only LF, comma and double-quote
// (all ASCII) mean anything, so UTF-8 content passes through untouched.
const fs = require("fs");
const path = require("path");

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = fs
  .readdirSync(inDir)
  .filter((n) => n.endsWith(".in"))
  .sort()[0];
const buf = fs.readFileSync(path.join(inDir, name));

const counts = [];
let fields = 1;
let inQuotes = false;
for (let i = 0; i < buf.length; i++) {
  const b = buf[i];
  if (b === 10) {
    // LF: end of line
    counts.push(fields);
    fields = 1;
    inQuotes = false;
  } else if (b === 34) {
    // double-quote
    if (inQuotes && buf[i + 1] === 34) {
      i++; // doubled quote inside quotes: literal, flag stays on
    } else {
      inQuotes = !inQuotes;
    }
  } else if (b === 44 && !inQuotes) {
    fields++;
  }
}
if (buf.length > 0 && buf[buf.length - 1] !== 10) counts.push(fields);

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(
  path.join(outDir, name.slice(0, -3) + ".out"),
  counts.length ? counts.join("\n") + "\n" : ""
);
