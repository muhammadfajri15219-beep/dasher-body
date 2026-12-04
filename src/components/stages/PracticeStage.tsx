import React, { useState } from 'react';
import { Volume2, RotateCcw, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import {
  WORD_JUMBLE_ITEMS,
  LOOK_AND_CIRCLE_ITEMS,
} from '../../data/lessonData';
import { audioManager } from '../../utils/audioManager';
import { evaluateLookAndCircle, validateWordJumble } from '../../utils/gameLogic';
import { BodyPartIllustration } from '../LessonIllustrations';

interface PracticeStageProps {
  onEarnStars: (stars: number, note: string) => void;
  onGoNextStage: () => void;
}

export function PracticeStage({ onEarnStars, onGoNextStage }: PracticeStageProps) {
  // Word Jumble state
  const [jumbleIdx, setJumbleIdx] = useState(0);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [solvedJumbles, setSolvedJumbles] = useState<string[]>([]);
  const [jumbleFeedback, setJumbleFeedback] = useState<string | null>(null);

  // Look and Circle state
  const [circleAnswers, setCircleAnswers] = useState<Record<string, { choiceYes: boolean; correct: boolean }>>({});

  const currentJumble = WORD_JUMBLE_ITEMS[jumbleIdx];
  const selectedLetters = pickedIndices.map((idx) => currentJumble.scrambled[idx]);

  const handlePickLetter = (tileIdx: number) => {
    if (pickedIndices.includes(tileIdx)) return;
    audioManager.playSfx('click');
    const nextIndices = [...pickedIndices, tileIdx];
    setPickedIndices(nextIndices);

    const nextLetters = nextIndices.map((i) => currentJumble.scrambled[i]);
    const check = validateWordJumble(nextLetters, currentJumble.targetWord);

    if (check.isComplete) {
      if (check.isCorrect) {
        audioManager.playSfx('correct');
        audioManager.playClip(currentJumble.audioId);
        setJumbleFeedback(`Correct! You spelled "${currentJumble.targetWord}".`);
        if (!solvedJumbles.includes(currentJumble.id)) {
          setSolvedJumbles((prev) => [...prev, currentJumble.id]);
          onEarnStars(2, `Word Jumble: ${currentJumble.targetWord}`);
        }
      } else {
        audioManager.playSfx('wrong');
        audioManager.playClip('try_again');
        setJumbleFeedback('Not quite in order — tap Reset Letters and try again!');
      }
    }
  };

  const handleResetJumble = () => {
    setPickedIndices([]);
    setJumbleFeedback(null);
  };

  const handleSelectJumbleItem = (idx: number) => {
    setJumbleIdx(idx);
    setPickedIndices([]);
    setJumbleFeedback(null);
  };

  const handleLookAndCircle = (itemId: string, isMatch: boolean, choiceYes: boolean) => {
    const correct = evaluateLookAndCircle(isMatch, choiceYes);
    const alreadyCorrect = circleAnswers[itemId]?.correct;
    setCircleAnswers((prev) => ({
      ...prev,
      [itemId]: { choiceYes, correct },
    }));

    if (correct) {
      audioManager.playSfx('correct');
      audioManager.playClip('cheer_1');
      if (!alreadyCorrect) {
        onEarnStars(2, `Workbook Look & Circle item ${itemId}`);
      }
    } else {
      audioManager.playSfx('wrong');
      audioManager.playClip('try_again');
    }
  };

  return (
    <div className="space-y-8">
      {/* EA APP #2 Word Jumble U6L4 */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-1">
              Practice · 4 Minutes · EA App #2 Word Jumble U6L4
            </p>
            <h2 className="text-xl font-bold text-slate-900">
              Unscramble the Body Part Words
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {WORD_JUMBLE_ITEMS.map((item, idx) => {
              const solved = solvedJumbles.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectJumbleItem(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    idx === jumbleIdx
                      ? 'bg-sky-600 text-white border-sky-600'
                      : solved
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  #{idx + 1} {solved ? item.targetWord : 'Word'}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-4 bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col items-center text-center gap-3">
            <BodyPartIllustration part={currentJumble.partId} className="w-24 h-24" />
            <button
              type="button"
              onClick={() => audioManager.playClip(currentJumble.audioId)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-100"
            >
              <Volume2 className="w-4 h-4 text-sky-600" />
              <span>Hear Word Hint</span>
            </button>
          </div>

          <div className="md:col-span-8 space-y-5">
            {/* Answer slots */}
            <div>
              <p className="text-xs font-medium text-slate-500 mb-2">Your Spelling</p>
              <div className="flex flex-wrap gap-2.5">
                {currentJumble.targetWord.split('').map((_, slotIdx) => {
                  const ch = selectedLetters[slotIdx] ?? '';
                  return (
                    <div
                      key={slotIdx}
                      className={`w-12 h-14 rounded-xl border-2 flex items-center justify-center text-2xl font-bold font-display ${
                        ch
                          ? 'border-sky-500 bg-sky-50 text-sky-900'
                          : 'border-dashed border-slate-300 bg-slate-50 text-slate-400'
                      }`}
                    >
                      {ch}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Scrambled letter buttons */}
            <div>
              <p className="text-xs font-medium text-slate-500 mb-2">Tap Letters in Order</p>
              <div className="flex flex-wrap gap-2.5">
                {currentJumble.scrambled.map((letter, tileIdx) => {
                  const used = pickedIndices.includes(tileIdx);
                  return (
                    <button
                      key={`${currentJumble.id}-${tileIdx}`}
                      type="button"
                      disabled={used}
                      onClick={() => handlePickLetter(tileIdx)}
                      className={`w-12 h-12 rounded-xl border text-xl font-bold font-display transition-all ${
                        used
                          ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-not-allowed'
                          : 'bg-white border-slate-300 text-slate-900 hover:border-sky-500 hover:bg-sky-50 shadow-sm'
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <p className="text-sm font-medium text-slate-700" role="status">
                {jumbleFeedback ?? 'Tap the scrambled letters to spell the body part.'}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetJumble}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Letters</span>
                </button>
                {jumbleIdx < WORD_JUMBLE_ITEMS.length - 1 && (
                  <button
                    type="button"
                    onClick={() => handleSelectJumbleItem(jumbleIdx + 1)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                  >
                    <span>Next Word</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Workbook: Look and Circle */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-1">
              Workbook · 6 Minutes · Look and Circle
            </p>
            <h3 className="text-xl font-bold text-slate-900">
              Does the Picture Match the Word?
            </h3>
          </div>
          <span className="text-xs font-mono-tabular text-slate-600">
            Correct: {Object.values(circleAnswers).filter((a) => a.correct).length} / {LOOK_AND_CIRCLE_ITEMS.length}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LOOK_AND_CIRCLE_ITEMS.map((item, idx) => {
            const ans = circleAnswers[item.id];
            return (
              <div
                key={item.id}
                className={`p-4 rounded-xl border transition-colors ${
                  ans?.correct
                    ? 'bg-emerald-50/50 border-emerald-300'
                    : ans && !ans.correct
                    ? 'bg-rose-50/50 border-rose-300'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <BodyPartIllustration part={item.picturePart} className="w-16 h-16 shrink-0" />
                    <div>
                      <p className="text-xs text-slate-500 font-mono-tabular">Row {idx + 1}</p>
                      <p className="text-2xl font-bold text-slate-900 font-display">
                        {item.displayedWord}
                      </p>
                      <button
                        type="button"
                        onClick={() => audioManager.playClip(`word_${item.displayedWord.toLowerCase()}`)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:underline mt-0.5"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Hear "{item.displayedWord}"</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleLookAndCircle(item.id, item.isMatch, true)}
                      className={`px-4 py-2 rounded-lg text-sm font-bold border transition-colors ${
                        ans?.choiceYes === true
                          ? ans.correct
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-rose-600 text-white border-rose-600'
                          : 'bg-white text-slate-800 border-slate-300 hover:border-sky-400'
                      }`}
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLookAndCircle(item.id, item.isMatch, false)}
                      className={`px-4 py-2 rounded-lg text-sm font-bold border transition-colors ${
                        ans?.choiceYes === false
                          ? ans.correct
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-rose-600 text-white border-rose-600'
                          : 'bg-white text-slate-800 border-slate-300 hover:border-sky-400'
                      }`}
                    >
                      No
                    </button>
                  </div>
                </div>

                {ans && (
                  <p
                    className={`mt-3 text-xs font-semibold flex items-center gap-1.5 ${
                      ans.correct ? 'text-emerald-800' : 'text-rose-800'
                    }`}
                  >
                    {ans.correct ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 shrink-0" />
                    )}
                    <span>{ans.correct ? item.correctionNote : 'Look closely at the picture and try again!'}</span>
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onGoNextStage}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
          >
            <span>Continue to Zoo Animal Show & Hunt</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
