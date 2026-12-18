import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { calculateScore } from "../receiver/worker/scoring.js";

test("a round awards weighted points and submits them", async () => {
  const elements = new Map();
  function element(id) {
    if (!elements.has(id)) elements.set(id, {
      value: "", textContent: "", listeners: {},
      classList: { add() {}, remove() {}, toggle() {} },
      addEventListener(type, handler) { this.listeners[type] = handler; },
      focus() {}, replaceChildren() {}, append() {}, setCustomValidity() {}, reportValidity() {},
    });
    return elements.get(id);
  }
  const posts = [];
  const math = Object.create(Math);
  math.random = () => 0.5;
  const context = vm.createContext({
    calculateScore, Math: math,
    document: { querySelector: element, createElement: () => element(Symbol()) },
    window: { addEventListener() {} }, setInterval() {},
    localStorage: { getItem() { return null; }, setItem() {} },
    async fetch(url, options) {
      if (options?.method === "POST") posts.push(JSON.parse(options.body));
      return { ok: true, async json() { return []; } };
    },
  });
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const script = html.slice(html.indexOf('<script type="module">') + '<script type="module">'.length, html.indexOf("</script>"))
    .replace('import { calculateScore } from "./receiver/worker/scoring.js";', "");
  vm.runInContext(script, context);
  vm.runInContext('beginGame("Alice", 1000)', context);
  assert.equal(element("#current-score").textContent, 0);
  element("#guess-input").value = "1";
  element("#guess-form").listeners.submit({ preventDefault() {} });
  assert.equal(element("#possible-score").textContent, 900);
  element("#guess-input").value = "501";
  element("#guess-form").listeners.submit({ preventDefault() {} });
  assert.equal(element("#current-score").textContent, 900);
  assert.deepEqual(posts, [{ name: "Alice", score: 900, maxNumber: 1000, wrongGuesses: 1, scoringVersion: 3 }]);
  await new Promise((resolve) => setImmediate(resolve));
});
