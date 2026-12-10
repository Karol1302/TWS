# Instrukcja redaktora (tryb lokalny / Pages CMS)

## Szybki start z wpisem lokalnym

Wpisy znajdują się w `src/content/posts/*.md`, a zdjęcia w `src/assets/posts/`.
Jeśli korzystasz z Pages CMS (`.pages.yml`), administrator zaprasza Cię e-mailem w panelu usługi bez nadawania pełnych uprawnień do repozytorium GitHub.

Docelowo po podpięciu **Sanity CMS** (katalog `sanity/`) redaktorzy będą korzystać z wygodnego panelu WWW z logowaniem e-mailem i masowym wgrywaniem całych galerii zdjęć jednym przeciągnięciem myszy.

## Pola wpisu

- `title` — tytuł aktualności lub wydarzenia.
- `slug` — krótki adres URL (małe litery, cyfry, myślniki, bez polskich znaków).
- `kind` — `aktualnosc` albo `wydarzenie`.
- `published` — `false` oznacza szkic (niewidoczny na stronie), `true` publikuje wpis.
- `featured` — `true` przypina wpis na górze strony głównej i listy aktualności.
- `eventDate`, `eventLocation` — data i miejsce wydarzenia (dla `kind: wydarzenie`).
- `externalUrl`, `redirectEnabled`, `ctaLabel` — opcjonalny link do wydarzenia na Facebooku / zapisów oraz krótkie przekierowanie `/wydarzenia/<slug>/`.
- `facebookPostUrl`, `instagramPostUrl` — opcjonalne linki do postów w mediach społecznościowych.
- `heroImage`, `heroAlt`, `gallery` — zdjęcie główne i galeria (dla zdjęć w galerii `alt` jest opcjonalny).

## Zasady zdjęć (repozytorium Git)

- Formaty: JPG/JPEG, PNG, WebP lub AVIF.
- Maksymalny rozmiar pliku źródłowego w repo: 8 MB oraz 6000 px na dłuższej krawędzi.
- Astro automatycznie generuje lekkie warianty AVIF/WebP podczas budowania.
