export default function Footer() {
  return (
    <footer className="w-full border-t bg-black py-10">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between px-6 text-gray-300">

        {/* LEFT MENU */}
        <div className="flex items-center gap-8 text-sm mb-6 md:mb-0">
          <a href="/" className="hover:text-orange-400">Beranda</a>
          <a href="/daftar-pura" className="hover:text-orange-400">Daftar Pura</a>
          <a href="/artikel" className="hover:text-orange-400">Artikel</a>
          <a href="/kalender" className="hover:text-orange-400">Kalender</a>
        </div>

        {/* CENTER LOGOS */}
        <div className="flex items-center justify-center gap-4">
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/e/ee/Official_seal_of_the_Province_of_Bali.png"
            alt="Pura Icon 1"
            className="w-10 h-10 opacity-80 hover:opacity-100 transition"
          />

          <img
            src="https://cdn.undiksha.ac.id/wp-content/uploads/2021/12/27081301/logo-undiksha.png"
            alt="Pura Icon 2"
            className="w-10 h-10 opacity-80 hover:opacity-100 transition"
          />
        </div>

        {/* RIGHT COPYRIGHT */}
        <div className="text-sm text-gray-400 mt-6 md:mt-0">
          © 2025 Pura Dewata. All rights reserved.
        </div>

      </div>
    </footer>
  );
}
