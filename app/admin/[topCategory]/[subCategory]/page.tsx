'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { CATEGORIES } from '../../../constants/categories';

// ===================================================
// 型定義（管理エディター専用・ミュータブル版）
// ===================================================

type OptionData = {
  label: string;
  score: 0 | 1 | 2;
  next: number | null;
  target?: string;
  keywords?: string[];
  minPrice?: number | null;
  maxPrice?: number | null;
};

type QuestionData = {
  id: number;
  text: string;
  options: [OptionData, OptionData, OptionData];
};

type TreeData = {
  category: string;
  max_questions: number;
  start_id: number;
  questions: QuestionData[];
  _isNew?: boolean;
};

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

// ===================================================
// バリデーション関数
// ===================================================

function validateTree(raw: unknown): { ok: true; tree: TreeData } | { ok: false; error: string } {
  if (typeof raw !== 'object' || raw === null) return { ok: false, error: 'JSONオブジェクトが必要です' };
  const obj = raw as Record<string, unknown>;

  if (typeof obj.category !== 'string') return { ok: false, error: '"category" フィールド（文字列）が必要です' };
  if (typeof obj.max_questions !== 'number') return { ok: false, error: '"max_questions" フィールド（数値）が必要です' };
  if (typeof obj.start_id !== 'number') return { ok: false, error: '"start_id" フィールド（数値）が必要です' };
  if (!Array.isArray(obj.questions) || obj.questions.length === 0) {
    return { ok: false, error: '"questions" 配列（1件以上）が必要です' };
  }

  for (let i = 0; i < obj.questions.length; i++) {
    const q = obj.questions[i] as Record<string, unknown>;
    if (typeof q.id !== 'number') return { ok: false, error: `questions[${i}]: "id" は数値が必要です` };
    if (typeof q.text !== 'string' || q.text.trim() === '') {
      return { ok: false, error: `Q${q.id}: "text" は空でない文字列が必要です` };
    }
    if (!Array.isArray(q.options) || q.options.length !== 3) {
      return { ok: false, error: `Q${q.id}: "options" は3つの選択肢が必要です（現在 ${Array.isArray(q.options) ? q.options.length : '非配列'}）` };
    }
    for (let j = 0; j < 3; j++) {
      const opt = (q.options as unknown[])[j] as Record<string, unknown>;
      if (typeof opt.label !== 'string' || opt.label.trim() === '') {
        return { ok: false, error: `Q${q.id} 選択肢[${j}]: "label" は空でない文字列が必要です` };
      }
      if (![0, 1, 2].includes(opt.score as number)) {
        return { ok: false, error: `Q${q.id} 選択肢[${j}]: "score" は 0, 1, 2 のいずれかが必要です（現在: ${opt.score}）` };
      }
      if (opt.next !== null && typeof opt.next !== 'number') {
        return { ok: false, error: `Q${q.id} 選択肢[${j}]: "next" は数値か null が必要です（現在: ${opt.next}）` };
      }
    }
  }
  return { ok: true, tree: raw as TreeData };
}

// ===================================================
// サブコンポーネント：次IDドロップダウン
// ===================================================

function NextSelect({
  value,
  onChange,
  questions,
  currentId,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
  questions: QuestionData[];
  currentId: number;
}) {
  const sorted = [...questions].sort((a, b) => a.id - b.id);
  return (
    <select
      value={value === null ? '' : String(value)}
      onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
      className="w-full text-sm border border-gray-300 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
    >
      <option value="">── 診断終了 (null) ──</option>
      {sorted.map((q) => (
        <option key={q.id} value={q.id} disabled={q.id === currentId}>
          Q{q.id}: {q.text.length > 45 ? q.text.slice(0, 45) + '…' : q.text}
        </option>
      ))}
    </select>
  );
}

// ===================================================
// サブコンポーネント：選択肢エディター（1つ）
// ===================================================

