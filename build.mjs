// Sestaví web do složky dist/ z content/site.json a šablon v src/. Bez závislostí: node build.mjs
import fs from "node:fs";
import path from "node:path";

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(ROOT, "dist");
const site = JSON.parse(fs.readFileSync(path.join(ROOT, "content/site.json"), "utf8"));

const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const get = (obj, key) => key.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);
const nbsp = (t) => esc(t).replace(/ ([aikosuvzAIKOSUVZ]) /g, " $1&nbsp;"); // jednopísmenné předložky na konci řádku
const img = (p) => String(p || "").replace(/^\/+/, "");
const kc = (n) => Number(n).toLocaleString("cs-CZ").replace(/ /g, " ") + " Kč";
if (!site.site_url.endsWith("/")) site.site_url += "/";

// barvy brázd podle brand manuálu
const COLORS = {
  okr: { acc: "#C9974A", swatch: "#C9974A" },
  ruze: { acc: "#C47C6C", swatch: "#C47C6C" },
  vinova: { acc: "#741A2C", swatch: "#741A2C" },
  rezerva: { acc: "#C9974A", swatch: "#5E1323" }
};

// cesty k obrázkům (CMS je může uložit s lomítkem na začátku)
for (const k of ["hero", "lineup", "feature", "visit"]) if (site[k]?.image) site[k].image = img(site[k].image);
for (const p of site.year.panels) p.image = img(p.image);

const wines = site.wines.filter((w) => w.available !== false).map((w, i) => {
  const c = COLORS[w.color] || COLORS.vinova;
  const id = String(w.id || w.name).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "vino-" + i;
  return { id, name: w.name, sub: w.sub, year: String(w.year), price: Number(w.price), kind: w.kind === "red" ? "red" : "white", acc: c.acc, swatch: c.swatch, photo: img(w.photo), label: w.label ? img(w.label) : "" };
});
const byId = Object.fromEntries(wines.map((w) => [w.id, w]));
const labelFirst = (wines.find((w) => w.id === "frankovka" && w.label) || wines.find((w) => w.label) || {});
const feat = byId[site.feature.wine_id] || wines[0];

const config = {
  free_from: Number(site.shop.free_from) || 6,
  ship_courier: Number(site.shop.ship_courier) || 0,
  hotspots: !!site.lineup.hotspots,
  label_first: labelFirst.id || "",
  formspree: String(site.orders.formspree_id || "").trim(),
  email: site.orders.email,
  done_text: site.orders.done_text,
  wines
};

const v = site.visit;
const place = v.map_query || [v.street, v.area].filter(Boolean).join(" ");
const mapUrl = "https://www.openstreetmap.org/search?query=" + encodeURIComponent(place);
const mapLabel = v.street ? "Najít cestu" : "Ukázat okolí";
const addressHtml = [v.street, v.area].filter(Boolean).map(esc).join(", ");
const daysRe = /^(pondělí|úterý|středa|čtvrtek|pátek|sobota|neděle)/i;

