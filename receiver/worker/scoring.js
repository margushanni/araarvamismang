export function calculateScore(maxNumber, wrongGuesses) {
  const difficulty = Math.log(maxNumber) / Math.log(1000);
  return Math.round(1000 * difficulty * Math.pow(0.9, wrongGuesses));
}

export function calculatePreviousScore(maxNumber, wrongGuesses) {
  const steps = Math.ceil(Math.log2(maxNumber));
  return Math.round(maxNumber * Math.max(0, steps - wrongGuesses) / steps);
}
