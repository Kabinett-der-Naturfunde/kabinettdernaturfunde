"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Box, PlusCircle, Image, Settings, ExternalLink } from "lucide-react";

const nav = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/objects", label: "Objekte", icon: Box },
  { href: "/objects/new", label: "Objekt hinzufügen", icon: PlusCircle },
  { href: "/media", label: "Medien", icon: Image },
  { href: "/settings", label: "Einstellungen", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-64 min-h-screen bg-[#1a1a2e] text-white flex flex-col">
      <div className="px-6 py-6 border-b border-white/10">
        <Link href="/museum" className="hover:opacity-80 transition-opacity">
          <h1 className="text-xl font-bold tracking-tight">SteinWiki</h1>
          <p className="text-xs text-white/40 mt-1">Archiv-Verwaltung</p>
        </Link>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${active
                ? "bg-white/10 text-white font-medium"
                : "text-white/50 hover:text-white hover:bg-white/5"
                }`}
            >
              <Icon size={17} />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="px-6 py-4 border-t border-white/10 text-xs text-white/30">
        CollectiveAccess v2.0.11
      </div>
      <div className="px-4 pb-4">
        <a href="/museum"
          target="_blank"
          className="flex items-center justify-center gap-2 w-full px-3 py-2.5 rounded-lg text-xs text-white/40 border border-white/10 hover:text-white hover:border-white/20 transition-all"
        >
          <ExternalLink size={13} />
          Museum ansehen
        </a>
      </div>
    </aside>
  );
}