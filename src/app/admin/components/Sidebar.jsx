"use client";

import { MapPin, FileText, Send, History } from "lucide-react";
import { Plus } from "lucide-react";

export default function Sidebar({ activeMenu, setActiveMenu }) {
  const menuItems = [
    { id: "pura", label: "Kelola Pura", icon: MapPin },
    { id: "artikel", label: "Kelola Artikel", icon: FileText },
    { id: "pengajuan", label: "Kelola Agenda", icon: Send },
    { id: "riwayat", label: "Riwayat", icon: History },
  ];

  return (
    <aside className="w-64 border-r border-gray-200 bg-white shadow-sm flex flex-col justify-between">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center shadow">
            <MapPin className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-gray-900">Pura Dewata</h2>
            <p className="text-xs text-gray-500">Management System</p>
          </div>
        </div>

        <nav className="space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveMenu(item.id)}
              className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-all duration-150 ${
                activeMenu === item.id
                  ? "bg-orange-50 text-orange-700 font-semibold shadow-inner"
                  : "text-gray-600 hover:bg-gray-50 hover:shadow-sm"
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="p-6 border-t border-gray-200 text-center">
        <p className="text-xs text-gray-500">v1.0.0</p>
        <p className="text-xs text-gray-400 mt-1">© 2025 Pura Dewata</p>
      </div>
    </aside>
  );
}
