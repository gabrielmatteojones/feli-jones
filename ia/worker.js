// Cloudflare Worker: tiene la chiave OpenAI fuori dal sito.
// Segreti: OPENAI_API_KEY, CODICE (lo stampa crea.js). Variabili: ORIGINE, MODELLO_TESTO, MODELLO_IMMAGINE.
export default {
  async fetch(req, env) {
    const cors = {"Access-Control-Allow-Origin": env.ORIGINE || "https://gabrielmatteojones.github.io", "Access-Control-Allow-Headers": "authorization,content-type", "Access-Control-Allow-Methods": "POST,OPTIONS"};
    const risposta = (o, status = 200) => new Response(JSON.stringify(o), {status, headers: {...cors, "Content-Type": "application/json"}});
    if (req.method === "OPTIONS") return new Response(null, {headers: cors});
    if (req.method !== "POST") return risposta({errore: "Non trovato"}, 404);
    if (!env.CODICE || req.headers.get("authorization") !== "Bearer " + env.CODICE) return risposta({errore: "Accesso negato"}, 401);
    let richiesta;
    try { richiesta = String((await req.json()).richiesta || "").slice(0, 600).trim(); } catch { richiesta = ""; }
    if (!richiesta) return risposta({errore: "Richiesta vuota"}, 400);
    const openai = async (percorso, corpo) => {
      const r = await fetch("https://api.openai.com/v1/" + percorso, {method: "POST", headers: {Authorization: "Bearer " + env.OPENAI_API_KEY, "Content-Type": "application/json"}, body: JSON.stringify(corpo)});
      if (!r.ok) throw new Error("OpenAI " + r.status);
      return r.json();
    };
    try {
      if (new URL(req.url).pathname.endsWith("/immagine")) {
        const j = await openai("images/generations", {model: env.MODELLO_IMMAGINE || "gpt-image-2.5-flare", size: "1536x1024", quality: "medium", output_format: "jpeg",
          prompt: "Illustrazione per bambini, piatta e colorata, con decorazioni, senza testo e senza persone reali. Soggetto: " + richiesta});
        return risposta({b64: j.data[0].b64_json});
      }
      const j = await openai("responses", {model: env.MODELLO_TESTO || "gpt-6-luna", store: false, text: {format: {type: "json_object"}},
        instructions: "Sei un educatore esperto per scuole, associazioni e parrocchie. Scrivi in italiano attività adatte a minori, sicure e inclusive. Non chiedere e non inventare nomi di persone. Rispondi in JSON con: titolo; testo (senza markdown né emoji, sezioni con titoletti in MAIUSCOLO: MATERIALI, SVOLGIMENTO a passi numerati, PER TUTTI, ATTENZIONI); tema (uno tra festa, natura, mare, spazio, pirati).",
        input: "Richiesta in JSON: " + richiesta});
      const testo = (j.output || []).flatMap(o => o.content || []).filter(c => c.type === "output_text").map(c => c.text).join("");
      return risposta(JSON.parse(testo));
    } catch (e) {
      return risposta({errore: "Generazione non riuscita"}, 502);
    }
  }
};
