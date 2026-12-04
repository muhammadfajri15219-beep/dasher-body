import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Pause,
  Play,
  RotateCcw,
  Camera,
  ArrowLeft,
  Trophy,
  Users,
  Bot,
} from 'lucide-react';
import {
  TUG_OF_WAR_QUESTIONS,
  type TugQuestion,
} from '../../data/lessonData';
import { audioManager } from '../../utils/audioManager';
import {
  applyPullDelta,
  calculatePullForce,
  checkTugWinner,
  selectNextQuestion,
  TUG_WIN_THRESHOLD,
} from '../../utils/gameLogic';
import { BodyPartIllustration, ZooAnimalIllustration } from '../LessonIllustrations';
import {
  createTugArena,
  type ArenaController,
  type CameraPreset,
  type GameVisualState,
} from './arenaScene';

interface TugOfWarGameProps {
  autostart: boolean;
  onExitToLesson: () => void;
  onEarnStars: (stars: number, note: string) => void;
}

type PlayMode = '1p' | '2p';

export function TugOfWarGame({
  autostart,
  onExitToLesson,
  onEarnStars,
}: TugOfWarGameProps) {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const arenaRef = useRef<ArenaController | null>(null);

  const [gameState, setGameState] = useState<GameVisualState>(autostart ? 'playing' : 'title');
  const [playMode, setPlayMode] = useState<PlayMode>('1p');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('broadcast');
  const [muted, setMuted] = useState(audioManager.isMuted());

  const [ropePos, setRopePos] = useState(0); // -100 (Blue wins) to +100 (Red wins)
  const [activeTeamTurn, setActiveTeamTurn] = useState<'blue' | 'red'>('blue');
  const [blueScore, setBlueScore] = useState(0);
  const [redScore, setRedScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [winner, setWinner] = useState<'blue' | 'red' | null>(null);
  const [usedIds, setUsedIds] = useState<string[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<TugQuestion>(() =>
    selectNextQuestion(TUG_OF_WAR_QUESTIONS, [], 0)
  );
  const [feedbackBanner, setFeedbackBanner] = useState<{
    text: string;
    tone: 'blue' | 'red' | 'neutral';
  } | null>(null);

  const questionStartTimeRef = useRef<number>(Date.now());
  const ropePosRef = useRef<number>(0);
  const gameStateRef = useRef<GameVisualState>(gameState);

  useEffect(() => {
    ropePosRef.current = ropePos;
    arenaRef.current?.setRopeTarget(ropePos);
  }, [ropePos]);

  useEffect(() => {
    gameStateRef.current = gameState;
    document.body.dataset.state = gameState;
    arenaRef.current?.setGameState(gameState, winner);
  }, [gameState, winner]);

  useEffect(() => {
    return () => {
      delete document.body.dataset.state;
    };
  }, []);

  // Mount Three.js scene once
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;
    const ctrl = createTugArena(mount);
    arenaRef.current = ctrl;
    ctrl.setGameState(gameStateRef.current, null);
    return () => {
      ctrl.dispose();
      arenaRef.current = null;
    };
  }, []);

  // Preload quiz audio clips
  useEffect(() => {
    audioManager.preload([
      'tug_intro',
      'tug_win_a',
      'tug_win_b',
      'cheer_1',
      'cheer_2',
      'try_again',
      'q_listen_eye',
      'q_listen_head',
      'q_listen_ear',
      'q_listen_mouth',
      'q_listen_nose',
      'q_listen_hand',
    ]);
  }, []);

  const loadNextQuestion = useCallback(
    (alreadyUsed: string[], seed: number, nextTeam: 'blue' | 'red') => {
      const nextQ = selectNextQuestion(TUG_OF_WAR_QUESTIONS, alreadyUsed, seed);
      setCurrentQuestion(nextQ);
      setActiveTeamTurn(nextTeam);
      questionStartTimeRef.current = Date.now();
      if (nextQ.audioId) {
        window.setTimeout(() => {
          if (gameStateRef.current === 'playing') {
            audioManager.playClip(nextQ.audioId!);
          }
        }, 350);
      }
    },
    []
  );

  const startMatch = useCallback(
    (selectedMode?: PlayMode) => {
      if (selectedMode) setPlayMode(selectedMode);
      (document.activeElement as HTMLElement | null)?.blur();
      audioManager.playSfx('whistle');
      setRopePos(0);
      ropePosRef.current = 0;
      setBlueScore(0);
      setRedScore(0);
      setStreak(0);
      setQuestionsAnswered(0);
      setCorrectCount(0);
      setWinner(null);
      setUsedIds([]);
      setFeedbackBanner({
        text: 'Pull starts now! Answer fast for a Power Pull!',
        tone: 'neutral',
      });
      setGameState('playing');
      const firstQ = selectNextQuestion(TUG_OF_WAR_QUESTIONS, [], Math.floor(Math.random() * 6));
      setCurrentQuestion(firstQ);
      setActiveTeamTurn('blue');
      questionStartTimeRef.current = Date.now();
      if (firstQ.audioId) {
        window.setTimeout(() => audioManager.playClip(firstQ.audioId!), 450);
      }
    },
    []
  );

  // Computer AI periodic resistance in 1P mode
  useEffect(() => {
    if (gameState !== 'playing' || playMode !== '1p') return;
    const timer = window.setInterval(() => {
      if (gameStateRef.current !== 'playing') return;
      const aiPull = 8; // Steady tug from Red Team
      const nextPos = applyPullDelta({
        currentPosition: ropePosRef.current,
        team: 'red',
        force: aiPull,
      });
      setRopePos(nextPos);
      arenaRef.current?.triggerPullBurst('red', 10);
      const win = checkTugWinner(nextPos);
      if (win) {
        setWinner(win);
        setGameState('gameover');
        audioManager.playSfx('whistle');
        audioManager.playClip(win === 'blue' ? 'tug_win_a' : 'tug_win_b');
      }
    }, 6500);
    return () => window.clearInterval(timer);
  }, [gameState, playMode]);

  // Keyboard shortcuts (Enter/Space on title, Esc/P pause, C camera, M mute, 1-4 answer)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (gameStateRef.current === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startMatch();
        }
        return;
      }

      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        e.preventDefault();
        if (gameStateRef.current === 'playing') {
          setGameState('paused');
        } else if (gameStateRef.current === 'paused') {
          setGameState('playing');
        }
        return;
      }

      if (e.key.toLowerCase() === 'm') {
        setMuted((prev) => {
          audioManager.setMuted(!prev);
          return !prev;
        });
        return;
      }

      if (e.key.toLowerCase() === 'c') {
        setCameraPreset((prev) => {
          const next: CameraPreset =
            prev === 'broadcast' ? 'action' : prev === 'action' ? 'overhead' : 'broadcast';
          arenaRef.current?.setCameraPreset(next);
          return next;
        });
        return;
      }

      if (gameStateRef.current === 'playing' && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        const opt = currentQuestionRef.current.options[idx];
        if (opt) {
          handleAnswerRef.current(opt.id);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [startMatch]);

  const currentQuestionRef = useRef<TugQuestion>(currentQuestion);
  currentQuestionRef.current = currentQuestion;
  const handleAnswerRef = useRef<(optionId: string) => void>(() => {});

  const handleAnswer = (optionId: string) => {
    if (gameState !== 'playing') return;
    const elapsedMs = Date.now() - questionStartTimeRef.current;
    const isCorrect = optionId === currentQuestion.correctId;
    const answeringTeam = playMode === '1p' ? 'blue' : activeTeamTurn;
    const opposingTeam = answeringTeam === 'blue' ? 'red' : 'blue';

    setQuestionsAnswered((n) => n + 1);

    let nextPos = ropePos;
    if (isCorrect) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setCorrectCount((c) => c + 1);
      const force = calculatePullForce(elapsedMs, nextStreak, true);
      nextPos = applyPullDelta({
        currentPosition: ropePos,
        team: answeringTeam,
        force,
      });

      if (answeringTeam === 'blue') setBlueScore((s) => s + force);
      else setRedScore((s) => s + force);

      audioManager.playSfx('pull');
      audioManager.playSfx('correct');
      audioManager.playClip(nextStreak >= 2 ? 'cheer_2' : 'cheer_1');
      arenaRef.current?.triggerPullBurst(answeringTeam, force);
      onEarnStars(2, '3D Tug of War correct pull');
      setFeedbackBanner({
        text: `${answeringTeam === 'blue' ? 'Team Blue' : 'Team Red'} Power Pull (+${force})!`,
        tone: answeringTeam,
      });
    } else {
      setStreak(0);
      const slipForce = 18;
      nextPos = applyPullDelta({
        currentPosition: ropePos,
        team: opposingTeam,
        force: slipForce,
      });
      audioManager.playSfx('wrong');
      audioManager.playClip('try_again');
      arenaRef.current?.triggerPullBurst(opposingTeam, slipForce);
      setFeedbackBanner({
        text: `Oops! ${opposingTeam === 'blue' ? 'Team Blue' : 'Team Red'} gains ground (+${slipForce})!`,
        tone: opposingTeam,
      });
    }

    setRopePos(nextPos);
    const maybeWinner = checkTugWinner(nextPos);
    if (maybeWinner) {
      window.setTimeout(() => {
        setWinner(maybeWinner);
        setGameState('gameover');
        audioManager.playSfx('victory');
        audioManager.playClip(maybeWinner === 'blue' ? 'tug_win_a' : 'tug_win_b');
        if (maybeWinner === 'blue') {
          onEarnStars(5, 'Won 3D Tug of War Match');
        }
      }, 450);
      return;
    }

    const nextUsed = [...usedIds, currentQuestion.id];
    setUsedIds(nextUsed.length >= TUG_OF_WAR_QUESTIONS.length ? [] : nextUsed);
    const nextTeam = playMode === '2p' ? (activeTeamTurn === 'blue' ? 'red' : 'blue') : 'blue';
    loadNextQuestion(nextUsed, questionsAnswered + 1, nextTeam);
  };
  handleAnswerRef.current = handleAnswer;

  const handleCycleCamera = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.blur();
    setCameraPreset((prev) => {
      const next: CameraPreset =
        prev === 'broadcast' ? 'action' : prev === 'action' ? 'overhead' : 'broadcast';
      arenaRef.current?.setCameraPreset(next);
      return next;
    });
  };

  const handleToggleMute = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.blur();
    setMuted((prev) => {
      audioManager.setMuted(!prev);
      return !prev;
    });
  };

  // Percentage for center flag bar (0% = Blue Win, 50% = Center, 100% = Red Win)
  const flagPercent = ((ropePos + TUG_WIN_THRESHOLD) / (2 * TUG_WIN_THRESHOLD)) * 100;

  return (
    <div
      className="fixed inset-0 w-screen h-screen overflow-hidden bg-sky-100 select-none"
      data-testid="tug-of-war-shell"
    >
      {/* Isolated 3D WebGL Canvas Mount */}
      <div
        ref={canvasMountRef}
        data-testid="tug-3d-canvas"
        className="absolute inset-0 w-full h-full"
      />

      {/* TITLE SCREEN OVERLAY */}
      {gameState === 'title' && (
        <div className="absolute inset-0 z-20 flex flex-col justify-between p-6 md:p-10 pointer-events-none">
          <div className="flex items-center justify-between pointer-events-auto">
            <button
              type="button"
              onClick={onExitToLesson}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/95 border border-slate-200 text-sm font-semibold text-slate-800 shadow-sm hover:bg-white"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Lesson</span>
            </button>
            <button
              type="button"
              onClick={() => audioManager.playClip('tug_intro')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/95 border border-slate-200 text-sm font-semibold text-sky-700 shadow-sm hover:bg-white"
            >
              <Volume2 className="w-4 h-4" />
              <span>Hear Announcer</span>
            </button>
          </div>

          {/* Left-aligned Title Lockup over open negative space */}
          <div className="max-w-lg bg-white/95 border border-slate-200 rounded-2xl p-7 shadow-lg pointer-events-auto space-y-5">
            <div className="space-y-2">
              <svg viewBox="0 0 280 42" className="h-9 w-auto" aria-hidden="true">
                <rect x="0" y="6" width="32" height="30" rx="8" fill="#0284C7" />
                <rect x="38" y="6" width="32" height="30" rx="8" fill="#E11D48" />
                <line x1="12" y1="21" x2="58" y2="21" stroke="#FEF3C7" strokeWidth="5" strokeLinecap="round" />
                <polygon points="35,11 40,21 30,21" fill="#FBBF24" />
                <text x="82" y="28" fontFamily="Bricolage Grotesque, sans-serif" fontWeight="700" fontSize="22" fill="#0F172A">
                  BODY PARTS 3D
                </text>
              </svg>
              <h1 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight">
                3D Tug of War Arena
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                Answer Unit 6 Story Time questions with native speaker audio to pull the braided rope across the chalk line!
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPlayMode('1p')}
                className={`p-3 rounded-xl border text-left transition-colors ${
                  playMode === '1p'
                    ? 'bg-sky-50 border-sky-500 text-sky-900'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <p className="text-xs font-bold flex items-center gap-1.5">
                  <Bot className="w-4 h-4 text-sky-600" />
                  <span>1 Player vs CPU</span>
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">Beat Team Red with fast answers</p>
              </button>
              <button
                type="button"
                onClick={() => setPlayMode('2p')}
                className={`p-3 rounded-xl border text-left transition-colors ${
                  playMode === '2p'
                    ? 'bg-rose-50 border-rose-500 text-rose-900'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <p className="text-xs font-bold flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-rose-600" />
                  <span>2 Teams Classroom</span>
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">Blue vs Red alternating turns</p>
              </button>
            </div>

            <button
              type="button"
              data-start="true"
              onClick={() => startMatch()}
              className="w-full py-3.5 px-6 rounded-xl bg-sky-600 text-white font-bold text-base hover:bg-sky-700 transition-colors shadow-sm"
            >
              Start Tug of War Match
            </button>
          </div>

          <p className="text-xs font-medium text-slate-800 bg-white/85 self-start px-3 py-1.5 rounded-md border border-slate-200">
            Enter / Space Start · C Camera View · M Mute · P Pause
          </p>
        </div>
      )}

      {/* PLAYING HUD */}
      {gameState === 'playing' && (
        <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-4 md:p-5">
          {/* Top Compact Scoreboard & Utility Bar */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <button
              type="button"
              onClick={onExitToLesson}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/95 border border-slate-200 text-xs font-semibold text-slate-800 shadow-sm hover:bg-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Lesson</span>
            </button>

            {/* Rope Tension Meter */}
            <div className="pointer-events-auto bg-white/95 border border-slate-200 rounded-xl px-4 py-2.5 shadow-sm min-w-[280px] sm:min-w-[380px]">
              <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                <span className="text-sky-700 font-mono-tabular">
                  BLUE {blueScore}
                </span>
                <span className="text-slate-500 text-[11px]">
                  {playMode === '2p'
                    ? `${activeTeamTurn === 'blue' ? 'BLUE' : 'RED'} TURN`
                    : `STREAK ${streak}`}
                </span>
                <span className="text-rose-700 font-mono-tabular">
                  {redScore} RED
                </span>
              </div>
              <div className="relative h-3.5 bg-slate-100 rounded-md border border-slate-200 overflow-hidden">
                <div className="absolute inset-y-0 left-0 w-1/2 bg-sky-100" />
                <div className="absolute inset-y-0 right-0 w-1/2 bg-rose-100" />
                <div className="absolute inset-y-0 left-1/2 w-0.5 bg-slate-400" />
                <div
                  className="absolute top-0 bottom-0 w-3 -ml-1.5 bg-amber-500 border border-slate-900 rounded-sm transition-transform duration-200"
                  style={{ left: `${flagPercent}%` }}
                />
              </div>
            </div>

            {/* Right Utility Icons */}
            <div className="pointer-events-auto flex items-center gap-1.5">
              <button
                type="button"
                tabIndex={-1}
                onClick={handleCycleCamera}
                aria-label={`Switch camera view (${cameraPreset})`}
                title={`Camera: ${cameraPreset} [C]`}
                className="p-2.5 rounded-lg bg-white/95 border border-slate-200 text-slate-700 hover:bg-white shadow-sm"
              >
                <Camera className="w-4 h-4" />
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={handleToggleMute}
                aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                title="Toggle Audio [M]"
                className="p-2.5 rounded-lg bg-white/95 border border-slate-200 text-slate-700 hover:bg-white shadow-sm"
              >
                {muted ? <VolumeX className="w-4 h-4 text-rose-600" /> : <Volume2 className="w-4 h-4 text-sky-600" />}
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setGameState('paused');
                }}
                aria-label="Pause game"
                title="Pause [P]"
                className="p-2.5 rounded-lg bg-white/95 border border-slate-200 text-slate-700 hover:bg-white shadow-sm"
              >
                <Pause className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Bottom Compact Quiz Dock (keeps center 3D arena unobstructed!) */}
          <div className="pointer-events-auto mx-auto w-full max-w-3xl bg-white/95 border border-slate-200 rounded-2xl p-4 shadow-lg space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {currentQuestion.visualPart && (
                  <BodyPartIllustration part={currentQuestion.visualPart} className="w-12 h-12 shrink-0" />
                )}
                {currentQuestion.visualAnimal && (
                  <ZooAnimalIllustration animal={currentQuestion.visualAnimal} className="w-12 h-12 shrink-0" />
                )}
                <div>
                  <p className="text-[11px] font-semibold text-slate-500">
                    {currentQuestion.category} · {activeTeamTurn === 'blue' ? 'Team Blue Pull' : 'Team Red Pull'}
                  </p>
                  <p className="text-base md:text-lg font-bold text-slate-900 font-display leading-snug">
                    {currentQuestion.prompt}
                  </p>
                </div>
              </div>

              {currentQuestion.audioId && (
                <button
                  type="button"
                  onClick={() => audioManager.playClip(currentQuestion.audioId!)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700 shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Hear Audio</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {currentQuestion.options.map((opt, idx) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleAnswer(opt.id)}
                  className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-400 text-left transition-colors flex items-center gap-2.5"
                >
                  {opt.partIcon && (
                    <BodyPartIllustration part={opt.partIcon} className="w-9 h-9 shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-mono-tabular text-slate-400 block">
                      Key {idx + 1}
                    </span>
                    <span className="text-sm font-bold text-slate-900 leading-tight block truncate">
                      {opt.label}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {feedbackBanner && (
              <p
                role="status"
                className={`text-xs font-semibold ${
                  feedbackBanner.tone === 'blue'
                    ? 'text-sky-700'
                    : feedbackBanner.tone === 'red'
                    ? 'text-rose-700'
                    : 'text-slate-600'
                }`}
              >
                {feedbackBanner.text}
              </p>
            )}
          </div>
        </div>
      )}

      {/* PAUSED MODAL */}
      {gameState === 'paused' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-900/45 p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 w-full max-w-sm shadow-xl space-y-5 text-center">
            <h2 className="text-2xl font-bold text-slate-900">Match Paused</h2>
            <p className="text-sm text-slate-600">
              Take a breather! Resume whenever your class is ready to keep pulling.
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setGameState('playing')}
                className="w-full py-2.5 px-4 rounded-xl bg-sky-600 text-white font-semibold text-sm hover:bg-sky-700 inline-flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4" />
                <span>Resume Match</span>
              </button>
              <button
                type="button"
                onClick={() => startMatch()}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-300 text-slate-800 font-semibold text-sm hover:bg-slate-50 inline-flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restart Match</span>
              </button>
              <button
                type="button"
                onClick={() => setGameState('title')}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-50"
              >
                Back to Title Screen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VICTORY / GAME OVER MODAL */}
      {gameState === 'gameover' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-7 w-full max-w-md shadow-xl space-y-5 text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 mx-auto">
              <Trophy className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Match Complete</p>
              <h2 className="text-3xl font-bold text-slate-900 mt-1">
                {winner === 'blue' ? 'Team Blue Wins!' : 'Team Red Wins!'}
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
              <div>
                <p className="text-[11px] text-slate-500">Blue Pull</p>
                <p className="text-lg font-bold font-mono-tabular text-sky-700">{blueScore}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Accuracy</p>
                <p className="text-lg font-bold font-mono-tabular text-slate-900">
                  {questionsAnswered > 0 ? Math.round((correctCount / questionsAnswered) * 100) : 0}%
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Red Pull</p>
                <p className="text-lg font-bold font-mono-tabular text-rose-700">{redScore}</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                data-start="true"
                onClick={() => startMatch()}
                className="flex-1 py-3 px-4 rounded-xl bg-sky-600 text-white font-bold text-sm hover:bg-sky-700"
              >
                Play Again
              </button>
              <button
                type="button"
                onClick={onExitToLesson}
                className="flex-1 py-3 px-4 rounded-xl border border-slate-300 text-slate-800 font-semibold text-sm hover:bg-slate-50"
              >
                Back to Lesson
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
