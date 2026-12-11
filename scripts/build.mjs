// notes/*.md 파일을 읽어 _site/notes.json 을 만들고, 사이트 파일을 _site 로 복사합니다.
// 외부 패키지 없이 Node 18 이상에서 실행됩니다:  node scripts/build.mjs
import fs from "node:fs";
import path from "node:path";

const NOTES_DIR = "notes";
const OUT = "_site";
const STATIC = ["index.html", "favicon.svg"];

function unquote(v) {
  return v.replace(/^(["'])(.*)\1$/, "$2");
}

function parse(text) {
  const m = /^\s*---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?/.exec(text);
  const meta = {};
  if (m) {
    for (const line of m[1].split(/\r?\n/)) {
      const k = /^(\w+)\s*:\s*(.*)$/.exec(line.trim());
      if (k) meta[k[1].toLowerCase()] = unquote(k[2].trim());
    }
  }
  const tags = (meta.tags || "")
    .replace(/^\[|\]$/g, "")
    .split(",")
    .map((s) => unquote(s.trim()).replace(/^#/, ""))
    .filter(Boolean);
  const body = (m ? text.slice(m[0].length) : text).replace(/^\s+/, "").replace(/\s+$/, "");
  return { meta, tags, body };
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const notes = [];
if (fs.existsSync(NOTES_DIR)) {
  for (const file of fs.readdirSync(NOTES_DIR).sort()) {
    if (!file.endsWith(".md")) continue;
    const id = file.slice(0, -3);
    const { meta, tags, body } = parse(fs.readFileSync(path.join(NOTES_DIR, file), "utf8"));
    const created = meta.created || meta.date || "";
    notes.push({
      id,
      title: meta.title || id,
      category: meta.category || "",
      tags,
      status: ["완료", "이해함"].includes(meta.status) ? "완료" : "정리중",
      source: meta.source || "",
      created,
      updated: meta.updated || created,
      ...(meta.private === "true" ? { private: true } : {}),
      body,
    });
  }
}

let vault = null;
if (fs.existsSync("vault.json")) {
  try { vault = JSON.parse(fs.readFileSync("vault.json", "utf8")); } catch { console.warn("vault.json을 읽지 못했어요"); }
}
let order = null;
if (fs.existsSync("order.json")) {
  try { order = JSON.parse(fs.readFileSync("order.json", "utf8")); } catch { console.warn("order.json을 읽지 못했어요"); }
}
fs.writeFileSync(
  path.join(OUT, "notes.json"),
  JSON.stringify({ generated: new Date().toISOString(), ...(vault ? { vault } : {}), ...(order ? { order } : {}), notes })
);
for (const f of STATIC) {
  if (fs.existsSync(f)) fs.copyFileSync(f, path.join(OUT, f));
}
if (fs.existsSync("images")) fs.cpSync("images", path.join(OUT, "images"), { recursive: true });
console.log(`notes.json: ${notes.length}개 노트`);
