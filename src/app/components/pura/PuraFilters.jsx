'use client';

import { useEffect } from "react";
import usePuraStore from "../../store/puraStore";
export default function PuraFilters() {
  const {
    searchQuery,
    filterLokasi,
    filterKategori,
    setSearchQuery,
    setFilterLokasi,
    setFilterKategori,
    kabupatenList,
    kategoriList,
    fetchKabupaten,
    fetchKategori
  } = usePuraStore();

  // Load master data jika belum ada
  useEffect(() => {
    console.log("PuraFilters mounted");
    console.log("Kabupaten list length:", kabupatenList.length);
    console.log("Kategori list length:", kategoriList.length);
    
    if (kabupatenList.length === 0) {
      console.log("📡 Fetching kabupaten...");
      fetchKabupaten();
    }
    if (kategoriList.length === 0) {
      console.log("📡 Fetching kategori...");
      fetchKategori();
    }
  }, []);

  return (
    <div className="flex flex-col md:flex-row gap-4 mb-8">
      {/* Search */}
      <input
        type="text"
        placeholder="Cari pura..."
        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />

      {/* Kabupaten */}
      <select
        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white"
        value={filterLokasi}
        onChange={(e) => setFilterLokasi(e.target.value)}
      >
        <option value="">Semua Lokasi</option>
        {kabupatenList.map((k) => (
          <option key={k.id} value={k.nama_kabupaten}>
            {k.nama_kabupaten}
          </option>
        ))}
      </select>

      {/* Kategori */}
      <select
        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white"
        value={filterKategori}
        onChange={(e) => setFilterKategori(e.target.value)}
      >
        <option value="">Semua Kategori</option>
        {kategoriList.map((kat) => (
          <option key={kat.id} value={kat.nama_kategori}>
            {kat.nama_kategori}
          </option>
        ))}
      </select>
    </div>
  );
}