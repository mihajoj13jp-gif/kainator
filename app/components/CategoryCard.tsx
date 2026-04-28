'use client';

import { motion } from 'framer-motion';
import type { TopCategory } from '../constants/categories';
import { useGuuchan } from '../contexts/GuuchanContext';

type Props = {
  category: TopCategory;
  index: number;   // アニメーション stagger 用
};

export default function CategoryCard({ category, index }: Props) {
  const { handleSelectCategory, selectedCategory } = useGuuchan();

  const isSelected = selectedCategory?.id === category.id;

  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: index * 0.05,
        duration: 0.3,
        ease: 'easeOut',
      }}
      whileHover={{ scale: 1.04, y: -3 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => handleSelectCategory(category)}
      className={`
        relative flex flex-col items-center justify-center gap-2
        rounded-2xl p-4 aspect-square w-full
        border-2 transition-all duration-200 cursor-pointer
        ${category.color} ${category.textColor}
        ${isSelected
          ? 'border-amber-500 shadow-lg ring-2 ring-amber-400 ring-offset-1'
          : 'border-transparent hover:border-amber-300 shadow hover:shadow-md'
        }
      `}
      aria-label={category.name}
    >
      {/* アイコン */}
      <span className="text-3xl sm:text-4xl leading-none" role="img" aria-hidden="true">
        {category.icon}
      </span>

      {/* カテゴリー名 */}
      <span className="text-xs sm:text-sm font-bold text-center leading-tight">
        {category.name}
      </span>

      {/* 説明 */}
      <span className="text-[10px] sm:text-xs text-center opacity-70 leading-tight hidden sm:block">
        {category.description}
      </span>

      {/* プレゼントカテゴリーの特別バッジ */}
      {category.isPresent && (
        <span className="absolute top-1 right-1 text-xs">🎀</span>
      )}

      {/* 選択済みインジケーター */}
      {isSelected && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-1 left-1 w-4 h-4 bg-amber-500 rounded-full flex items-center justify-center"
        >
          <span className="text-white text-[8px]">✓</span>
        </motion.span>
      )}
    </motion.button>
  );
}
