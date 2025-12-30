import { User, LogOut } from "lucide-react";

export default function Header({ handleLogout, router }) {
  return (
    <header className="fixed top-0 z-50 w-full h-20 bg-white/70 backdrop-blur-lg border-b border-orange-100 shadow-sm">
      <div className="h-full flex items-center justify-between px-10">
        <div className="flex items-center gap-3">
          <img src="/logo-pura-dewata-new.png" alt="Logo" className="w-10 h-10 object-contain" />
          <h1 className="text-xl font-semibold text-gray-800">Admin Pura Dewata</h1>
        </div>
        <div className="flex items-center gap-6 text-sm text-gray-700">
          <span onClick={() => router.push("/")} className="cursor-pointer font-medium hover:text-orange-600 transition">Beranda</span>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 backdrop-blur">
            <User size={18} />
            <span className="font-medium">Administrator</span>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-1 text-red-500 hover:text-red-600 font-medium cursor-pointer">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>
    </header>
  );
}