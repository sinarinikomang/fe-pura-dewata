'use client';

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import usePuraStore from "../../store/puraStore";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
const STORAGE_URL = process.env.NEXT_PUBLIC_STORAGE_URL || 'http://localhost:8000';

export default function HomePage() {
  const {
    semuaPura,
    fetchPura,
    fetchKabupaten,
    fetchKategori,
    isLoading,
    error: puraError
  } = usePuraStore();

  const [featuredPura, setFeaturedPura] = useState([]);
  const [featuredArtikel, setFeaturedArtikel] = useState([]);
  const [loadingArtikel, setLoadingArtikel] = useState(true);
  const [error, setError] = useState(null);



  // Fungsi untuk extract filename dari berbagai format path
  const extractFilename = (imagePath) => {
    if (!imagePath) return null;
    
    let filename = imagePath;
    
    // Handle berbagai format path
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
      // 1. Via storage direkt folder artikel (PRIORITY 1)
      `${STORAGE_URL}/storage/artikel/${filename}`,
      
      // 2. Via API endpoint folder artikel
      `${API_BASE_URL}/images/artikel/${filename}`,
      
      // 3. Coba tanpa folder spesifik (jika ada di root storage)
      `${STORAGE_URL}/storage/${filename}`,
      
      // 4. Coba URL web route dengan folder artikel
      `${STORAGE_URL}/artikel/${filename}`,
      
      // 5. Coba URL web route tanpa folder
      `${STORAGE_URL}/${filename}`,
      
      // 6. Fallback ke Unsplash
      'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=400&h=300&fit=crop&auto=format'
    ];
    
    console.log("🔗 Artikel URL options:", urlOptions[0]);
    
    // Return URL pertama
    return urlOptions[0];
  };

  // Fungsi untuk mendapatkan URL gambar pura (FOLDER: galeri)
  const getPuraImage = (pura) => {
    console.log("🖼️ Processing pura image:", pura?.nama || pura?.nama_pura);
    
    // Priority 1: gambar_card
    if (pura?.gambar_card) {
      console.log("📁 Using gambar_card field:", pura.gambar_card);
      return processImageField(pura.gambar_card, 'galeri');
    }
    
    // Priority 2: gambar field
    if (pura?.gambar && pura.gambar !== 'https://via.placeholder.com/400x300') {
      console.log("📁 Using gambar field:", pura.gambar);
      return processImageField(pura.gambar, 'galeri');
    }
    
    // Priority 3: foto_utama field
    if (pura?.foto_utama) {
      console.log("📁 Using foto_utama field:", pura.foto_utama);
      return processImageField(pura.foto_utama, 'galeri');
    }
    
    console.log("❌ No valid image field found, using placeholder");
    return 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=400&h=300&fit=crop&auto=format';
  };

  // Helper function untuk process image field
  const processImageField = (imageField, defaultFolder = 'galeri') => {
    // Jika sudah full URL
    if (imageField.startsWith('http')) {
      return imageField;
    }
    
    // Extract filename
    const filename = extractFilename(imageField);
    if (!filename) {
      return `https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=400&h=300&fit=crop&auto=format`;
    }
    
    // Buat beberapa pilihan URL (priority order)
    const urlOptions = [
      // 1. Via API endpoint dengan folder spesifik
      `${API_BASE_URL}/images/${defaultFolder}/${filename}`,
      
      // 2. Via API auto-detect
      `${API_BASE_URL}/image/${filename}`,
      
      // 3. Via web route dengan folder spesifik
      `${STORAGE_URL}/storage/${defaultFolder}/${filename}`,
      
      // 4. Via web route auto-detect
      `${STORAGE_URL}/file/${filename}`,
      
      // 5. Direct symlink access
      `${STORAGE_URL}/storage/${filename}`,
    ];
    
    console.log("🔗 Pura URL options for", filename, ":", urlOptions[0]);
    
    // Return URL pertama
    return urlOptions[0];
  };

  // Fungsi untuk mendapatkan semua URL options (untuk testing)
  const getAllArtikelImageUrls = (artikel) => {
    const imageField = artikel?.gambar || artikel?.image;
    if (!imageField) return [];
    
    const filename = extractFilename(imageField);
    if (!filename) return [];
    
    return [
      `${STORAGE_URL}/storage/artikel/${filename}`,
      `${API_BASE_URL}/images/artikel/${filename}`,
      `${STORAGE_URL}/storage/${filename}`,
      `${STORAGE_URL}/artikel/${filename}`,
      `${STORAGE_URL}/${filename}`,
    ];
  };



  // FUNGSI FORMAT TANGGAL YANG AMAN
  const formatDate = (item) => {
    try {
      if (!item) return "";

      // Priority 1: tanggal_publikasi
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

      return "";
    } catch (error) {
      console.warn("Gagal format tanggal:", error);
      return "";
    }
  };

  // FUNGSI UNTUK MENDAPATKAN KATEGORI
  const getArtikelCategory = (item) => {
    if (item?.kategori && item.kategori.nama_kategori) {
      return item.kategori.nama_kategori;
    }
    return item?.kategori_artikel?.nama_kategori || item?.category || "Artikel";
  };

  // FUNGSI UNTUK MENDAPATKAN JUDUL
  const getArtikelTitle = (item) => {
    return item?.judul || item?.title || "Judul Artikel";
  };

  // FUNGSI UNTUK MENDAPATKAN DESKRIPSI
  const getArtikelDescription = (item) => {
    if (item?.excerpt) return item.excerpt;
    if (item?.deskripsi_pendek) return item.deskripsi_pendek;
    if (item?.deskripsi) return item.deskripsi.substring(0, 100) + '...';
    return "Tidak ada deskripsi...";
  };


  // Fungsi untuk handle image error dengan retry mechanism
  const handleArtikelImageError = (e, artikel, urlIndex = 0) => {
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
        e.target.onerror = (err) => handleArtikelImageError(err, artikel, urlIndex + 1);
      }, 100);
    } else {
      // Semua URL gagal, fallback ke placeholder
      e.target.src = 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=400&h=300&fit=crop&auto=format';
      e.target.onerror = null; // Stop infinite loop
    }
  };

  const handlePuraImageError = (e, type = 'pura', item) => {
    console.error(`❌ ${type.toUpperCase()} image failed to load:`, {
      src: e.target.src,
      item: item,
      timestamp: new Date().toISOString()
    });
    
    // Fallback ke placeholder berdasarkan type
    if (type === 'pura') {
      e.target.src = 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=400&h=300&fit=crop&auto=format';
    } else {
      e.target.src = 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=400&h=300&fit=crop&auto=format';
    }
    
    // Tampilkan error di UI (opsional)
    e.target.parentElement.classList.add('border-2', 'border-red-300');
  };

  const handleImageLoad = (e, type = 'artikel') => {
    console.log(`✅ ${type.toUpperCase()} image loaded successfully:`, e.target.src);
    e.target.parentElement.classList.remove('border-2', 'border-red-300');
  };



  // Fetch data pura saat component mount
  useEffect(() => {
    const loadDataPura = async () => {
      await fetchPura();
      await fetchKabupaten();
      await fetchKategori();
    };

    loadDataPura();
  }, [fetchPura, fetchKabupaten, fetchKategori]);

  // Ambil 3 pura pertama untuk featured
  useEffect(() => {
    if (semuaPura.length > 0) {
      console.log("🏛️ Featured pura:", semuaPura.slice(0, 3).map(p => ({
        id: p.id,
        nama: p.nama,
        gambar_card: p.gambar_card,
        gambar: p.gambar,
        foto_utama: p.foto_utama,
        calculated_url: getPuraImage(p)
      })));
      setFeaturedPura(semuaPura.slice(0, 3));
    }
  }, [semuaPura]);

  // Fetch artikel langsung dari API
  useEffect(() => {
    const fetchArtikelTerbaru = async () => {
      setLoadingArtikel(true);
      setError(null);

      try {
        console.log("📡 Fetching artikel from:", `${API_BASE_URL}/artikel/all`);
        
        const response = await fetch(`${API_BASE_URL}/artikel/all`);
        
        console.log("📦 Response status:", response.status, response.statusText);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log("📊 Artikel API response:", data);

        let articles = [];
        if (data.success && Array.isArray(data.data)) {
          articles = data.data;
        } else if (Array.isArray(data)) {
          articles = data;
        }

        console.log(`✅ Total artikel received: ${articles.length}`);

        // Debug: tampilkan detail gambar untuk 3 artikel pertama
        if (articles.length > 0) {
          console.log("🔍 Image details for first 3 articles:");
          articles.slice(0, 3).forEach((artikel, index) => {
            const imageUrl = getArtikelImage(artikel);
            const allUrls = getAllArtikelImageUrls(artikel);
            
            console.log(`Artikel ${index + 1} (ID: ${artikel.id}):`, {
              judul: artikel.judul || artikel.title,
              gambar_field: artikel.gambar,
              image_field: artikel.image,
              selected_url: imageUrl,
              all_possible_urls: allUrls,
              test_direct: `${STORAGE_URL}/storage/artikel/${extractFilename(artikel.gambar || artikel.image)}`
            });
          });
        }

        // Ambil 3 artikel terbaru berdasarkan tanggal_publikasi
        const sortedArticles = [...articles]
          .sort((a, b) => {
            const dateA = new Date(a.tanggal_publikasi || a.created_at || a.date);
            const dateB = new Date(b.tanggal_publikasi || b.created_at || b.date);
            return dateB - dateA;
          })
          .slice(0, 3);

        console.log("🎯 3 featured articles:", sortedArticles);
        setFeaturedArtikel(sortedArticles);

      } catch (err) {
        console.error("❌ Gagal fetch artikel:", err);
        setError("Gagal memuat artikel terbaru. Coba refresh halaman.");
      } finally {
        setLoadingArtikel(false);
      }
    };

    fetchArtikelTerbaru();
  }, []);



  return (
    <div className="w-full">
      {/* === HERO SECTION === */}
      <div className="relative w-full h-screen">
        <Image
          src="https://i.pinimg.com/1200x/e1/0d/b2/e10db215276ac945a68ad08fe71b3cdf.jpg"
          alt="Hero"
          fill
          priority
          className="object-cover brightness-55"
        />

        <div className="absolute inset-0 flex items-center max-w-7xl mx-auto px-8">
          <div className="text-white max-w-xl">
            <h1 className="text-6xl font-extrabold drop-shadow-lg">
              Jelajahi Informasi
            </h1>
            <h1 className="text-6xl font-extrabold text-orange-500 mt-2 drop-shadow-lg">
              Pura-Pura Terkenal
            </h1>
            <h1 className="text-5xl font-light text-white/70 tracking-widest mt-1 drop-shadow-lg">
              di Bali
            </h1>
            <p className="text-white/90 max-w-lg mt-6 leading-relaxed drop-shadow-lg">
              Temukan informasi lengkap tentang pura-pura ikonik Bali: sejarah,
              jadwal upacara, dan galeri eksklusif. Semua dalam
              satu platform untuk menjelajahi warisan spiritual pulau Dewata.
            </p>
            <Link
              href="/daftar-pura"
              className="mt-8 px-8 py-3 bg-orange-500 text-white font-semibold rounded-full shadow-xl hover:bg-orange-600 transition inline-block"
            >
              JELAJAHI
            </Link>
          </div>
        </div>
      </div>

      {/* === APA ITU PURA SECTION === */}
      <div className="text-center max-w-4xl mx-auto mt-24 px-8">
        <h2 className="text-3xl font-bold">Apa itu Pura?</h2>
        <p className="text-gray-600 mt-3">
          Pura adalah tempat ibadah umat Hindu di Bali yang menjadi pusat kegiatan spiritual, budaya, dan sosial masyarakat. Setiap pura memiliki fungsi dan kekhasan arsitektur yang mencerminkan hubungan manusia dengan Hyang Widhi Wasa, alam, serta leluhur.
        </p>
      </div>

      {/* === ICON FEATURES === */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 mt-12 px-8 text-center">
        {[
          { title: "Keagamaan", icon: "🛕", desc: "Tempat memuja Hyang Widhi dan manifestasinya." },
          { title: "Adat dan Budaya", icon: "🎎", desc: "Penyelenggaraan upacara adat yang diwariskan turun-temurun." },
          { title: "Sosial", icon: "🤝", desc: "Mempererat hubungan antarwarga desa melalui ngayah (kerja sukarela)." },
          { title: "Filosofi", icon: "🌿", desc: "Penerapan konsep Tri Hita Karana yang menekankan keharmonisan manusia dengan Tuhan, alam, dan sesama." }
        ].map((item, idx) => (
          <div key={idx} className="flex flex-col items-center text-center px-4">
            <div className="text-5xl mb-4">{item.icon}</div>
            <h3 className="font-semibold text-lg">{item.title}</h3>
            <p className="text-gray-500 text-sm mt-2">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="text-center max-w-4xl mx-auto mt-24 px-8">
        <h2 className="text-3xl font-bold">Pura Terkini</h2>
        <p className="text-gray-600 mt-3">
          Temukan berbagai pura, detail pura, deskripsi, sejarah, dll dari pura-pura di Bali.
        </p>
      </div>

      {/* === FEATURED PURA SECTION === */}
      <div className="max-w-7xl mx-auto px-8 mt-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {featuredPura.map((pura) => {
            const imageUrl = getPuraImage(pura);

            return (
              <div
                key={pura.id}
                className="bg-white shadow-lg rounded-xl overflow-hidden border border-gray-100"
              >
                <div className="relative h-56 overflow-hidden bg-gray-100">
                  <img
                    src={imageUrl}
                    alt={pura.nama || pura.nama_pura || "Pura Bali"}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                    loading="lazy"
                    onError={(e) => handlePuraImageError(e, 'pura', pura)}
                    onLoad={(e) => handleImageLoad(e, 'pura')}
                  />
              
                </div>
                <div className="p-6">
                  <h3 className="font-semibold text-lg text-gray-800">{pura.nama || pura.nama_pura}</h3>
                  <p className="text-gray-600 mt-2 text-sm leading-relaxed">
                    {pura.lokasi || pura.alamat}
                  </p>
                  <Link
                    href={`/daftar-pura/${pura.slug || pura.id}`}
                    className="inline-block mt-4 text-orange-500 font-semibold hover:underline"
                  >
                    READ MORE
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tombol LIHAT SEMUA */}
        <div className="flex justify-center mt-10">
          <Link
            href="/daftar-pura"
            className="px-6 py-3 bg-orange-500 text-white font-semibold rounded-full shadow-md hover:bg-orange-600 transition"
          >
            Lihat Semua Pura
          </Link>
        </div>
      </div>

      {/* === KALENDER BALI BANNER === */}
      <div className="relative max-w-7xl mx-auto mt-20 px-8 rounded-xl overflow-hidden">
        <Image
          src="https://i.pinimg.com/736x/a0/42/00/a042001516f4f227373fc9b814e55078.jpg"
          alt="Vacation"
          width={1400}
          height={500}
          className="w-full h-80 object-cover"
        />

        <div className="absolute top-0 left-0 w-full h-full bg-black/60 flex flex-col justify-center px-6 md:px-20 text-white">
          <h2 className="text-3xl md:text-4xl font-semibold">Kalender Bali</h2>

          <p className="mt-3 max-w-xl">
            Kalender ini disusun berdasarkan sistem penanggalan Wuku, Saka, dan hari-hari suci Hindu Bali.
          </p>

          <div className="mt-5 flex items-center gap-4 flex-wrap">
            <Link
              href="/kalender"
              className="px-6 py-2 bg-red-600 hover:bg-red-700 rounded text-white font-semibold inline-block"
            >
              LIHAT
            </Link>
          </div>
        </div>
      </div>

      {/* === ARTIKEL TERKINI SECTION === */}
      <div className="text-center max-w-4xl mx-auto mt-24 px-8">
        <h2 className="text-3xl font-bold">Artikel Terkini</h2>
        <p className="text-gray-600 mt-3">
          Temukan berbagai artikel tentang pura di Bali yang menggambarkan kekayaan spiritual, budaya, dan tradisi umat Hindu.
        </p>
      </div>

      {/* === CARD GRID ARTIKEL (DARI API) === */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 mt-12 px-8">
        {loadingArtikel ? (
          // Loading state untuk artikel
          Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="bg-white shadow-lg rounded-xl overflow-hidden animate-pulse">
              <div className="bg-gray-300 w-full h-56"></div>
              <div className="p-6">
                <div className="h-4 bg-gray-300 rounded w-1/2 mb-2"></div>
                <div className="h-6 bg-gray-300 rounded w-3/4 mb-3"></div>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-300 rounded"></div>
                  <div className="h-3 bg-gray-300 rounded w-5/6"></div>
                </div>
              </div>
            </div>
          ))
        ) : error ? (
          // Error state
          <div className="col-span-3 text-center py-12">
            <p className="text-red-500">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              Coba Lagi
            </button>
          </div>
        ) : featuredArtikel.length === 0 ? (
          // Empty state
          <div className="col-span-3 text-center py-12">
            <p className="text-gray-500">Belum ada artikel tersedia</p>
          </div>
        ) : (
          // Render artikel dari API
          featuredArtikel.map((item) => {
            const imageUrl = getArtikelImage(item);
            const title = getArtikelTitle(item);
            const category = getArtikelCategory(item);
            const description = getArtikelDescription(item);
            const date = formatDate(item);
            const slug = item.slug || item.id;

            return (
              <div key={item.id} className="bg-white shadow-lg rounded-xl overflow-hidden border border-gray-100">
                <div className="relative h-56 overflow-hidden bg-gray-100">
                  <img
                    src={imageUrl}
                    alt={title}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                    loading="lazy"
                    onError={(e) => handleArtikelImageError(e, item, 0)}
                    onLoad={(e) => handleImageLoad(e, 'artikel')}
                  />
                 
                </div>

                <div className="p-6">
                  <p className="text-red-600 font-semibold text-sm">
                    {category}
                    {date && <span className="text-gray-500"> | {date}</span>}
                  </p>

                  <h3 className="font-semibold text-lg mt-1 line-clamp-2 text-gray-800">
                    {title}
                  </h3>

                  <p className="text-gray-600 mt-2 text-sm leading-relaxed line-clamp-3">
                    {description}
                  </p>

                  <div className="flex justify-between items-center mt-4">
                    {date && (
                      <span className="font-medium text-gray-500 text-sm">
                        {date}
                      </span>
                    )}
                    <Link
                      href={`/artikel/${slug}`}
                      className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition text-sm"
                    >
                      Baca Selengkapnya
                    </Link>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* === BUTTON LIHAT SEMUA ARTIKEL === */}
      <div className="flex justify-center mt-10">
        <Link
          href="/artikel"
          className="px-6 py-3 bg-red-600 text-white font-semibold rounded-full shadow-md hover:bg-red-700 transition"
        >
          Lihat Semua Artikel
        </Link>
      </div>

      {/* === SPACING SEBELUM FOOTER === */}
      <div className="mt-20"></div>
    </div>
  );
}