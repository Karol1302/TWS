# Tradycja w Siodle

Statyczna strona stowarzyszenia **Tradycja w Siodle** (Jawornica, Beskid Mały).

## Stos technologiczny

- **Astro** — statyczny generator stron, galeria z lightboxem, RSS i CSP
- **Sanity CMS** — schematy i konfiguracja panelu treści w katalogu `sanity/` (opcjonalne obok lokalnych wpisów Markdown)

## Uruchomienie lokalne

```bash
npm install
npm run dev
```

Podgląd działa domyślnie pod `http://localhost:4321`.

## Weryfikacja

```bash
npm run check
npm run format:check
```

## Wdrożenie (GitHub Pages)

Workflow `.github/workflows/deploy-pages.yml` buduje projekt i publikuje katalog `dist` po wypchnięciu zmian na gałąź `main` (**Settings → Pages → Source: GitHub Actions**).
