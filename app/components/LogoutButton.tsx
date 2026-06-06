"use client";
import { supabase } from "../lib/supabase";
import { LogOut } from "lucide-react";

export default function LogoutButton() {
  const handleLogout = async () => {
    await supabase.auth.signOut();
    // Clear any cached state
    window.location.replace("/admin/login");
  };

  return (
    <button
      onClick={handleLogout}
      className="flex items-center gap-2 w-full px-3 py-2.5 rounded-xl text-sm text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
    >
      <LogOut size={16} />
      Abmelden
    </button>
  );
}