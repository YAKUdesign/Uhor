# Úhor – web vinařství s e-shopem

Vinařství Úhor je **fiktivní značka**, ukázkový web studia YAKU design. Vzhled podle brand manuálu Úhor. Fotografie jsou z Unsplash (licence Unsplash), etikety a jejich vložení na láhve jsou vlastní návrh, písma Cormorant Garamond a Outfit (OFL) jsou součástí webu, animace knihovnou GSAP (zdarma i pro komerční použití).

Web: https://yakudesign.github.io/uhor/

## Jak web funguje

- `content/site.json` – veškerý obsah: vína a ceny, doprava, texty, otevírací doba, fotky, nastavení objednávek a statistik.
- `src/` – šablony stránek, `assets/` – písma, logo, fotky láhví a etiket, styly a animace.
- `build.mjs` – z obsahu a šablon sestaví hotový web do `dist/` (Node 22, žádné balíčky).
- `.github/workflows/deploy.yml` – po každé změně web sestaví a nasadí na GitHub Pages.
- `.pages.yml` – nastavení administrace Pages CMS.

## Administrace (pro majitele)

1. Otevřete https://app.pagescms.org a přihlaste se účtem GitHub.
2. Poprvé povolte aplikaci Pages CMS přístup k repozitáři `uhor`.
3. V sekci **Obsah webu** upravíte vína (název, ročník, cenu, fotku láhve a etiketu), dopravu, texty, otevírací dobu i fotky. Víno skryjete vypnutím *Zobrazit v e-shopu*.
4. Klikněte na **Save**. Za 1 až 2 minuty je změna na webu.

Fotka láhve má být na výšku v poměru 1 : 2 na tmavém pozadí (barva Sklep #2B1A1D), etiketa v poměru 3 : 4.

## Objednávky z e-shopu

Dokud je v *E-mail pro objednávky* adresa končící na `.example`, e-shop běží v ukázkovém režimu a objednávky nikam neposílá.

Aby objednávky chodily do schránky:

1. Založte účet na https://formspree.io (zdarma do 50 zpráv měsíčně) a vytvořte formulář.
2. Zkopírujte jeho ID (část adresy za `/f/`, např. `xyzabcd`) a vložte ho v administraci do pole *Formspree ID formuláře*.
3. Bez Formspree stačí skutečný e-mail: zákazníkovi se pak otevře e-mail s vyplněnou objednávkou.

Platba kartou online zatím jen zaznamená volbu zákazníka. Pro skutečnou platební bránu (např. Comgate, GoPay, Stripe) je potřeba smlouva s poskytovatelem.

## Statistiky návštěvnosti (bez cookies)

1. Založte zdarma účet na https://www.goatcounter.com, kód si zvolte např. `uhor`.
2. Vložte kód do pole *GoatCounter kód* a uložte.

## Vlastní doména

1. U registrátora nastavte pro doménu CNAME záznam `www` → `yakudesign.github.io`.
2. V repozitáři: Settings → Pages → Custom domain, vyplňte `www.vasedomena.cz` a zapněte *Enforce HTTPS*.
3. V administraci změňte *Adresu webu* na `https://www.vasedomena.cz/`.

## Před předáním skutečnému vinařství

- Vyplnit provozovatele a IČO, skutečnou adresu sklepa, e-mail a ceny.
- Vyměnit ukázkové fotky láhví za fotky skutečných lahví a upravit `src/credits.txt`.
- Doplnit obchodní podmínky, poučení o odstoupení od smlouvy a reklamační řád (povinné pro e-shop).
- Prodej alkoholu: ověření věku při předání zajistit u dopravce.
- Nechat zásady ochrany osobních údajů zkontrolovat podle skutečného provozu.

## Lokální náhled

```bash
node build.mjs
npx serve dist
```
