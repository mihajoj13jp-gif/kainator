import { readFile } from 'fs/promises';
import { join } from 'path';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CATEGORIES } from '../../constants/categories';

// ===================================================
// 大カテゴリー配下の小カテゴリー一覧（Server Component）
// ===================================================

const QUESTIONS_DIR = join(process.cwd(), 'app', 'data', 'questions');

async function getSubStatus(
  topId: string,
  subId: string,
): Promise<{ exists: boolean; questionCount: number }> {
  try {
    const filePath = join(QUESTIONS_DIR, topId, `${subId}.json`);
    const content = await readFile(filePath, 'utf-8');
    const parsed = JSON.parse(content);
    return { exists: true, questionCount: parsed.questions?.length ?? 0 };
  } catch {
    return { exists: false, questionCount: 0 };
  }
}

export default async function TopCategoryAdminPage({
  params,
}: {
  params: Promise<{ topCategory: string }>;
}) {
  const { topCategory } = await params;

  const cat = CATEGORIES.find((c) => c.id === topCategory);
  if (!cat) notFound();

  const subsWithStatus = await Promise.all(
    cat.subs.map(async (sub) => ({
      ...sub,
      ...(await getSubStatus(topCategory, sub.id)),
    })),
  );

  const createdCount = subsWithStatus.filter((s) => s.exists).length;

  return (
    <div>
      {/* パンくず */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/admin" className="hover:text-gray-700 hover:underline transition-colors">
          管理トップ
        </Link>
        <span className="text-gray-300">›</span>
        <span className="text-gray-800 font-bold">
          {cat.icon} {cat.name}
        </span>
      </nav>

      {/* ページヘッダー */}
      <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-gray-800 flex items-center gap-2">
            <span className="text-3xl">{cat.icon}</span>
            {cat.name}
          </h1>
          <p className="text-sm text-gray-500 mt-1">{cat.description}</p>
        </div>
        <div className="text-sm text-gray-500 bg-gray-100 px-3 py-1.5 rounded-xl">
          作成済み：<span className="font-bold text-gray-700">{createdCount}</span>
          <span className="text-gray-400"> / {cat.subs.length}</span>
        </div>
      </div>

      {/* 小カテゴリーカード一覧 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {subsWithStatus.map((sub) => (
          <Link
            key={sub.id}
            href={`/admin/${topCategory}/${sub.id}`}
            className="group block bg-white border-2 border-gray-200 hover:border-amber-400 rounded-2xl p-5 transition-all shadow-sm hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <h2 className="font-bold text-gray-800 group-hover:text-amber-700 transition-colors">
                {sub.name}
              </h2>
              {sub.exists ? (
                <span className="flex-shrink-0 text-xs bg-green-100 text-green-700 border border-green-200 px-2 py-0.5 rounded-full font-bold whitespace-nowrap">
                  ✅ {sub.questionCount}問
                </span>
              ) : (
                <span className="flex-shrink-0 text-xs bg-gray-100 text-gray-400 border border-gray-200 px-2 py-0.5 rounded-full whitespace-nowrap">
                  🆕 未作成
                </span>
              )}
            </div>

            {sub.keywords && sub.keywords.length > 0 && (
              <p className="text-xs text-gray-400 leading-relaxed">
                {sub.keywords.slice(0, 4).join('・')}
              </p>
            )}

            <div className="mt-3 text-xs font-bold text-amber-600 group-hover:underline">
              {sub.exists ? '編集する →' : '作成する →'}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
