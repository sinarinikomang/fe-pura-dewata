"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();

  const linkClass = (path) =>
    pathname === path
      ? "font-semibold text-orange-600 underline underline-offset-4"
      : "hover:text-orange-500";

  return (
    <nav className="w-full h-20 bg-white/70 backdrop-blur-lg shadow-sm fixed top-0 z-50 border-b">
      <div className="max-w-7xl mx-auto h-full flex items-center justify-between px-6">

        {/* LOGO */}
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/logo-pura-dewata-new.png" // ganti sesuai nama file logo kamu
            alt="Logo Pura Dewata"
            width={40}
            height={40}
            className="object-contain"
            priority
          />
          <span className="font-semibold text-lg text-gray-800">
            Pura Dewata
          </span>
        </Link>

        {/* MENU */}
        <div className="flex items-center gap-8 text-gray-700">
          <Link href="/" className={linkClass("/")}>Home</Link>
          <Link href="/daftar-pura" className={linkClass("/daftar-pura")}>Daftar Pura</Link>
          <Link href="/artikel" className={linkClass("/artikel")}>Artikel</Link>
          <Link href="/kalender" className={linkClass("/kalender")}>Kalender</Link>
        </div>

      </div>
    </nav>
  );
}
