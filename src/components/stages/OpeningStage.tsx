import React, { useState } from 'react';
import { Volume2, Music, CheckCircle2, ArrowRight, Square } from 'lucide-react';
import {
  BODY_PARTS,
  CLASSROOM_RULES,
  WARMER_LINE_CHOICE,
  type BodyPartId,
} from '../../data/lessonData';
import { audioManager } from '../../utils/audioManager';
import { BodyPartIllustration } from '../LessonIllustrations';

interface OpeningStageProps {
  onEarnStars: (stars: number, note: string) => void;
  onGoNextStage: () => void;
}

const HELLO_LYRICS = [
  'Hello, hello, how are you?',
  'Wave your hand and smile today!',
  'Hello, hello, stand up tall!',
  'Ready to learn and ready to play!',
];

export function OpeningStage({ onEarnStars, onGoNextStage }: OpeningStageProps) {
  const [songPlaying, setSongPlaying] = useState(false);
  const [activeLyricIdx, setActiveLyricIdx] = useState(0);
  const [checkedRules, setCheckedRules] = useState<string[]>([]);
  const [warmerIdx, setWarmerIdx] = useState(0);
  const [warmerAnswers, setWarmerAnswers] = useState<Record<string, BodyPartId>>({});
  const [warmerFeedback, setWarmerFeedback] = useState<string | null>(null);

  const currentLineChoice = WARMER_LINE_CHOICE[warmerIdx];
  const warmerComplete = Object.keys(warmerAnswers).length === WARMER_LINE_CHOICE.length;

  const handleToggleSong = () => {
    if (songPlaying) {
      audioManager.stopSong();
      setSongPlaying(false);
      return;
    }
    setSongPlaying(true);
    setActiveLyricIdx(0);
    audioManager.playClip('greeting_welcome');
    audioManager.playClassroomSong(
      'hello',
      (beat) => {
        setActiveLyricIdx(Math.floor(beat / 4) % HELLO_LYRICS.length);
      },
      () => {
        setSongPlaying(false);
      }
    );
  };

  const handleRuleListen = (ruleId: string, audioId: string) => {
    audioManager.playClip(audioId);
    if (!checkedRules.includes(ruleId)) {
      setCheckedRules((prev) => [...prev, ruleId]);
      onEarnStars(1, 'Classroom rule reviewed');
    }
  };

  const handleLineChoiceSelect = (picked: BodyPartId) => {
    const isCorrect = picked === currentLineChoice.targetPart;
    if (isCorrect) {
      audioManager.playSfx('correct');
      audioManager.playClip(`vocab_${picked}`);
      const alreadySolved = Boolean(warmerAnswers[currentLineChoice.id]);
      setWarmerAnswers((prev) => ({ ...prev, [currentLineChoice.id]: picked }));
      setWarmerFeedback(`Great match! That is ${currentLineChoice.prompt}.`);
      if (!alreadySolved) {
        onEarnStars(2, `Matched ${currentLineChoice.prompt}`);
      }
    } else {
      audioManager.playSfx('wrong');
      audioManager.playClip('try_again');
      setWarmerFeedback(`Not quite — look closely for "${currentLineChoice.prompt}".`);
    }
  };

  return (
    <div className="space-y-8">
      {/* Greeting & Hello Song */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-sky-700 mb-1">
              Opening · 8 Minutes · Greeting & Hello Song
            </p>
            <h2 className="text-2xl font-bold text-slate-900 mb-3">
              Welcome to Unit 6: Body & Story Time!
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed mb-5">
              Ask students to stand up, wave hello, and sing along together while mimicking the gestures.
            </p>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 mb-5">
              {HELLO_LYRICS.map((line, i) => (
                <p
                  key={line}
                  className={`text-sm transition-colors ${
                    songPlaying && activeLyricIdx === i
                      ? 'font-semibold text-sky-700'
                      : 'text-slate-700'
                  }`}
                >
                  {line}
                </p>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleToggleSong}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 transition-colors"
            >
              {songPlaying ? <Square className="w-4 h-4" /> : <Music className="w-4 h-4" />}
              <span>{songPlaying ? 'Stop Hello Song' : 'Play Hello Song'}</span>
            </button>
            <button
              type="button"
              onClick={() => audioManager.playClip('lesson_intro')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              <Volume2 className="w-4 h-4 text-sky-600" />
              <span>Play Lesson Intro</span>
            </button>
          </div>
        </div>

        {/* Classroom Routine Rules */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-1">Lesson Routine · 1 Minute</p>
            <h3 className="text-xl font-bold text-slate-900 mb-4">Classroom Rules</h3>
            <div className="space-y-3">
              {CLASSROOM_RULES.map((rule) => {
                const done = checkedRules.includes(rule.id);
                return (
                  <button
                    key={rule.id}
                    type="button"
                    onClick={() => handleRuleListen(rule.id, rule.audioId)}
                    className={`w-full text-left p-3.5 rounded-lg border transition-colors flex items-start gap-3 ${
                      done
                        ? 'bg-emerald-50/60 border-emerald-200'
                        : 'bg-slate-50 border-slate-200 hover:border-sky-300'
                    }`}
                  >
                    <Volume2 className={`w-4 h-4 mt-1 shrink-0 ${done ? 'text-emerald-600' : 'text-sky-600'}`} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                        <span>{rule.title}</span>
                        {done && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{rule.text}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Warmer: #1 Line choice U6L4 */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-1">
              Warmer · 4 Minutes · EA App #1 Line Choice U6L4
            </p>
            <h3 className="text-xl font-bold text-slate-900">
              Match the Word to the Body Part
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {WARMER_LINE_CHOICE.map((item, idx) => {
              const solved = Boolean(warmerAnswers[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setWarmerIdx(idx);
                    setWarmerFeedback(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    idx === warmerIdx
                      ? 'bg-sky-600 text-white border-sky-600'
                      : solved
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Item {idx + 1}: {item.prompt}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-4 bg-slate-50 border border-slate-200 rounded-xl p-6 text-center">
            <p className="text-xs font-medium text-slate-500 mb-2">Target Word</p>
            <p className="text-4xl font-bold text-slate-900 font-display mb-4">
              {currentLineChoice.prompt}
            </p>
            <button
              type="button"
              onClick={() => audioManager.playClip(`word_${currentLineChoice.targetPart}`)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-slate-300 text-sm font-medium text-slate-800 hover:bg-slate-100"
            >
              <Volume2 className="w-4 h-4 text-sky-600" />
              <span>Hear Word</span>
            </button>
          </div>

          <div className="md:col-span-8 grid grid-cols-3 gap-4">
            {currentLineChoice.options.map((partId) => {
              const part = BODY_PARTS.find((b) => b.id === partId)!;
              const isSelectedCorrect = warmerAnswers[currentLineChoice.id] === partId;
              return (
                <button
                  key={partId}
                  type="button"
                  onClick={() => handleLineChoiceSelect(partId)}
                  className={`p-4 rounded-xl border text-center transition-all flex flex-col items-center gap-2 ${
                    isSelectedCorrect
                      ? 'bg-emerald-50 border-emerald-400 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-sky-400 hover:-translate-y-0.5'
                  }`}
                >
                  <BodyPartIllustration part={partId} className="w-20 h-20" />
                  <span className="text-sm font-semibold text-slate-800">
                    {isSelectedCorrect ? `${part.word} (Matched)` : 'Tap to Match'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
          <p className="text-sm font-medium text-slate-700" role="status">
            {warmerFeedback ?? `Select the picture that shows "${currentLineChoice.prompt}".`}
          </p>
          <div className="flex items-center gap-3">
            {warmerIdx < WARMER_LINE_CHOICE.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  setWarmerIdx((i) => i + 1);
                  setWarmerFeedback(null);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-800 hover:bg-slate-50"
              >
                <span>Next Word</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onGoNextStage}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
              >
                <span>Continue to Phonics & Tracing</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            {warmerComplete && (
              <span className="text-xs font-semibold text-emerald-700">All 3 warmer items matched</span>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
