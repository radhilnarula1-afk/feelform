import type { Metadata } from "next";
import { Instrument_Serif, Inter } from "next/font/google";
import { Toaster } from "sonner";
import { AgentationToolbar } from "@/shared/ui/AgentationToolbar";
import { QueryProvider } from "@/shared/ui/QueryProvider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-serif",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Feelform — Conversational Form Builder",
  description: "Create engaging, one-question-at-a-time forms and analyze responses.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${instrumentSerif.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
        <QueryProvider>
          {children}
          <Toaster position="bottom-right" richColors />
          <AgentationToolbar />
        </QueryProvider>
      </body>
    </html>
  );
}