const raw = {
  config_json: JSON.stringify(config).replace(/</g, "\\u003c"),
  facts_html: site.hero.facts.map((f) => `<div><b>${esc(f.value)}</b><span>${esc(f.label)}</span></div>`).join(""),
  shop_notes_html: site.shop.notes.map((n) => `<span>${nbsp(n)}</span>`).join(""),
  label_first_src: esc(labelFirst.label || ""),
  label_first_alt: esc(labelFirst.name ? `Etiketa Úhor ${labelFirst.name} ${labelFirst.year}` : ""),
  label_notes_html: site.label_section.notes.map((n) => `\n        <div><b>${esc(n.value)}</b><p><strong>${nbsp(n.strong)}</strong> ${nbsp(n.text)}</p></div>`).join("") + "\n      ",
  statement_html: nbsp(site.statement.text).replace(/\*([^*]+)\*/g, "<em>$1</em>"),
  feature_id: esc(feat.id),
  feature_price: esc(kc(feat.price)),
  feature_color: feat.acc === "#C47C6C" ? "var(--uhor-ruze)" : feat.acc === "#C9974A" ? "#9a7032" : "var(--uhor-vinova)",
  year_html: site.year.panels.map((p, i, all) => {
    const theme = [["var(--uhor-pisek)", "var(--uhor-sklep)"], ["var(--uhor-sklep)", "var(--uhor-pergamen)"], ["var(--uhor-pisek)", "var(--uhor-sklep)"], ["var(--uhor-vinova)", "var(--uhor-pergamen)"]][i % 4];
    const n = String(i + 1).padStart(2, "0") + " / " + String(all.length).padStart(2, "0");
    return `      <article class="uh-panel" style="--pc: ${theme[0]}; --pt: ${theme[1]}">
        <div class="uh-panel__text"><div><p class="over">${n}</p><p class="uh-panel__month">${esc(p.month)}</p></div><div><h3>${nbsp(p.title)}</h3><p>${nbsp(p.text)}</p></div></div>
        <div class="uh-panel__pic"><img src="${esc(p.image)}" alt="${esc(p.image_alt)}" loading="lazy"></div>
      </article>`;
  }).join("\n"),
  address_html: addressHtml,
  map_url: esc(mapUrl),
  map_label: mapLabel,
  visit_rows_html: v.rows.map((r) => `\n        <div><span>${esc(r.label)}</span><span>${esc(r.value)}</span></div>`).join("") + "\n      ",
  hours_short_html: v.rows.filter((r) => daysRe.test(r.label)).map((r) => `${esc(r.label)} ${esc(r.value)}`).join("<br>"),
  year_now: String(new Date().getFullYear()),
  credits_html: (() => { try { return fs.readFileSync(path.join(ROOT, "src/credits.txt"), "utf8").trim().split("\n").map(esc).join(" "); } catch { return ""; } })(),
  operator_id_html: site.operator.id_number ? `, IČO ${esc(site.operator.id_number)}` : "",
  jsonld: JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Winery",
    name: site.name,
    url: site.site_url,
    image: site.site_url + "assets/share.jpg",
    description: site.seo.description,
    address: { "@type": "PostalAddress", ...(v.street ? { streetAddress: v.street } : {}), addressRegion: v.area, addressCountry: "CZ" },
    makesOffer: wines.map((w) => ({ "@type": "Offer", price: w.price, priceCurrency: "CZK", itemOffered: { "@type": "Product", name: `${w.name} ${w.year}`, image: site.site_url + w.photo } }))
  }).replace(/</g, "\\u003c"),
  analytics: (() => { const gc = String(site.analytics.goatcounter_code || "").trim(); return gc ? `<script data-goatcounter="https://${esc(gc)}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>` : ""; })()
};

function render(file) {
  const tpl = fs.readFileSync(path.join(ROOT, "src", file), "utf8");
  return tpl
    .replace(/\{\{\{\s*([\w.]+)\s*\}\}\}/g, (_, k) => { if (!(k in raw)) throw new Error("Neznámé pole {{{" + k + "}}} v " + file); return raw[k]; })
    .replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, k) => { const val = get(site, k); if (val === undefined) throw new Error("Chybí pole " + k + " v content/site.json"); return /url|image/.test(k) ? esc(val) : nbsp(val); });
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.cpSync(path.join(ROOT, "assets"), path.join(OUT, "assets"), { recursive: true });
fs.writeFileSync(path.join(OUT, "index.html"), render("index.template.html"));
fs.writeFileSync(path.join(OUT, "zasady-ochrany-osobnich-udaju.html"), render("privacy.template.html"));
fs.writeFileSync(path.join(OUT, "404.html"), `<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Stránka nenalezena – ${esc(site.name)}</title><style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:16px;background:#F5EEE1;color:#2B1A1D;font:300 18px/1.5 system-ui,sans-serif;text-align:center;padding:24px}h1{font:600 40px/1.1 Georgia,serif;color:#741A2C}a{color:#741A2C}</style></head><body><h1>Tahle stránka tu není.</h1><p><a href="${esc(site.site_url)}">Zpět na ${esc(site.name)}</a></p></body></html>`);
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${esc(site.site_url)}</loc><lastmod>${today}</lastmod></url>\n  <url><loc>${esc(site.site_url)}zasady-ochrany-osobnich-udaju.html</loc><lastmod>${today}</lastmod></url>\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${site.site_url}sitemap.xml\n`);
fs.writeFileSync(path.join(OUT, ".nojekyll"), "");
console.log("Hotovo: dist/ (" + fs.readdirSync(OUT).join(", ") + ")");
