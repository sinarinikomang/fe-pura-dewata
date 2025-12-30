'use client';

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import DetailPuraContent from "../../components/pura/DetailPuraContent";

export default function DetailPuraPage() {
  const params = useParams();
  const identifier = params?.id;

  const [pura, setPura] = useState(null);
  const [semuaPura, setSemuaPura] = useState([]);
  const [loading, setLoading] = useState(true);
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

  // Fungsi utama untuk mendapatkan URL gambar pura
  const getPuraImageUrl = (imageField, type = 'galeri') => {
    if (!imageField) return null;
    
    console.log("🔍 Processing image field:", imageField);
    
    // Jika sudah full URL
    if (imageField.startsWith('http')) {
      console.log("✅ Already full URL:", imageField);
      return imageField;
    }
    
    // Extract filename
    const filename = extractFilename(imageField);
    if (!filename) {
      console.log("❌ Could not extract filename");
      return 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=800&h=600&fit=crop&auto=format';
    }
    
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
    const STORAGE_URL = process.env.NEXT_PUBLIC_STORAGE_URL || 'http://localhost:8000';
    
    // Buat beberapa pilihan URL (priority order)
    const urlOptions = [
      // 1. Via API endpoint (paling recommended) - folder galeri
      `${API_BASE_URL}/images/galeri/${filename}`,
      
      // 2. Via API endpoint - folder default
      `${API_BASE_URL}/images/${filename}`,
      
      // 3. Via web route dengan folder galeri
      `${STORAGE_URL}/storage/galeri/${filename}`,
      
      // 4. Via web route dengan folder default
      `${STORAGE_URL}/storage/${filename}`,
      
      // 5. Via API auto-detect
      `${API_BASE_URL}/image/${filename}`,
      
      // 6. Via web route auto-detect
      `${STORAGE_URL}/file/${filename}`,
    ];
    
    console.log("🔗 URL options for", filename, ":", urlOptions);
    
    // Return URL pertama
    return urlOptions[0];
  };

  // Fungsi untuk memperbaiki semua data pura dengan URL gambar yang benar
  const fixAllPuraData = (puraList) => {
    if (!Array.isArray(puraList)) return [];
    
    return puraList.map(puraItem => {
      const fixedPura = { ...puraItem };
      
      // Perbaiki gambar_card
      if (fixedPura.gambar_card) {
        fixedPura.gambar_card = getPuraImageUrl(fixedPura.gambar_card, 'galeri');
      }
      
      // Perbaiki gambar (jika ada)
      if (fixedPura.gambar) {
        fixedPura.gambar = getPuraImageUrl(fixedPura.gambar, 'galeri');
      }
      
      // Perbaiki foto_utama (jika ada)
      if (fixedPura.foto_utama) {
        fixedPura.foto_utama = getPuraImageUrl(fixedPura.foto_utama, 'galeri');
      }
      
      return fixedPura;
    });
  };

  // Fungsi untuk memperbaiki data pura detail termasuk galeri
  const fixPuraDetailData = (puraData) => {
    if (!puraData) return puraData;
    
    const fixedData = { ...puraData };
    
    // Perbaiki gambar utama
    if (fixedData.gambar_card) {
      fixedData.gambar_card = getPuraImageUrl(fixedData.gambar_card, 'galeri');
    }
    
    if (fixedData.gambar && !fixedData.gambar_card) {
      fixedData.gambar_card = getPuraImageUrl(fixedData.gambar, 'galeri');
    }
    
    if (fixedData.foto_utama && !fixedData.gambar_card) {
      fixedData.gambar_card = getPuraImageUrl(fixedData.foto_utama, 'galeri');
    }
    
    // Perbaiki galeri jika ada
    if (fixedData.galeri && Array.isArray(fixedData.galeri)) {
      fixedData.galeri = fixedData.galeri.map(item => {
        if (item && item.foto) {
          return {
            ...item,
            foto: getPuraImageUrl(item.foto, 'galeri')
          };
        }
        return item;
      });
    }
    
    // Debug log
    console.log("🔧 Fixed pura data:", {
      nama: fixedData.nama_pura || fixedData.nama,
      gambar_card: fixedData.gambar_card,
      jumlah_galeri: fixedData.galeri?.length || 0,
      galeri_urls: fixedData.galeri?.slice(0, 2).map(g => g?.foto)
    });
    
    return fixedData;
  };

  

  useEffect(() => {
    if (!identifier) {
      console.log("❌ No identifier found!");
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
        
        console.log("📡 Fetching pura detail from:", `${API_URL}/pura/${identifier}`);
        
        // Fetch detail pura
        const detailRes = await fetch(`${API_URL}/pura/${identifier}`);
        
        console.log("📦 Detail response status:", detailRes.status);
        
        if (!detailRes.ok) {
          throw new Error(`API returned ${detailRes.status}`);
        }
        
        const detailJson = await detailRes.json();
        console.log("📊 Detail API response:", detailJson);
        
        if (detailJson.success && detailJson.data) {
          console.log("✅ Pura data loaded:", detailJson.data.nama_pura);
          
          // Perbaiki URL gambar sebelum diset
          const fixedPuraData = fixPuraDetailData(detailJson.data);
          setPura(fixedPuraData);
        } else {
          throw new Error(detailJson.message || "Data tidak ditemukan");
        }
        
        // Fetch semua pura untuk related items
        console.log("📡 Fetching all pura from:", `${API_URL}/pura`);
        const allRes = await fetch(`${API_URL}/pura`);
        
        if (allRes.ok) {
          const allJson = await allRes.json();
          if (allJson.success && Array.isArray(allJson.data)) {
            console.log(`✅ Loaded ${allJson.data.length} pura for related items`);
            
            // Perbaiki semua URL gambar
            const fixedAllPura = fixAllPuraData(allJson.data);
            setSemuaPura(fixedAllPura);
          }
        }
        
      } catch (err) {
        console.error("❌ Fetch error:", err);
        setError(err.message || "Terjadi kesalahan saat mengambil data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [identifier]);



  if (loading) {
    return (
      <div className="max-w-4xl mx-auto pt-8 pb-16 px-4">
        <div className="animate-pulse">
          <div className="h-10 bg-gray-200 rounded w-3/4 mb-4"></div>
          <div className="h-5 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="h-64 md:h-80 bg-gray-200 rounded-xl mb-8"></div>
          <div className="space-y-3 mb-8">
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            <div className="h-4 bg-gray-200 rounded w-4/6"></div>
          </div>
          <div className="h-64 bg-gray-200 rounded-xl mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-gray-200 rounded-xl h-64"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }



  if (error) {
    return (
      <div className="max-w-4xl mx-auto pt-10 pb-20 px-6 text-center">
        <div className="w-16 h-16 mx-auto bg-red-100 rounded-full flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-red-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        </div>
        <h2 className="text-2xl font-semibold text-red-600 mb-2">Error</h2>
        <p className="text-gray-700 mb-4">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
        >
          Coba Lagi
        </button>
      </div>
    );
  }


  if (!pura) {
    return (
      <div className="max-w-4xl mx-auto pt-10 pb-20 px-6 text-center">
        <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
          </svg>
        </div>
        <h2 className="text-2xl font-semibold text-gray-700 mb-2">Pura Tidak Ditemukan</h2>
        <p className="text-gray-600 mb-4">
          Pura dengan identifier <span className="font-mono bg-gray-100 px-2 py-1 rounded">{identifier}</span> tidak ditemukan.
        </p>
        <a
          href="/daftar-pura"
          className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition inline-block"
        >
          Kembali ke Daftar Pura
        </a>
      </div>
    );
  }

 

  console.log("✅ Rendering DetailPuraContent with fixed data");
  return <DetailPuraContent pura={pura} semuaPura={semuaPura} />;
}