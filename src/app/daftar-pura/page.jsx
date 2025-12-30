"use client";

import { useEffect } from "react";

import usePuraStore from "../store/puraStore";
import PuraFilters from "../components/pura/PuraFilters"; 
import PuraList from "../components/pura/PuraList"
import PuraPagination from "../components/pura/PuraPagination"; 

export default function DaftarPuraPage() {
  const { fetchPura, isLoading, error } = usePuraStore();

  useEffect(() => {
    console.log("🔄 Mount halaman daftar pura");
    fetchPura();
  }, []);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500 mb-4"></div>
        <p>Memuat data pura...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h2 className="text-red-600 text-xl mb-4">Error: {error}</h2>
        <button 
          onClick={fetchPura}
          className="px-6 py-2 bg-orange-500 text-white rounded-lg"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Daftar Pura</h1>
      <PuraFilters />
      <PuraList />
      <PuraPagination />
    </div>
  );
}