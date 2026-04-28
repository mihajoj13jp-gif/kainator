'use client';

import { createContext, useContext, useState, useRef, ReactNode } from 'react';
import type { GuuchanStateId, TopCategory } from '../constants/categories';
import {
  type TreeQuestion,
  type QuestionTree,
  type AnswerLogEntry,
  buildQuestionMap,
  getTreeForSub,
  MID_MODAL_INTERVAL,
} from '../data/questions/index';

// ===================================================
// ぐぅちゃん ステート管理コンテキスト
// ===================================================

export type DiagnosisPhase =
  | 'top'        // トップカテゴリー選択
  | 'sub'        // サブカテゴリー選択
  | 'subsub'     // サブサブカテゴリー選択
  | 'questions'  // 診断質問
  | 'results';   // 結果表示

type GuuchanContextValue = {
  // ── ぐぅちゃんの表情 ───────────────────────────────
  guuchanState: GuuchanStateId;
  setGuuchanState: (id: GuuchanStateId) => void;

  // ── 診断フェーズ ──────────────────────────────────
  phase: DiagnosisPhase;
  setPhase: (phase: DiagnosisPhase) => void;

  // ── カテゴリー選択 ────────────────────────────────
  selectedCategory: TopCategory | null;
  selectedSubId: string | null;
  selectedSubSubId: string | null;
  setSelectedSubSubId: (id: string | null) => void;

  // ── 質問ツリーエンジン ────────────────────────────
  questionTree: QuestionTree | null;
  questionMap: Map<number, TreeQuestion>;
  currentQuestionId: number | null;    // null = 診断終了
  currentQuestion: TreeQuestion | null;
  answeredCount: number;               // 回答済み問数（5問モーダルトリガー用）
  answeredLog: AnswerLogEntry[];
  diagnosisTarget: string | null;      // "gaming" | "work" | "mixed" | null

  // ── スコア・検索パラメーター ───────────────────────
  score: number;
  keywords: string[];
  minPrice: number | null;
  maxPrice: number | null;

  // ── 中間報告モーダル ──────────────────────────────
  showMidModal: boolean;
  setShowMidModal: (v: boolean) => void;
  isFinalModal: boolean;

  // ── アクション ────────────────────────────────────
  handleSelectCategory: (cat: TopCategory) => void;
  startQuestions: (subId: string) => Promise<void>;
  answerQuestion: (optionIndex: 0 | 1 | 2) => void;
  continueDigging: () => void;
  reset: () => void;
};

const GuuchanContext = createContext<GuuchanContextValue | null>(null);

