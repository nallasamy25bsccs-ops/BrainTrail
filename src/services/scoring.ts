export interface ScoreInput {
  mistakes: number;
  hintsUsed: number;
  seconds: number;
}

export interface ScoreResult {
  score: number;
  stars: 1 | 2 | 3;
  message: string;
}

export function calculateScore({ mistakes, hintsUsed, seconds }: ScoreInput): ScoreResult {
  const accuracyPenalty = Math.min(35, mistakes * 10);
  const hintPenalty = Math.min(25, hintsUsed * 8);
  const timePenalty = Math.min(20, Math.floor(seconds / 45) * 4);
  const score = Math.max(25, 100 - accuracyPenalty - hintPenalty - timePenalty);

  if (score >= 85) {
    return { score, stars: 3, message: 'Awesome thinking! You solved it cleanly.' };
  }
  if (score >= 60) {
    return { score, stars: 2, message: 'Nice work! Your strategy got you through.' };
  }
  return { score, stars: 1, message: 'You finished it! Every puzzle makes you stronger.' };
}
