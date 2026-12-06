// Liste les pages dont publishAt == aujourd'hui (UTC). Code sortie 0 toujours ;
// imprime les routes, une par ligne. Utilisé par publication-programmee.yml.
const fs = require("node:fs"), path = require("node:path");
const matter = require("gray-matter");
const ROOT = path.join(process.cwd(), "content");
const today = new Date().toISOString().slice(0, 10);
const out = [];
function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith(".mdx")) {
      const { data } = matter(fs.readFileSync(p, "utf8"));
      if (data.publishAt === today) out.push(p.replace(ROOT, ""));
    }
  }
}
for (const l of ["en", "fr", "es", "de", "it"]) if (fs.existsSync(path.join(ROOT, l))) walk(path.join(ROOT, l));
console.log(out.join("\n"));
