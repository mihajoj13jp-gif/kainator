// ===================================================
// 買いネーター カテゴリー階層定義
// ===================================================

export type SubSubCategory = {
  id: string;
  name: string;
  keywords: string[];
  minPrice?: number;
  maxPrice?: number;
};

export type SubCategory = {
  id: string;
  name: string;
  keywords?: string[];
  subSubs?: SubSubCategory[];
  minPrice?: number;
  maxPrice?: number;
};

export type TopCategory = {
  id: string;
  name: string;
  icon: string;
  description: string;
  color: string;       // Tailwind bg color class
  textColor: string;   // Tailwind text color class
  subs: SubCategory[];
  isPresent?: boolean; // trueの場合ぐぅちゃんが正装 (ID:7)
};

// ===================================================
// 12カテゴリー定義
// ===================================================
export const CATEGORIES: TopCategory[] = [
  // ① PC・周辺機器
  {
    id: "pc",
    name: "PC・周辺機器",
    icon: "💻",
    description: "キーボードからPC本体まで",
    color: "bg-blue-100",
    textColor: "text-blue-900",
    subs: [
      {
        id: "pc-keyboard",
        name: "キーボード",
        keywords: ["キーボード", "keyboard", "メカニカル", "無線"],
      },
      {
        id: "pc-main",
        name: "PC本体",
        keywords: ["ノートPC", "デスクトップ", "laptop", "パソコン"],
      },
      {
        id: "pc-mouse",
        name: "マウス",
        keywords: ["マウス", "mouse", "トラックボール", "ゲーミング"],
      },
      {
        id: "pc-monitor",
        name: "モニター",
        keywords: ["モニター", "ディスプレイ", "4K", "液晶"],
      },
      {
        id: "pc-storage",
        name: "記録媒体",
        keywords: ["SSD", "HDD", "USBメモリ", "SDカード", "ストレージ"],
      },
    ],
  },

  // ② フィットネス
  {
    id: "fitness",
    name: "フィットネス",
    icon: "💪",
    description: "運動・健康グッズを探す",
    color: "bg-orange-100",
    textColor: "text-orange-900",
    subs: [
      {
        id: "fitness-lose-weight",
        name: "痩せたい",
        keywords: ["ダイエット", "脂肪燃焼", "エクササイズ", "フィットネス"],
      },
      {
        id: "fitness-muscle",
        name: "鍛えたい",
        keywords: ["筋トレ", "ダンベル", "プロテイン", "ホームジム"],
      },
    ],
  },

  // ③ プレゼント（正装ぐぅちゃん）
  {
    id: "present",
    name: "プレゼント",
    icon: "🎁",
    description: "大切な人へのギフトを探す",
    color: "bg-pink-100",
    textColor: "text-pink-900",
    isPresent: true,
    subs: [
      {
        id: "present-male",
        name: "男性向け",
        subSubs: [
          {
            id: "present-male-colleague",
            name: "同僚・上司へ",
            keywords: ["男性 プレゼント", "職場 ギフト"],
          },
          {
            id: "present-male-lover",
            name: "恋人・パートナーへ",
            keywords: ["彼氏 プレゼント", "男性 恋人 ギフト"],
          },
          {
            id: "present-male-family",
            name: "家族へ",
            keywords: ["父 プレゼント", "男性 家族 ギフト"],
          },
        ],
      },
      {
        id: "present-female",
        name: "女性向け",
        subSubs: [
          {
            id: "present-female-colleague",
            name: "同僚・上司へ",
            keywords: ["女性 プレゼント", "職場 ギフト"],
          },
          {
            id: "present-female-lover",
            name: "恋人・パートナーへ",
            keywords: ["彼女 プレゼント", "女性 恋人 ギフト"],
          },
          {
            id: "present-female-family",
            name: "家族へ",
            keywords: ["母 プレゼント", "女性 家族 ギフト"],
          },
        ],
      },
    ],
  },

  // ④ キッチン・調理器具
  {
    id: "kitchen",
    name: "キッチン・調理",
    icon: "🍳",
    description: "料理をもっと楽しく",
    color: "bg-yellow-100",
    textColor: "text-yellow-900",
    subs: [
      {
        id: "kitchen-cookware",
        name: "鍋・フライパン",
        keywords: ["フライパン", "鍋", "IH対応", "セラミック"],
      },
      {
        id: "kitchen-appliance",
        name: "調理家電",
        keywords: ["電気圧力鍋", "電子レンジ", "オーブン", "炊飯器"],
      },
      {
        id: "kitchen-knife",
        name: "包丁・カトラリー",
        keywords: ["包丁", "まな板", "ナイフ", "カトラリー"],
      },
      {
        id: "kitchen-storage",
        name: "保存・収納",
        keywords: ["保存容器", "タッパー", "真空パック", "冷蔵庫収納"],
      },
    ],
  },

  // ⑤ スマートフォン・タブレット
  {
    id: "smartphone",
    name: "スマホ・タブレット",
    icon: "📱",
    description: "端末&アクセサリーを探す",
    color: "bg-purple-100",
    textColor: "text-purple-900",
    subs: [
      {
        id: "smartphone",
        name: "スマホ（本体）",
        keywords: ["スマートフォン", "iPhone", "Android", "Galaxy", "Pixel"],
      },
      {
        id: "mobile_battery",
        name: "モバイルバッテリー",
        keywords: ["モバイルバッテリー", "充電器 持ち運び", "大容量 バッテリー"],
      },
      {
        id: "case_cover",
        name: "ケース・カバー",
        keywords: ["スマホケース", "iPhone ケース", "Android ケース"],
      },
      {
        id: "charger_cable",
        name: "充電器・ケーブル",
        keywords: ["充電器", "ワイヤレス充電", "USB-C ケーブル"],
      },
      {
        id: "tablet",
        name: "タブレット",
        keywords: ["iPad", "タブレット", "Android タブレット"],
      },
      {
        id: "accessories",
        name: "その他アクセサリー",
        keywords: ["スマホスタンド", "フィルム", "イヤホン ワイヤレス"],
      },
    ],
  },

  // ⑥ 本・読書
  {
    id: "books",
    name: "本・読書",
    icon: "📚",
    description: "知識と物語の世界へ",
    color: "bg-green-100",
    textColor: "text-green-900",
    subs: [
      {
        id: "books-business",
        name: "ビジネス・自己啓発",
        keywords: ["ビジネス書", "自己啓発", "マーケティング", "経営"],
      },
      {
        id: "books-novel",
        name: "小説・文学",
        keywords: ["小説", "文庫本", "ラノベ", "ミステリー"],
      },
      {
        id: "books-manga",
        name: "漫画・コミック",
        keywords: ["漫画", "コミック", "マンガ"],
      },
      {
        id: "books-tech",
        name: "技術・プログラミング",
        keywords: ["プログラミング", "技術書", "エンジニア", "IT"],
      },
      {
        id: "books-ereader",
        name: "電子書籍リーダー",
        keywords: ["Kindle", "電子書籍リーダー", "kobo"],
      },
    ],
  },

  // ⑦ ゲーム
  {
    id: "game",
    name: "ゲーム",
    icon: "🎮",
    description: "ゲーム機からソフトまで",
    color: "bg-red-100",
    textColor: "text-red-900",
    subs: [
      {
        id: "game-console",
        name: "ゲーム機本体",
        keywords: ["Nintendo Switch", "PS5", "Xbox", "ゲーム機"],
      },
      {
        id: "game-software",
        name: "ソフト・ゲームソフト",
        keywords: ["ゲームソフト", "PS5 ソフト", "Switch ソフト"],
      },
      {
        id: "game-controller",
        name: "コントローラー",
        keywords: ["コントローラー", "ゲームパッド", "ジョイスティック"],
      },
      {
        id: "game-pc",
        name: "PCゲーミング",
        keywords: ["ゲーミングPC", "ゲーミングマウス", "ゲーミングキーボード"],
      },
    ],
  },

  // ⑧ ファッション
  {
    id: "fashion",
    name: "ファッション",
    icon: "👕",
    description: "トレンドアイテムを発見",
    color: "bg-indigo-100",
    textColor: "text-indigo-900",
    subs: [
      {
        id: "fashion-tops",
        name: "トップス",
        keywords: ["Tシャツ", "シャツ", "カットソー", "ニット"],
      },
      {
        id: "fashion-bottoms",
        name: "ボトムス",
        keywords: ["デニム", "スラックス", "スカート", "パンツ"],
      },
      {
        id: "fashion-shoes",
        name: "シューズ",
        keywords: ["スニーカー", "ブーツ", "パンプス", "サンダル"],
      },
      {
        id: "fashion-bag",
        name: "バッグ・小物",
        keywords: ["バッグ", "財布", "ベルト", "アクセサリー"],
      },
    ],
  },

  // ⑨ 美容・コスメ
  {
    id: "beauty",
    name: "美容・コスメ",
    icon: "💄",
    description: "スキンケアからメイクまで",
    color: "bg-rose-100",
    textColor: "text-rose-900",
    subs: [
      {
        id: "beauty-skincare",
        name: "スキンケア",
        keywords: ["化粧水", "乳液", "美容液", "洗顔"],
      },
      {
        id: "beauty-makeup",
        name: "メイクアップ",
        keywords: ["ファンデーション", "リップ", "アイシャドウ", "コスメ"],
      },
      {
        id: "beauty-hair",
        name: "ヘアケア",
        keywords: ["シャンプー", "トリートメント", "ヘアオイル", "ドライヤー"],
      },
      {
        id: "beauty-tool",
        name: "美容ツール・機器",
        keywords: ["脱毛器", "美顔器", "電動歯ブラシ", "フェイスローラー"],
      },
    ],
  },

  // ⑩ 家電・AV機器
  {
    id: "electronics",
    name: "家電・AV機器",
    icon: "📺",
    description: "生活を便利にする家電",
    color: "bg-teal-100",
    textColor: "text-teal-900",
    subs: [
      {
        id: "electronics-tv",
        name: "テレビ・プロジェクター",
        keywords: ["4K テレビ", "液晶テレビ", "プロジェクター"],
      },
      {
        id: "electronics-audio",
        name: "オーディオ・スピーカー",
        keywords: ["Bluetoothスピーカー", "イヤホン", "ヘッドフォン", "サウンドバー"],
      },
      {
        id: "electronics-vacuum",
        name: "掃除機・生活家電",
        keywords: ["ロボット掃除機", "掃除機", "空気清浄機", "加湿器"],
      },
      {
        id: "electronics-smart",
        name: "スマートホーム",
        keywords: ["スマートスピーカー", "Amazon Echo", "スマートライト"],
      },
    ],
  },

  // ⑪ アウトドア・スポーツ
  {
    id: "outdoor",
    name: "アウトドア・スポーツ",
    icon: "⛺",
    description: "外で遊ぶためのギア",
    color: "bg-lime-100",
    textColor: "text-lime-900",
    subs: [
      {
        id: "walking_jogging",
        name: "ウォーキング・ジョギング",
        keywords: ["ランニングシューズ", "ジョギング", "ウォーキング", "スポーツウェア"],
      },
      {
        id: "outdoor-camping",
        name: "キャンプ用品",
        keywords: ["テント", "寝袋", "キャンプ道具", "バーベキュー"],
      },
      {
        id: "outdoor-hiking",
        name: "登山・ハイキング",
        keywords: ["登山靴", "リュック", "トレッキングポール", "登山"],
      },
      {
        id: "outdoor-cycling",
        name: "サイクリング",
        keywords: ["自転車", "ロードバイク", "ヘルメット", "サイクル"],
      },
      {
        id: "outdoor-water",
        name: "マリンスポーツ",
        keywords: ["サーフィン", "SUP", "シュノーケル", "水着"],
      },
    ],
  },

  // ⑫ ペット用品
  {
    id: "pet",
    name: "ペット用品",
    icon: "🐾",
    description: "ふわふわのために最高を",
    color: "bg-amber-100",
    textColor: "text-amber-900",
    subs: [
      {
        id: "pet-food",
        name: "ごはん・おやつ",
        keywords: ["ドッグフード", "キャットフード", "ペットおやつ"],
      },
      {
        id: "pet-toy",
        name: "おもちゃ",
        keywords: ["犬 おもちゃ", "猫 おもちゃ", "ペット おもちゃ"],
      },
      {
        id: "pet-care",
        name: "ケア・グルーミング",
        keywords: ["ブラシ", "シャンプー 犬", "爪切り", "ペットケア"],
      },
      {
        id: "pet-bed",
        name: "ベッド・ハウス",
        keywords: ["犬 ベッド", "猫 ハウス", "ペットベッド", "クレート"],
      },
    ],
  },
];

