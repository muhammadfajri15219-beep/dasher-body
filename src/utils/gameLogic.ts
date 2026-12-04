import type { StarchampEntry, TugQuestion } from '../data/lessonData';

export const TUG_WIN_THRESHOLD = 100;

export interface PullInput {
  currentPosition: number; // -100 (Team Blue wins) to +100 (Team Red wins)
  team: 'blue' | 'red';
  force: number;
}

export function calculatePullForce(responseTimeMs: number, streak: number, isCorrect: boolean): number {
  if (!isCorrect) return 0;
  const clampedMs = Math.max(400, Math.min(12000, responseTimeMs));
  const speedBonus = clampedMs <= 2500 ? 8 : clampedMs <= 5000 ? 4 : 0;
  const streakBonus = Math.min(streak, 4) * 3;
  return 22 + speedBonus + streakBonus;
}

export function applyPullDelta({ currentPosition, team, force }: PullInput): number {
  const safeForce = Math.max(0, force);
  const delta = team === 'blue' ? -safeForce : safeForce;
  return Math.max(-TUG_WIN_THRESHOLD, Math.min(TUG_WIN_THRESHOLD, currentPosition + delta));
}

export function checkTugWinner(position: number): 'blue' | 'red' | null {
  if (position <= -TUG_WIN_THRESHOLD) return 'blue';
  if (position >= TUG_WIN_THRESHOLD) return 'red';
  return null;
}

export function validateWordJumble(selectedLetters: string[], targetWord: string): {
  isComplete: boolean;
  isCorrect: boolean;
} {
  const guess = selectedLetters.join('').toLowerCase();
  const target = targetWord.toLowerCase();
  if (guess.length < target.length) {
    return { isComplete: false, isCorrect: false };
  }
  return { isComplete: true, isCorrect: guess === target };
}

export function evaluateSimonSays(isSimonSays: boolean, userDidAction: boolean): boolean {
  return isSimonSays === userDidAction;
}

export function evaluateLookAndCircle(isMatch: boolean, userChoiceYes: boolean): boolean {
  return isMatch === userChoiceYes;
}

export function rankStarchamps(entries: StarchampEntry[]): StarchampEntry[] {
  return [...entries].sort((a, b) => b.stars - a.stars || a.name.localeCompare(b.name));
}

export function selectNextQuestion(
  bank: TugQuestion[],
  usedIds: string[],
  seedIndex: number
): TugQuestion {
  const remaining = bank.filter((q) => !usedIds.includes(q.id));
  const pool = remaining.length > 0 ? remaining : bank;
  return pool[Math.abs(seedIndex) % pool.length];
}
