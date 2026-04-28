import { readFile, writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

const QUESTIONS_DIR = join(process.cwd(), 'app', 'data', 'questions');

/** カテゴリー名のサニタイズ（パストラバーサル防止） */
function isSafe(s: string): boolean {
  return /^[a-z0-9_-]+$/.test(s) && s.length <= 50;
}

/** 新規カテゴリー用テンプレート */
function createTemplate(subCategory: string) {
  return {
    category: subCategory,
    max_questions: 20,
    start_id: 1,
    questions: [
      {
        id: 1,
        text: '（ここに最初の質問文を入力してください）',
        options: [
          { label: '選択肢A（強）', score: 2, next: null },
          { label: '選択肢B（弱）', score: 1, next: null },
          { label: '選択肢C（否）', score: 0, next: null },
        ],
      },
    ],
  };
}

// ───────────────────────────────────────────────────────────────────────
/** GET /api/admin/questions/[topCategory]/[subCategory]
 *  ファイルが存在しない場合はテンプレートを返す（_isNew: true）
 */
// ───────────────────────────────────────────────────────────────────────
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ topCategory: string; subCategory: string }> },
) {
  const { topCategory, subCategory } = await params;

  if (!isSafe(topCategory) || !isSafe(subCategory)) {
    return Response.json({ error: '不正なカテゴリー名です' }, { status: 400 });
  }

  try {
    const filePath = join(QUESTIONS_DIR, topCategory, `${subCategory}.json`);
    const content = await readFile(filePath, 'utf-8');
    return Response.json({ ...JSON.parse(content), _isNew: false });
  } catch {
    // ファイル未作成 → テンプレートを返す
    return Response.json({ ...createTemplate(subCategory), _isNew: true });
  }
}

// ───────────────────────────────────────────────────────────────────────
/** PUT /api/admin/questions/[topCategory]/[subCategory]
 *  ディレクトリを自動作成して JSON を保存する
 */
// ───────────────────────────────────────────────────────────────────────
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ topCategory: string; subCategory: string }> },
) {
  const { topCategory, subCategory } = await params;

  if (!isSafe(topCategory) || !isSafe(subCategory)) {
    return Response.json({ error: '不正なカテゴリー名です' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'リクエストボディが不正なJSONです' }, { status: 400 });
  }

  // ── 構造バリデーション ────────────────────────────────────────────
  const tree = body as Record<string, unknown>;

  if (typeof tree.category !== 'string') {
    return Response.json({ error: '"category" フィールド（文字列）が必要です' }, { status: 400 });
  }
  if (typeof tree.max_questions !== 'number') {
    return Response.json({ error: '"max_questions" フィールド（数値）が必要です' }, { status: 400 });
  }
  if (typeof tree.start_id !== 'number') {
    return Response.json({ error: '"start_id" フィールド（数値）が必要です' }, { status: 400 });
  }
  if (!Array.isArray(tree.questions) || tree.questions.length === 0) {
    return Response.json({ error: '"questions" 配列（1件以上）が必要です' }, { status: 400 });
  }

  for (const q of tree.questions as unknown[]) {
    const question = q as Record<string, unknown>;
    if (typeof question.id !== 'number' || typeof question.text !== 'string') {
      return Response.json(
        { error: `質問ID ${question.id}: "id"（数値）と "text"（文字列）が必要です` },
        { status: 400 },
      );
    }
    if (!Array.isArray(question.options) || (question.options as unknown[]).length !== 3) {
      return Response.json(
        { error: `質問ID ${question.id}: "options" は3つの選択肢が必要です` },
        { status: 400 },
      );
    }
    for (const opt of question.options as unknown[]) {
      const option = opt as Record<string, unknown>;
      if (typeof option.label !== 'string') {
        return Response.json(
          { error: `質問ID ${question.id}: 選択肢に "label"（文字列）が必要です` },
          { status: 400 },
        );
      }
      if (![0, 1, 2].includes(option.score as number)) {
        return Response.json(
          { error: `質問ID ${question.id}: "score" は 0, 1, 2 のいずれかである必要があります` },
          { status: 400 },
        );
      }
      if (option.next !== null && typeof option.next !== 'number') {
        return Response.json(
          { error: `質問ID ${question.id}: "next" は数値か null である必要があります` },
          { status: 400 },
        );
      }
    }
  }

  // _isNew フラグは保存しない
  const { _isNew: _, ...saveBody } = tree as Record<string, unknown>;

  try {
    const dir = join(QUESTIONS_DIR, topCategory);
    await mkdir(dir, { recursive: true });
    const filePath = join(dir, `${subCategory}.json`);
    const jsonContent = JSON.stringify(saveBody, null, 2) + '\n';

    console.log(`[admin] PUT ${topCategory}/${subCategory}`);
    console.log(`[admin]   path       : ${filePath}`);
    console.log(`[admin]   questions  : ${(tree.questions as unknown[]).length}`);
    console.log(`[admin]   bytes      : ${Buffer.byteLength(jsonContent, 'utf-8')}`);

    await writeFile(filePath, jsonContent, 'utf-8');

    // 書き込み後の確認読み込み
    const { readFile: rf } = await import('fs/promises');
    const verified = await rf(filePath, 'utf-8');
    const parsedBack = JSON.parse(verified) as { questions?: unknown[] };
    console.log(`[admin]   verified   : ${parsedBack.questions?.length ?? '?'} questions on disk`);

    return Response.json({
      success: true,
      questionCount: (tree.questions as unknown[]).length,
      savedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[admin] save error:', err);
    return Response.json({ error: '保存に失敗しました' }, { status: 500 });
  }
}
