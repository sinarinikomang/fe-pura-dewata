import { Plus, Edit, Trash, MapPin, Filter, ExternalLink, Calendar, Eye } from "lucide-react";
import { useState } from "react";

export default function PuraTable({
  puraData,
  setFormMode,
  setFormData,
  setEditingId,
  deletePura,
}) {
  const [selectedKategori, setSelectedKategori] = useState("all");
  const [selectedKabupaten, setSelectedKabupaten] = useState("all");

  const startAddPura = () => {
    setFormMode("add");
    setFormData({
      nama_pura: "",
      alamat: "",
      sejarah: "",
      kategori_pura_id: "",
      kabupaten_id: "",
      piodalan: "",
      foto: null,
    });
    setEditingId(null);
  };

  const startEditPura = (pura) => {
    setFormMode("edit");
    setFormData({
      id: pura.id,
      nama_pura: pura.nama_pura || "",
      alamat: pura.alamat || "",
      sejarah: pura.sejarah || "",
      kategori_pura_id: pura.kategori_pura_id || pura.kategori_pura?.id || "",
      kabupaten_id: pura.kabupaten_id || pura.kabupaten?.id || "",
      piodalan: pura.piodalan || "",
      foto: pura.foto || "",
    });
    setEditingId(pura.id);
  };

  // Ekstrak semua kategori unik
  const semuaKategori = [...new Set(puraData.map(p => p.kategori_pura?.nama_kategori).filter(Boolean))];
  // Ekstrak semua kabupaten unik
  const semuaKabupaten = [...new Set(puraData.map(p => p.kabupaten?.nama_kabupaten).filter(Boolean))];

  // Filter data berdasarkan kategori dan kabupaten
  const filteredPura = puraData.filter(pura => {
    if (selectedKategori !== "all" && pura.kategori_pura?.nama_kategori !== selectedKategori) return false;
    if (selectedKabupaten !== "all" && pura.kabupaten?.nama_kabupaten !== selectedKabupaten) return false;
    return true;
  });

  // Statistik
  const totalPura = puraData.length;
  const kategoriCount = semuaKategori.length;
  const kabupatenCount = semuaKabupaten.length;

  const viewOnWebsite = (id) => {
    if (id) {
      window.open(`/pura/${id}`, '_blank');
    }
  };

  const getShortText = (text, maxLength = 60) => {
    if (!text) return "-";
    return text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header dengan statistik */}
      <div className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Manajemen Pura</h2>
            <p className="text-sm text-gray-600 mt-1">
              Kelola data pura untuk ditampilkan di website
            </p>
          </div>

          <button
            onClick={startAddPura}
            className="flex items-center gap-2 px-4 py-2.5 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium shadow-sm"
          >
            <Plus className="w-4 h-4" /> Tambah Pura Baru
          </button>
        </div>

        {/* Statistik Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Pura</p>
                <p className="text-2xl font-bold text-gray-900">{totalPura}</p>
              </div>
              <div className="p-2 bg-orange-100 rounded-lg">
                <MapPin className="w-5 h-5 text-orange-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Jenis Kategori</p>
                <p className="text-2xl font-bold text-blue-600">{kategoriCount}</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg">
                <Filter className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Kabupaten</p>
                <p className="text-2xl font-bold text-green-600">{kabupatenCount}</p>
              </div>
              <div className="p-2 bg-green-100 rounded-lg">
                <MapPin className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filter */}
        <div className="mb-6 bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <Filter className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Filter Data</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Kategori Pura
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedKategori("all")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    selectedKategori === "all"
                      ? "bg-orange-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  Semua
                </button>
                {semuaKategori.map(kategori => (
                  <button
                    key={kategori}
                    onClick={() => setSelectedKategori(kategori)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      selectedKategori === kategori
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {kategori}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Kabupaten
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedKabupaten("all")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    selectedKabupaten === "all"
                      ? "bg-orange-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  Semua
                </button>
                {semuaKabupaten.map(kabupaten => (
                  <button
                    key={kabupaten}
                    onClick={() => setSelectedKabupaten(kabupaten)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      selectedKabupaten === kabupaten
                        ? "bg-green-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {kabupaten}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Reset Filter */}
          {(selectedKategori !== "all" || selectedKabupaten !== "all") && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <button
                onClick={() => {
                  setSelectedKategori("all");
                  setSelectedKabupaten("all");
                }}
                className="text-sm text-orange-600 hover:text-orange-700 font-medium flex items-center gap-2"
              >
                <Filter className="w-3 h-3" />
                Reset semua filter
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border overflow-x-auto">
        <table className="w-full min-w-[1000px]">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left font-semibold text-gray-700 w-4/24">Nama Pura</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-700 w-3/24">Kategori</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-700 w-3/24">Lokasi</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-700 w-6/24">Sejarah Singkat</th>
              <th className="px-6 py-3 text-center font-semibold text-gray-700 w-3/24">Aksi</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {Array.isArray(filteredPura) && filteredPura.length > 0 ? (
              filteredPura.map((pura) => (
                <tr 
                  key={pura.id} 
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-start gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-900 line-clamp-2">
                          {pura.nama_pura || "-"}
                        </div>
                      </div>
                      <button
                        onClick={() => viewOnWebsite(pura.id)}
                        className="p-1.5 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                        title="Lihat di website"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                  
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {pura.kategori_pura?.nama_kategori || "-"}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-green-600" />
                        {pura.kabupaten?.nama_kabupaten || "-"}
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-600 line-clamp-3">
                      {getShortText(pura.sejarah, 120) || "-"}
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => startEditPura(pura)}
                        className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                        title="Edit pura"
                      >
                        <Edit className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => deletePura(pura.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Hapus pura"
                      >
                        <Trash className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="px-6 py-12 text-center">
                  <div className="text-gray-400">
                    <div className="text-4xl mb-3">🏯</div>
                    <p className="text-gray-500 mb-2">
                      {puraData.length === 0 
                        ? "Belum ada data pura" 
                        : "Tidak ditemukan pura dengan filter yang dipilih"}
                    </p>
                    {puraData.length === 0 && (
                      <button
                        onClick={startAddPura}
                        className="mt-2 text-sm text-orange-600 hover:text-orange-700 font-medium"
                      >
                        + Tambah pura pertama
                      </button>
                    )}
                    {(selectedKategori !== "all" || selectedKabupaten !== "all") && (
                      <button
                        onClick={() => {
                          setSelectedKategori("all");
                          setSelectedKabupaten("all");
                        }}
                        className="mt-2 text-sm text-orange-600 hover:text-orange-700 font-medium block mx-auto"
                      >
                        Tampilkan semua data
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Info Box */}
      <div className="mt-6 p-4 bg-orange-50 border border-orange-200 rounded-lg">
        <div className="flex items-start gap-3">
          <div className="text-orange-500 mt-0.5">ℹ️</div>
          <div className="text-sm text-orange-700">
            <p className="font-medium mb-1">Informasi:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Data pura akan langsung tampil di halaman user setelah ditambahkan</li>
              <li>Gunakan filter untuk mencari pura berdasarkan kategori atau lokasi</li>
              <li>Pastikan data alamat dan sejarah sudah diisi untuk informasi yang lengkap</li>
              <li>Klik ikon <ExternalLink className="w-3 h-3 inline" /> untuk melihat di halaman website</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}