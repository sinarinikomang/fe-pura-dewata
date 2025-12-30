"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Calendar, Tag, ChevronRight, Search, Filter } from "lucide-react";

export default function ArtikelPage() {
  const [allArtikels, setAllArtikels] = useState([]);
  const [categories, setCategories] = useState(["Semua"]);
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const itemsPerPage = 6;
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
  const STORAGE_URL = process.env.NEXT_PUBLIC_STORAGE_URL || "http://localhost:8000";



  // Fungsi untuk extract filename
  const extractFilename = (imagePath) => {
    if (!imagePath) return null;
    
    let filename = imagePath;
    
    if (imagePath.includes('/')) {
      filename = imagePath.split('/').pop();
    }
    
    if (imagePath.includes('\\')) {
      filename = imagePath.split('\\').pop();
    }
    
    return filename;
  };

  // Fungsi untuk mendapatkan URL gambar artikel (FOLDER: artikel)
  const getArtikelImage = (artikel) => {
    console.log("🖼️ Processing artikel image:", artikel?.judul || artikel?.title);
    console.log("📁 Gambar field:", artikel?.gambar || artikel?.image);
    
    // Jika tidak ada field gambar
    if (!artikel?.gambar && !artikel?.image) {
      console.log("❌ No image field found");
      return 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=400&h=300&fit=crop&auto=format';
    }
    
    const imageField = artikel.gambar || artikel.image;
    
    // Jika sudah full URL
    if (imageField.startsWith('http')) {
      console.log("✅ Already full URL:", imageField);
      return imageField;
    }
    
    // Extract filename
    const filename = extractFilename(imageField);
    if (!filename) {
      console.log("❌ Could not extract filename from:", imageField);
      return 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=400&h=300&fit=crop&auto=format';
    }
    
    console.log("📄 Filename extracted:", filename);
    
    // BUAT URL OPTIONS KHUSUS UNTUK ARTIKEL (FOLDER: artikel)
    const urlOptions = [
      // 1. Via storage direkt folder artikel (PRIORITY 1) - yg biasanya bekerja
      `${STORAGE_URL}/storage/artikel/${filename}`,
      
      // 2. Via API endpoint folder artikel
      `${API_URL}/images/artikel/${filename}`,
      
      // 3. Coba tanpa folder spesifik (jika ada di root storage)
      `${STORAGE_URL}/storage/${filename}`,
      
      // 4. Coba URL web route dengan folder artikel
      `${STORAGE_URL}/artikel/${filename}`,
      
      // 5. Coba URL web route tanpa folder
      `${STORAGE_URL}/${filename}`,
      
      // 6. Fallback ke Unsplash
      'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=400&h=300&fit=crop&auto=format'
    ];
    
    console.log("🔗 Artikel URL options:");
    urlOptions.forEach((url, idx) => {
      console.log(`  ${idx + 1}. ${url}`);
    });
    
    // Return URL pertama
    console.log("✅ Using URL:", urlOptions[0]);
    return urlOptions[0];
  };

  // Fungsi untuk mendapatkan SEMUA kemungkinan URL (untuk debugging)
  const getAllArtikelImageUrls = (artikel) => {
    const imageField = artikel?.gambar || artikel?.image;
    if (!imageField) return [];
    
    const filename = extractFilename(imageField);
    if (!filename) return [];
    
    return [
      `${STORAGE_URL}/storage/artikel/${filename}`,
      `${API_URL}/images/artikel/${filename}`,
      `${STORAGE_URL}/storage/${filename}`,
      `${STORAGE_URL}/artikel/${filename}`,
      `${STORAGE_URL}/${filename}`,
    ];
  };

  // Fungsi untuk handle image error dengan retry mechanism
  const handleImageError = (e, artikel, urlIndex = 0) => {
    console.error(`❌ Artikel image failed to load (attempt ${urlIndex + 1}):`, {
      src: e.target.src,
      artikel: artikel?.judul,
      field: artikel?.gambar || artikel?.image
    });
    
    // Coba URL berikutnya jika ada
    const allUrls = getAllArtikelImageUrls(artikel);
    
    if (urlIndex < allUrls.length - 1) {
      // Coba URL berikutnya
      setTimeout(() => {
        e.target.src = allUrls[urlIndex + 1];
        e.target.onerror = (err) => handleImageError(err, artikel, urlIndex + 1);
      }, 100);
    } else {
      // Semua URL gagal, fallback ke placeholder
      e.target.src = 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=400&h=300&fit=crop&auto=format';
      e.target.onerror = null; // Stop infinite loop
    }
  };

  const handleImageLoad = (e, artikel) => {
    console.log(`✅ Artikel image loaded successfully:`, {
      src: e.target.src,
      artikel: artikel?.judul
    });
  };



  // FUNGSI FORMAT TANGGAL YANG AMAN
  const formatDate = (item) => {
    try {
      if (!item) return "Tanpa tanggal";

      // Priority 1: tanggal_publikasi dari admin panel
      if (item.tanggal_publikasi) {
        const date = new Date(item.tanggal_publikasi);
        if (!isNaN(date.getTime())) {
          return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          });
        }
      }

      // Priority 2: created_at
      if (item.created_at) {
        const date = new Date(item.created_at);
        if (!isNaN(date.getTime())) {
          return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          });
        }
      }

      // Priority 3: date field
      if (item.date) {
        const date = new Date(item.date);
        if (!isNaN(date.getTime())) {
          return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          });
        }
      }

      return "Tanpa tanggal";
    } catch (error) {
      console.warn("Gagal format tanggal:", error);
      return "Tanpa tanggal";
    }
  };

  // FUNGSI UNTUK MENDAPATKAN JUDUL ARTIKEL
  const getArtikelTitle = (item) => {
    return item.judul || item.title || "Judul Artikel";
  };

  // FUNGSI UNTUK MENDAPATKAN KATEGORI
  const getArtikelCategory = (item) => {
    if (item?.kategori && item.kategori.nama_kategori) {
      return item.kategori.nama_kategori;
    }
    return item?.category || "Umum";
  };

  // FUNGSI UNTUK MENDAPATKAN EXCERPT
  const getArtikelExcerpt = (item) => {
    if (item?.excerpt) return item.excerpt;
    if (item?.deskripsi_pendek) return item.deskripsi_pendek;
    if (item?.deskripsi) return item.deskripsi.substring(0, 100) + '...';
    return "Tidak ada ringkasan...";
  };

  // FUNGSI UNTUK MENDAPATKAN SLUG
  const getArtikelSlug = (item) => {
    return item.slug || `artikel-${item.id}`;
  };



  // Fetch SEMUA data SEKALIGUS
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        console.log("📡 Fetching artikel from:", `${API_URL}/artikel/all`);
        const artikelRes = await fetch(`${API_URL}/artikel/all`);
        
        console.log("📦 Response status:", artikelRes.status);
        
        if (!artikelRes.ok) {
          throw new Error(`HTTP error! status: ${artikelRes.status}`);
        }

        const artikelJson = await artikelRes.json();
        console.log("📊 Artikel API response:", artikelJson);

        if (artikelJson.success) {
          const data = Array.isArray(artikelJson.data) ? artikelJson.data : [];
          console.log(`✅ Total artikel dari API: ${data.length}`);

          // Debug: Check image URLs untuk semua artikel
          if (data.length > 0) {
            console.log("🔍 DETAIL GAMBAR ARTIKEL:");
            data.slice(0, 5).forEach((item, index) => {
              const imageField = item.gambar || item.image;
              if (imageField) {
                const filename = extractFilename(imageField);
                const allUrls = getAllArtikelImageUrls(item);
                
                console.log(`Artikel ${index + 1} (ID: ${item.id}):`, {
                  judul: item.judul,
                  gambar_field: imageField,
                  filename: filename,
                  urls_available: allUrls,
                  direct_test: `${STORAGE_URL}/storage/artikel/${filename}`,
                  api_test: `${API_URL}/images/artikel/${filename}`
                });
              } else {
                console.log(`Artikel ${index + 1} (ID: ${item.id}): NO IMAGE FIELD`);
              }
            });
          }

          setAllArtikels(data);
        } else {
          throw new Error(artikelJson.message || "Gagal mengambil artikel");
        }

        // Fetch kategori
        console.log("📡 Fetching kategori from:", `${API_URL}/kategori-artikel`);
        const kategoriRes = await fetch(`${API_URL}/kategori-artikel`);
        
        if (kategoriRes.ok) {
          const kategoriJson = await kategoriRes.json();
          if (kategoriJson.success) {
            const names = kategoriJson.data.map((k) => k.nama_kategori);
            setCategories(["Semua", ...names]);
            console.log(`✅ Loaded ${names.length} kategori`);
          }
        }
      } catch (err) {
        console.error("❌ Error:", err);
        setError("Gagal memuat data artikel");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);



  // Filtering client-side
  const filtered = allArtikels.filter((item) => {
    const itemCategory = getArtikelCategory(item);
    const itemTitle = getArtikelTitle(item).toLowerCase();
    const itemExcerpt = getArtikelExcerpt(item).toLowerCase();

    const matchesCategory = selectedCategory === "Semua" || itemCategory === selectedCategory;
    const matchesSearch = searchQuery === "" ||
      itemTitle.includes(searchQuery.toLowerCase()) ||
      itemExcerpt.includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  // Pagination client-side
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginated = filtered.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  // Reset page on filter change
  useEffect(() => {
    setPage(1);
  }, [selectedCategory, searchQuery]);

 

  return (
    <div className="min-h-screen bg-white">
      {/* Header dengan gradasi */}
      <div className="bg-gradient-to-b from-red-50 to-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Artikel & Berita
            </h1>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Temukan informasi terbaru seputar kegiatan, upacara, dan tradisi Pura di Bali
            </p>
          </div>

          {/* Search Bar */}
          <div className="mb-8 max-w-2xl mx-auto">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Cari artikel berdasarkan judul atau isi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-gray-300 focus:border-red-400 focus:ring-2 focus:ring-red-100 transition-all"
              />
            </div>
          </div>

          {/* Filter Kategori */}
          <div className="mb-6">
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
              <Filter className="w-4 h-4" />
              Filter berdasarkan kategori:
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                onClick={() => setSelectedCategory("Semua")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${selectedCategory === "Semua"
                  ? "bg-red-600 text-white shadow-sm"
                  : "bg-white text-gray-700 hover:bg-gray-50 border"
                  }`}
              >
                Semua Artikel
              </button>
              {categories.slice(1).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${selectedCategory === cat
                    ? "bg-red-600 text-white shadow-sm"
                    : "bg-white text-gray-700 hover:bg-gray-50 border"
                    }`}
                >
                  <Tag className="w-3.5 h-3.5" />
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Loading */}
        {loading ? (
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-200 animate-pulse">
                <div className="p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="h-4 bg-gray-200 rounded w-24"></div>
                    <div className="h-4 bg-gray-200 rounded w-32"></div>
                  </div>
                  <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <div className="text-red-500 text-4xl mb-4">⚠️</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Gagal memuat artikel</h3>
            <p className="text-gray-600">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              Coba Lagi
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 rounded-2xl">
            <div className="text-gray-400 text-6xl mb-4">📄</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              Tidak ada artikel yang ditemukan
            </h3>
            <p className="text-gray-500 max-w-md mx-auto">
              {searchQuery
                ? `Tidak ada artikel dengan kata kunci "${searchQuery}"`
                : `Tidak ada artikel dalam kategori "${selectedCategory}"`}
            </p>
          </div>
        ) : (
          <>
            {/* Results Info */}
            <div className="mb-8">
              <p className="text-gray-600">
                Menampilkan <span className="font-semibold text-red-600">{paginated.length}</span> dari{" "}
                <span className="font-semibold">{filtered.length}</span> artikel
                {selectedCategory !== "Semua" && ` dalam kategori "${selectedCategory}"`}
              </p>
              <p className="text-sm text-gray-500">
                Total artikel tersedia: <span className="font-medium">{allArtikels.length}</span>
              </p>
            </div>

            {/* Artikel List - VERTICAL */}
            <div className="space-y-6 mb-12">
              {paginated.map((item) => {
                const imageUrl = getArtikelImage(item);
                const title = getArtikelTitle(item);
                const category = getArtikelCategory(item);
                const excerpt = getArtikelExcerpt(item);
                const date = formatDate(item);
                const slug = getArtikelSlug(item);

                return (
                  <Link
                    key={item.id}
                    href={`/artikel/${slug}`}
                    className="group block"
                  >
                    <div className="bg-white border border-gray-200 rounded-xl hover:border-red-200 hover:shadow-lg transition-all duration-300 overflow-hidden">
                      <div className="flex flex-col md:flex-row">
                        {/* Image - Rectangle */}
                        <div className="md:w-64 h-48 md:h-auto relative">
                          <div className="relative w-full h-full">
                            <img
                              src={imageUrl}
                              alt={title}
                              className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                              onError={(e) => handleImageError(e, item, 0)}
                              onLoad={(e) => handleImageLoad(e, item)}
                              loading="lazy"
                            />
                            
                         
                          </div>

                          {/* Category Overlay */}
                          <div className="absolute top-4 left-4">
                            <span className="px-3 py-1 bg-white/95 backdrop-blur-sm rounded-md text-xs font-semibold text-red-600 shadow-sm">
                              {category}
                            </span>
                          </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 p-6">
                          <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                            <span className="flex items-center gap-1.5">
                              <Calendar className="w-4 h-4" />
                              {date}
                            </span>
                          </div>

                          <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-red-600 transition-colors line-clamp-2">
                            {title}
                          </h3>

                          <p className="text-gray-600 mb-4 line-clamp-3 leading-relaxed">
                            {excerpt}
                          </p>

                          <div className="flex items-center justify-between">
                            <span className="text-red-600 font-medium text-sm group-hover:underline inline-flex items-center gap-1">
                              Baca selengkapnya
                              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </span>
                            <span className="text-xs text-gray-400">
                              {Math.ceil((excerpt?.length || 0) / 200)} min read
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Pagination - Improved */}
            {totalPages > 1 && (
              <div className="mt-12 pt-8 border-t">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <p className="text-sm text-gray-600">
                    Halaman <span className="font-semibold">{page}</span> dari{" "}
                    <span className="font-semibold">{totalPages}</span>
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      <ChevronRight className="w-4 h-4 rotate-180" />
                      Sebelumnya
                    </button>

                    <div className="flex items-center gap-1">
                      {[...Array(Math.min(5, totalPages))].map((_, i) => {
                        const pageNum = i + 1;
                        const isCurrent = page === pageNum;
                        const isNearCurrent = Math.abs(page - pageNum) <= 2;

                        if (isCurrent || isNearCurrent || pageNum === 1 || pageNum === totalPages) {
                          return (
                            <button
                              key={i}
                              onClick={() => setPage(pageNum)}
                              className={`w-10 h-10 flex items-center justify-center rounded-lg text-sm font-medium transition-all ${isCurrent
                                ? "bg-red-600 text-white shadow-sm"
                                : "text-gray-700 hover:bg-red-50 hover:text-red-600"
                                }`}
                            >
                              {pageNum}
                            </button>
                          );
                        }

                        if ((pageNum === 2 && page > 3) || (pageNum === totalPages - 1 && page < totalPages - 2)) {
                          return <span key={i} className="px-1 text-gray-400">...</span>;
                        }

                        return null;
                      })}
                    </div>

                    <button
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      Selanjutnya
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>


      {/* Footer */}
      <footer className="border-t bg-gray-50 py-8 mt-12">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center">
            <p className="text-gray-600 mb-2">Pura Dewata</p>
            <p className="text-sm text-gray-500">
              © 2025. Semua artikel dilindungi hak cipta.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}