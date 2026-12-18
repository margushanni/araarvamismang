export function calculateScore(maxNumber, wrongGuesses) {
  const steps = Math.ceil(Math.log2(maxNumber));
  return Math.round(maxNumber * Math.max(0, steps - wrongGuesses) / steps);
}
