import fs from "node:fs";
import path from "node:path";

const locales = ["en", "de", "ro"];
const messagesDir = path.join(process.cwd(), "messages");

function flattenKeys(obj, prefix = "") {
  const result = {};
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (Array.isArray(value)) {
      result[fullKey] = `array(${value.length})`;
      value.forEach((item, index) => {
        if (item && typeof item === "object") {
          Object.assign(result, flattenKeys(item, `${fullKey}[${index}]`));
        } else {
          result[`${fullKey}[${index}]`] = typeof item;
        }
      });
    } else if (value && typeof value === "object") {
      Object.assign(result, flattenKeys(value, fullKey));
    } else {
      result[fullKey] = value;
    }
  }
  return result;
}

const dicts = {};
for (const locale of locales) {
  const filePath = path.join(messagesDir, `${locale}.json`);
  dicts[locale] = flattenKeys(JSON.parse(fs.readFileSync(filePath, "utf8")));
}

const baseKeys = Object.keys(dicts.en);
let errors = 0;

for (const locale of locales) {
  const keys = Object.keys(dicts[locale]);
  const missing = baseKeys.filter((k) => !(k in dicts[locale]));
  const extra = keys.filter((k) => !(k in dicts.en));
  const empty = keys.filter((k) => typeof dicts[locale][k] === "string" && dicts[locale][k].trim() === "");

  if (missing.length || extra.length || empty.length) {
    errors++;
    console.error(`[${locale}] Translation issues found:`);
    if (missing.length) console.error("  Missing keys:", missing);
    if (extra.length) console.error("  Extra keys:", extra);
    if (empty.length) console.error("  Empty values:", empty);
  } else {
    console.log(`[${locale}] OK — ${keys.length} keys verified, 0 missing, 0 empty.`);
  }
}

if (errors > 0) {
  process.exit(1);
}
