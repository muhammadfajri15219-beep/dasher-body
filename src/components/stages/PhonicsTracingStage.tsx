import React, { useEffect, useRef, useState } from 'react';
import { Volume2, EyeOff, Eraser, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';
import { BODY_PARTS, TRACING_ORDER, type BodyPartId } from '../../data/lessonData';
import { audioManager } from '../../utils/audioManager';
import { BodyPartIllustration } from '../LessonIllustrations';

interface PhonicsTracingStageProps {
  onEarnStars: (stars: number, note: string) => void;
  onGoNextStage: () => void;
}

export function PhonicsTracingStage({ onEarnStars, onGoNextStage }: PhonicsTracingStageProps) {
  const [subTab, setSubTab] = useState<'flashcards' | 'tracing'>('flashcards');
  const [activeCardId, setActiveCardId] = useState<BodyPartId>('eye');
  const [blindChallengeTarget, setBlindChallengeTarget] = useState<BodyPartId | null>(null);
  const [challengeFeedback, setChallengeFeedback] = useState<string | null>(null);

  // Tracing canvas state
  const [traceIdx, setTraceIdx] = useState(0);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [tracedWords, setTracedWords] = useState<BodyPartId[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  const tracePartId = TRACING_ORDER[traceIdx];
  const tracePart = BODY_PARTS.find((b) => b.id === tracePartId)!;

  useEffect(() => {
    if (subTab !== 'tracing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas and render crisp dotted workbook guide
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Ruled notebook guide lines
    ctx.save();
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(24, 52);
    ctx.lineTo(canvas.width - 24, 52);
    ctx.moveTo(24, 178);
    ctx.lineTo(canvas.width - 24, 178);
    ctx.stroke();

    ctx.strokeStyle = '#94A3B8';
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(24, 115);
    ctx.lineTo(canvas.width - 24, 115);
    ctx.stroke();

    // Dotted letter pair & whole word
    const guideText = `${tracePart.phonicsPair}   ${tracePart.word.toLowerCase()}`;
    ctx.font = '700 84px "Bricolage Grotesque", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.setLineDash([5, 7]);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#94A3B8';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.fillText(guideText, canvas.width / 2, 120);
    ctx.strokeText(guideText, canvas.width / 2, 120);
    ctx.restore();
    setHasDrawn(false);
  }, [subTab, traceIdx, tracePart.phonicsPair, tracePart.word]);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const pos = getPointerPos(e);
    isDrawingRef.current = true;
    ctx.save();
    ctx.setLineDash([]);
    ctx.strokeStyle = tracePart.accentHex;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    ctx.restore();
    setHasDrawn(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pos = getPointerPos(e);
    ctx.save();
    ctx.setLineDash([]);
    ctx.strokeStyle = tracePart.accentHex;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    ctx.restore();
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
  };

  const handleClearCanvas = () => {
    // Re-trigger effect by toggling traceIdx or manually redrawing
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Redraw guide cleanly
    setTraceIdx((prev) => {
      // Force redraw via state reset trick? Better: draw directly in helper
      return prev;
    });
    // Direct guide redraw
    ctx.save();
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(24, 52);
    ctx.lineTo(canvas.width - 24, 52);
    ctx.moveTo(24, 178);
    ctx.lineTo(canvas.width - 24, 178);
    ctx.stroke();
    ctx.strokeStyle = '#94A3B8';
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(24, 115);
    ctx.lineTo(canvas.width - 24, 115);
    ctx.stroke();
    const guideText = `${tracePart.phonicsPair}   ${tracePart.word.toLowerCase()}`;
    ctx.font = '700 84px "Bricolage Grotesque", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.setLineDash([5, 7]);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#94A3B8';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.fillText(guideText, canvas.width / 2, 120);
    ctx.strokeText(guideText, canvas.width / 2, 120);
    ctx.restore();
    setHasDrawn(false);
  };

  const handleCompleteTrace = () => {
    audioManager.playSfx('correct');
    audioManager.playClip(tracePart.traceAudioId);
    if (!tracedWords.includes(tracePartId)) {
      setTracedWords((prev) => [...prev, tracePartId]);
      onEarnStars(2, `Traced ${tracePart.phonicsPair} ${tracePart.word.toLowerCase()}`);
    }
    if (traceIdx < TRACING_ORDER.length - 1) {
      setTraceIdx((i) => i + 1);
    }
  };

  const handleCardClick = (partId: BodyPartId) => {
    const part = BODY_PARTS.find((b) => b.id === partId)!;
    if (blindChallengeTarget) {
      if (partId === blindChallengeTarget) {
        audioManager.playSfx('correct');
        audioManager.playClip('cheer_1');
        setChallengeFeedback(`Correct! You found "${part.word}" without seeing the card!`);
        setBlindChallengeTarget(null);
        onEarnStars(3, `Blind listening challenge: ${part.word}`);
      } else {
        audioManager.playSfx('wrong');
        audioManager.playClip('try_again');
        setChallengeFeedback(`Listen again! Tap "Hear Challenge" to replay the audio cue.`);
      }
      return;
    }

    setActiveCardId(partId);
    audioManager.playClip(part.vocabAudioId);
  };

  const startBlindChallenge = () => {
    const randomPart = BODY_PARTS[Math.floor(Math.random() * BODY_PARTS.length)];
    setBlindChallengeTarget(randomPart.id);
    setChallengeFeedback('Audio-only challenge active! Listen and tap the matching body part.');
    audioManager.playClip(`q_listen_${randomPart.id}`);
  };

  const activePart = BODY_PARTS.find((b) => b.id === activeCardId)!;

  return (
    <div className="space-y-6">
      {/* Sub-navigation bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Phonics & Writing · 12 Minutes
          </p>
          <h2 className="text-xl font-bold text-slate-900">
            Touch Your Body Flashcards & Workbook Tracing
          </h2>
        </div>
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setSubTab('flashcards')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'flashcards'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            01. Touch Your Body Flashcards
          </button>
          <button
            type="button"
            onClick={() => {
              setSubTab('tracing');
              audioManager.playClip('trace_intro');
            }}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'tracing'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            02. Workbook Tracing ({tracedWords.length}/6)
          </button>
        </div>
      </div>

      {subTab === 'flashcards' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* 6 Flashcards */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-4">
            {BODY_PARTS.map((part) => {
              const isSelected = activeCardId === part.id && !blindChallengeTarget;
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => handleCardClick(part.id)}
                  className={`p-4 rounded-xl border text-left transition-all flex flex-col items-center ${
                    isSelected
                      ? 'bg-sky-50 border-sky-400 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-sky-300 hover:-translate-y-0.5'
                  }`}
                >
                  <span className="text-xs font-mono-tabular text-slate-400 self-start mb-1">
                    {part.flashcardCode}
                  </span>
                  <BodyPartIllustration part={part.id} className="w-24 h-24 my-1" />
                  <p className="text-lg font-bold text-slate-900 font-display mt-1">
                    {blindChallengeTarget ? '???' : part.word}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {part.phonicsPair} · {part.phonicsSound}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Card Spotlight & Audio Challenge */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            {blindChallengeTarget ? (
              <div className="space-y-4">
                <p className="text-xs font-semibold text-amber-700">
                  Extra Challenge · Listen Without Card
                </p>
                <h3 className="text-2xl font-bold text-slate-900">
                  Which Body Part Did You Hear?
                </h3>
                <p className="text-sm text-slate-600">
                  {challengeFeedback ?? 'Tap the matching body part card on the left.'}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => audioManager.playClip(`q_listen_${blindChallengeTarget}`)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Hear Challenge</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBlindChallengeTarget(null);
                      setChallengeFeedback(null);
                    }}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    Exit Challenge
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Selected Flashcard</span>
                  <span className="font-mono-tabular">{activePart.flashcardCode}</span>
                </div>
                <div className="flex items-center gap-4">
                  <BodyPartIllustration part={activePart.id} className="w-20 h-20 shrink-0" />
                  <div>
                    <h3 className="text-3xl font-bold text-slate-900 font-display">
                      {activePart.word}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">{activePart.actionPrompt}</p>
                  </div>
                </div>

                {challengeFeedback && (
                  <p className="text-sm font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                    {challengeFeedback}
                  </p>
                )}

                <div className="grid grid-cols-1 gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => audioManager.playClip(activePart.vocabAudioId)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Say "{activePart.word}" & Action</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => audioManager.playClip(activePart.phonicsAudioId)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50"
                  >
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    <span>Hear Phonics: {activePart.phonicsPair}</span>
                  </button>
                  <button
                    type="button"
                    onClick={startBlindChallenge}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-slate-50 text-slate-800 text-sm font-medium hover:bg-slate-100"
                  >
                    <EyeOff className="w-4 h-4 text-slate-600" />
                    <span>Start Blind Audio Challenge</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Interactive Tracing Pad */
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="flex flex-wrap items-center gap-2">
              {TRACING_ORDER.map((id, idx) => {
                const item = BODY_PARTS.find((b) => b.id === id)!;
                const done = tracedWords.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTraceIdx(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      idx === traceIdx
                        ? 'bg-sky-600 text-white border-sky-600'
                        : done
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {item.phonicsPair} · {item.word.toLowerCase()}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => audioManager.playClip(tracePart.traceAudioId)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Volume2 className="w-4 h-4 text-sky-600" />
              <span>Hear "{tracePart.phonicsPair} — {tracePart.word.toLowerCase()}"</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-3 flex flex-col items-center text-center bg-slate-50 border border-slate-200 rounded-xl p-5">
              <BodyPartIllustration part={tracePartId} className="w-24 h-24 mb-2" />
              <p className="text-lg font-bold text-slate-900">{tracePart.word}</p>
              <p className="text-xs text-slate-500 mt-1">
                Trace the big letter, small letter, and whole word on the lines.
              </p>
            </div>

            <div className="lg:col-span-9 space-y-3">
              <div className="relative rounded-xl border border-slate-300 bg-white overflow-hidden touch-none">
                <canvas
                  ref={canvasRef}
                  width={720}
                  height={230}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className="w-full h-[210px] cursor-crosshair block"
                  aria-label={`Tracing canvas for ${tracePart.phonicsPair} ${tracePart.word}`}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleClearCanvas}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Eraser className="w-4 h-4" />
                    <span>Clear Pencil</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCompleteTrace}
                    disabled={!hasDrawn}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{traceIdx < TRACING_ORDER.length - 1 ? 'Done · Next Word' : 'Complete Tracing'}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onGoNextStage}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
                >
                  <span>Go to Simon Says & Story Time</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
