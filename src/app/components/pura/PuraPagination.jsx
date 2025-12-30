'use client';

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect } from "react";
import usePuraStore from "../../store/puraStore";

export default function PuraPagination() {
  const {
    currentPage,
    setCurrentPage,
    getTotalPages
  } = usePuraStore();
  
  const totalPages = getTotalPages();

  return (
    <div className="flex justify-center items-center gap-4 mt-12 text-gray-700 flex-wrap">
      <button
        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className="px-3 py-1 hover:underline disabled:opacity-40 cursor-pointer flex items-center gap-1"
      >
        <ChevronLeft size={18} /> Sebelumnya
      </button>

      <div className="flex items-center gap-2">
        {[...Array(totalPages)].map((_, i) => (
          <span
            key={i}
            onClick={() => setCurrentPage(i + 1)}
            className={`px-3 py-1 rounded cursor-pointer ${
              currentPage === i + 1
                ? "bg-orange-500 text-white"
                : "hover:bg-gray-200"
            }`}
          >
            {i + 1}
          </span>
        ))}
      </div>

      <button
        onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
        className="px-3 py-1 hover:underline disabled:opacity-40 cursor-pointer flex items-center gap-1"
      >
        Selanjutnya <ChevronRight size={18} />
      </button>
    </div>
  );
}