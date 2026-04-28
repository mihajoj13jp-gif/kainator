// ===================================================
// ダミー商品データ（Amazon API連携前の仮データ）
// ===================================================

export type Product = {
  id: string;
  title: string;
  price: number;
  rating: number;
  reviewCount: number;
  badge?: string;       // 「ベストセラー」「Amazonおすすめ」etc
  amazonUrl: string;
  imageEmoji: string;   // 画像代替（API連携後は imageUrl に置き換え）
  subCategoryId: string;
};

// キーボード ダミー商品
export const DUMMY_PRODUCTS: Product[] = [
  {
    id: "kbd-1",
    title: "HHKB Professional Hybrid Type-S 日本語配列 墨",
    price: 36850,
    rating: 4.5,
    reviewCount: 1243,
    badge: "プレミアム",
    amazonUrl: "#",
    imageEmoji: "⌨️",
    subCategoryId: "pc-keyboard",
  },
  {
    id: "kbd-2",
    title: "Keychron K2 Pro QMK/VIA ワイヤレス メカニカルキーボード",
    price: 14880,
    rating: 4.4,
    reviewCount: 2891,
    badge: "コスパ最強",
    amazonUrl: "#",
    imageEmoji: "⌨️",
    subCategoryId: "pc-keyboard",
  },
  {
    id: "kbd-3",
    title: "Logicool MX Keys S 高度なワイヤレスキーボード",
    price: 11990,
    rating: 4.3,
    reviewCount: 8421,
    badge: "Amazonおすすめ",
    amazonUrl: "#",
    imageEmoji: "⌨️",
    subCategoryId: "pc-keyboard",
  },
  // フォールバック汎用（カテゴリー未対応時）
  {
    id: "generic-1",
    title: "人気商品 No.1 ランキング上位アイテム",
    price: 9800,
    rating: 4.2,
    reviewCount: 3500,
    badge: "ベストセラー",
    amazonUrl: "#",
    imageEmoji: "📦",
    subCategoryId: "generic",
  },
  {
    id: "generic-2",
    title: "コスパ最強！高評価おすすめアイテム",
    price: 5980,
    rating: 4.1,
    reviewCount: 5200,
    badge: "コスパ",
    amazonUrl: "#",
    imageEmoji: "📦",
    subCategoryId: "generic",
  },
  {
    id: "generic-3",
    title: "プレミアム品質 満足度98%の選ばれたアイテム",
    price: 19800,
    rating: 4.6,
    reviewCount: 890,
    badge: "高評価",
    amazonUrl: "#",
    imageEmoji: "📦",
    subCategoryId: "generic",
  },
];

/** サブカテゴリーIDに対応するダミー商品3件を返す */
export function getProductsForSub(subId: string): Product[] {
  const specific = DUMMY_PRODUCTS.filter((p) => p.subCategoryId === subId);
  if (specific.length >= 3) return specific.slice(0, 3);
  return DUMMY_PRODUCTS.filter((p) => p.subCategoryId === "generic").slice(0, 3);
}
