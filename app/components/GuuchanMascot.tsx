'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { GUUCHAN_STATES, type GuuchanStateId } from '../constants/categories';

// ===================================================
// 各ステートのぐぅちゃんビジュアル（画像差し替え前プレースホルダー）
// public/guuchan/state-{1-7}.png を配置すれば自動的に表示される
// ===================================================

type Props = {
  stateId: GuuchanStateId;
  speech?: string;   // 吹き出しセリフ（任意）
  compact?: boolean; // trueの場合は小さく表示（質問フェーズ用）
};

// ぐぅちゃんのセリフ（ステート別デフォルト）
const DEFAULT_SPEECHES: Record<GuuchanStateId, string> = {
  1: 'どんな商品を探すワン？',
  2: 'よーし！ディグり開始だワン！🕶️',
  3: 'もっと深くいくワン…⛏️',
  4: 'うーん、条件が厳しいワン…🤔',
  5: '良いのが見つかったワン！📦',
  6: 'どう？最高の一品だワン！😁',
  7: 'とっておきのプレゼントを見つけるワン🎀',
};

// ぐぅちゃんのプレースホルダービジュアル（画像未配置時）
function GuuchanPlaceholder({ stateId }: { stateId: GuuchanStateId }) {
  const state = GUUCHAN_STATES[stateId];

  return (
    <div
      className={`relative flex flex-col items-center justify-center w-32 h-32 rounded-full ${state.bgColor} border-4 border-amber-300 shadow-lg select-none`}
    >
      {/* コーギーボディ */}
      <div className="text-5xl">🐕</div>

      {/* ステート別オーバーレイエモジ */}
      <div className="absolute -top-2 -right-2 text-2xl">
        {state.emoji}
      </div>

      {/* ステートラベル */}
      <div className="absolute -bottom-6 text-xs font-bold text-amber-700 whitespace-nowrap">
        {state.label}
      </div>
    </div>
  );
}

export default function GuuchanMascot({ stateId, speech, compact = false }: Props) {
  const displaySpeech = speech ?? DEFAULT_SPEECHES[stateId];

  if (compact) {
    // 質問フェーズ：横並びのコンパクト表示
    return (
      <div className="flex items-center gap-3 px-4 py-2 max-w-xl mx-auto w-full">
        {/* ぐぅちゃん（小） */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`guuchan-compact-${stateId}`}
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.7, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className={`relative flex-shrink-0 w-12 h-12 rounded-full ${GUUCHAN_STATES[stateId].bgColor} border-2 border-amber-300 flex items-center justify-center shadow`}
          >
            <span className="text-2xl">🐕</span>
            <span className="absolute -top-1 -right-1 text-sm">{GUUCHAN_STATES[stateId].emoji}</span>
          </motion.div>
        </AnimatePresence>

        {/* 吹き出し（横） */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`speech-compact-${stateId}`}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.2 }}
            className="relative bg-white border border-amber-200 rounded-2xl rounded-tl-sm px-3 py-2 text-xs font-medium text-gray-700 shadow-sm flex-1"
          >
            {displaySpeech}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      {/* 吹き出し */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`speech-${stateId}-${displaySpeech}`}
          initial={{ opacity: 0, y: -8, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.95 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="relative max-w-xs px-4 py-3 bg-white rounded-2xl border-2 border-amber-300 shadow-md text-center text-sm font-medium text-gray-700"
        >
          {displaySpeech}
          {/* 吹き出しの三角 */}
          <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-[12px] border-l-transparent border-r-transparent border-t-amber-300" />
          <span className="absolute -bottom-[10px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[7px] border-r-[7px] border-t-[11px] border-l-transparent border-r-transparent border-t-white" />
        </motion.div>
      </AnimatePresence>

      {/* ぐぅちゃん本体 */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`guuchan-${stateId}`}
          initial={{ scale: 0.7, opacity: 0, rotate: -5 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          exit={{ scale: 0.7, opacity: 0, rotate: 5 }}
          transition={{
            type: 'spring',
            stiffness: 300,
            damping: 20,
          }}
        >
          <GuuchanPlaceholder stateId={stateId} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
