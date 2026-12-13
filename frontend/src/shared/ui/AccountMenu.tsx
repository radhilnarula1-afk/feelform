"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { HelpCircle } from "lucide-react";
import { toast } from "sonner";

interface AccountMenuProps {
  showViewPlans?: boolean;
  showHelp?: boolean;
  onViewPlans?: () => void;
}

export function AccountMenu({
  showViewPlans = true,
  showHelp = true,
  onViewPlans,
}: AccountMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const comingSoon = (label: string) => {
    setOpen(false);
    toast.info(`${label} is coming soon!`);
  };

  return (
    <div ref={containerRef} className="relative flex items-center gap-2">
      {showViewPlans && (
        <button
          type="button"
          onClick={() => {
            if (onViewPlans) {
              onViewPlans();
            } else {
              toast.info("Feelform Pro plans are coming soon!");
            }
          }}
          className="hidden h-8 items-center rounded-md bg-[#0d6e58] px-3 text-xs font-semibold text-white hover:bg-[#095544] sm:inline-flex"
        >
          View plans
        </button>
      )}

      {showHelp && (
        <Link
          href="/mcp"
          title="Help & Feelform MCP"
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#4c4c4c] hover:bg-[#f2f2f2] dark:text-white/80 dark:hover:bg-white/10"
        >
          <HelpCircle className="h-4 w-4" />
        </Link>
      )}

      <button
        type="button"
        aria-label="Account menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-[#cce3c3] text-xs font-semibold text-[#1f3b20] transition-transform hover:scale-105 focus:outline-none"
      >
        RN
      </button>

      {open && (
        <div className="absolute top-full right-0 z-50 mt-2 w-64 rounded-2xl border border-[#e5e5e7] bg-white p-2 shadow-xl dark:border-white/15 dark:bg-[#1e1b24]">
          {/* Profile Header */}
          <div className="flex items-center gap-3 px-3 py-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#cce3c3] text-xs font-semibold text-[#1f3b20]">
              RN
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#191919] dark:text-white">
                Radhil Narula
              </p>
              <p className="truncate text-[11px] text-[#6f6f6f] dark:text-[#a1a1aa]">
                radhilnarula1@gmail.com
              </p>
            </div>
          </div>

          <div className="my-1 h-px bg-[#f0f0f2] dark:bg-white/10" />

          {/* ACCOUNT */}
          <div className="px-3 pt-2 pb-1 text-[10px] font-semibold tracking-wider text-[#52525b] uppercase dark:text-[#a1a1aa]">
            Account
          </div>
          <button
            type="button"
            onClick={() => comingSoon("Account settings")}
            className="flex w-full items-center rounded-lg px-3 py-2 text-left text-xs text-[#3f3f46] hover:bg-[#f5f5f5] dark:text-white/85 dark:hover:bg-white/10"
          >
            Account settings
          </button>

          <div className="my-1 h-px bg-[#f0f0f2] dark:bg-white/10" />

          {/* RESOURCES */}
          <div className="px-3 pt-2 pb-1 text-[10px] font-semibold tracking-wider text-[#52525b] uppercase dark:text-[#a1a1aa]">
            Resources
          </div>
          {[
            "Support",
            "Help center",
            "Community",
            "Apps & Integrations",
            "What's New",
          ].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => comingSoon(item)}
              className="flex w-full items-center rounded-lg px-3 py-1.5 text-left text-xs text-[#3f3f46] hover:bg-[#f5f5f5] dark:text-white/85 dark:hover:bg-white/10"
            >
              {item}
            </button>
          ))}

          <div className="my-1 h-px bg-[#f0f0f2] dark:bg-white/10" />

          {/* Refer friends */}
          <button
            type="button"
            onClick={() => comingSoon("Refer friends, get rewards")}
            className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs text-[#3f3f46] hover:bg-[#f5f5f5] dark:text-white/85 dark:hover:bg-white/10"
          >
            <span>Refer friends, get rewards</span>
            <span className="h-2 w-2 rounded-full bg-[#b91c1c]" />
          </button>

          <div className="my-1 h-px bg-[#f0f0f2] dark:bg-white/10" />

          {/* Homepage & Log out */}
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="flex w-full items-center rounded-lg px-3 py-2 text-left text-xs text-[#3f3f46] hover:bg-[#f5f5f5] dark:text-white/85 dark:hover:bg-white/10"
          >
            Homepage
          </Link>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              toast.info("Workspace is in open creator mode (no sign-in required).");
            }}
            className="flex w-full items-center rounded-lg px-3 py-2 text-left text-xs font-medium text-[#9a3412] hover:bg-red-50 dark:text-orange-400 dark:hover:bg-red-500/10"
          >
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
