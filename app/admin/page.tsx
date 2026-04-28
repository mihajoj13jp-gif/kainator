import Link from 'next/link';
import { CATEGORIES } from '../constants/categories';

// ===================================================
// 管理者トップ：大カテゴリー12枚カード（Server Component）
// ===================================================

export default function AdminPage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-800">質問データ管理</h1>
          <p className="text-sm text-gray-500 mt-1">
            カテゴリーを選択して質問ツリーを作成・編集できます
          </p>
        </div>
      </div>

      {/* 大カテゴリー12枚グリッド */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {CATEGORIES.map((cat) => (
          <Link
            key={cat.id}
            href={`/admin/${cat.id}`}
            className={`group block rounded-2xl p-5 border-2 border-transparent hover:border-amber-400 transition-all shadow-sm hover:shadow-md ${cat.color}`}
          >
            <div className="text-3xl mb-2">{cat.icon}</div>
            <h2 className={`font-bold text-sm ${cat.textColor} group-hover:opacity-70 transition-opacity`}>
              {cat.name}
            </h2>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              {cat.description}
            </p>
            <div className="mt-3 text-xs text-gray-400">
              {cat.subs.length} サブカテゴリー
            </div>
          </Link>
        ))}
      </div>

      {/* 使い方ガイド */}
      <div className="mt-10 bg-blue-50 border border-blue-200 rounded-2xl p-5">
        <h3 className="font-bold text-blue-800 mb-3 flex items-center gap-2">
          <span>📖</span> 使い方ガイド（AI活用フロー）
        </h3>
        <ol className="list-decimal list-inside space-y-2 text-sm text-blue-700">
          <li>
            <strong>大カテゴリー</strong>を選択 → <strong>小カテゴリー</strong>を選択
          </li>
          <li>
            <strong>AIにJSONを生成させる</strong>
            — Gemini / Claude に質問ツリーのJSONを生成依頼
          </li>
          <li>
            <strong>インポート</strong>
            — 「一括インポート」タブに貼り付け
          </li>
          <li>
            <strong>検証・保存</strong>
            — バリデーションが通ったら「インポートして保存」
          </li>
          <li>
            <strong>微調整</strong>
            — 「個別編集」タブで分岐ツリーを調整
          </li>
        </ol>
        <details className="mt-3">
          <summary className="text-xs text-blue-600 cursor-pointer hover:underline">
            AIへのプロンプト例を見る
          </summary>
          <pre className="mt-2 bg-white border border-blue-200 rounded-lg p-3 text-xs text-gray-700 overflow-auto whitespace-pre-wrap">
{`以下のJSON形式で、「マウス」カテゴリーの診断質問ツリーを20問生成してください。
ぐぅちゃん（コーギー）の口調（語尾に「ワン」）で書いてください。

{
  "category": "pc-mouse",
  "max_questions": 20,
  "start_id": 1,
  "questions": [
    {
      "id": 1,
      "text": "予算は...",
      "options": [
        { "label": "...", "score": 2, "next": 2, "keywords": ["..."] },
        { "label": "...", "score": 1, "next": 2 },
        { "label": "...", "score": 0, "next": 2 }
      ]
    }
  ]
}`}
          </pre>
        </details>
      </div>
    </div>
  );
}
