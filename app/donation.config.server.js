import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const defaults = {
  koFi: "https://ko-fi.com/mikhailangelus",
  trakteer: "https://trakteer.id/mikhailangelus",
};

export function getDonationLinks() {
  try {
    const raw = readFileSync(resolve(process.cwd(), "public", "donation-links.json"), "utf8");
    const parsed = JSON.parse(raw);
    return {
      koFi: String(parsed.koFi || defaults.koFi),
      trakteer: String(parsed.trakteer || defaults.trakteer),
    };
  } catch {
    return defaults;
  }
}
