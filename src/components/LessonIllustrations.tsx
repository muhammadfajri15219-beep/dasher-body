import React from 'react';
import type { AnimalId, BodyPartId } from '../data/lessonData';

export function BodyPartIllustration({
  part,
  className = 'w-24 h-24',
}: {
  part: BodyPartId;
  className?: string;
}) {
  switch (part) {
    case 'eye':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <rect x="8" y="8" width="104" height="104" rx="22" fill="#E0F2FE" />
          <path
            d="M22 60 C38 35, 82 35, 98 60 C82 85, 38 85, 22 60 Z"
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <circle cx="60" cy="60" r="17" fill="#0284C7" stroke="#0F172A" strokeWidth="3" />
          <circle cx="60" cy="60" r="8" fill="#0F172A" />
          <circle cx="54" cy="54" r="4" fill="#FFFFFF" />
          <path d="M36 37 L32 29 M60 32 L60 23 M84 37 L88 29" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'head':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <rect x="8" y="8" width="104" height="104" rx="22" fill="#DCFCE7" />
          <circle cx="31" cy="64" r="8" fill="#FDBA74" stroke="#0F172A" strokeWidth="3" />
          <circle cx="89" cy="64" r="8" fill="#FDBA74" stroke="#0F172A" strokeWidth="3" />
          <circle cx="60" cy="62" r="29" fill="#FED7AA" stroke="#0F172A" strokeWidth="3.5" />
          <path
            d="M31 55 C32 30, 88 30, 89 55 C80 42, 68 45, 60 40 C52 45, 40 42, 31 55 Z"
            fill="#451A03"
            stroke="#0F172A"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="49" cy="61" r="3.5" fill="#0F172A" />
          <circle cx="71" cy="61" r="3.5" fill="#0F172A" />
          <path d="M51 74 Q60 81 69 74" fill="none" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
          <circle cx="42" cy="69" r="4" fill="#FB7185" opacity="0.5" />
          <circle cx="78" cy="69" r="4" fill="#FB7185" opacity="0.5" />
        </svg>
      );
    case 'ear':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <rect x="8" y="8" width="104" height="104" rx="22" fill="#FEF3C7" />
          <path
            d="M44 38 C42 22, 74 20, 80 40 C85 57, 74 68, 70 78 C67 88, 59 95, 50 93 C42 91, 38 82, 42 75"
            fill="#FED7AA"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M52 43 C54 34, 69 35, 70 46 C71 55, 61 60, 61 70 C61 76, 55 80, 51 78"
            fill="none"
            stroke="#9A3412"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="M88 45 Q96 58 88 71" fill="none" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
          <path d="M95 38 Q106 58 95 78" fill="none" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'mouth':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <rect x="8" y="8" width="104" height="104" rx="22" fill="#FFE4E6" />
          <path
            d="M26 56 C38 44, 52 44, 60 50 C68 44, 82 44, 94 56 C86 80, 34 80, 26 56 Z"
            fill="#E11D48"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path
            d="M36 56 Q60 60 84 56 Q77 67 60 67 Q43 67 36 56 Z"
            fill="#FFFFFF"
          />
          <path
            d="M45 70 Q60 64 75 70 Q68 76 60 76 Q52 76 45 70 Z"
            fill="#FB7185"
          />
        </svg>
      );
    case 'nose':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <rect x="8" y="8" width="104" height="104" rx="22" fill="#EDE9FE" />
          <path
            d="M60 28 L60 62 C60 72, 78 73, 78 82 C78 90, 68 92, 60 88 C52 92, 42 90, 42 82 C42 74, 53 73, 55 66"
            fill="#FED7AA"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="51" cy="82" r="3" fill="#0F172A" />
          <circle cx="69" cy="82" r="3" fill="#0F172A" />
          <circle cx="60" cy="73" r="4" fill="#FFFFFF" opacity="0.6" />
        </svg>
      );
    case 'hand':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <rect x="8" y="8" width="104" height="104" rx="22" fill="#CCFBF1" />
          <path
            d="M39 74 L30 57 C27 52, 33 47, 38 52 L45 62 L45 34 C45 28, 53 28, 53 34 L53 56 L56 26 C56 20, 64 20, 64 26 L64 56 L69 29 C69 23, 77 23, 77 29 L75 58 L82 40 C84 35, 91 37, 89 43 L80 76 C77 88, 69 94, 58 94 C47 94, 41 86, 39 74 Z"
            fill="#FED7AA"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path d="M51 74 Q60 70 69 74" fill="none" stroke="#9A3412" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
  }
}

