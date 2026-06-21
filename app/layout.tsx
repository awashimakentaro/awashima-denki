import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://awashima-denki.com"),
  title: "あわしま電気管理 | 群馬・高崎の高圧受電設備 保安管理・電気点検",
  description:
    "群馬県高崎市を中心に、高圧受電設備・自家用電気工作物の保安管理、6600V設備の電気点検をご相談いただけます。",
  openGraph: {
    title: "あわしま電気管理",
    description:
      "群馬県高崎市を中心に、高圧受電設備・自家用電気工作物の保安管理、電気点検に対応します。",
    type: "website",
    locale: "ja_JP",
    siteName: "あわしま電気管理"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
