'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGuuchan } from '../contexts/GuuchanContext';
import ProgressBar from './ProgressBar';

// ===================================================
// 診断質問パネル（3-State回答 + チャットログ）
// ツリー分岐型エンジン対応版
// ===================================================

// 選択肢インデックス別スタイル（0=強/1=弱/2=否）
const OPTION_STYLES = [
  {
    bg: 'bg-amber-400',
    border: 'border-amber-500',
    text: 'text-amber-950',
    hover: 'hover:bg-amber-500',
    badgeBg: 'bg-amber-600 border-amber-700 text-white',
    logBg: 'bg-amber-400 text-amber-950',
    icon: '💪',
  },
  {
    bg: 'bg-amber-100',
    border: 'border-amber-300',
    text: 'text-amber-800',
    hover: 'hover:bg-amber-200',
    badgeBg: 'bg-amber-300 border-amber-400 text-amber-900',
    logBg: 'bg-amber-100 text-amber-800',
    icon: '🙂',
  },
  {
    bg: 'bg-gray-100',
    border: 'border-gray-300',
    text: 'text-gray-700',
    hover: 'hover:bg-gray-200',
    badgeBg: 'bg-gray-300 border-gray-400 text-gray-700',
    logBg: 'bg-gray-200 text-gray-700',
    icon: '🙅',
  },
] as const;

// 分岐タグバッジ
const TARGET_BADGES: Record<string, { label: string; color: string }> = {
  gaming: { label: '🎮 ゲームルート', color: 'bg-red-100 text-red-700 border-red-200' },
  work:   { label: '💼 仕事ルート',   color: 'bg-blue-100 text-blue-700 border-blue-200' },
  mixed:  { label: '🔀 ミックスルート', color: 'bg-purple-100 text-purple-700 border-purple-200' },
};

export default function QuestionPanel() {
  const {
    currentQuestion,
    answeredCount,
    answeredLog,
    answerQuestion,
    score,
    questionTree,
    diagnosisTarget,
    reset,
  } = useGuuchan();

  const chatBottomRef = useRef<HTMLDivElement>(null);
  const maxQuestions = questionTree?.max_questions ?? 20;

  // 回答のたびにチャットログを最下部へスクロール
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [answeredLog.length]);

  if (!currentQuestion) return null;

  const targetBadge = diagnosisTarget ? TARGET_BADGES[diagnosisTarget] : null;

  return (
    <div className="flex flex-col w-full max-w-xl mx-auto px-3 sm:px-4 gap-3">
      {/* ── 穴掘りゲージ ──────────────────────────────── */}
      <ProgressBar answered={answeredCount} maxQuestions={maxQuestions} />

      {/* ── スコア＆ルートバッジ ──────────────────────── */}
      <div className="flex items-center justify-between px-1 gap-2 flex-wrap">
        {targetBadge ? (
          <span className={`text-[10px] font-bold border rounded-full px-2.5 py-0.5 ${targetBadge.color}`}>
            {targetBadge.label}
          </span>
        ) : (
          <span className="text-[10px] text-gray-400">Q{answeredCount + 1} / 最大{maxQuestions}問</span>
        )}
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-amber-700 font-bold bg-amber-50 border border-amber-200 rounded-full px-3 py-0.5">
            発掘スコア：{score}pt
          </span>
          <button
            onClick={reset}
            className="text-[10px] text-gray-400 hover:text-gray-600 transition-colors"
          >
            ✕ やり直す
          </button>
        </div>
      </div>

      {/* ── チャットログ（回答済み） ───────────────────── */}
      {answeredLog.length > 0 && (
        <div className="flex flex-col gap-3 max-h-52 overflow-y-auto pr-1 rounded-xl">
          {answeredLog.map((entry) => {
            const style = OPTION_STYLES[entry.optionIndex];
            return (
              <motion.div
                key={`${entry.questionId}-${entry.optionIndex}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col gap-1.5"
              >
                {/* ぐぅちゃんの質問（左） */}
                <div className="flex items-end gap-2">
                  <span className="text-xl flex-shrink-0">🐕</span>
                  <div className="max-w-[82%] bg-white border border-amber-200 rounded-2xl rounded-bl-sm px-3 py-2 text-xs text-gray-600 shadow-sm">
                    {entry.questionText}
                  </div>
                </div>
                {/* ユーザーの回答（右） */}
                <div className="flex justify-end items-end gap-2">
                  <div className={`max-w-[78%] rounded-2xl rounded-br-sm px-3 py-2 text-xs font-medium shadow-sm ${style.logBg}`}>
                    {style.icon} {entry.chosenLabel}
                    {entry.score > 0 && (
                      <span className="ml-1 text-[9px] opacity-60">(+{entry.score}pt)</span>
                    )}
                  </div>
                  <span className="text-lg flex-shrink-0">🧑</span>
                </div>
              </motion.div>
            );
          })}
          <div ref={chatBottomRef} />
        </div>
      )}

      {/* ── 現在の質問 ────────────────────────────────── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          className="flex flex-col gap-3"
        >
          {/* 質問吹き出し */}
          <div className="flex items-end gap-2">
            <span className="text-2xl flex-shrink-0">🐕</span>
            <div className="relative bg-white border-2 border-amber-300 rounded-2xl rounded-bl-sm px-4 py-3 text-sm font-medium text-gray-800 shadow-md flex-1">
              {currentQuestion.text}
              <span className="absolute -bottom-3 left-4 w-0 h-0 border-l-8 border-r-8 border-t-[12px] border-l-transparent border-r-transparent border-t-amber-300" />
              <span className="absolute -bottom-[10px] left-4 w-0 h-0 border-l-[7px] border-r-[7px] border-t-[11px] border-l-transparent border-r-transparent border-t-white" />
            </div>
          </div>

          {/* ── 3択ボタン ──────────────────────────────── */}
          <div className="flex flex-col gap-2.5 mt-1">
            {currentQuestion.options.map((option, idx) => {
              const style = OPTION_STYLES[idx as 0 | 1 | 2];
              return (
                <motion.button
                  key={idx}
                  whileHover={{ scale: 1.015, x: 2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => answerQuestion(idx as 0 | 1 | 2)}
                  className={`
                    w-full flex items-center gap-3
                    px-4 py-4 sm:py-3.5
                    rounded-2xl border-2
                    font-medium text-sm text-left
                    transition-colors duration-150
                    shadow-sm active:shadow-none
                    touch-manipulation
                    ${style.bg} ${style.border} ${style.text} ${style.hover}
                  `}
                >
                  {/* スコアバッジ */}
                  <span
                    className={`
                      flex-shrink-0 w-7 h-7 sm:w-8 sm:h-8
                      rounded-full flex items-center justify-center
                      text-[11px] font-black border-2 leading-none
                      ${style.badgeBg}
                    `}
                  >
                    +{option.score}
                  </span>

                  {/* ラベル */}
                  <span className="flex-1 leading-snug">{option.label}</span>

                  {/* アイコン */}
                  <span className="text-base sm:text-lg flex-shrink-0">{style.icon}</span>
                </motion.button>
              );
            })}
          </div>

          {/* 進捗インジケーター（テキスト） */}
          <div className="text-center text-[11px] text-gray-400 mt-0.5">
            {answeredCount + 1}問目 / 最大{maxQuestions}問
            {diagnosisTarget && (
              <span className="ml-2 opacity-70">
                （{diagnosisTarget === 'gaming' ? '🎮ゲームルート' : '💼仕事ルート'}）
              </span>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
