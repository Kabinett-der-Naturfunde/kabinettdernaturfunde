"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard, Box, PlusCircle, Image, Settings,
  ExternalLink, BookOpen, Menu, X, MapPin
} from "lucide-react";
import LogoutButton from "./LogoutButton";

const nav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/objects", label: "Objekte", icon: Box },
  { href: "/objects/new", label: "Objekt hinzufügen", icon: PlusCircle },
  { href: "/media", label: "Medien", icon: Image },
  { href: "/atlas", label: "Atlas", icon: MapPin },
  { href: "/blog", label: "Blog", icon: BookOpen },
  { href: "/settings", label: "Einstellungen", icon: Settings },
];

function NavLinks({ pathname, onClose }: { pathname: string; onClose?: () => void }) {
  return (
    <>
      {nav.map(({ href, label, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
        return (
          <Link
            key={href}
            href={href}
            onClick={onClose}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
              active
                ? "bg-zinc-800 text-white font-medium"
                : "text-zinc-500 hover:text-white hover:bg-zinc-900"
            }`}
          >
            <Icon size={16} className={active ? "text-white" : "text-zinc-600"} />
            {label}
          </Link>
        );
      })}
    </>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden lg:flex w-60 min-h-screen flex-col shrink-0"
        style={{ background: "#0a0a0a", borderRight: "1px solid #18181b" }}>

        {/* Logo */}
        <div className="px-5 py-5" style={{ borderBottom: "1px solid #18181b" }}>
          <Link href="/museum" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-white">
              <span className="text-black text-xs font-bold">SW</span>
            </div>
            <div>
              <h1 className="text-sm font-semibold text-white leading-none">SteinWiki</h1>
              <p className="text-xs text-zinc-600 mt-0.5">Archiv-Verwaltung</p>
            </div>
          </Link>
        </div>

        {/* Nav */}
        <div className="px-3 py-4 flex-1">
          <p className="text-xs font-medium text-zinc-700 uppercase tracking-wider px-3 mb-2">Menü</p>
          <nav className="space-y-0.5">
            <NavLinks pathname={pathname} />
          </nav>
        </div>

        {/* Footer */}
        <div className="px-3 pb-4 pt-3 space-y-1" style={{ borderTop: "1px solid #18181b" }}>
          <p className="text-xs text-zinc-700 px-3 mb-2">Tools</p>
          <div className="px-3 py-2 text-xs text-zinc-700">
            CollectiveAccess — Phase 2
          </div>
          <a href="/museum" target="_blank"
            className="flex items-center gap-2 w-full px-3 py-2.5 rounded-xl text-sm text-zinc-500 hover:text-white hover:bg-zinc-900 transition-all">
            <ExternalLink size={15} className="text-zinc-600" />
            Museum ansehen
          </a>
          <LogoutButton />
        </div>
      </aside>

      {/* MOBILE TOP BAR */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3"
        style={{ background: "#0a0a0a", borderBottom: "1px solid #18181b" }}>
        <Link href="/museum" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl flex items-center justify-center bg-white">
            <span className="text-black text-xs font-bold">SW</span>
          </div>
          <h1 className="text-sm font-semibold text-white">SteinWiki</h1>
        </Link>
        <button onClick={() => setMobileOpen(v => !v)}
          className="text-zinc-500 hover:text-white transition-colors p-1">
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* MOBILE BACKDROP */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/60"
          onClick={() => setMobileOpen(false)} />
      )}

      {/* MOBILE DROPDOWN */}
      <div className={`lg:hidden fixed top-[52px] left-0 right-0 z-40 shadow-xl transform transition-all duration-200 origin-top ${
        mobileOpen ? "opacity-100 scale-y-100" : "opacity-0 scale-y-95 pointer-events-none"
      }`} style={{ background: "#0a0a0a", borderBottom: "1px solid #18181b" }}>
        <nav className="px-4 py-3 space-y-0.5">
          <NavLinks pathname={pathname} onClose={() => setMobileOpen(false)} />
        </nav>
        <div className="px-4 pb-4 pt-1 space-y-1" style={{ borderTop: "1px solid #18181b" }}>
          <a href="/museum" target="_blank"
            className="flex items-center gap-2 w-full px-3 py-2.5 rounded-xl text-sm text-zinc-500 hover:text-white hover:bg-zinc-900 transition-all">
            <ExternalLink size={14} />
            Museum ansehen
          </a>
          <LogoutButton />
        </div>
      </div>

      {/* MOBILE SPACER */}
      <div className="lg:hidden h-[52px] shrink-0" />
    </>
  );
}