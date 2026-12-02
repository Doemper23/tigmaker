# Cinext – Teljesítési Igazolás (TIG) Generátor & Számlaellenőrző

## Telepítés és használat külső felületen
1. Csomagold ki a ZIP fájlt egy tetszőleges mappába.
2. Az `index.html` egy teljesen önálló, build-lépés nélküli webalkalmazás. Feltölthető közvetlenül **Netlify**, **Vercel**, **GitHub Pages**, **Firebase Hosting** vagy bármilyen statikus webszerver gyökérkönyvtárába.
3. **Google Gemini API kulcs beállítása:**
   - Az alkalmazás jobb felső sarkában található **API kulcs** gombbal bármikor megadhatsz egy saját Google AI Studio API kulcsot (a böngésző helyi tárhelyén menti el), vagy közvetlenül az `index.html` fájlban a `DEFAULT_EMBEDDED_API_KEY` változóba is beírhatod.
4. **Fő funkciók:**
   - Cinext Kft. szerepkör-azonosítás (kiállító vs. befogadó).
   - Magyar Áfa tv. 55. § (eseti) és 58. § (folyamatos / időszakos) teljesítési időpont ellenőrzés.
   - Szerkeszthető Excel (`.xlsx`) generálás dinamikus képletekkel és A4 PDF export.

## Hozzáférés-védelem és élesítés (2026-12-02-től: Cloudflare Pages)
- Élő cím: **https://tig.domapp.link** (a domapp.link indítólapjáról is elérhető).
- Hosting: Cloudflare Pages, `tig` projekt, GitHubhoz kötve: az alapértelmezett ág (`claude/confident-johnson-nse4v4`) minden
  commitja automatikusan élesedik; kimeneti mappa: `public`, nincs build-parancs.
- **Jelszavas kapu:** `functions/_middleware.js` (közös a domapp.link appjaival; forrás: `Doemper23/domapp`, `gate/_middleware.js`).
  Csak jelszó kell; a jelszó a Supabase `public.app_gates` táblájában van (bcrypt, app kulcs: `tig`), és a
  **domapp.link admin menüjében** állítható. 10 hibás próbálkozás után 15 percre lezár. A Pages-projekt környezeti
  változói: `GATE_APP`, `GATE_LABEL`, `GATE_SECRET` (titkos).
- A korábbi Netlify-változat (`netlify/edge-functions/auth.ts`, Basic Auth) már nincs használatban; a Netlify-projekt tartalék.
