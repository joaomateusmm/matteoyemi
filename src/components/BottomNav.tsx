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
    <nav className="tabs" aria-label="Abas">
      <div className="tabs-in">
        {TABS.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
          >
            <Icon
              className="ic mb-1"
              size={18}
              strokeWidth={1.9}
              aria-hidden="true"
            />
            <span style={{ marginTop: 4 }}>{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
