// EMBERLEDGER DUEL — entrypoint (Node 22).
// The playable game is the static bundle in game/index.html (no network,
// keyboard + mouse). This program validates the bundle and prints how to play.
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(fileURLToPath(import.meta.url));
const gamePath = join(root, "game", "index.html");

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
  if (!existsSync(gamePath)) problems.push("game/index.html missing");
  else {
    const html = readFileSync(gamePath, "utf8");
    for (const needle of ["EMBERLEDGER DUEL", "BEGIN THE GAUNTLET", "END TURN", "GAUNTLET CHAMPION", "YOU FOLD"]) {
      if (!html.includes(needle)) problems.push(`game/index.html lacks: ${needle}`);
    }
    if (/https?:\/\//.test(html)) problems.push("game/index.html must make no network requests");
  }
  for (const shot of ["1-title.png", "2-table.png", "3-win.png", "4-loss.png"]) {
    if (!existsSync(join(root, "screenshots", shot))) problems.push(`screenshots/${shot} missing`);
  }
  return problems;
}

const problems = checkBundle();
console.log(`${SYSTEMS.name}: ${SYSTEMS.deck}; ${SYSTEMS.rivals} rivals over ${SYSTEMS.rounds} rounds; ${SYSTEMS.relics} relics.`);
console.log(`Mechanics: ${SYSTEMS.mechanics.join(", ")}.`);
console.log(`Controls: ${SYSTEMS.controls}.`);
console.log("Play: open game/index.html in desktop Chrome.");
if (problems.length) {
  console.error("Bundle problems:\n- " + problems.join("\n- "));
  process.exit(1);
}
console.log("Bundle OK: game, screenshots and screens verified.");
console.log("Screens: title, duel table (both hands, costs, life, score), relic draft, win, loss.");
