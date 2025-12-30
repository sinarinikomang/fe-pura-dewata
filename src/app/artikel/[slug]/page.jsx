"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Calendar, Tag, ChevronRight } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
const STORAGE_URL = process.env.NEXT_PUBLIC_STORAGE_URL || "http://localhost:8000";

export default function DetailArtikelPage() {
  const params = useParams();
  const slug = params?.slug;

  const [artikel, setArtikel] = useState(null);
  const [artikelTerkait, setArtikelTerkait] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

 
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
    console.log("🖼️ Processing artikel detail image:", artikel?.judul);
    console.log("📁 Gambar field:", artikel?.gambar || artikel?.image);
    
    // Jika tidak ada field gambar
    if (!artikel?.gambar && !artikel?.image) {
      console.log("❌ No image field found");
      return 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=1200&h=600&fit=crop&auto=format';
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
      return 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=1200&h=600&fit=crop&auto=format';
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
      'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=1200&h=600&fit=crop&auto=format'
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
      e.target.src = 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=1200&h=600&fit=crop&auto=format';
      e.target.onerror = null; // Stop infinite loop
    }
  };

  const handleImageLoad = (e, artikel) => {
    console.log(`✅ Artikel image loaded successfully:`, {
      src: e.target.src,
      artikel: artikel?.judul
    });
  };



  // FUNGSI FORMAT TANGGAL YANG VALID
  const formatDate = (dateString) => {
    if (!dateString) return "Tanpa tanggal";

    try {
      // Coba parse dari berbagai format
      let date;

      // Jika sudah dalam format string Indonesia (dari API)
      if (typeof dateString === 'string' && dateString.includes(' ')) {
        return dateString;
      }

      // Jika dalam format YYYY-MM-DD atau ISO
      date = new Date(dateString);

      if (isNaN(date.getTime())) {
        return "Tanggal tidak valid";
      }

      return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return "Tanggal tidak valid";
    }
  };

  // HELPER FUNCTIONS
  const getArtikelTitle = (artikel) => {
    return artikel?.judul || artikel?.title || "Judul Artikel";
  };

  const getArtikelCategory = (artikel) => {
    if (artikel?.kategori?.nama_kategori) {
      return artikel.kategori.nama_kategori;
    }
    return artikel?.category || artikel?.kategori_artikel?.nama_kategori || "Umum";
  };

  const getArtikelExcerpt = (artikel) => {
    return artikel?.excerpt || artikel?.ringkasan || "Tidak ada ringkasan...";
  };



  // FETCH ARTIKEL DETAIL
  useEffect(() => {
    if (!slug) return;

    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        console.log("📡 Fetching artikel detail from:", `${API_URL}/artikel/${slug}`);
        const res = await fetch(`${API_URL}/artikel/${slug}`, {
          cache: 'no-store'
        });

        console.log("📦 Response status:", res.status);

        if (res.status === 404) {
          throw new Error("Artikel tidak ditemukan");
        }

        if (!res.ok) {
          throw new Error(`HTTP error: ${res.status}`);
        }

        const data = await res.json();
        console.log("📊 Artikel detail response:", data);

        if (data.success && data.data) {
          console.log("✅ Artikel loaded:", data.data.judul);
          
          // Debug image info
          console.log("🔍 Image debug for detail artikel:", {
            judul: data.data.judul,
            gambar: data.data.gambar,
            image: data.data.image,
            calculated_url: getArtikelImage(data.data)
          });
          
          setArtikel(data.data);

          // Fetch artikel terkait
          const category = getArtikelCategory(data.data);
          console.log("🔗 Fetching related articles for category:", category);
          await fetchArtikelTerkait(category, data.data.id);
        } else {
          throw new Error(data.message || "Gagal mengambil artikel");
        }
      } catch (err) {
        console.error('❌ Error fetching article:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [slug]);

  // FETCH ARTIKEL TERKAIT
  const fetchArtikelTerkait = async (kategori, excludeId) => {
    try {
      console.log("📡 Fetching all articles for related items");
      const res = await fetch(`${API_URL}/artikel/all`, {
        cache: 'no-store'
      });
      const data = await res.json();

      if (data.success && Array.isArray(data.data)) {
        console.log(`✅ Total articles loaded: ${data.data.length}`);
        
        const related = data.data
          .filter(item => {
            const itemCategory = getArtikelCategory(item);
            return item.id !== excludeId && itemCategory === kategori;
          })
          .slice(0, 3);

        console.log(`✅ Found ${related.length} related articles`);
        setArtikelTerkait(related);
      }
    } catch (error) {
      console.error('❌ Error fetching related articles:', error);
    }
  };



  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-3xl mx-auto px-4 py-20">
          <div className="animate-pulse">
            <div className="h-10 bg-gray-200 rounded w-3/4 mb-6"></div>
            <div className="h-4 bg-gray-200 rounded w-1/4 mb-10"></div>
            <div className="h-80 bg-gray-200 rounded-xl mb-10"></div>
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6"></div>
              <div className="h-4 bg-gray-200 rounded w-4/6"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }



  if (error || !artikel) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-4xl mb-4">⚠️</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">Artikel tidak ditemukan</h3>
          <p className="text-gray-600 mb-6">{error || "Artikel tidak tersedia"}</p>
          <Link
            href="/artikel"
            className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Daftar Artikel
          </Link>
        </div>
      </div>
    );
  }



  const artikelTitle = getArtikelTitle(artikel);
  const artikelCategory = getArtikelCategory(artikel);
  const artikelExcerpt = getArtikelExcerpt(artikel);
  const artikelDate = artikel.formatted_date ||
    formatDate(artikel.tanggal_publikasi || artikel.date || artikel.created_at);
  const artikelImage = getArtikelImage(artikel);
  const artikelContent = artikel.konten || artikel.content || "";



  return (
    <div className="min-h-screen bg-gray-50">
      {/* Main Content Container */}
      <div className="max-w-3xl mx-auto px-4 pb-20">
        {/* White Content Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-10 mt-8">
          {/* Artikel Header */}
          <div className="p-8">
            {/* Category Badge */}
            <div className="mb-6">
              <span className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-50 to-red-100 text-red-700 rounded-lg font-medium shadow-sm">
                <Tag className="w-4 h-4" />
                {artikelCategory}
              </span>
            </div>

            {/* Title */}
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 leading-tight">
              {artikelTitle}
            </h1>

            {/* Date */}
            <div className="flex items-center gap-2 text-gray-500 mb-10">
              <Calendar className="w-4 h-4" />
              <span className="text-sm">{artikelDate}</span>
            </div>

            {/* Featured Image */}
            <div className="relative h-72 md:h-80 mb-10 rounded-xl overflow-hidden shadow-md bg-gray-100">
              <img
                src={artikelImage}
                alt={artikelTitle}
                className="object-cover w-full h-full"
                onError={(e) => handleImageError(e, artikel, 0)}
                onLoad={(e) => handleImageLoad(e, artikel)}
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
              
              {/* Debug overlay in development */}
              {process.env.NODE_ENV === 'development' && (
                <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded opacity-0 hover:opacity-100 transition-opacity">
                  {artikel?.gambar ? extractFilename(artikel.gambar) : 'No image'}
                </div>
              )}
            </div>
          </div>

          {/* Article Content */}
          <div className="px-8 pb-10">
            {/* Excerpt/Summary */}
            {artikelExcerpt && (
              <div className="mb-10 p-5 bg-gray-50 rounded-lg border-l-4 border-red-500">
                <p className="text-lg text-gray-700 leading-relaxed font-medium">
                  {artikelExcerpt}
                </p>
              </div>
            )}

            {/* Main Content */}
            <div className="text-gray-800 leading-relaxed">
              {artikelContent ? (
                <div
                  className="prose prose-lg max-w-none"
                  dangerouslySetInnerHTML={{
                    __html: artikelContent.replace(/\n/g, '<br>')
                  }}
                />
              ) : (
                <p className="text-gray-700 text-lg leading-relaxed">
                  Konten artikel sedang dalam pengembangan.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Related Articles Box */}
        {artikelTerkait.length > 0 && (
          <section className="mb-16">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-gray-900">
                  Artikel Terkait
                </h2>
                <Link
                  href="/artikel"
                  className="inline-flex items-center gap-1 text-red-600 hover:text-red-700 text-sm font-medium group"
                >
                  Lihat semua
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {artikelTerkait.map((related) => {
                  const relatedTitle = getArtikelTitle(related);
                  const relatedCategory = getArtikelCategory(related);
                  const relatedExcerpt = getArtikelExcerpt(related);
                  const relatedDate = formatDate(related.tanggal_publikasi || related.date || related.created_at);
                  const relatedImage = getArtikelImage(related);

                  return (
                    <Link
                      key={related.id}
                      href={`/artikel/${related.slug || related.id}`}
                      className="group block"
                    >
                      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-red-300 hover:shadow-lg transition-all duration-300 h-full">
                        {/* Image */}
                        <div className="relative h-48 overflow-hidden bg-gray-100">
                          <img
                            src={relatedImage}
                            alt={relatedTitle}
                            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                            onError={(e) => handleImageError(e, related, 0)}
                            onLoad={(e) => handleImageLoad(e, related)}
                            loading="lazy"
                          />
                          {/* Category Badge on Image */}
                          <div className="absolute top-3 left-3">
                            <span className="px-2.5 py-1 bg-white/95 backdrop-blur-sm text-red-600 text-xs font-medium rounded-md shadow-sm">
                              {relatedCategory}
                            </span>
                          </div>
                        </div>

                        {/* Content */}
                        <div className="p-5">
                          <h3 className="font-bold text-gray-900 mb-3 line-clamp-2 group-hover:text-red-600 transition-colors text-base">
                            {relatedTitle}
                          </h3>
                          <p className="text-sm text-gray-600 line-clamp-3 mb-4">
                            {relatedExcerpt}
                          </p>
                          <div className="text-xs text-gray-500 flex items-center justify-between">
                            <span>{relatedDate}</span>
                            <span className="text-red-600 font-medium group-hover:underline">
                              Baca →
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Bottom Back Button */}
        <div className="pt-8">
          <div className="flex justify-center">
            <Link
              href="/artikel"
              className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200 group"
            >
              <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              Kembali ke Daftar Artikel Lengkap
            </Link>
          </div>
        </div>
      </div>

      {/* Simple Footer */}
      <footer className="border-t border-gray-200 bg-white py-8 mt-12">
        <div className="max-w-3xl mx-auto px-4">
          <div className="text-center">
            <Link href="/" className="text-2xl font-bold text-red-600 mb-3 block">
              Pura Dewata
            </Link>
            <div className="flex justify-center gap-6 text-gray-600 mb-4">
              <Link href="/" className="hover:text-red-600 transition-colors">Home</Link>
              <Link href="/pura" className="hover:text-red-600 transition-colors">Daftar Pura</Link>
              <Link href="/artikel" className="hover:text-red-600 transition-colors font-medium">Artikel</Link>
              <Link href="/kalender" className="hover:text-red-600 transition-colors">Kalender</Link>
            </div>
            <p className="text-xs text-gray-500">
              © 2025 Pura Dewata. Semua hak dilindungi.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}