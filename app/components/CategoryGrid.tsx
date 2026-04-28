'use client';

import { motion } from 'framer-motion';
import { CATEGORIES } from '../constants/categories';
import CategoryCard from './CategoryCard';
import { useGuuchan } from '../contexts/GuuchanContext';

// ===================================================
// トップカテゴリー 3×4 グリッド
// ===================================================

export default function CategoryGrid() {
  const { selectedCategory, phase } = useGuuchan();

  // サブカテゴリー選択フェーズに移ったら縮小表示
  if (phase !== 'top' && selectedCategory) {
    return null; // 後のフェーズで別コンポーネントが担当
  }

  return (
    <section className="w-full max-w-2xl mx-auto px-4">
      <motion.h2
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-center text-lg font-bold text-gray-700 mb-4"
      >
        どのカテゴリーを探すワン？
      </motion.h2>

      {/* 3列グリッド（12カード = 4行） */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {CATEGORIES.map((cat, i) => (
          <CategoryCard key={cat.id} category={cat} index={i} />
        ))}
      </div>
    </section>
  );
}
