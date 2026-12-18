import { calculateScore, calculatePreviousScore } from "./scoring.js";

const GAME_ORIGIN = "https://margushanni.github.io";
const MAX_BODY_BYTES = 1024;

function headers(origin) {
  const result = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Vary": "Origin",
  };
  if (origin === GAME_ORIGIN || origin === "null") {
    result["Access-Control-Allow-Origin"] = origin;
    result["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS";
    result["Access-Control-Allow-Headers"] = "Content-Type";
  }
  return result;
}

function reply(data, status, origin) {
  return new Response(JSON.stringify(data), { status, headers: headers(origin) });
}

export function validateScore(value) {
  if (!value || typeof value.name !== "string" || !Number.isInteger(value.score)) return null;
  const name = value.name.trim().normalize("NFC");
  if (!name || name.length > 30 || /[\u0000-\u001f\u007f]/u.test(name)) return null;
  if (value.score > 10 || value.score < -999999999) return null;
  return { name, key: name.toLowerCase(), score: value.score };
}

export function validateWeightedScore(value, calculate = calculatePreviousScore) {
  if (!value || typeof value.name !== "string") return null;
  const name = value.name.trim().normalize("NFC");
  if (!name || name.length > 30 || /[\u0000-\u001f\u007f]/u.test(name)) return null;
  const { maxNumber, wrongGuesses, score } = value;
  if (!Number.isInteger(maxNumber) || maxNumber < 2 || maxNumber > 1000 ||
      !Number.isInteger(wrongGuesses) || wrongGuesses < 0 || wrongGuesses > 1000000 ||
      !Number.isInteger(score) || score !== calculate(maxNumber, wrongGuesses)) return null;
  return { name, key: name.toLowerCase(), score, maxNumber, wrongGuesses };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    const weighted = url.pathname === "/scores-v2";
    const difficultyWeighted = url.pathname === "/scores-v3";
    if (url.pathname !== "/scores" && !weighted && !difficultyWeighted) return reply({ service: "Äraarvamismängu edetabel" }, 200, origin);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: headers(origin) });
    }
    try {
      if (request.method === "GET") {
        if (difficultyWeighted) {
          const rows = await env.DB.prepare(
            "SELECT name, score, max_number AS maxNumber, wrong_guesses AS wrongGuesses FROM scores_v3 ORDER BY score DESC, name_key ASC LIMIT 10000"
          ).all();
          return reply(rows.results, 200, origin);
        }
        if (weighted) {
          const rows = await env.DB.prepare(
            "SELECT name, score, max_number AS maxNumber, wrong_guesses AS wrongGuesses FROM scores_v2 ORDER BY score DESC, name_key ASC LIMIT 10000"
          ).all();
          return reply(rows.results, 200, origin);
        }
        const rows = await env.DB.prepare("SELECT name, score FROM scores ORDER BY score DESC, name_key ASC LIMIT 10000").all();
        return reply(rows.results, 200, origin);
      }
      if (request.method !== "POST") return reply({ error: "Meetod pole lubatud." }, 405, origin);
      if (origin && origin !== GAME_ORIGIN && origin !== "null") {
        return reply({ error: "Päritolu pole lubatud." }, 403, origin);
      }
      if (!request.headers.get("Content-Type")?.toLowerCase().startsWith("application/json")) {
        return reply({ error: "Oodatud on JSON." }, 415, origin);
      }
      const reader = request.body?.getReader();
      if (!reader) return reply({ error: "Tulemus puudub." }, 400, origin);
      let size = 0;
      const chunks = [];
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > MAX_BODY_BYTES) {
          await reader.cancel();
          return reply({ error: "Päring on liiga suur." }, 413, origin);
        }
        chunks.push(value);
      }
      const bytes = new Uint8Array(size);
      let offset = 0;
      for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
      let value;
      try { value = JSON.parse(new TextDecoder().decode(bytes)); }
      catch { return reply({ error: "Vigane tulemus." }, 400, origin); }
      if (weighted || difficultyWeighted) {
        if (difficultyWeighted) {
          const entry = validateWeightedScore(value, calculateScore);
          if (!entry) return reply({ error: "Vigane nimi või skoor." }, 400, origin);
          await env.DB.prepare(
            "INSERT INTO scores_v3 (name_key, name, score, max_number, wrong_guesses) VALUES (?, ?, ?, ?, ?) " +
            "ON CONFLICT(name_key) DO UPDATE SET score = excluded.score, max_number = excluded.max_number, " +
            "wrong_guesses = excluded.wrong_guesses WHERE excluded.score > scores_v3.score"
          ).bind(entry.key, entry.name, entry.score, entry.maxNumber, entry.wrongGuesses).run();
          return reply({ ok: true }, 200, origin);
        }
        const entry = validateWeightedScore(value);
        if (!entry) return reply({ error: "Vigane nimi või skoor." }, 400, origin);
        await env.DB.prepare(
          "INSERT INTO scores_v2 (name_key, name, score, max_number, wrong_guesses) VALUES (?, ?, ?, ?, ?) " +
          "ON CONFLICT(name_key) DO UPDATE SET score = excluded.score, max_number = excluded.max_number, " +
          "wrong_guesses = excluded.wrong_guesses WHERE excluded.score > scores_v2.score"
        ).bind(entry.key, entry.name, entry.score, entry.maxNumber, entry.wrongGuesses).run();
        return reply({ ok: true }, 200, origin);
      }
      const entry = validateScore(value);
      if (!entry) return reply({ error: "Vigane nimi või skoor." }, 400, origin);
      await env.DB.prepare(
        "INSERT INTO scores (name_key, name, score) VALUES (?, ?, ?) " +
        "ON CONFLICT(name_key) DO UPDATE SET score = MAX(scores.score, excluded.score)"
      ).bind(entry.key, entry.name, entry.score).run();
      return reply({ ok: true }, 200, origin);
    } catch {
      return reply({ error: "Tulemuste teenus pole praegu saadaval." }, 503, origin);
    }
  },
};
