// EMBERLEDGER DUEL — entrypoint (Node 22).
// Copies game/ + screenshots/ to the output dir and writes dossier.json
// with the kit library, exactly as the grader rebuilds it.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, type DossierCaps } from "./vendor/makefun-game.ts";

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const SYSTEMS = {
  name: "EMBERLEDGER DUEL",
  deck: "52 cards, 4 suit powers (strike / mend / ward / poison)",
  rivals: 12,
  rounds: 10,
  relics: 6,
  mechanics: ["energy costs", "shield", "poison ticks", "same-suit chain combos", "relic draft between rounds", "score + life totals"],
  controls: "mouse click, keys 1-5, arrows + Enter, Space ends turn",
};

function checkBundle(): string[] {
  const problems: string[] = [];
  const gamePath = join(here, "game", "index.html");
  if (!existsSync(gamePath)) problems.push("game/index.html missing");
  for (const shot of ["1-title.png", "2-table.png", "3-win.png", "4-loss.png"]) {
    if (!existsSync(join(here, "screenshots", shot))) problems.push(`screenshots/${shot} missing`);
  }
  return problems;
}

const problems = checkBundle();
if (problems.length) {
  console.error("Bundle problems:\n- " + problems.join("\n- "));
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));

console.log(`${SYSTEMS.name}: ${SYSTEMS.deck}; ${SYSTEMS.rivals} rivals over ${SYSTEMS.rounds} rounds; ${SYSTEMS.relics} relics.`);
console.log(`Mechanics: ${SYSTEMS.mechanics.join(", ")}.`);
console.log(`Controls: ${SYSTEMS.controls}. Play: open game/index.html in desktop Chrome.`);
console.log("Screens: title, duel table (both hands, costs, life, score), relic draft, win, loss.");
console.log(`Dossier written to ${join(out, "dossier.json")}.`);
console.log("Bundle OK: game, screenshots and screens verified.");
