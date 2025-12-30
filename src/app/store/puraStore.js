import { create } from "zustand";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
const STORAGE_URL = process.env.NEXT_PUBLIC_STORAGE_URL || "http://localhost:8000";

// Fungsi helper untuk gambar (sama dengan homepage)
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

const processImageField = (imageField, defaultFolder = 'galeri') => {
  if (!imageField) return null;
  
  // Jika sudah full URL
  if (imageField.startsWith('http')) {
    return imageField;
  }
  
  // Extract filename
  const filename = extractFilename(imageField);
  if (!filename) {
    return 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=400&h=300&fit=crop&auto=format';
  }
  
  // Buat URL options
  const urlOptions = [
    `${API_BASE_URL}/images/${defaultFolder}/${filename}`,
    `${API_BASE_URL}/image/${filename}`,
    `${STORAGE_URL}/storage/${defaultFolder}/${filename}`,
    `${STORAGE_URL}/file/${filename}`,
    `${STORAGE_URL}/storage/${filename}`,
  ];
  
  // Return URL pertama
  return urlOptions[0];
};

const usePuraStore = create((set, get) => ({
  semuaPura: [],
  puraTerpilih: null,
  isLoading: false,
  error: null,

  searchQuery: "",
  filterLokasi: "",
  filterKategori: "",
  currentPage: 1,
  itemsPerPage: 6,

  kabupatenList: [],
  kategoriList: [],

  // Fetch semua pura
  fetchPura: async () => {
    const state = get();
    if (state.semuaPura.length > 0) return;
    set({ isLoading: true, error: null });

    try {
      console.log("📡 [Store] Fetching pura from:", `${API_BASE_URL}/pura`);
      const res = await fetch(`${API_BASE_URL}/pura`);
      
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      
      const json = await res.json();
      console.log("📦 [Store] API response:", json);
      
      if (!json.success || !Array.isArray(json.data)) {
        throw new Error(json.message || "Data invalid");
      }

      // Map data dengan URL gambar yang benar
      const mapped = json.data.map(item => {
        // Dapatkan URL gambar menggunakan fungsi yang sama
        const imageUrl = processImageField(item.gambar_card || item.gambar || item.foto_utama, 'galeri');
        
        console.log(`🖼️ [Store] Processed image for ${item.nama_pura}:`, {
          original: item.gambar_card,
          processed: imageUrl
        });

        return {
          id: item.id,
          nama: item.nama_pura || "Nama tidak tersedia",
          nama_pura: item.nama_pura, // Keep original field
          slug: item.slug || item.id.toString(),
          gambar_card: item.gambar_card, // Keep original value
          gambar: imageUrl, // Processed URL for display
          lokasi: item.kabupaten?.nama_kabupaten || "Unknown",
          kategori: item.kategori_pura?.nama_kategori || "Unknown",
          deskripsi_singkat: item.deskripsi_singkat || "",
          // Tambah data untuk related
          kabupaten: item.kabupaten,
          kategori_pura: item.kategori_pura,
          // Keep other fields that might be needed
          foto_utama: item.foto_utama,
          galeri: item.galeri,
          sejarah: item.sejarah,
          lokasi_iframe: item.lokasi_iframe
        };
      });

      console.log(`✅ [Store] Mapped ${mapped.length} pura`);
      
      set({ 
        semuaPura: mapped, 
        isLoading: false 
      });
      
    } catch (err) {
      console.error("❌ [Store] Error fetching pura:", err);
      set({ 
        isLoading: false, 
        error: err.message, 
        semuaPura: [] 
      });
    }
  },

  fetchKabupaten: async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/kabupaten`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      set({ kabupatenList: json.success ? json.data : [] });
    } catch (err) {
      console.error("❌ [Store] Error fetching kabupaten:", err);
      set({ kabupatenList: [] });
    }
  },

  fetchKategori: async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/kategori-pura`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      set({ kategoriList: json.success ? json.data : [] });
    } catch (err) {
      console.error("❌ [Store] Error fetching kategori:", err);
      set({ kategoriList: [] });
    }
  },

  setSearchQuery: (query) => set({ searchQuery: query, currentPage: 1 }),
  setFilterLokasi: (lokasi) => set({ filterLokasi: lokasi, currentPage: 1 }),
  setFilterKategori: (kategori) => set({ filterKategori: kategori, currentPage: 1 }),
  setCurrentPage: (page) => set({ currentPage: page }),

  getPuraTersaring: () => {
    const state = get();
    return state.semuaPura.filter(pura => {
      const matchesSearch = pura.nama.toLowerCase().includes(state.searchQuery.toLowerCase());
      const matchesLokasi = state.filterLokasi ? pura.lokasi === state.filterLokasi : true;
      const matchesKategori = state.filterKategori ? pura.kategori === state.filterKategori : true;
      return matchesSearch && matchesLokasi && matchesKategori;
    });
  },

  getTotalPages: () => {
    const state = get();
    return Math.ceil(state.getPuraTersaring().length / state.itemsPerPage);
  },

  getPuraUntukHalaman: () => {
    const state = get();
    const start = (state.currentPage - 1) * state.itemsPerPage;
    const end = start + state.itemsPerPage;
    return state.getPuraTersaring().slice(start, end);
  },
  
}));

export default usePuraStore;