'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useGuuchan } from '../contexts/GuuchanContext';
import GuuchanMascot from './GuuchanMascot';
import CategoryGrid from './CategoryGrid';
import SubCategoryPanel from './SubCategoryPanel';
import QuestionPanel from './QuestionPanel';
import MidModal from './MidModal';

// ===================================================
// 買いネーターメインアプリ（クライアントコンポーネント）
// ===================================================

export default function KainatorApp() {
  const { guuchanState, phase, reset, selectedCategory, score } = useGuuchan();

  return (
    <>
      <div className="min-h-screen bg-gradient-to-b from-amber-50 to-orange-50 flex flex-col items-center">
        {/* ── ヘッダー ──────────────────────────────── */}
        <header className="w-full max-w-2xl mx-auto px-4 pt-6 pb-2 text-center">
          <button onClick={reset} className="group inline-block">
            <h1 className="text-2xl sm:text-3xl font-black text-amber-800 tracking-tight group-hover:text-amber-600 transition-colors">
              🐾 買いネーター
            </h1>
          </button>
          <p className="text-xs text-amber-600 mt-1">
            ぐぅちゃんがあなたの最高の一品を掘り当てるワン！
          </p>

          {/* ── パンくず（カテゴリー選択済み時） ──────── */}
          {selectedCategory && phase !== 'top' && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-2 flex items-center justify-center gap-1 text-[11px] text-amber-700"
            >
              <button onClick={reset} className="hover:underline opacity-60">
                TOP
              </button>
              <span className="opacity-40">›</span>
              <span className="font-semibold">
                {selectedCategory.icon} {selectedCategory.name}
              </span>
              {phase === 'questions' && (
                <>
                  <span className="opacity-40">›</span>
                  <span className="font-semibold">診断中</span>
                </>
              )}
            </motion.div>
          )}
        </header>

        {/* ── ぐぅちゃんマスコット ──────────────────── */}
        {/* 質問フェーズではコンパクト表示 */}
        <div className={`${phase === 'questions' ? 'mt-1 mb-2' : 'mt-2 mb-6'}`}>
          <GuuchanMascot
            stateId={guuchanState}
            compact={phase === 'questions'}
          />
        </div>

        {/* ── メインコンテンツ（フェーズ別） ───────────── */}
        <main className="w-full max-w-2xl mx-auto pb-12 flex-1">
          <AnimatePresence mode="wait">
            {/* トップ：カテゴリー選択 */}
            {phase === 'top' && (
              <motion.div
                key="top"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <CategoryGrid />
              </motion.div>
            )}

            {/* サブカテゴリー選択 */}
            {phase === 'sub' && (
              <motion.div
                key="sub"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                <SubCategoryPanel />
              </motion.div>
            )}

            {/* サブサブカテゴリー（今後実装） */}
            {phase === 'subsub' && (
              <motion.div
                key="subsub"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center text-gray-500 py-12 px-4"
              >
                <p className="text-lg font-bold mb-2">🚧 もう少し絞り込むワン！</p>
                <p className="text-sm">サブサブカテゴリーは実装中です。</p>
                <button
                  onClick={reset}
                  className="mt-4 text-sm text-amber-600 hover:underline"
                >
                  トップに戻る
                </button>
              </motion.div>
            )}

            {/* 診断質問フェーズ */}
            {phase === 'questions' && (
              <motion.div
                key="questions"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <QuestionPanel />
              </motion.div>
            )}

            {/* 最終結果フェーズ */}
            {phase === 'results' && (
              <motion.div
                key="results"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12 px-4"
              >
                <div className="text-5xl mb-4">😁</div>
                <h2 className="text-xl font-black text-amber-800 mb-2">
                  診断完了だワン！
                </h2>
                <p className="text-sm text-gray-600 mb-2">
                  最終スコア：<strong className="text-amber-600">{score}pt</strong>
                </p>
                <p className="text-xs text-gray-400 mb-6">
                  Amazon API連携後に最適な商品をご提案予定です🐾
                </p>
                <button
                  onClick={reset}
                  className="px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm transition-colors shadow"
                >
                  もう一度診断するワン！
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* ── 中間報告モーダル（全フェーズの上に重ねて表示） ── */}
      <MidModal />
    </>
  );
}
