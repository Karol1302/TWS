# Materiały do uzupełnienia przed publikacją docelową

## Treści i dane stowarzyszenia

- Oficjalny opis działalności, historii, składu władz i danych rejestrowych (KRS / ewidencja, NIP) na stronę „O nas” oraz „Wsparcie”.
- Zweryfikowany publiczny e-mail i telefon w `src/lib/site.ts` (obecnie demonstracyjne: `kontakt@tradycjawsiodle.pl` oraz `+48 000 000 000`).
- Docelowe linki do profili **Facebook** i **Instagram** w `src/lib/site.ts` (`socialLinks`).
- Docelowe numery rachunków bankowych, tytuły przelewów i ładunki QR w `src/lib/site.ts` (`supportChannels`, `supportTaxDemo`) — obecne dane i kody QR są demonstracyjne.
- Zweryfikowane pliki dokumentów (statut, regulaminy, sprawozdania) na stronę „Dokumenty”.

## Wpisy i zdjęcia

- Wpisy startowe w `src/content/posts/` oraz grafiki w `src/assets/` są materiałami poglądowymi prototypu — przed publikacją produkcyjną warto zastąpić je prawdziwymi relacjami, wydarzeniami i fotografiami stowarzyszenia.
- Wpisy przykładowe używają placeholderowego linku `https://www.facebook.com/` dla demonstracji przekierowań wydarzeń i linków społecznościowych.

## Domena i CMS

- Opcjonalnie własna domena (`public/CNAME` + `SITE_URL`).
- Docelowe podpięcie konta **Sanity CMS** według instrukcji w `sanity/README.md` (lub zaproszenie redaktorów w Pages CMS).
