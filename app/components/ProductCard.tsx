'use client';

import { motion } from 'framer-motion';
import type { Product } from '../data/dummyProducts';

// ===================================================
// 商品カード（モーダル内で横スライド表示）
// ===================================================

type Props = {
  product: Product;
  index: number;
};

function StarRating({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <span className="flex items-center gap-0.5" aria-label={`${rating}星`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          className={`text-sm ${
            i < full
              ? 'text-yellow-400'
              : i === full && half
              ? 'text-yellow-300'
              : 'text-gray-300'
          }`}
        >
          ★
        </span>
      ))}
      <span className="text-[11px] text-gray-500 ml-1">{rating.toFixed(1)}</span>
    </span>
  );
}

export default function ProductCard({ product, index }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.35 }}
      className="flex-shrink-0 w-44 flex flex-col rounded-2xl border-2 border-amber-200 bg-white shadow-md overflow-hidden"
    >
      {/* 商品画像（プレースホルダー） */}
      <div className="h-28 bg-gradient-to-br from-amber-50 to-orange-100 flex items-center justify-center relative">
        <span className="text-5xl">{product.imageEmoji}</span>
        {product.badge && (
          <span className="absolute top-2 left-2 text-[9px] font-black bg-amber-500 text-white px-2 py-0.5 rounded-full">
            {product.badge}
          </span>
        )}
      </div>

      {/* 商品情報 */}
      <div className="flex flex-col gap-1.5 p-3 flex-1">
        {/* タイトル */}
        <p className="text-[11px] font-medium text-gray-800 leading-tight line-clamp-3">
          {product.title}
        </p>

        {/* 評価 */}
        <StarRating rating={product.rating} />
        <p className="text-[9px] text-gray-400">({product.reviewCount.toLocaleString()}件)</p>

        {/* 価格 */}
        <p className="text-base font-black text-red-600 mt-auto">
          ¥{product.price.toLocaleString()}
        </p>

        {/* Amazonボタン */}
        <a
          href={product.amazonUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 w-full py-2 rounded-xl bg-yellow-400 hover:bg-yellow-500 transition-colors text-center text-[11px] font-black text-yellow-950 shadow-sm"
          onClick={(e) => {
            // ダミーデータなのでクリック時の遷移を一旦防ぐ
            if (product.amazonUrl === '#') {
              e.preventDefault();
              alert('🚧 Amazon API連携後に有効になるワン！');
            }
          }}
        >
          🛒 Amazonで見る
        </a>
      </div>
    </motion.div>
  );
}