export function ZooAnimalIllustration({
  animal,
  className = 'w-28 h-28',
}: {
  animal: AnimalId;
  className?: string;
}) {
  switch (animal) {
    case 'cat':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <rect x="8" y="8" width="104" height="104" rx="22" fill="#FFEDD5" />
          <polygon points="32,52 36,24 54,42" fill="#FB923C" stroke="#0F172A" strokeWidth="3" strokeLinejoin="round" />
          <polygon points="88,52 84,24 66,42" fill="#FB923C" stroke="#0F172A" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="60" cy="66" r="28" fill="#FDBA74" stroke="#0F172A" strokeWidth="3.5" />
          <circle cx="49" cy="62" r="3.5" fill="#0F172A" />
          <circle cx="71" cy="62" r="3.5" fill="#0F172A" />
          <polygon points="56,70 64,70 60,75" fill="#E11D48" />
          <path d="M52 78 Q60 83 68 78" fill="none" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M24 66 L40 68 M24 74 L40 73 M96 66 L80 68 M96 74 L80 73" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'dog':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <rect x="8" y="8" width="104" height="104" rx="22" fill="#FEF3C7" />
          <ellipse cx="30" cy="60" rx="11" ry="22" transform="rotate(14 30 60)" fill="#92400E" stroke="#0F172A" strokeWidth="3" />
          <ellipse cx="90" cy="60" rx="11" ry="22" transform="rotate(-14 90 60)" fill="#92400E" stroke="#0F172A" strokeWidth="3" />
          <circle cx="60" cy="63" r="27" fill="#FDE68A" stroke="#0F172A" strokeWidth="3.5" />
          <circle cx="49" cy="58" r="3.5" fill="#0F172A" />
          <circle cx="71" cy="58" r="3.5" fill="#0F172A" />
          <ellipse cx="60" cy="68" rx="6" ry="4.5" fill="#0F172A" />
          <path d="M51 77 Q60 84 69 77" fill="none" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 'bird':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <rect x="8" y="8" width="104" height="104" rx="22" fill="#E0F2FE" />
          <ellipse cx="62" cy="66" rx="26" ry="22" fill="#38BDF8" stroke="#0F172A" strokeWidth="3.5" />
          <circle cx="48" cy="50" r="18" fill="#0284C7" stroke="#0F172A" strokeWidth="3.5" />
          <polygon points="31,50 18,55 31,59" fill="#F59E0B" stroke="#0F172A" strokeWidth="2.8" strokeLinejoin="round" />
          <circle cx="43" cy="47" r="3.5" fill="#FFFFFF" />
          <circle cx="43" cy="47" r="1.8" fill="#0F172A" />
          <path d="M55 62 C68 54, 82 60, 82 72 C70 76, 58 72, 55 62 Z" fill="#BAE6FD" stroke="#0F172A" strokeWidth="2.8" />
          <path d="M55 88 L55 96 M67 88 L67 96" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'fish':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <rect x="8" y="8" width="104" height="104" rx="22" fill="#CFFAFE" />
          <polygon points="82,62 102,44 100,80" fill="#FB7185" stroke="#0F172A" strokeWidth="3" strokeLinejoin="round" />
          <ellipse cx="55" cy="62" rx="30" ry="21" fill="#F43F5E" stroke="#0F172A" strokeWidth="3.5" />
          <path d="M48 42 Q58 30 67 42" fill="#FDA4AF" stroke="#0F172A" strokeWidth="2.8" />
          <circle cx="38" cy="57" r="5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="37" cy="57" r="2.2" fill="#0F172A" />
          <path d="M29 68 Q36 72 42 68" fill="none" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="19" cy="45" r="3.5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
          <circle cx="24" cy="34" r="2.5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
        </svg>
      );
    case 'cow':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <rect x="8" y="8" width="104" height="104" rx="22" fill="#ECFDF5" />
          <path d="M35 38 Q26 26 38 26" fill="none" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" />
          <path d="M85 38 Q94 26 82 26" fill="none" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="29" cy="48" rx="9" ry="5" transform="rotate(-20 29 48)" fill="#0F172A" />
          <ellipse cx="91" cy="48" rx="9" ry="5" transform="rotate(20 91 48)" fill="#0F172A" />
          <rect x="34" y="34" width="52" height="54" rx="22" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
          <path d="M40 36 C50 36, 52 50, 40 54 C35 55, 34 42, 40 36 Z" fill="#0F172A" />
          <circle cx="48" cy="54" r="3.5" fill="#0F172A" />
          <circle cx="72" cy="54" r="3.5" fill="#0F172A" />
          <ellipse cx="60" cy="76" rx="22" ry="14" fill="#FECDD3" stroke="#0F172A" strokeWidth="3" />
          <circle cx="51" cy="74" r="3" fill="#0F172A" />
          <circle cx="69" cy="74" r="3" fill="#0F172A" />
        </svg>
      );
  }
}

