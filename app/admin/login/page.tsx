"use client";
import { useState } from "react";
import { supabase } from "../../lib/supabase";
import { Loader2, Lock } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    console.log("Login result:", { data, error });

    if (error) {
      setError("Ungültige Zugangsdaten: " + error.message);
      setLoading(false);
    } else if (data?.session) {
      console.log("Session set, redirecting...");
      window.location.replace("/admin");
    } else {
      setError("Kein Session erhalten. Bitte erneut versuchen.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <div className="w-12 h-12 bg-[#1a1a2e] rounded-xl flex items-center justify-center mx-auto mb-4">
            <Lock size={20} className="text-white/60" />
          </div>
          <h1 className="text-white text-xl font-light tracking-widest uppercase"
            style={{ fontFamily: 'var(--font-title)' }}>
            SteinWiki
          </h1>
          <p className="text-white/20 text-xs tracking-[0.2em] uppercase mt-1">
            Archiv-Verwaltung
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="E-Mail"
            required
            className="w-full bg-white/5 border border-white/10 text-white text-sm px-4 py-3 focus:outline-none focus:border-white/25 placeholder:text-white/20 rounded-lg"
          />
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Passwort"
            required
            className="w-full bg-white/5 border border-white/10 text-white text-sm px-4 py-3 focus:outline-none focus:border-white/25 placeholder:text-white/20 rounded-lg"
          />

          {error && <p className="text-red-400/70 text-xs text-center">{error}</p>}

          <button type="submit" disabled={loading}
            className="w-full bg-[#1a1a2e] text-white py-3 rounded-lg text-sm font-medium hover:bg-[#2a2a4e] transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
            {loading ? <><Loader2 size={14} className="animate-spin" /> Einloggen...</> : "Einloggen"}
          </button>
        </form>

        <p className="text-white/10 text-xs text-center mt-8">
          Mineralogische Privatsammlung · Leipzig
        </p>

        <div className="text-center mt-4">
          <a href="/museum" className="text-white/20 hover:text-white/50 text-xs transition-colors tracking-widest uppercase">
            ← Zur Museumsseite
          </a>
        </div>

      
        
      </div>
    </div>
  );
}