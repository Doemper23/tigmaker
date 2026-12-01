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

## Hozzáférés-védelem (Netlify)
Az oldalt a `netlify/edge-functions/auth.ts` edge function HTTP Basic Auth-tal védi.
A felhasználónév és a jelszó a Netlify környezeti változóiból jön: `SITE_USER` (alapérték: `cinext`) és `SITE_PASSWORD`.
Ha a `SITE_PASSWORD` nincs beállítva, az oldal 503-at ad (fail closed). Változó módosítása után új deploy kell.

## Élesítés
- URL: https://tig.domapp.link (Netlify projekt: `cinext-tig-generator`)
- DNS: Cloudflare, nem proxyzott CNAME → `cinext-tig-generator.netlify.app`
