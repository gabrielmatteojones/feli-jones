# Feli Jones

Sito Jekyll per GitHub Pages con due aree:

- `/` sito pubblico: presentazione e accesso
- `/app/` portale riservato: si apre con la password, poi il dispositivo la ricorda

I contenuti del portale sono cifrati in `assets/contenuti.enc.json`.
Testi in chiaro e istruzioni per aggiornarli: repository privato `feli-jones-contenuti`.

## Attivare GitHub Pages
Settings, Pages, "Deploy from a branch", `main`, `/ (root)`.
Con un account GitHub gratuito il repository deve prima essere pubblico (Settings, General, Change visibility).

## Limiti dell'accesso
La password è unica per tutta l'équipe. Per togliere l'accesso a qualcuno va cambiata e va sostituito anche `sale.txt` (nei contenuti).
