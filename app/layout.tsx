import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HackerNews 播客生成器",
  description: "自动抓取 HackerNews 最新资讯并生成播客",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
