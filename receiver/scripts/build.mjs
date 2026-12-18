import { cp, mkdir, rm, readFile, writeFile } from "node:fs/promises";

await rm("dist", { recursive: true, force: true });
await mkdir("dist/server", { recursive: true });
await mkdir("dist/.openai", { recursive: true });
const worker = await readFile("worker/index.js", "utf8");
const scoring = await readFile("worker/scoring.js", "utf8");
await writeFile("dist/server/index.js", worker.replace(
  'import { calculateScore, calculatePreviousScore } from "./scoring.js";',
  scoring.replaceAll("export function", "function")
));
await cp(".openai/hosting.json", "dist/.openai/hosting.json");
await cp("drizzle", "dist/drizzle", { recursive: true });
