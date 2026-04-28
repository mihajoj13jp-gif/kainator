'use client';

import { motion } from 'framer-motion';

// ===================================================
// 穴掘りゲージ（地表 → マントル）
// ===================================================

type Props = {
  answered: number;      // 回答済み問数
  maxQuestions: number;  // 最大質問数
};

const DEPTH_LABELS = [
  { pct: 0,   label: '地表',     emoji: '🌿' },
  { pct: 33,  label: '地殻',     emoji: '🪨' },
  { pct: 66,  label: 'マントル', emoji: '🔥' },
  { pct: 100, label: 'コア',     emoji: '⚡' },
];

export default function ProgressBar({ answered, maxQuestions }: Props) {
  const pct = maxQuestions > 0 ? Math.min((answered / maxQuestions) * 100, 100) : 0;

  const currentDepth = DEPTH_LABELS.reduce((acc, d) => (pct >= d.pct ? d : acc));

  return (
    <div className="w-full px-1 py-1">
      {/* 深度ラベル */}
      <div className="flex justify-between items-center mb-1">
        <span className="text-[10px] text-gray-400 font-medium">
          掘削深度：{currentDepth.emoji} {currentDepth.label}
        </span>
        <span className="text-[10px] text-gray-400 font-medium">
          {answered} / {maxQuestions} 問
        </span>
      </div>

      {/* バー本体 */}
      <div className="relative h-3 bg-amber-100 rounded-full overflow-hidden border border-amber-200">
        <motion.div
          className="h-full rounded-full"
          style={{
            background: `linear-gradient(90deg,
              #92400e 0%,
              #b45309 33%,
              #c2410c 66%,
              #991b1b 100%
            )`,
          }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />

        {/* 区切りマーカー（33%, 66%） */}
        {[33, 66].map((mark) => (
          <div
            key={mark}
            className="absolute top-0 h-full w-px bg-amber-300/60"
            style={{ left: `${mark}%` }}
          />
        ))}
      </div>

      {/* 深度マーカーラベル（下） */}
      <div className="flex justify-between mt-0.5">
        {DEPTH_LABELS.map((d) => (
          <span
            key={d.pct}
            className={`text-[9px] transition-colors duration-300 ${
              pct >= d.pct ? 'text-amber-700 font-bold' : 'text-gray-300'
            }`}
          >
            {d.emoji}
          </span>
        ))}
      </div>
    </div>
  );
}
