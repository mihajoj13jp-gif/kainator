// ===================================================
// 質問ツリー型定義 & レジストリ
// ===================================================

import keyboardData from './pc/pc-keyboard.json';

// ── 型定義 ──────────────────────────────────────────

/** 1つの選択肢 */
export type TreeOption = {
  label: string;
  score: 0 | 1 | 2;
  next: number | null;   // null = このルートの診断終了
  target?: string;       // 分岐タグ（"gaming", "work", "mixed"）
  keywords?: string[];
  minPrice?: number;
  maxPrice?: number;
};

/** 1つの質問（選択肢は必ず3択） */
export type TreeQuestion = {
  id: number;
  text: string;
  options: [TreeOption, TreeOption, TreeOption];
};

/** 質問ツリー全体（JSONルート） */
export type QuestionTree = {
  category: string;
  max_questions: number;
  start_id: number;
  questions: TreeQuestion[];
};

/** 回答済みログ1エントリー */
export type AnswerLogEntry = {
  questionId: number;
  questionText: string;
  optionIndex: 0 | 1 | 2;
  chosenLabel: string;
  score: number;
  target?: string;
};

// ── ヘルパー ────────────────────────────────────────

/** QuestionsツリーをIDマップ（id → question）に変換 */
export function buildQuestionMap(tree: QuestionTree): Map<number, TreeQuestion> {
  const map = new Map<number, TreeQuestion>();
  for (const q of tree.questions) {
    map.set(q.id, q as TreeQuestion);
  }
  return map;
}

// ── レジストリ ──────────────────────────────────────

const keyboardTree = keyboardData as QuestionTree;

/** サブカテゴリーID → 質問ツリー マッピング */
const treeRegistry: Record<string, QuestionTree> = {
  'pc-keyboard': keyboardTree,
};

/** 汎用フォールバックツリー（5問線形） */
const genericTree: QuestionTree = {
  category: 'generic',
  max_questions: 5,
  start_id: 1,
  questions: [
    {
      id: 1,
      text: '予算は1万円以上出せますわん？',
      options: [
        { label: 'はい！2万円以上でも！', score: 2, next: 2, keywords: ['高品質'], minPrice: 20000 },
        { label: 'まあ、1万円くらいなら', score: 1, next: 2, minPrice: 10000, maxPrice: 20000 },
        { label: 'いいえ、なるべく安くしたいワン', score: 0, next: 2, keywords: ['コスパ', '安い'], maxPrice: 10000 },
      ],
    },
    {
      id: 2,
      text: '有名ブランドにこだわりますわん？',
      options: [
        { label: 'はい！ブランドは超重要だワン', score: 2, next: 3, keywords: ['有名ブランド', 'メーカー品'] },
        { label: 'まあ、ある程度は気にするワン', score: 1, next: 3, keywords: ['人気ブランド'] },
        { label: 'いいえ、品質が良ければどこでもOK', score: 0, next: 3, keywords: ['コスパ', 'おすすめ'] },
      ],
    },
    {
      id: 3,
      text: '仕事・ビジネス用途で使いますわん？',
      options: [
        { label: 'はい！毎日ガンガン使うワン', score: 2, next: 4, keywords: ['ビジネス', 'プロフェッショナル'] },
        { label: 'たまに仕事でも使うかもワン', score: 1, next: 4, keywords: ['汎用'] },
        { label: 'いいえ、プライベート専用だワン', score: 0, next: 4, keywords: ['家庭用'] },
      ],
    },
    {
      id: 4,
      text: 'コンパクトなサイズが好きですわん？',
      options: [
        { label: 'はい！小さくてスッキリしたいワン', score: 2, next: 5, keywords: ['コンパクト', 'ミニ'] },
        { label: 'どちらでもいいワン', score: 1, next: 5 },
        { label: 'いいえ、大きくて使いやすい方がいいワン', score: 0, next: 5, keywords: ['大型', 'フルサイズ'] },
      ],
    },
    {
      id: 5,
      text: 'デザイン・見た目を重視しますわん？',
      options: [
        { label: '超重要！インテリアの一部だワン', score: 2, next: null, keywords: ['デザイン おしゃれ', 'スタイリッシュ'] },
        { label: 'まあ、かわいければ嬉しいワン', score: 1, next: null, keywords: ['デザイン'] },
        { label: 'いいえ、機能が全てだワン', score: 0, next: null, keywords: ['機能的', '実用的'] },
      ],
    },
  ],
};

/**
 * サブカテゴリーIDに対応する質問ツリーを返す。
 * 未登録の場合は汎用フォールバックを返す。
 */
export function getTreeForSub(subId: string): QuestionTree {
  return treeRegistry[subId] ?? genericTree;
}

/** 5問ごとに中間モーダルを出すインターバル */
export const MID_MODAL_INTERVAL = 5;