export function GuuchanProvider({ children }: { children: ReactNode }) {
  // ── ぐぅちゃん ─────────────────────────────────────
  const [guuchanState, setGuuchanState] = useState<GuuchanStateId>(1);

  // ── フェーズ ───────────────────────────────────────
  const [phase, setPhase] = useState<DiagnosisPhase>('top');

  // ── カテゴリー ──────────────────────────────────────
  const [selectedCategory, setSelectedCategory] = useState<TopCategory | null>(null);
  const [selectedSubId, setSelectedSubId] = useState<string | null>(null);
  const [selectedSubSubId, setSelectedSubSubId] = useState<string | null>(null);

  // ── 質問ツリーエンジン ──────────────────────────────
  const [questionTree, setQuestionTree] = useState<QuestionTree | null>(null);
  const [questionMap, setQuestionMap] = useState<Map<number, TreeQuestion>>(new Map());
  const [currentQuestionId, setCurrentQuestionId] = useState<number | null>(null);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [answeredLog, setAnsweredLog] = useState<AnswerLogEntry[]>([]);
  const [diagnosisTarget, setDiagnosisTarget] = useState<string | null>(null);

  // stale closure を防ぐための ref
  const currentQuestionIdRef = useRef<number | null>(null);
  const answeredCountRef = useRef(0);
  const questionMapRef = useRef<Map<number, TreeQuestion>>(new Map());
  const questionTreeRef = useRef<QuestionTree | null>(null);

  // ── スコア・検索 ────────────────────────────────────
  const [score, setScore] = useState(0);
  const [keywords, setKeywords] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState<number | null>(null);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);

  // ── モーダル ───────────────────────────────────────
  const [showMidModal, setShowMidModal] = useState(false);
  const [isFinalModal, setIsFinalModal] = useState(false);

  // ── 現在の質問を算出（レンダリング用） ──────────────
  const currentQuestion = currentQuestionId !== null
    ? (questionMap.get(currentQuestionId) ?? null)
    : null;

  // ── アクション ─────────────────────────────────────

  /** トップカテゴリー選択 */
  const handleSelectCategory = (cat: TopCategory) => {
    setSelectedCategory(cat);
    setPhase('sub');
    setGuuchanState(cat.isPresent ? 7 : 2);
  };

  /** サブカテゴリー選択 → 質問フェーズ開始（APIから最新JSONを取得） */
  const startQuestions = async (subId: string) => {
    const topCatId = selectedCategory?.id ?? '';

    let tree: QuestionTree;
    try {
      const res = await fetch(
        `/api/admin/questions/${topCatId}/${subId}`,
        { cache: 'no-store' },
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      // _isNew フラグは診断エンジンに不要なので除去
      const { _isNew: _, ...treeData } = data as Record<string, unknown>;
      tree = treeData as QuestionTree;
    } catch (err) {
      console.warn('[startQuestions] API fetch failed, falling back to static data:', err);
      tree = getTreeForSub(subId);
    }

    const map = buildQuestionMap(tree);

    setSelectedSubId(subId);
    setQuestionTree(tree);
    setQuestionMap(map);
    setCurrentQuestionId(tree.start_id);
    setAnsweredCount(0);
    setAnsweredLog([]);
    setDiagnosisTarget(null);
    setScore(0);
    setKeywords([]);
    setMinPrice(null);
    setMaxPrice(null);
    setShowMidModal(false);
    setIsFinalModal(false);
    setPhase('questions');
    setGuuchanState(2);

    currentQuestionIdRef.current = tree.start_id;
    answeredCountRef.current = 0;
    questionMapRef.current = map;
    questionTreeRef.current = tree;
  };

  /** 回答処理（optionIndex: 0=強/1=弱/2=否） */
  const answerQuestion = (optionIndex: 0 | 1 | 2) => {
    const qId = currentQuestionIdRef.current;
    const map = questionMapRef.current;
    const tree = questionTreeRef.current;

    if (qId === null || !tree) return;

    const current = map.get(qId);
    if (!current) return;

    const option = current.options[optionIndex];

    // ── ログ追加 ──────────────────────────────────
    setAnsweredLog((prev) => [
      ...prev,
      {
        questionId: current.id,
        questionText: current.text,
        optionIndex,
        chosenLabel: option.label,
        score: option.score,
        target: option.target,
      },
    ]);

    // ── スコア・検索パラメーター更新 ──────────────
    if (option.score > 0) setScore((s) => s + option.score);

    if (option.keywords && option.keywords.length > 0) {
      setKeywords((prev) => [
        ...prev,
        ...option.keywords!.filter((k) => k && !prev.includes(k)),
      ]);
    }
    if (option.minPrice != null) setMinPrice(option.minPrice);
    if (option.maxPrice != null) setMaxPrice(option.maxPrice);

    // ── 分岐タグ記録 ──────────────────────────────
    if (option.target) setDiagnosisTarget(option.target);

    // ── 次の状態を決定 ──────────────────────────────
    const newAnsweredCount = answeredCountRef.current + 1;
    setAnsweredCount(newAnsweredCount);
    answeredCountRef.current = newAnsweredCount;

    const isMaxReached = newAnsweredCount >= tree.max_questions;
    const isTerminal = option.next === null || isMaxReached;

    if (isTerminal) {
      // 診断完了
      setCurrentQuestionId(null);
      currentQuestionIdRef.current = null;
      setIsFinalModal(true);
      setShowMidModal(true);
      setGuuchanState(6); // ドヤ顔
    } else if (newAnsweredCount % MID_MODAL_INTERVAL === 0) {
      // 5問ごとの中間チェックポイント
      setCurrentQuestionId(option.next!);
      currentQuestionIdRef.current = option.next!;
      setIsFinalModal(false);
      setShowMidModal(true);
      setGuuchanState(5); // 発見
    } else {
      // 続行
      setCurrentQuestionId(option.next!);
      currentQuestionIdRef.current = option.next!;
      setGuuchanState(newAnsweredCount >= MID_MODAL_INTERVAL ? 3 : 2);
    }
  };

  /** モーダルの「もっと深くディグる！」/ 「最終結果を見る」 */
  const continueDigging = () => {
    setShowMidModal(false);
    if (isFinalModal) {
      setPhase('results');
      setGuuchanState(6);
    } else {
      // 続行：深掘り中に切り替え
      setGuuchanState(3);
    }
  };

  /** 全リセット */
  const reset = () => {
    setGuuchanState(1);
    setPhase('top');
    setSelectedCategory(null);
    setSelectedSubId(null);
    setSelectedSubSubId(null);
    setQuestionTree(null);
    setQuestionMap(new Map());
    setCurrentQuestionId(null);
    setAnsweredCount(0);
    setAnsweredLog([]);
    setDiagnosisTarget(null);
    setScore(0);
    setKeywords([]);
    setMinPrice(null);
    setMaxPrice(null);
    setShowMidModal(false);
    setIsFinalModal(false);

    currentQuestionIdRef.current = null;
    answeredCountRef.current = 0;
    questionMapRef.current = new Map();
    questionTreeRef.current = null;
  };

  return (
    <GuuchanContext.Provider
      value={{
        guuchanState,
        setGuuchanState,
        phase,
        setPhase,
        selectedCategory,
        selectedSubId,
        selectedSubSubId,
        setSelectedSubSubId,
        questionTree,
        questionMap,
        currentQuestionId,
        currentQuestion,
        answeredCount,
        answeredLog,
        diagnosisTarget,
        score,
        keywords,
        minPrice,
        maxPrice,
        showMidModal,
        setShowMidModal,
        isFinalModal,
        handleSelectCategory,
        startQuestions,
        answerQuestion,
        continueDigging,
        reset,
      }}
    >
      {children}
    </GuuchanContext.Provider>
  );
}

export function useGuuchan(): GuuchanContextValue {
  const ctx = useContext(GuuchanContext);
  if (!ctx) throw new Error('useGuuchan must be used inside GuuchanProvider');
  return ctx;
}
