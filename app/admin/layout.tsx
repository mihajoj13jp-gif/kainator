import Link from 'next/link';
import type { ReactNode } from 'react';

export const metadata = { title: '管理者エディター | 買いネーター' };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── ヘッダー ─────────────────────────────── */}
      <header className="bg-gray-900 text-white px-5 py-3 flex items-center gap-3 sticky top-0 z-30 shadow-md">
        <Link href="/admin" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <span className="text-lg font-black tracking-tight">🛠️ 買いネーター</span>
          <span className="text-xs bg-red-500 px-2 py-0.5 rounded font-bold">ADMIN</span>
        </Link>
        <span className="text-gray-500 text-sm ml-2">質問データ管理エディター</span>
        <div className="ml-auto">
          <Link
            href="/"
            className="text-xs text-gray-400 hover:text-white transition-colors border border-gray-700 px-3 py-1.5 rounded"
          >
            ← ユーザー画面へ
          </Link>
        </div>
      </header>

      {/* ── メインコンテンツ ──────────────────────── */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  );
}
