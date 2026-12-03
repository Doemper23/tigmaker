# Cinext – Teljesítési Igazolás (TIG) Generátor & Számlaellenőrző

## Telepítés és használat külső felületen
1. Csomagold ki a ZIP fájlt egy tetszőleges mappába.
2. Az `index.html` egy teljesen önálló, build-lépés nélküli webalkalmazás. Feltölthető közvetlenül **Netlify**, **Vercel**, **GitHub Pages**, **Firebase Hosting** vagy bármilyen statikus webszerver gyökérkönyvtárába.
3. **Claude (Anthropic) API kulcs:** a számlafeldolgozás a `functions/api/extract.js` Cloudflare Pages Function-ön keresztül hívja a Claude-ot
   (`claude-opus-5-5`, strukturált JSON kimenet). A kulcs **csak szerveroldalon** van: a Pages-projekt `ANTHROPIC_API_KEY` titkos
   környezeti változója (Settings → Variables and Secrets → Secret). A böngészőben már nincs kulcs-megadás. A végpontot a jelszavas kapu védi.
4. **Fő funkciók:**
   - Számla vagy Cinext megrendelőlap (PDF/kép) feltöltése: a megrendelőlapból a TIG adatai (megrendelő, tárgy, azonosító, tételek, teljesítés = rendezvény időpontja) közvetlenül kitöltődnek, dátumellenőrzés nélkül.
   - Cinext Kft. szerepkör-azonosítás (kiállító vs. befogadó).
   - Magyar Áfa tv. 55. § (eseti) és 58. § (folyamatos / időszakos) teljesítési időpont ellenőrzés.
   - Szerkeszthető Excel (`.xlsx`) generálás dinamikus képletekkel és A4 PDF export (vektoros, kijelölhető szöveggel, beágyazott Liberation Sans betűtípussal: `public/fonts`).
   - Exportált fájlnév: `Cegnev_tig_ÉÉÉÉHHNN.pdf|xlsx` (a cégnév a nem Cinext fél, ékezet és írásjel nélkül; a dátum a teljesítés időpontja).

## Hozzáférés-védelem és élesítés (2026-12-02-től: Cloudflare Pages)
- Élő cím: **https://tig.domapp.link** (a domapp.link indítólapjáról is elérhető).
- Hosting: Cloudflare Pages, `tig` projekt, GitHubhoz kötve: az alapértelmezett ág (`claude/confident-johnson-nse4v4`) minden
  commitja automatikusan élesedik; kimeneti mappa: `public`, nincs build-parancs.
- **Jelszavas kapu:** `functions/_middleware.js` (közös a domapp.link appjaival; forrás: `Doemper23/domapp`, `gate/_middleware.js`).
  Csak jelszó kell; a jelszó a Supabase `public.app_gates` táblájában van (bcrypt, app kulcs: `tig`), és a
  **domapp.link admin menüjében** állítható. 10 hibás próbálkozás után 15 percre lezár. A Pages-projekt környezeti
  változói: `GATE_APP`, `GATE_LABEL`, `GATE_SECRET` (titkos).
- A korábbi Netlify-változat (`netlify/edge-functions/auth.ts`, Basic Auth) már nincs használatban; a Netlify-projekt tartalék.
