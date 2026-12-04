import React, { useEffect, useState } from 'react';
import { Volume2, Shuffle, Moon, Search, Trophy, Music, Swords, Square } from 'lucide-react';
import {
  BODY_PART_HUNT_CLUES,
  BODY_PARTS,
  ZOO_ANIMALS,
  type AnimalId,
  type BodyPartId,
  type StarchampEntry,
} from '../../data/lessonData';
import { audioManager } from '../../utils/audioManager';
import { rankStarchamps } from '../../utils/gameLogic';
import { BodyPartIllustration, ZooAnimalIllustration } from '../LessonIllustrations';

interface ZooHuntStageProps {
  starchamps: StarchampEntry[];
  onEarnStars: (stars: number, note: string) => void;
  onLaunchTugOfWar: () => void;
}

export function ZooHuntStage({
  starchamps,
  onEarnStars,
  onLaunchTugOfWar,
}: ZooHuntStageProps) {
  const [selectedAnimalId, setSelectedAnimalId] = useState<AnimalId>('cow');
  const [freezeTimer, setFreezeTimer] = useState<number | null>(null);
  const [foundClues, setFoundClues] = useState<Record<string, BodyPartId>>({});
  const [activeClueIdx, setActiveClueIdx] = useState(0);
  const [goodbyePlaying, setGoodbyePlaying] = useState(false);

  const selectedAnimal = ZOO_ANIMALS.find((a) => a.id === selectedAnimalId)!;
  const rankedChamps = rankStarchamps(starchamps).slice(0, 5);
  const currentClue = BODY_PART_HUNT_CLUES[activeClueIdx];

  useEffect(() => {
    if (freezeTimer === null) return;
    if (freezeTimer <= 0) {
      audioManager.playSfx('correct');
      const t = window.setTimeout(() => setFreezeTimer(null), 900);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => {
      setFreezeTimer((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => window.clearTimeout(t);
  }, [freezeTimer]);

  const handleDrawRandomAnimal = () => {
    const next = ZOO_ANIMALS[Math.floor(Math.random() * ZOO_ANIMALS.length)];
    setSelectedAnimalId(next.id);
    audioManager.playClip(next.audioId);
    onEarnStars(1, `Zoo Animal Show: ${next.name}`);
  };

  const handleStartFreeze = () => {
    audioManager.playClip('zoo_sleep');
    setFreezeTimer(3);
  };

  const handleHuntFind = (partId: BodyPartId) => {
    if (partId === currentClue.hiddenPart) {
      audioManager.playSfx('correct');
      audioManager.playClip(`vocab_${partId}`);
      if (!foundClues[currentClue.id]) {
        setFoundClues((prev) => ({ ...prev, [currentClue.id]: partId }));
        onEarnStars(2, `Found ${partId} in Body Part Hunt`);
      }
      if (activeClueIdx < BODY_PART_HUNT_CLUES.length - 1) {
        setActiveClueIdx((i) => i + 1);
      }
    } else {
      audioManager.playSfx('wrong');
      audioManager.playClip('try_again');
    }
  };

  const handleGoodbyeSong = () => {
    if (goodbyePlaying) {
      audioManager.stopSong();
      setGoodbyePlaying(false);
      return;
    }
    setGoodbyePlaying(true);
    audioManager.playClip('goodbye_line');
    audioManager.playClassroomSong('goodbye', undefined, () => {
      setGoodbyePlaying(false);
    });
  };

  return (
    <div className="space-y-8">
      {/* Course Project Prep: Zoo Animal Show */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-1">
              Course Project Prep · 15 Minutes · Zoo Animal Show
            </p>
            <h2 className="text-xl font-bold text-slate-900">
              Zookeeper Practice & Sleeping Freeze
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => audioManager.playClip('zoo_intro')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Volume2 className="w-3.5 h-3.5 text-sky-600" />
              <span>Project Intro</span>
            </button>
            <button
              type="button"
              onClick={handleDrawRandomAnimal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Draw Animal Card</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 grid grid-cols-5 gap-2.5">
            {ZOO_ANIMALS.map((animal) => {
              const active = animal.id === selectedAnimalId;
              return (
                <button
                  key={animal.id}
                  type="button"
                  onClick={() => {
                    setSelectedAnimalId(animal.id);
                    audioManager.playClip(animal.audioId);
                  }}
                  className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-1.5 ${
                    active
                      ? 'bg-emerald-50 border-emerald-400 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-sky-300'
                  }`}
                >
                  <ZooAnimalIllustration animal={animal.id} className="w-16 h-16" />
                  <span className="text-xs font-bold text-slate-900">{animal.name}</span>
                  <span className="text-[11px] text-slate-500">{animal.soundText}</span>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-4">
              <ZooAnimalIllustration animal={selectedAnimal.id} className="w-20 h-20 shrink-0" />
              <div>
                <p className="text-xs font-mono-tabular text-slate-500">{selectedAnimal.cardCode}</p>
                <p className="text-lg font-bold text-slate-900 font-display leading-snug mt-0.5">
                  "{selectedAnimal.sentence}"
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  Gesture: {selectedAnimal.gesture}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => audioManager.playClip(selectedAnimal.audioId)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
              >
                <Volume2 className="w-4 h-4" />
                <span>Speak Dialogue</span>
              </button>
              <button
                type="button"
                onClick={handleStartFreeze}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-xs font-semibold hover:bg-amber-100"
              >
                <Moon className="w-4 h-4" />
                <span>
                  {freezeTimer === null
                    ? 'Sleeping Freeze (3s)'
                    : freezeTimer > 0
                    ? `Hold Freeze... ${freezeTimer}`
                    : 'Unfreeze!'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Consolidation: Body Part Hunt + Starchamp Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500 mb-1">
                Consolidation · 3 Minutes · Classroom Discovery
              </p>
              <h3 className="text-xl font-bold text-slate-900">Body Part Hunt</h3>
            </div>
            <button
              type="button"
              onClick={() => audioManager.playClip('hunt_intro')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Volume2 className="w-3.5 h-3.5 text-sky-600" />
              <span>Hear Clue</span>
            </button>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-sky-700 flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5" />
                <span>Clue {activeClueIdx + 1} of {BODY_PART_HUNT_CLUES.length} · {currentClue.spotLabel}</span>
              </p>
              <p className="text-base font-bold text-slate-900 mt-1">
                "{currentClue.clueText}"
              </p>
            </div>
            <span className="text-xs font-mono-tabular text-slate-600 shrink-0">
              Found {Object.keys(foundClues).length}/6
            </span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            {BODY_PARTS.map((part) => {
              const alreadyFound = Object.values(foundClues).includes(part.id);
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => handleHuntFind(part.id)}
                  className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center gap-1 ${
                    alreadyFound
                      ? 'bg-emerald-50 border-emerald-300'
                      : 'bg-white border-slate-200 hover:border-sky-400'
                  }`}
                >
                  <BodyPartIllustration part={part.id} className="w-12 h-12" />
                  <span className="text-xs font-semibold text-slate-800">{part.word}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Starchamp Leaderboard + Goodbye Song + 3D Game Launch */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 mb-1">
                Starchamps · Top 5 Winners
              </p>
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                <span>Class Leaderboard</span>
              </h3>
            </div>
          </div>

          <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
            {rankedChamps.map((entry, idx) => (
              <div
                key={entry.id}
                className={`flex items-center justify-between px-4 py-2.5 text-sm ${
                  entry.isCurrentStudent ? 'bg-sky-50 font-semibold text-sky-900' : 'bg-white text-slate-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono-tabular text-xs text-slate-500 w-5">
                    0{idx + 1}
                  </span>
                  <span>{entry.name}</span>
                </div>
                <span className="font-mono-tabular font-bold text-amber-600">
                  {entry.stars} stars
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleGoodbyeSong}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50"
            >
              {goodbyePlaying ? <Square className="w-4 h-4" /> : <Music className="w-4 h-4 text-sky-600" />}
              <span>{goodbyePlaying ? 'Stop Goodbye Song' : 'Play Goodbye Song & Recap'}</span>
            </button>

            <button
              type="button"
              onClick={onLaunchTugOfWar}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-sky-600 text-white text-sm font-bold hover:bg-sky-700"
            >
              <Swords className="w-4 h-4" />
              <span>Play 3D Body Parts Tug of War</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
