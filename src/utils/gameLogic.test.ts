import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyPullDelta,
  calculatePullForce,
  checkTugWinner,
  evaluateLookAndCircle,
  evaluateSimonSays,
  rankStarchamps,
  selectNextQuestion,
  TUG_WIN_THRESHOLD,
  validateWordJumble,
} from './gameLogic';
import { TUG_OF_WAR_QUESTIONS, INITIAL_STARCHAMPS } from '../data/lessonData';

test('calculatePullForce rewards speed and streak on correct answers and returns 0 when wrong', () => {
  assert.equal(calculatePullForce(1500, 0, false), 0);
  assert.equal(calculatePullForce(1800, 0, true), 30); // 22 + 8 speed bonus
  assert.equal(calculatePullForce(3500, 2, true), 32); // 22 + 4 + 6
  assert.equal(calculatePullForce(9000, 10, true), 34); // 22 + 0 + 12 capped
});

test('applyPullDelta moves rope toward blue (-X) or red (+X) and clamps at win threshold', () => {
  assert.equal(applyPullDelta({ currentPosition: 0, team: 'blue', force: 25 }), -25);
  assert.equal(applyPullDelta({ currentPosition: -85, team: 'blue', force: 30 }), -TUG_WIN_THRESHOLD);
  assert.equal(applyPullDelta({ currentPosition: 80, team: 'red', force: 35 }), TUG_WIN_THRESHOLD);
});

test('checkTugWinner triggers only at +/-100 threshold', () => {
  assert.equal(checkTugWinner(-99), null);
  assert.equal(checkTugWinner(99), null);
  assert.equal(checkTugWinner(-100), 'blue');
  assert.equal(checkTugWinner(100), 'red');
});

test('validateWordJumble detects incomplete, wrong, and exact words', () => {
  assert.deepEqual(validateWordJumble(['m', 'o'], 'mouth'), { isComplete: false, isCorrect: false });
  assert.deepEqual(validateWordJumble(['m', 'u', 'o', 't', 'h'], 'mouth'), { isComplete: true, isCorrect: false });
  assert.deepEqual(validateWordJumble(['M', 'o', 'u', 't', 'h'], 'mouth'), { isComplete: true, isCorrect: true });
});

test('evaluateSimonSays and evaluateLookAndCircle enforce listening traps and workbook keys', () => {
  assert.equal(evaluateSimonSays(true, true), true);
  assert.equal(evaluateSimonSays(false, false), true);
  assert.equal(evaluateSimonSays(false, true), false);

  assert.equal(evaluateLookAndCircle(false, false), true); // Eye labeled "Nose" -> No
  assert.equal(evaluateLookAndCircle(true, true), true);   // Hand labeled "Hand" -> Yes
  assert.equal(evaluateLookAndCircle(false, true), false);
});

test('rankStarchamps sorts descending by stars', () => {
  const ranked = rankStarchamps(INITIAL_STARCHAMPS);
  assert.equal(ranked[0].name, 'Mia');
  assert.ok(ranked[0].stars >= ranked[1].stars);
});

test('selectNextQuestion avoids repeats until bank exhausts', () => {
  const first = selectNextQuestion(TUG_OF_WAR_QUESTIONS, [], 0);
  const second = selectNextQuestion(TUG_OF_WAR_QUESTIONS, [first.id], 0);
  assert.notEqual(first.id, second.id);
});
