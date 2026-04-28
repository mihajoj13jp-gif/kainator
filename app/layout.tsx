import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: '買いネーター | ぐぅちゃんが掘り当てる！あなたの最高の一品',
  description:
    'コーギーのぐぅちゃんが対話形式であなたにぴったりの商品を診断・提案。AmazonアフィリエイトAPI連携の商品診断ツール。',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