// ===================================================
// ぐぅちゃんのステート定義
// ===================================================
export type GuuchanStateId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type GuuchanState = {
  id: GuuchanStateId;
  name: string;
  emoji: string;
  label: string;
  description: string;
  bgColor: string;
};

export const GUUCHAN_STATES: Record<GuuchanStateId, GuuchanState> = {
  1: {
    id: 1,
    name: "waiting",
    emoji: "🐕",
    label: "待機",
    description: "お座り",
    bgColor: "bg-amber-50",
  },
  2: {
    id: 2,
    name: "dig-start",
    emoji: "🕶️",
    label: "ディグ開始",
    description: "サングラス着用",
    bgColor: "bg-blue-50",
  },
  3: {
    id: 3,
    name: "digging",
    emoji: "⛏️",
    label: "深掘り中",
    description: "お尻だけ穴から出ている",
    bgColor: "bg-orange-50",
  },
  4: {
    id: 4,
    name: "confused",
    emoji: "🤔",
    label: "困惑",
    description: "首を傾げる",
    bgColor: "bg-gray-50",
  },
  5: {
    id: 5,
    name: "found",
    emoji: "📦",
    label: "発見",
    description: "Amazonの箱をくわえている",
    bgColor: "bg-yellow-50",
  },
  6: {
    id: 6,
    name: "proud",
    emoji: "😁",
    label: "ドヤ顔",
    description: "満面の笑み",
    bgColor: "bg-green-50",
  },
  7: {
    id: 7,
    name: "formal",
    emoji: "🎀",
    label: "正装",
    description: "蝶ネクタイ",
    bgColor: "bg-pink-50",
  },
};
