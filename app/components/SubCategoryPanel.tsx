'use client';

import { motion } from 'framer-motion';
import { useGuuchan } from '../contexts/GuuchanContext';

// ===================================================
// サブカテゴリー選択パネル（カテゴリー選択後に表示）
// ===================================================

export default function SubCategoryPanel() {
  const {
    phase,
    selectedCategory,
    selectedSubId,
    startQuestions,
    setPhase,
    setSelectedSubSubId,
    reset,
  } = useGuuchan();

  if (phase !== 'sub' || !selectedCategory) return null;

  const handleSelectSub = (subId: string) => {
    const sub = selectedCategory.subs.find((s) => s.id === subId);
    if (sub?.subSubs && sub.subSubs.length > 0) {
      // サブサブカテゴリーがある場合 → subsub フェーズへ
      setPhase('subsub');
    } else {
      // サブサブなし → 質問フェーズへ（質問読み込みも同時に実行）
      startQuestions(subId);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-xl mx-auto px-4"
    >
      {/* 戻るボタン */}
      <button
        onClick={reset}
        className="mb-4 flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
      >
        ← カテゴリー選択に戻る
      </button>

      <h2 className="text-center text-base font-bold text-gray-700 mb-4">
        {selectedCategory.icon} {selectedCategory.name}の中から選ぶワン！
      </h2>

      <div className="flex flex-col gap-3">
        {selectedCategory.subs.map((sub, i) => (
          <motion.button
            key={sub.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleSelectSub(sub.id)}
            className={`
              w-full px-5 py-4 rounded-xl text-left font-medium text-sm
              border-2 transition-all duration-200
              ${selectedSubId === sub.id
                ? 'border-amber-500 bg-amber-50 text-amber-900'
                : `border-gray-200 ${selectedCategory.color} ${selectedCategory.textColor} hover:border-amber-300`
              }
            `}
          >
            <span className="flex items-center justify-between">
              <span>{sub.name}</span>
              {sub.subSubs && sub.subSubs.length > 0 ? (
                <span className="text-xs opacity-60">さらに選ぶ →</span>
              ) : (
                <span className="text-xs opacity-60">診断スタート ⛏️</span>
              )}
            </span>
          </motion.button>
        ))}
      </div>
    </motion.section>
  );
}
