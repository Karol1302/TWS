# Zasady dalszego rozwoju

## Kierunek wizualny

Zachowuj charakter beskidzkiej kroniki terenowej: jasna paleta papieru i lnu (`#f5f0e6` / `#fbf8f2`) z głęboką jodłową zielenią (`#1f3327`), brązem skóry siodła (`#6b3e26`) i miedzianym akcentem (`#b64926`), typografia Cormorant Garamond i Plus Jakarta Sans, subtelne poziomice SVG, pieczęć stowarzyszenia i proporczyk przy przypiętych wpisach.

## Nawigacja

- Brak przycisku „Menu” / hamburgera na urządzeniach mobilnych i desktopie.
- Nagłówek górny zawiera wyłącznie znak stowarzyszenia oraz 3–4 krótkie skróty (`Aktualności`, `O nas`, `Wsparcie` i na desktopie `Kontakt`); głębsza nawigacja wynika z sekcji strony głównej i stopki.

## Architektura

- Czyste Astro jako domyślny wybór — bez Reacta i bez ciężkich frameworków po stronie klienta.
- Małe skrypty klienckie (mapa grzbietów 2D `TerrainMap.astro`, lightbox galerii, filtr aktualności, kopiowanie numeru rachunku) wyłącznie jako lekki vanilla JS w komponentach `.astro`.
- Sekcja terenu pozostaje prosta i czysta w 2D (ewentualna siatka 3D dopiero po osobnym zatwierdzeniu).
- Kody QR na stronie `/wsparcie/` generowane są lokalnie podczas budowania do natywnego `<svg>` przez `src/lib/qr.ts` (`qrcode`) bez `set:html` i bez zewnętrznych zapytań.
- Aktualności i wydarzenia działają lokalnie przez kolekcję `src/content/posts` (z opcją późniejszego podpięcia Sanity CMS z katalogu `sanity/`).
- Zewnętrzne linki muszą przechodzić walidację protokołu (`http://` / `https://`) i mieć `rel="noopener noreferrer"` przy `target="_blank"`.
- Polityka CSP w `astro.config.mjs` (`security.csp`) musi pozostawać włączona bez `'unsafe-inline'` w `script-src`.

## Treść i media

- Nie wymyślaj faktów, danych, rachunków ani dokumentów. Dane tymczasowe na stronie `/wsparcie/` i `/kontakt/` muszą być wyraźnie oznaczone jako demonstracyjne; braki zapisuj w `CONTENT_TODO.md`, a pomysły w `POMYSLY.md`.
- Każdy obraz wymaga `alt` (dla dużych galerii dopuszczalny opis automatyczny z tytułu artykułu).
- Limit źródła wpisu w repo: 8 MB i 6000 px. Nie commituj wygenerowanych wariantów z `dist`.
- Surowy HTML/MDX bez `rehype-sanitize` jest zabroniony.

## Jakość

Przed zakończeniem zmiany uruchom `npm run check`, `npm run format:check`, `npm audit --omit=dev --audit-level=high` oraz sprawdź `npm run dev`. Zmiany UI sprawdzaj na mobile (390 px) i desktopie (1440 px) oraz weryfikuj konsolę przeglądarki pod kątem błędów CSP.
