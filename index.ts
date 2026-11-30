import { readFileSync, writeFileSync } from "node:fs";

type PlayerScore = {
  name: string;
  score: number;
};

let savedScores: PlayerScore[] = [];

try {
  const storedScores = readFileSync("skoorid.json", "utf8");
  savedScores = JSON.parse(storedScores) as PlayerScore[];
  if (!Array.isArray(savedScores)) {
    savedScores = [];
  }
} catch {
  savedScores = [];
}

let playAgain = true;

while (playAgain) {
  const playerName = prompt("Mis on sinu nimi?")?.trim() || "Mängija";
  let maxNumber = Number(prompt("Vali suurim võimalik number (2–1000):") || 10);

  while (!Number.isInteger(maxNumber) || maxNumber < 2 || maxNumber > 1000) {
    console.log("Sisesta täisarv vahemikus 2–1000.");
    maxNumber = Number(prompt("Vali suurim võimalik number (2–1000):") || 10);
  }

  const number = Math.floor(Math.random() * maxNumber) + 1;
  let score = 10;

  console.log(`${playerName}, arva ära number vahemikus 1–${maxNumber}!`);

  while (true) {
    const input = prompt("Sisesta number:");

    if (input === null) {
      console.log("Mäng lõpetatud.");
      break;
    }

    const guess = Number(input);

    if (!Number.isInteger(guess) || guess < 1 || guess > maxNumber) {
      console.log(`Sisesta täisarv vahemikus 1–${maxNumber}!`);
    } else if (guess < number) {
      score--;
      console.log("Number on suurem!");
    } else if (guess > number) {
      score--;
      console.log("Number on väiksem!");
    } else {
      console.log("Õige!");
      break;
    }
  }

  console.log(`${playerName}, sinu lõppskoor on ${score} punkti.`);
  const existingPlayerIndex = savedScores.findIndex(
    (player) => player.name.trim().toLowerCase() === playerName.toLowerCase(),
  );

  if (existingPlayerIndex >= 0) {
    if (score > savedScores[existingPlayerIndex].score) {
      savedScores[existingPlayerIndex].score = score;
    }
  } else {
    savedScores.push({ name: playerName, score });
  }

  writeFileSync("skoorid.json", JSON.stringify(savedScores, null, 2), "utf8");
  console.log("Skoor salvestati.");

  console.log("Edetabel:");
  [...savedScores]
    .sort((a, b) => b.score - a.score)
    .forEach((player, index) => {
      console.log(`${index + 1}. ${player.name} — ${player.score} punkti`);
    });

  const replayAnswer = prompt("Kas soovid uuesti mängida? (jah/ei)");
  playAgain = replayAnswer?.trim().toLowerCase() === "jah";
}

console.log("Aitäh mängimast!");
