import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import Script from "next/script";
import ReactQueryProvider from "@/utils/providers/ReactQueryProvider";
import { ThemeToggle } from "./ThemeToggle";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "London Bus Route Finder",
  description: "Search for London bus routes around a given location",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <body className={inter.className}>
        <Script id="theme" strategy="beforeInteractive">
          {`try{var t=localStorage.getItem("theme");if(t==="dark"||t==="light"){document.documentElement.setAttribute("data-theme",t)}}catch(e){}`}
        </Script>
        <ReactQueryProvider>
          <div className="flex flex-col container mx-auto h-screen">
            <header className="grid grid-cols-[1fr_auto_1fr] items-center py-5">
              <div />
              <h1 className="text-3xl text-center">London Bus Route Finder</h1>
              <div className="justify-self-end">
                <ThemeToggle />
              </div>
            </header>
            <main className="flex min-h-0 flex-grow flex-col p-5">{children}</main>
          </div>
        </ReactQueryProvider>
      </body>
    </html>
  );
}
