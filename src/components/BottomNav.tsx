"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  ShieldCheck,
  Calendar,
  Pill,
  Moon,
  TrendingUp,
  Syringe,
  Ruler,
} from "lucide-react";

const TABS = [
  { href: "/", label: "Hoje", Icon: Home },
  { href: "/vacinas", label: "Vacinas", Icon: Syringe },
  { href: "/agenda", label: "Agenda", Icon: Calendar },
  { href: "/remedios", label: "Remédios", Icon: Pill },
  { href: "/rotina", label: "Rotina", Icon: Moon },
  { href: "/peso", label: "Medidas", Icon: Ruler },
];

export default function BottomNav() {
  const pathname = usePathname() || "/";

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-5 border-t border-line bg-white/94 pt-1.5 pr-[max(10px,env(safe-area-inset-right,0px))] pb-[calc(6px+env(safe-area-inset-bottom,0px))] pl-[max(10px,env(safe-area-inset-left,0px))] shadow-[0_-4px_20px_-10px_var(--shadow)] backdrop-blur-md"
      aria-label="Abas"
    >
      <div className="mx-auto grid max-w-180 grid-cols-6 gap-0.5">
        {TABS.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-[14px] px-0.5 py-1.5 text-[0.7rem] font-extrabold text-ink2 no-underline aria-[current=page]:bg-blue-soft aria-[current=page]:text-blue-text"
          >
            <Icon
              className="mb-1 block shrink-0"
              size={18}
              strokeWidth={1.9}
              aria-hidden="true"
            />
            <span className="mt-1">{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