const OPTION_COLORS = [
  'border-amber-300 bg-amber-50',
  'border-amber-200 bg-amber-50/50',
  'border-gray-200 bg-gray-50',
];
const OPTION_LABELS = ['A（強）💪', 'B（弱）🙂', 'C（否）🙅'];

function OptionEditor({
  opt,
  index,
  questions,
  currentId,
  onChange,
}: {
  opt: OptionData;
  index: number;
  questions: QuestionData[];
  currentId: number;
  onChange: (updated: OptionData) => void;
}) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const update = (partial: Partial<OptionData>) => onChange({ ...opt, ...partial });

  return (
    <div className={`rounded-xl border-2 p-3 ${OPTION_COLORS[index]}`}>
      <div className="text-[11px] font-bold text-gray-500 mb-2">
        選択肢 {OPTION_LABELS[index]}
      </div>

      <div className="mb-2">
        <label className="text-xs text-gray-500 mb-0.5 block">ボタンラベル</label>
        <input
          type="text"
          value={opt.label}
          onChange={(e) => update({ label: e.target.value })}
          placeholder="例：はい！1万以上でも全然OKだワン！"
          className="w-full text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-amber-400"
        />
      </div>

      <div className="flex gap-2 mb-2">
        <div className="flex-shrink-0">
          <label className="text-xs text-gray-500 mb-0.5 block">スコア</label>
          <select
            value={opt.score}
            onChange={(e) => update({ score: Number(e.target.value) as 0 | 1 | 2 })}
            className="text-sm border border-gray-300 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            <option value={2}>+2（強）</option>
            <option value={1}>+1（弱）</option>
            <option value={0}>+0（否）</option>
          </select>
        </div>
        <div className="flex-1">
          <label className="text-xs text-gray-500 mb-0.5 block">次の質問（next）</label>
          <NextSelect
            value={opt.next}
            onChange={(v) => update({ next: v })}
            questions={questions}
            currentId={currentId}
          />
        </div>
      </div>

      <button
        onClick={() => setShowAdvanced(!showAdvanced)}
        className="text-[11px] text-gray-400 hover:text-gray-600 transition-colors flex items-center gap-1"
      >
        {showAdvanced ? '▲' : '▶'} 詳細設定（target / keywords / 価格）
      </button>

      {showAdvanced && (
        <div className="mt-2 space-y-2">
          <div>
            <label className="text-xs text-gray-500 mb-0.5 block">
              target（分岐タグ: gaming / work / mixed）
            </label>
            <input
              type="text"
              value={opt.target ?? ''}
              onChange={(e) => update({ target: e.target.value || undefined })}
              placeholder="例: gaming"
              className="w-full text-xs border border-gray-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-amber-400"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-0.5 block">
              keywords（カンマ区切り）
            </label>
            <input
              type="text"
              value={opt.keywords?.join(', ') ?? ''}
              onChange={(e) =>
                update({
                  keywords: e.target.value
                    ? e.target.value.split(',').map((k) => k.trim()).filter(Boolean)
                    : undefined,
                })
              }
              placeholder="例: メカニカルキーボード 青軸, 高速入力"
              className="w-full text-xs border border-gray-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-amber-400"
            />
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="text-xs text-gray-500 mb-0.5 block">最低価格（minPrice）</label>
              <input
                type="number"
                value={opt.minPrice ?? ''}
                onChange={(e) =>
                  update({ minPrice: e.target.value ? Number(e.target.value) : null })
                }
                placeholder="例: 10000"
                min={0}
                className="w-full text-xs border border-gray-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
            </div>
            <div className="flex-1">
              <label className="text-xs text-gray-500 mb-0.5 block">最高価格（maxPrice）</label>
              <input
                type="number"
                value={opt.maxPrice ?? ''}
                onChange={(e) =>
                  update({ maxPrice: e.target.value ? Number(e.target.value) : null })
                }
                placeholder="例: 20000"
                min={0}
                className="w-full text-xs border border-gray-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ===================================================
// サブコンポーネント：質問行（展開可）
// ===================================================

function QuestionRow({
  question,
  questions,
  isExpanded,
  onToggle,
  onUpdate,
  onDelete,
  referencedBy,
}: {
  question: QuestionData;
  questions: QuestionData[];
  isExpanded: boolean;
  onToggle: () => void;
  onUpdate: (updated: QuestionData) => void;
  onDelete: () => void;
  referencedBy: number[];
}) {
  const updateOption = (idx: 0 | 1 | 2, updated: OptionData) => {
    const newOptions = [...question.options] as [OptionData, OptionData, OptionData];
    newOptions[idx] = updated;
    onUpdate({ ...question, options: newOptions });
  };

  const brokenLinks = question.options
    .filter((o) => o.next !== null && !questions.find((q) => q.id === o.next))
    .map((o) => o.next!);

  return (
    <div className={`border-2 rounded-xl overflow-hidden transition-all ${
      isExpanded ? 'border-amber-400 shadow-md' : 'border-gray-200 hover:border-gray-300'
    }`}>
      <div
        className={`flex items-center gap-3 px-4 py-3 cursor-pointer select-none ${
          isExpanded ? 'bg-amber-50' : 'bg-white hover:bg-gray-50'
        }`}
        onClick={onToggle}
      >
        <span className="flex-shrink-0 w-10 text-center text-xs font-black text-gray-500 bg-gray-100 rounded-lg py-1">
          Q{question.id}
        </span>
        <span className="flex-1 text-sm text-gray-700 truncate" title={question.text}>
          {question.text}
        </span>
        <div className="flex-shrink-0 flex gap-1 items-center">
          {question.options.map((opt, i) => (
            <span
              key={i}
              className={`text-[10px] px-1.5 py-0.5 rounded border font-mono ${
                opt.next === null
                  ? 'bg-red-50 text-red-500 border-red-200'
                  : brokenLinks.includes(opt.next)
                  ? 'bg-orange-50 text-orange-500 border-orange-200'
                  : 'bg-blue-50 text-blue-500 border-blue-200'
              }`}
            >
              {opt.next === null ? '終' : `→${opt.next}`}
            </span>
          ))}
        </div>
        {referencedBy.length > 0 && (
          <span className="text-[10px] text-gray-400 flex-shrink-0">
            ← {referencedBy.map((id) => `Q${id}`).join(', ')}
          </span>
        )}
        {brokenLinks.length > 0 && (
          <span className="text-orange-500 text-xs flex-shrink-0" title={`存在しないID: ${brokenLinks.join(', ')}`}>
            ⚠️
          </span>
        )}
        <span className="text-gray-400 text-xs flex-shrink-0">
          {isExpanded ? '▲' : '▼'}
        </span>
      </div>

      {isExpanded && (
        <div className="bg-white px-4 py-4 border-t border-amber-200">
          <div className="mb-4">
            <label className="text-xs font-bold text-gray-500 mb-1 block">
              質問文（ぐぅちゃんのセリフ）
            </label>
            <textarea
              value={question.text}
              onChange={(e) => onUpdate({ ...question, text: e.target.value })}
              rows={2}
              placeholder="例：予算は5,000円以上出せますわん？"
              className="w-full text-sm border border-gray-300 rounded-xl px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-4">
            {question.options.map((opt, idx) => (
              <OptionEditor
                key={idx}
                opt={opt}
                index={idx as 0 | 1 | 2}
                questions={questions}
                currentId={question.id}
                onChange={(updated) => updateOption(idx as 0 | 1 | 2, updated)}
              />
            ))}
          </div>

          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-400">
              ID: {question.id}
              {referencedBy.length > 0 && (
                <span className="ml-2 text-amber-600">
                  ⚠️ {referencedBy.map((id) => `Q${id}`).join(', ')} から参照されています
                </span>
              )}
            </p>
            <button
              onClick={() => {
                const msg = referencedBy.length > 0
                  ? `Q${question.id} は ${referencedBy.map((id) => `Q${id}`).join(', ')} から参照されています。\n削除すると参照が壊れます。本当に削除しますか？`
                  : `Q${question.id}「${question.text.slice(0, 30)}...」を削除しますか？`;
                if (confirm(msg)) onDelete();
              }}
              className="text-xs text-red-500 hover:text-red-700 hover:bg-red-50 border border-red-200 px-3 py-1.5 rounded-lg transition-colors"
            >
              🗑️ 削除
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ===================================================
// メインページ
// ===================================================

export default function SubCategoryEditorPage() {
  const params = useParams();
  const topCategory = params.topCategory as string;
  const subCategory = params.subCategory as string;

  // CATEGORIES からラベルを引く
  const topCat = CATEGORIES.find((c) => c.id === topCategory);
  const subCat = topCat?.subs.find((s) => s.id === subCategory);

  const [tree, setTree] = useState<TreeData | null>(null);
  const [isNewFile, setIsNewFile] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'import' | 'edit'>('import');
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [importPreview, setImportPreview] = useState<{ questionCount: number } | null>(null);

  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());
  const [filterText, setFilterText] = useState('');

  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [hasChanges, setHasChanges] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);

  const originalTreeRef = useRef<string>('');

  // ── ロード ─────────────────────────────────────────
  useEffect(() => {
    fetch(`/api/admin/questions/${topCategory}/${subCategory}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data: TreeData) => {
        const { _isNew, ...treeData } = data;
        setIsNewFile(_isNew === true);
        setTree(treeData as TreeData);
        // 新規ファイルは "未保存" 扱いにする
        originalTreeRef.current = _isNew ? '' : JSON.stringify(treeData);
        setLoading(false);
      })
      .catch((e) => {
        setLoadError(String(e));
        setLoading(false);
      });
  }, [topCategory, subCategory]);

  // ── 変更検知 ───────────────────────────────────────
  useEffect(() => {
    if (tree) {
      setHasChanges(JSON.stringify(tree) !== originalTreeRef.current);
    }
  }, [tree]);

  // ── インポートテキスト変更時：リアルタイムバリデーション ──
  useEffect(() => {
    if (!importText.trim()) {
      setImportError(null);
      setImportPreview(null);
      return;
    }
    try {
      const parsed = JSON.parse(importText);
      const result = validateTree(parsed);
      if (result.ok) {
        setImportError(null);
        setImportPreview({ questionCount: result.tree.questions.length });
      } else {
        setImportError(result.error);
        setImportPreview(null);
      }
    } catch (e) {
      setImportError(`JSON構文エラー: ${(e as Error).message}`);
      setImportPreview(null);
    }
  }, [importText]);

  // ── 保存 ───────────────────────────────────────────
  const saveTree = useCallback(async (treeToSave: TreeData) => {
    setSaveStatus('saving');
    try {
      const res = await fetch(`/api/admin/questions/${topCategory}/${subCategory}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(treeToSave),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Unknown error');
      setSaveStatus('saved');
      originalTreeRef.current = JSON.stringify(treeToSave);
      setIsNewFile(false);
      setHasChanges(false);
      setLastSaved(new Date().toLocaleTimeString('ja-JP'));
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (err) {
      console.error(err);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 5000);
    }
  }, [topCategory, subCategory]);

  // ── インポートして保存 ─────────────────────────────
  const handleImportAndSave = async () => {
    if (!importText.trim()) return;
    try {
      const parsed = JSON.parse(importText);
      const result = validateTree(parsed);
      if (!result.ok) {
        setImportError(result.error);
        return;
      }
      setTree(result.tree);
      await saveTree(result.tree);
      setImportText('');
      setActiveTab('edit');
    } catch (e) {
      setImportError(`JSON構文エラー: ${(e as Error).message}`);
    }
  };

  const handleSaveEdits = () => {
    if (tree) saveTree(tree);
  };

  // ── 質問操作 ───────────────────────────────────────
  const addQuestion = () => {
    if (!tree) return;
    const maxId = Math.max(...tree.questions.map((q) => q.id), 0);
    const newId = maxId + 1;
    const newQ: QuestionData = {
      id: newId,
      text: '（新しい質問をここに入力）',
      options: [
        { label: '選択肢A（強）', score: 2, next: null },
        { label: '選択肢B（弱）', score: 1, next: null },
        { label: '選択肢C（否）', score: 0, next: null },
      ],
    };
    setTree({ ...tree, questions: [...tree.questions, newQ] });
    setExpandedIds((prev) => new Set([...prev, newId]));
    setTimeout(() => {
      document.getElementById(`q-${newId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  };

  const deleteQuestion = (id: number) => {
    if (!tree) return;
    setTree({ ...tree, questions: tree.questions.filter((q) => q.id !== id) });
    setExpandedIds((prev) => { const s = new Set(prev); s.delete(id); return s; });
  };

  const updateQuestion = (updated: QuestionData) => {
    if (!tree) return;
    setTree({
      ...tree,
      questions: tree.questions.map((q) => (q.id === updated.id ? updated : q)),
    });
  };

  const getReferencedBy = (id: number): number[] =>
    (tree?.questions ?? [])
      .filter((q) => q.options.some((o) => o.next === id))
      .map((q) => q.id);

  const filteredQuestions = (tree?.questions ?? [])
    .filter((q) =>
      filterText === '' ||
      String(q.id).includes(filterText) ||
      q.text.includes(filterText) ||
      q.options.some((o) => o.label.includes(filterText)),
    )
    .sort((a, b) => a.id - b.id);

  // ── ローディング ──────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-gray-400">
        <div className="text-center">
          <div className="text-4xl animate-spin mb-3">⚙️</div>
          <p>読み込み中...</p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
        <p className="text-red-700 font-bold">❌ 読み込みエラー</p>
        <p className="text-sm text-red-500 mt-1">{loadError}</p>
        <Link href={`/admin/${topCategory}`} className="mt-4 inline-block text-sm text-blue-600 hover:underline">
          ← 小カテゴリー一覧に戻る
        </Link>
      </div>
    );
  }

  // ── レンダリング ──────────────────────────────────
  return (
    <div>
      {/* パンくず */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-5 flex-wrap">
        <Link href="/admin" className="hover:text-gray-700 hover:underline transition-colors">
          管理トップ
        </Link>
        <span className="text-gray-300">›</span>
        <Link href={`/admin/${topCategory}`} className="hover:text-gray-700 hover:underline transition-colors">
          {topCat ? `${topCat.icon} ${topCat.name}` : topCategory}
        </Link>
        <span className="text-gray-300">›</span>
        <span className="text-gray-800 font-bold">
          {subCat?.name ?? subCategory}
        </span>
      </nav>

      {/* ページヘッダー */}
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-black text-gray-800">
            {subCat?.name ?? subCategory}
            <span className="ml-2 text-sm font-normal text-gray-400">
              ({tree?.questions.length ?? 0}問)
            </span>
          </h1>
          {isNewFile && (
            <span className="text-xs bg-blue-100 text-blue-700 border border-blue-300 px-2 py-0.5 rounded-full font-bold">
              🆕 新規ファイル
            </span>
          )}
          {hasChanges && !isNewFile && (
            <span className="text-xs bg-amber-100 text-amber-700 border border-amber-300 px-2 py-0.5 rounded-full font-bold">
              未保存の変更あり
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {lastSaved && (
            <span className="text-xs text-gray-400">最終保存: {lastSaved}</span>
          )}
          <button
            onClick={handleSaveEdits}
            disabled={saveStatus === 'saving' || !tree || !hasChanges}
            className={`
              px-5 py-2 rounded-xl font-bold text-sm transition-all shadow-sm
              ${saveStatus === 'saving' ? 'bg-gray-200 text-gray-500 cursor-wait'
                : saveStatus === 'saved' ? 'bg-green-500 text-white'
                : saveStatus === 'error' ? 'bg-red-500 text-white'
                : hasChanges ? 'bg-amber-500 hover:bg-amber-600 text-white'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }
            `}
          >
            {saveStatus === 'saving' ? '⏳ 保存中...'
              : saveStatus === 'saved' ? '✅ 保存済み'
              : saveStatus === 'error' ? '❌ 保存失敗'
              : '💾 保存'}
          </button>
        </div>
      </div>

      {/* 新規ファイル通知 */}
      {isNewFile && (
        <div className="mb-5 bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700">
          <p className="font-bold mb-1">🆕 このカテゴリーの質問データはまだ作成されていません</p>
          <p className="text-xs text-blue-600">
            テンプレート（Q1のみ）で初期化済みです。下の「一括インポート」でAI生成JSONを貼り付けるか、「個別編集」で直接入力してください。
          </p>
        </div>
      )}

      {/* タブ */}
      <div className="flex border-b border-gray-200 mb-5 gap-1">
        {([
          { key: 'import', label: '📥 一括インポート', desc: 'AI生成JSONを貼り付けて保存' },
          { key: 'edit',   label: '✏️ 個別編集',       desc: `${tree?.questions.length ?? 0}問` },
        ] as const).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-5 py-3 text-sm font-bold transition-all border-b-2 ${
              activeTab === tab.key
                ? 'border-amber-500 text-amber-700 bg-amber-50'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            {tab.label}
            <span className="ml-1.5 text-xs font-normal text-gray-400">{tab.desc}</span>
          </button>
        ))}
      </div>

      {/* ================================================================
          タブ①：一括インポート
      ================================================================ */}
      {activeTab === 'import' && (
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700">
            <p className="font-bold mb-1">📋 AIで生成したJSONをここに貼り付けてください</p>
            <p className="text-xs text-blue-600">
              Gemini・Claude等に質問ツリーのJSONを生成させ、下のテキストエリアに貼り付け→保存するだけです。
            </p>
          </div>

          <div className="relative">
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder={`{
  "category": "${subCategory}",
  "max_questions": 20,
  "start_id": 1,
  "questions": [
    {
      "id": 1,
      "text": "予算は5,000円以上出せますわん？",
      "options": [
        { "label": "はい！1万以上でも！", "score": 2, "next": 2 },
        { "label": "5000〜1万円くらい", "score": 1, "next": 2 },
        { "label": "いいえ（安さ重視）", "score": 0, "next": 2 }
      ]
    }
  ]
}`}
              rows={18}
              spellCheck={false}
              className={`w-full font-mono text-xs border-2 rounded-xl px-4 py-3 resize-y focus:outline-none focus:ring-2 focus:ring-amber-400 ${
                importError ? 'border-red-300 bg-red-50' : importPreview ? 'border-green-300 bg-green-50' : 'border-gray-300 bg-white'
              }`}
            />
            <span className="absolute bottom-3 right-3 text-[10px] text-gray-300">
              {importText.length.toLocaleString()} 文字
            </span>
          </div>

          {importError && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl p-3">
              <span className="text-red-500 flex-shrink-0">❌</span>
              <p className="text-sm text-red-700">{importError}</p>
            </div>
          )}
          {importPreview && !importError && (
            <div className="flex items-center gap-2 bg-green-50 border border-green-300 rounded-xl p-3">
              <span className="text-green-600">✅</span>
              <p className="text-sm text-green-700 font-bold">
                バリデーション OK — {importPreview.questionCount} 問を検出しました
              </p>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={handleImportAndSave}
              disabled={!importText.trim() || !!importError || saveStatus === 'saving'}
              className={`
                flex-1 py-3.5 rounded-2xl font-black text-sm transition-all shadow
                ${!importText.trim() || !!importError
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : saveStatus === 'saving'
                  ? 'bg-gray-300 text-gray-600 cursor-wait'
                  : 'bg-amber-500 hover:bg-amber-600 text-white'
                }
              `}
            >
              {saveStatus === 'saving' ? '⏳ 保存中...' : '⬇️ インポートして保存'}
            </button>
            <button
              onClick={() => { setImportText(''); setImportError(null); setImportPreview(null); }}
              className="px-4 py-3.5 rounded-2xl text-sm text-gray-500 hover:bg-gray-100 border border-gray-200 transition-colors"
            >
              クリア
            </button>
          </div>

          {tree && (
            <details className="mt-4">
              <summary className="text-sm text-gray-500 cursor-pointer hover:text-gray-700">
                📄 現在保存されているJSONを見る（{tree.questions.length}問）
              </summary>
              <pre className="mt-2 bg-gray-900 text-green-300 rounded-xl p-4 text-xs overflow-auto max-h-80">
                {JSON.stringify(tree, null, 2)}
              </pre>
              <button
                onClick={() => { navigator.clipboard.writeText(JSON.stringify(tree, null, 2)); }}
                className="mt-2 text-xs text-blue-600 hover:underline"
              >
                📋 クリップボードにコピー
              </button>
            </details>
          )}
        </div>
      )}

      {/* ================================================================
          タブ②：個別編集
      ================================================================ */}
      {activeTab === 'edit' && tree && (
        <div>
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="ID・質問文・選択肢で絞り込み..."
              className="flex-1 min-w-[200px] text-sm border border-gray-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setExpandedIds(new Set(tree.questions.map((q) => q.id)))}
                className="text-xs px-3 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600 transition-colors"
              >
                全展開
              </button>
              <button
                onClick={() => setExpandedIds(new Set())}
                className="text-xs px-3 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600 transition-colors"
              >
                全折りたたみ
              </button>
            </div>
            <button
              onClick={addQuestion}
              className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white text-sm font-bold rounded-xl shadow-sm transition-colors"
            >
              ＋ 質問を追加
            </button>
          </div>

          <div className="flex gap-3 mb-4 flex-wrap">
            {[
              { label: '総質問数', value: tree.questions.length, color: 'bg-blue-50 text-blue-700' },
              { label: '終端(null)', value: tree.questions.reduce((n, q) => n + q.options.filter(o => o.next === null).length, 0), color: 'bg-red-50 text-red-700' },
              { label: '最大質問数', value: tree.max_questions, color: 'bg-amber-50 text-amber-700' },
              { label: 'START ID', value: `Q${tree.start_id}`, color: 'bg-green-50 text-green-700' },
            ].map((stat) => (
              <div key={stat.label} className={`px-3 py-1.5 rounded-xl text-xs font-bold ${stat.color}`}>
                {stat.label}: {stat.value}
              </div>
            ))}
          </div>

          {filteredQuestions.length === 0 ? (
            <div className="text-center py-10 text-gray-400 text-sm">
              {filterText ? `「${filterText}」に一致する質問がありません` : '質問がありません'}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredQuestions.map((q) => (
                <div key={q.id} id={`q-${q.id}`}>
                  <QuestionRow
                    question={q}
                    questions={tree.questions}
                    isExpanded={expandedIds.has(q.id)}
                    onToggle={() =>
                      setExpandedIds((prev) => {
                        const s = new Set(prev);
                        s.has(q.id) ? s.delete(q.id) : s.add(q.id);
                        return s;
                      })
                    }
                    onUpdate={updateQuestion}
                    onDelete={() => deleteQuestion(q.id)}
                    referencedBy={getReferencedBy(q.id)}
                  />
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <button
              onClick={handleSaveEdits}
              disabled={saveStatus === 'saving' || !hasChanges}
              className={`
                px-8 py-3 rounded-2xl font-black text-sm transition-all shadow
                ${saveStatus === 'saving' ? 'bg-gray-200 text-gray-500 cursor-wait'
                  : saveStatus === 'saved' ? 'bg-green-500 text-white'
                  : saveStatus === 'error' ? 'bg-red-500 text-white'
                  : hasChanges ? 'bg-amber-500 hover:bg-amber-600 text-white'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }
              `}
            >
              {saveStatus === 'saving' ? '⏳ 保存中...'
                : saveStatus === 'saved' ? '✅ 保存しました！'
                : saveStatus === 'error' ? '❌ 保存失敗'
                : hasChanges ? '💾 変更を保存'
                : '変更なし'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
