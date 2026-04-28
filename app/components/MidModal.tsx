'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useGuuchan } from '../contexts/GuuchanContext';
import ProductCard from './ProductCard';
import { getProductsForSub } from '../data/dummyProducts';

// ===================================================
// 中間報告モーダル（5問ごと / 全問終了後）
// ===================================================

const TARGET_LABELS: Record<string, string> = {
  gaming: '🎮 ゲーマールートで発掘！',
  work:   '💼 仕事向けルートで発掘！',
  mixed:  '🔀 ハイブリッドルートで発掘！',
};

export default function MidModal() {
  const {
    showMidModal,
    isFinalModal,
    selectedSubId,
    continueDigging,
    answeredCount,
    questionTree,
    score,
    diagnosisTarget,
  } = useGuuchan();

  const products = getProductsForSub(selectedSubId ?? '');
  const maxQuestions = questionTree?.max_questions ?? 20;
  const targetLabel = diagnosisTarget ? TARGET_LABELS[diagnosisTarget] : null;

  return (
    <AnimatePresence>
      {showMidModal && (
        <>
          {/* ── バックドロップ ─────────────────────────── */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          />

          {/* ── モーダル本体 ──────────────────────────── */}
          <motion.div
            key="modal"
            initial={{ scale: 0.85, opacity: 0, y: 48 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.85, opacity: 0, y: 48 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className={`
              fixed z-50
              inset-x-3 bottom-0 sm:inset-auto
              sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2
              sm:w-[500px] sm:max-w-[calc(100vw-2rem)]
            `}
          >
            <div className="bg-gradient-to-b from-amber-50 to-orange-50 rounded-3xl rounded-b-none sm:rounded-3xl border-2 border-amber-300 shadow-2xl overflow-hidden max-h-[90dvh] flex flex-col">

              {/* ── ヘッダー ──────────────────────────── */}
              <div className="bg-gradient-to-r from-amber-400 to-orange-400 px-5 py-4 text-center flex-shrink-0">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: [0, 1.25, 1] }}
                  transition={{ delay: 0.15, duration: 0.5 }}
                  className="text-4xl mb-1"
                >
                  {isFinalModal ? '😁' : '📦'}
                </motion.div>
                <h2 className="text-lg font-black text-white drop-shadow">
                  {isFinalModal ? '最高の一品が見つかったワン！' : 'お宝発見だワン！'}
                </h2>
                <p className="text-xs text-amber-100 mt-0.5">
                  {targetLabel ?? (isFinalModal
                    ? `全${maxQuestions}問の診断完了！スコア ${score}pt`
                    : `${answeredCount}問掘り進んだワン！スコア ${score}pt`
                  )}
                </p>
              </div>

              {/* ── 商品カード（横スクロール） ────────────── */}
              <div className="px-4 pt-4 flex-shrink-0">
                <p className="text-xs text-gray-500 font-medium mb-3 text-center">
                  ぐぅちゃんのおすすめ 🐾
                </p>
                <div
                  className="flex gap-3 overflow-x-auto pb-3 snap-x snap-mandatory -mx-1 px-1"
                  style={{ scrollbarWidth: 'none' }}
                >
                  {products.map((p, i) => (
                    <div key={p.id} className="snap-start flex-shrink-0">
                      <ProductCard product={p} index={i} />
                    </div>
                  ))}
                </div>
              </div>

              {/* ── アクションボタン ──────────────────────── */}
              <div className="flex flex-col gap-2.5 px-4 pb-6 pt-3 flex-shrink-0">
                {/* メインアクション */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={continueDigging}
                  className={`
                    w-full py-4 sm:py-3.5 rounded-2xl
                    font-black text-sm text-white
                    shadow-lg transition-colors
                    touch-manipulation
                    ${isFinalModal
                      ? 'bg-green-500 hover:bg-green-600'
                      : 'bg-amber-500 hover:bg-amber-600'
                    }
                  `}
                >
                  {isFinalModal
                    ? '🎉 最終結果を見るワン！'
                    : '⛏️ もっと深くディグる！'}
                </motion.button>

                {/* 残り問数・スコア */}
                <div className="flex justify-center gap-4 text-[11px] text-gray-400">
                  <span>
                    スコア：<strong className="text-amber-600">{score}pt</strong>
                  </span>
                  {!isFinalModal && (
                    <span>
                      残り最大：<strong className="text-gray-600">
                        {maxQuestions - answeredCount}問
                      </strong>
                    </span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
