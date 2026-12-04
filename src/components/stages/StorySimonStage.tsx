import React, { useEffect, useState } from 'react';
import { Volume2, Play, Pause, ChevronLeft, ChevronRight, ArrowRight, ShieldAlert, Hand } from 'lucide-react';
import {
  MUMS_NEW_DANCE_PAGES,
  SIMON_SAYS_ROUNDS,
  BODY_PARTS,
  type BodyPartId,
} from '../../data/lessonData';
import { audioManager } from '../../utils/audioManager';
import { evaluateSimonSays } from '../../utils/gameLogic';
import { BodyPartIllustration, StoryDanceScene } from '../LessonIllustrations';

interface StorySimonStageProps {
  onEarnStars: (stars: number, note: string) => void;
  onGoNextStage: () => void;
}

export function StorySimonStage({ onEarnStars, onGoNextStage }: StorySimonStageProps) {
  // Simon Says state
  const [simonIdx, setSimonIdx] = useState(0);
  const [simonResult, setSimonResult] = useState<{ correct: boolean; message: string } | null>(null);
  const [simonScore, setSimonScore] = useState(0);

  // Story state
  const [storyPageIdx, setStoryPageIdx] = useState(0);
  const [autoReading, setAutoReading] = useState(false);
  const [actionActive, setActionActive] = useState(false);
  const [pickedStoryParts, setPickedStoryParts] = useState<BodyPartId[]>([]);

  const currentSimon = SIMON_SAYS_ROUNDS[simonIdx];
  const currentPage = MUMS_NEW_DANCE_PAGES[storyPageIdx];

  useEffect(() => {
    return () => {
      audioManager.stopVoice();
    };
  }, []);

  const handleSimonDecision = (userDidAction: boolean) => {
    const isCorrect = evaluateSimonSays(currentSimon.isSimonSays, userDidAction);
    if (isCorrect) {
      audioManager.playSfx('correct');
      audioManager.playClip('cheer_3');
      if (!simonResult?.correct) {
        setSimonScore((s) => s + 1);
        onEarnStars(2, `Simon Says round ${simonIdx + 1}`);
      }
      setSimonResult({ correct: true, message: currentSimon.explanation });
    } else {
      audioManager.playSfx('wrong');
      audioManager.playClip('try_again');
      setSimonResult({ correct: false, message: currentSimon.explanation });
    }
  };

  const handlePlayStoryPage = (idx: number) => {
    setStoryPageIdx(idx);
    setActionActive(true);
    audioManager.playClip(MUMS_NEW_DANCE_PAGES[idx].audioId, () => {
      setActionActive(false);
    });
  };

  const handleToggleAutoRead = () => {
    if (autoReading) {
      setAutoReading(false);
      audioManager.stopVoice();
      setActionActive(false);
      return;
    }
    setAutoReading(true);
    const readFrom = (idx: number) => {
      if (idx >= MUMS_NEW_DANCE_PAGES.length) {
        setAutoReading(false);
        setActionActive(false);
        audioManager.playClip('story_ask');
        return;
      }
      setStoryPageIdx(idx);
      setActionActive(true);
      audioManager.playClip(MUMS_NEW_DANCE_PAGES[idx].audioId, () => {
        setActionActive(false);
        setTimeout(() => {
          readFrom(idx + 1);
        }, 450);
      });
    };
    readFrom(0);
  };

  const handleStoryPartCheck = (partId: BodyPartId) => {
    const usedInStory: BodyPartId[] = ['head', 'ear', 'nose', 'mouth'];
    if (usedInStory.includes(partId)) {
      audioManager.playSfx('correct');
      audioManager.playClip(`word_${partId}`);
      if (!pickedStoryParts.includes(partId)) {
        setPickedStoryParts((prev) => [...prev, partId]);
        onEarnStars(1, `Identified ${partId} in Mum's New Dance`);
      }
    } else {
      audioManager.playSfx('wrong');
      audioManager.playClip('try_again');
    }
  };

  return (
    <div className="space-y-8">
      {/* Part A: Simon Says */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-1">
              Presentation · 4 Minutes · Listening Check
            </p>
            <h2 className="text-xl font-bold text-slate-900">
              Simon Says with Body Parts
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono-tabular text-slate-600">
              Round {simonIdx + 1} / {SIMON_SAYS_ROUNDS.length} · Score {simonScore}
            </span>
            <button
              type="button"
              onClick={() => audioManager.playClip('simon_intro')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Volume2 className="w-3.5 h-3.5 text-sky-600" />
              <span>Rules Audio</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row items-center gap-5">
            <BodyPartIllustration part={currentSimon.targetPart} className="w-24 h-24 shrink-0" />
            <div className="space-y-3 text-center sm:text-left">
              <p className="text-xl font-bold text-slate-900 font-display">
                "{currentSimon.commandText}"
              </p>
              <button
                type="button"
                onClick={() => audioManager.playClip(currentSimon.audioId)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700"
              >
                <Volume2 className="w-4 h-4" />
                <span>Play Command Audio</span>
              </button>
            </div>
          </div>

          <div className="md:col-span-5 space-y-3">
            <p className="text-xs font-medium text-slate-500">
              Only do the action if Simon says!
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleSimonDecision(true)}
                className="p-4 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-900 font-semibold text-sm hover:bg-emerald-100 flex flex-col items-center gap-2"
              >
                <Hand className="w-5 h-5 text-emerald-700" />
                <span>Do Action!</span>
              </button>
              <button
                type="button"
                onClick={() => handleSimonDecision(false)}
                className="p-4 rounded-xl border border-rose-300 bg-rose-50 text-rose-900 font-semibold text-sm hover:bg-rose-100 flex flex-col items-center gap-2"
              >
                <ShieldAlert className="w-5 h-5 text-rose-700" />
                <span>Freeze! Trap!</span>
              </button>
            </div>

            {simonResult && (
              <div
                className={`p-3 rounded-lg text-xs font-semibold border ${
                  simonResult.correct
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}
              >
                {simonResult.message}
              </div>
            )}

            <div className="flex justify-between pt-1">
              <button
                type="button"
                onClick={() => {
                  setSimonIdx((i) => (i - 1 + SIMON_SAYS_ROUNDS.length) % SIMON_SAYS_ROUNDS.length);
                  setSimonResult(null);
                }}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Previous Round
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = (simonIdx + 1) % SIMON_SAYS_ROUNDS.length;
                  setSimonIdx(next);
                  setSimonResult(null);
                  audioManager.playClip(SIMON_SAYS_ROUNDS[next].audioId);
                }}
                className="text-xs font-semibold text-sky-700 hover:text-sky-900"
              >
                Next Command &rarr;
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Part B: Graded Reader Story - Mum's New Dance */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-1">
              Media · 4 Minutes · Graded Reader Story
            </p>
            <h2 className="text-2xl font-bold text-slate-900">
              Mum's New Dance
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => audioManager.playClip('story_title')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Volume2 className="w-3.5 h-3.5 text-sky-600" />
              <span>Story Intro</span>
            </button>
            <button
              type="button"
              onClick={handleToggleAutoRead}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700"
            >
              {autoReading ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{autoReading ? 'Pause Story' : 'Read Entire Story'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7">
            <StoryDanceScene pageNumber={currentPage.pageNumber} activeAction={actionActive} />
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
              <p className="text-xs font-mono-tabular text-slate-500">
                Page {currentPage.pageNumber} of {MUMS_NEW_DANCE_PAGES.length}
              </p>
              <p className="text-2xl font-bold text-slate-900 font-display leading-snug">
                "{currentPage.text}"
              </p>
              <p className="text-sm font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                Action cue: {currentPage.actionCue}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={storyPageIdx === 0}
                onClick={() => handlePlayStoryPage(storyPageIdx - 1)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev</span>
              </button>

              <button
                type="button"
                onClick={() => handlePlayStoryPage(storyPageIdx)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
              >
                <Volume2 className="w-4 h-4" />
                <span>Read Page</span>
              </button>

              <button
                type="button"
                disabled={storyPageIdx === MUMS_NEW_DANCE_PAGES.length - 1}
                onClick={() => handlePlayStoryPage(storyPageIdx + 1)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Comprehension Check */}
        <div className="pt-5 border-t border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-slate-900">
              Story Check: What body parts did Mum use in her dance? ({pickedStoryParts.length}/4)
            </p>
            <p className="text-xs text-slate-500">
              Tap the 4 body parts Mum used (head, ear, nose, mouth).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {BODY_PARTS.map((part) => {
              const found = pickedStoryParts.includes(part.id);
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => handleStoryPartCheck(part.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                    found
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-700 border-slate-300 hover:border-sky-400'
                  }`}
                >
                  {part.word}
                </button>
              );
            })}
            <button
              type="button"
              onClick={onGoNextStage}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700 ml-2"
            >
              <span>Go to Practice</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
