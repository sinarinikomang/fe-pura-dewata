import Link from "next/link";
import { useEffect } from "react";

export default function PuraCard({ pura }) {
  useEffect(() => {
    console.log("🔍 [PuraCard DEBUG] Pura object:", pura);
    console.log("🔍 [PuraCard DEBUG] Image URL:", pura?.gambar);
  }, [pura]);

  const slugOrId = pura?.slug || pura?.id || '';
  const href = `/daftar-pura/${slugOrId}`;

  const imageUrl = pura?.gambar || 
    "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=400&h=300&fit=crop&auto=format";

  const handleImageError = (e) => {
    console.error("❌ [PuraCard] Image failed to load:", e.target.src);
    e.target.src = "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=400&h=300&fit=crop&auto=format";
  };

  return (
    <Link href={href} passHref>
      <div className="group bg-white rounded-xl shadow-lg hover:shadow-xl overflow-hidden border border-gray-100 cursor-pointer transition-all duration-300 h-full flex flex-col">
        {/* Image Container dengan img tag biasa */}
        <div className="w-full h-48 relative overflow-hidden flex-shrink-0 bg-gray-100">
          <img
            src={imageUrl}
            alt={pura?.nama_pura || pura?.nama || "Pura"}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={handleImageError}
            loading="lazy"
          />

          {/* Category Badge */}
          <div className="absolute top-3 left-3 z-10">
            <span className="px-3 py-1 bg-orange-500 text-white text-xs font-medium rounded-full">
              {pura?.kategori_pura?.nama_kategori || pura?.kategori || "Pura"}
            </span>
          </div>

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
        </div>

        {/* Content (sama) */}
        <div className="p-4 flex-grow flex flex-col">
          <div className="mb-3">
            <h3 className="text-lg font-bold text-gray-800 line-clamp-2 group-hover:text-orange-600 transition-colors leading-tight">
              {pura?.nama || pura?.nama_pura || "Nama Pura"}
            </h3>
            <div className="flex items-start gap-1 text-gray-600 mt-0.5">
              <svg className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
              </svg>
              <span className="text-sm line-clamp-2 leading-tight">
                {pura?.kabupaten?.nama_kabupaten || pura?.lokasi || "Bali"}
              </span>
            </div>
          </div>

          {/* CTA Arrow */}
          <div className="mt-auto pt-3 flex items-center text-orange-600 text-sm font-medium">
            <span>Jelajahi</span>
            <svg className="w-4 h-4 ml-1 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </div>
        </div>
      </div>
    </Link>
  );
}