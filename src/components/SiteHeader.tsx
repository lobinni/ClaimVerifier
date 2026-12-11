"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { resolveAddress } from "@/config/registry";
import { shortAddress } from "@/lib/format";

const NAV = [
  { href: "/", label: "Desk" },
  { href: "/#register", label: "Register" },
  { href: "/#verify", label: "Verify" },
  { href: "/guide", label: "Live guide" },
  { href: "/deployments", label: "Deployments" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const resolved = resolveAddress();
  const deployed = Boolean(resolved.address);

  return (
    <header className="sticky top-0 z-40 border-b border-rule-strong bg-stock/95 backdrop-blur-[2px]">
      <div className="mx-auto flex max-w-[1180px] items-center gap-6 px-5 py-3 sm:px-8">
        <Link href="/" className="group flex items-baseline gap-2.5">
          <span className="font-display text-[1.15rem] font-black tracking-tight">
            Claim Verifier
          </span>
          <span className="hidden text-[0.6rem] font-semibold uppercase tracking-[0.24em] text-ink-faint sm:inline">
            On-chain verdict desk
          </span>
        </Link>

        <nav className="ml-auto hidden items-center gap-1 md:flex" aria-label="Primary">
          {NAV.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href.split("#")[0]);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.16em] transition-colors duration-150 ${
                  active ? "text-verify" : "text-ink-soft hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <span
            className={`h-2 w-2 rounded-full ${deployed ? "bg-verify" : "bg-stamp"}`}
            aria-hidden="true"
          />
          <span className="max-w-[9rem] truncate text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-ink-soft">
            {deployed ? `${resolved.network} · ${shortAddress(resolved.address)}` : "awaiting deployment"}
          </span>
        </div>
      </div>

      <nav
        className="flex gap-1 overflow-x-auto border-t border-rule px-4 py-2 md:hidden"
        aria-label="Primary mobile"
      >
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="whitespace-nowrap px-3 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-ink-soft"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