export function StoryDanceScene({
  pageNumber,
  activeAction,
}: {
  pageNumber: number;
  activeAction: boolean;
}) {
  const mumHeadClass =
    pageNumber === 2 || activeAction ? 'origin-[240px_125px] animate-wobble' : '';
  const mumEarClass =
    pageNumber === 3 || activeAction ? 'origin-[240px_100px] animate-wiggle' : '';
  const bodyBounce = pageNumber === 1 || activeAction ? 'animate-dance' : '';

  return (
    <svg
      viewBox="0 0 380 230"
      className="w-full h-full max-h-[280px] rounded-xl border border-slate-200 bg-amber-50/60"
      aria-label={`Story illustration page ${pageNumber}`}
    >
      {/* Living room wall & warm rug */}
      <rect x="0" y="0" width="380" height="165" fill="#FEF9C3" />
      <rect x="0" y="165" width="380" height="65" fill="#FDE68A" />
      <ellipse cx="190" cy="196" rx="145" ry="22" fill="#E0F2FE" stroke="#7DD3FC" strokeWidth="2.5" />

      {/* Wall window & frame */}
      <rect x="30" y="24" width="76" height="68" rx="8" fill="#BAE6FD" stroke="#0F172A" strokeWidth="3" />
      <line x1="68" y1="24" x2="68" y2="92" stroke="#0F172A" strokeWidth="2.5" />
      <line x1="30" y1="58" x2="106" y2="58" stroke="#0F172A" strokeWidth="2.5" />

      {/* Musical notes */}
      <g fill="#0284C7" opacity={pageNumber === 5 || pageNumber === 1 ? 1 : 0.35}>
        <circle cx="315" cy="48" r="5" />
        <path d="M320 48 L320 26 L336 22 L336 44" fill="none" stroke="#0284C7" strokeWidth="3" />
        <circle cx="331" cy="44" r="5" />
      </g>

      {/* Mia (Left character) */}
      <g className={bodyBounce}>
        {/* Legs & shoes */}
        <line x1="115" y1="158" x2="108" y2="188" stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />
        <line x1="133" y1="158" x2="142" y2="188" stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />
        {/* Dress */}
        <path d="M108 118 L140 118 L150 162 L98 162 Z" fill="#0284C7" stroke="#0F172A" strokeWidth="3" strokeLinejoin="round" />
        {/* Arms waving */}
        <path d="M108 126 Q86 112 88 94" fill="none" stroke="#FED7AA" strokeWidth="7" strokeLinecap="round" />
        <path d="M140 126 Q162 114 166 102" fill="none" stroke="#FED7AA" strokeWidth="7" strokeLinecap="round" />
        {/* Head */}
        <circle cx="124" cy="96" r="21" fill="#FED7AA" stroke="#0F172A" strokeWidth="3" />
        <path d="M103 93 C103 72, 145 72, 145 93 C136 83, 112 83, 103 93 Z" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
        <circle cx="117" cy="96" r="2.5" fill="#0F172A" />
        <circle cx="131" cy="96" r="2.5" fill="#0F172A" />
        {pageNumber === 5 ? (
          <ellipse cx="124" cy="106" rx="6" ry="5" fill="#E11D48" stroke="#0F172A" strokeWidth="2" />
        ) : (
          <path d="M117 104 Q124 110 131 104" fill="none" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        )}
      </g>

      {/* Mum (Right character) */}
      <g className={bodyBounce}>
        {/* Legs */}
        <line x1="228" y1="152" x2="220" y2="192" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
        <line x1="252" y1="152" x2="262" y2="192" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
        {/* Top & skirt */}
        <rect x="218" y="102" width="44" height="54" rx="12" fill="#E11D48" stroke="#0F172A" strokeWidth="3" />
        {/* Arms */}
        {pageNumber === 4 ? (
          <>
            <path d="M218 114 Q196 104 202 88" fill="none" stroke="#FED7AA" strokeWidth="8" strokeLinecap="round" />
            <path d="M262 114 Q276 92 246 84" fill="none" stroke="#FED7AA" strokeWidth="8" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M218 114 Q192 98 190 80" fill="none" stroke="#FED7AA" strokeWidth="8" strokeLinecap="round" />
            <path d="M262 114 Q288 98 290 80" fill="none" stroke="#FED7AA" strokeWidth="8" strokeLinecap="round" />
          </>
        )}

        {/* Mum's Head & Ears */}
        <g className={mumHeadClass}>
          <g className={mumEarClass}>
            <circle cx="212" cy="80" r={pageNumber === 3 ? 8.5 : 6.5} fill="#FED7AA" stroke={pageNumber === 3 ? '#D97706' : '#0F172A'} strokeWidth="3" />
            <circle cx="268" cy="80" r={pageNumber === 3 ? 8.5 : 6.5} fill="#FED7AA" stroke={pageNumber === 3 ? '#D97706' : '#0F172A'} strokeWidth="3" />
          </g>
          <circle cx="240" cy="76" r="27" fill="#FED7AA" stroke="#0F172A" strokeWidth="3" />
          <path d="M213 74 C213 44, 267 44, 267 74 C255 58, 225 58, 213 74 Z" fill="#451A03" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="230" cy="75" r="3" fill="#0F172A" />
          <circle cx="250" cy="75" r="3" fill="#0F172A" />
          {/* Highlighted Nose for Page 4 */}
          <circle
            cx="240"
            cy="82"
            r={pageNumber === 4 ? 5.5 : 3}
            fill={pageNumber === 4 ? '#E11D48' : '#F97316'}
            stroke="#0F172A"
            strokeWidth="2"
          />
          {/* Mouth */}
          {pageNumber === 5 ? (
            <ellipse cx="240" cy="92" rx="9" ry="7" fill="#E11D48" stroke="#0F172A" strokeWidth="2.5" />
          ) : (
            <path d="M231 91 Q240 98 249 91" fill="none" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" />
          )}
        </g>
      </g>

      {/* Beep beep callout on page 4 */}
      {pageNumber === 4 && (
        <g>
          <rect x="275" y="42" width="84" height="30" rx="10" fill="#FFFFFF" stroke="#E11D48" strokeWidth="2.5" />
          <text x="317" y="62" textAnchor="middle" fontSize="13" fontWeight="700" fill="#E11D48">
            Beep beep!
          </text>
        </g>
      )}
    </svg>
  );
}
