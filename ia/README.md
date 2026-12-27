# Collegare ChatGPT (quando lo vorrai)

La chiave OpenAI non va mai nei file del sito. La custodisce un Cloudflare Worker.

1. Cambia prima la password demo (repository `feli-jones-contenuti`) e togli il pulsante demo, altrimenti chiunque può consumare il tuo credito.
2. Su OpenAI crea una chiave API e imposta un limite di spesa.
3. Su Cloudflare crea un Worker e incolla `worker.js`.
4. Nelle impostazioni del Worker aggiungi i segreti `OPENAI_API_KEY` e `CODICE` (il codice lo stampa `crea.js`).
5. Scrivi l'indirizzo del Worker in `_data/ia.yml`, alla voce `url`.

I modelli si cambiano con le variabili `MODELLO_TESTO` e `MODELLO_IMMAGINE`. Questo codice non è ancora stato provato con una chiave vera.
