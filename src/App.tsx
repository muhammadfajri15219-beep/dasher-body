import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, Star } from 'lucide-react';
import { INITIAL_STARCHAMPS, type StarchampEntry } from './data/lessonData';
import { audioManager } from './utils/audioManager';
import { OpeningStage } from './components/stages/OpeningStage';
import { PhonicsTracingStage } from './components/stages/PhonicsTracingStage';
import { StorySimonStage } from './components/stages/StorySimonStage';
import { PracticeStage } from './components/stages/PracticeStage';
import { ZooHuntStage } from './components/stages/ZooHuntStage';
import { TugOfWarGame } from './components/tugofwar/TugOfWarGame';

type AppStage = 'opening' | 'phonics' | 'story' | 'practice' | 'zoo';

const STAGE_LINKS: { id: AppStage; label: string; duration: string }[] = [
  { id: 'opening', label: 'Opening', duration: '8 min' },
  { id: 'phonics', label: 'Phonics', duration: '12 min' },
  { id: 'story', label: 'Story Time', duration: '8 min' },
  { id: 'practice', label: 'Practice', duration: '10 min' },
  { id: 'zoo', label: 'Zoo & Hunt', duration: '22 min' },
];

export default function App() {
  const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const isAutostart = params?.get('autostart') === '1';
  const startInGame = isAutostart || params?.get('mode') === 'game';

  const [inGame, setInGame] = useState(startInGame);
  const [activeStage, setActiveStage] = useState<AppStage>('opening');
  const [starchamps, setStarchamps] = useState<StarchampEntry[]>(INITIAL_STARCHAMPS);
  const [muted, setMuted] = useState(false);
  const [lastStarNote, setLastStarNote] = useState<string>('Unit 6 Lesson 4 ready');

  useEffect(() => {
    audioManager.preload([
      'greeting_welcome',
      'lesson_intro',
      'vocab_eye',
      'vocab_head',
      'vocab_ear',
      'vocab_mouth',
      'vocab_nose',
      'vocab_hand',
    ]);
  }, []);

  const handleEarnStars = (stars: number, note: string) => {
    setStarchamps((prev) =>
      prev.map((entry) =>
        entry.isCurrentStudent ? { ...entry, stars: entry.stars + stars } : entry
      )
    );
    setLastStarNote(`+${stars} stars: ${note}`);
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    audioManager.setMuted(next);
  };

  const studentStars = starchamps.find((s) => s.isCurrentStudent)?.stars ?? 0;

  if (inGame) {
    return (
      <TugOfWarGame
        autostart={isAutostart}
        onExitToLesson={() => setInGame(false)}
        onEarnStars={handleEarnStars}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveStage('opening')}
            className="text-lg font-bold tracking-tight text-slate-900 font-display whitespace-nowrap shrink-0 text-left"
          >
            Dasher 1 · Unit 6
          </button>

          {/* Zone 2: 5 concise single-line text navigation links */}
          <nav
            aria-label="Lesson stages"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {STAGE_LINKS.map((item) => {
              const active = activeStage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveStage(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-sky-600 text-slate-900 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setInGame(true)}
              className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 rounded-lg hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
            >
              3D Tug of War
            </button>
          </div>
        </div>

        {/* Mobile stage switcher (visible < md) */}
        <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-2 overflow-x-auto">
          {STAGE_LINKS.map((item) => {
            const active = activeStage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveStage(item.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 ${
                  active ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Lesson Hero & Zero-Pill Metadata Strip */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>Unit 6: Body</span>
              <span aria-hidden="true">·</span>
              <span>Lesson 4: Story time!</span>
              <span aria-hidden="true">·</span>
              <span>45 Minutes</span>
              <span aria-hidden="true">·</span>
              <span>Skills: Reading</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              Mum's New Dance — Interactive Lesson
            </h1>
            <p className="text-sm text-slate-600">
              Target language: eye, head, ear, mouth, nose, hand — with pre-recorded native English speaker audio.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <div className="flex items-center gap-2 text-sm text-slate-700">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span className="font-mono-tabular font-bold text-slate-900">{studentStars}</span>
              <span className="text-slate-500">stars</span>
              <span className="text-slate-300" aria-hidden="true">|</span>
              <span className="text-xs text-slate-500 truncate max-w-[200px]">{lastStarNote}</span>
            </div>
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? 'Unmute native speaker audio' : 'Mute native speaker audio'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {muted ? <VolumeX className="w-3.5 h-3.5 text-rose-600" /> : <Volume2 className="w-3.5 h-3.5 text-sky-600" />}
              <span>{muted ? 'Muted' : 'Audio On'}</span>
            </button>
          </div>
        </section>

        {/* Active Lesson Stage Workspace */}
        {activeStage === 'opening' && (
          <OpeningStage
            onEarnStars={handleEarnStars}
            onGoNextStage={() => setActiveStage('phonics')}
          />
        )}
        {activeStage === 'phonics' && (
          <PhonicsTracingStage
            onEarnStars={handleEarnStars}
            onGoNextStage={() => setActiveStage('story')}
          />
        )}
        {activeStage === 'story' && (
          <StorySimonStage
            onEarnStars={handleEarnStars}
            onGoNextStage={() => setActiveStage('practice')}
          />
        )}
        {activeStage === 'practice' && (
          <PracticeStage
            onEarnStars={handleEarnStars}
            onGoNextStage={() => setActiveStage('zoo')}
          />
        )}
        {activeStage === 'zoo' && (
          <ZooHuntStage
            starchamps={starchamps}
            onEarnStars={handleEarnStars}
            onLaunchTugOfWar={() => setInGame(true)}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 px-4 sm:px-6 mt-8">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>Dasher 1 · Unit 6 Lesson 4: Story time! ("Mum's New Dance")</span>
          <button
            type="button"
            onClick={() => setInGame(true)}
            className="font-semibold text-sky-700 hover:underline"
          >
            Launch 3D Real-Life Tug of War Game &rarr;
          </button>
        </div>
      </footer>
    </div>
  );
}
