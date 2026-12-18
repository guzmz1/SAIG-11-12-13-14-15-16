import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "豚豚校园互助中枢 · 武汉市青年卡",
  description:
    "武汉市青年卡 · 豚豚校园互助 A2A 联动平台（沙盒虚拟积分，不接真实支付，默认单笔上限 50 元）",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
