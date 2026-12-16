import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Math Tutor", description: "스스로 생각하며 풀어가는 AI 수학 튜터" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="ko"><body>{children}</body></html>; }