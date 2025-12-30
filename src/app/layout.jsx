"use client";

import "./globals.css";
import Navbar from "./components/ui/navbar/Navbar";
import Footer from "./components/ui/footer/Footer";
import MusicPlayer from "./components/ui/audio/MusicPlayer";
import { usePathname } from "next/navigation";

export default function RootLayout({ children }) {
  const pathname = usePathname();

  // cek apakah halaman dashboard
  const isDashboard = pathname.startsWith("/dashboard");

  return (
    <html lang="en">
      <body className="font-poppins">

        {/* MUSIC PLAYER SAJA */}
        <MusicPlayer />

        {/* NAVBAR HANYA JIKA BUKAN DASHBOARD */}
        {!isDashboard && <Navbar />}

        {/* PAGE CONTENT */}
        <main className={!isDashboard ? "pt-20" : ""}>
          {children}
        </main>

        {/* FOOTER HANYA JIKA BUKAN DASHBOARD */}
        {!isDashboard && <Footer />}

      </body>
    </html>
  );
}
