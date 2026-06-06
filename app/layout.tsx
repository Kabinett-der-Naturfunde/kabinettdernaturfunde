import type { Metadata } from "next";
import { Epilogue } from "next/font/google";
import "./globals.css";


const epilogue = Epilogue({
  subsets: ["latin"],
  variable: "--font-epilogue",
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "SteinWiki",
  description: "Eine kuratierte Privatsammlung",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Bad+Script&display=swap" rel="stylesheet" />
      </head>
      <body className={`${epilogue.variable} bg-black text-white`}
        style={{
          '--font-title': `${epilogue.style.fontFamily}, system-ui, sans-serif`,
          '--font-body': 'system-ui, -apple-system, sans-serif',
          '--font-typewriter': 'MomsTypewriter, monospace',
          '--font-handmade': 'HomemadeApple, cursive',
        } as React.CSSProperties}>
        {children}
      </body>
    </html>
  );
}