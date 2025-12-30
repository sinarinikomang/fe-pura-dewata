import { CheckCircle, XCircle, Clock, MapPin, Calendar, Filter, AlertCircle, CheckCheck, Eye, RefreshCw, Plus } from "lucide-react";
import { useState } from "react";
import PengajuanForm from "./PengajuanForm";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
const AUTH_HEADER = {
  Authorization: "Basic " + btoa("admin@gmail.com:admin123"),
};

export default function PengajuanTable({ pengajuanData, fetchPengajuan }) {
  const data = Array.isArray(pengajuanData) ? pengajuanData : [];
  const [loadingId, setLoadingId] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState("pending");
  const [detailModal, setDetailModal] = useState(null);
  const [refreshing, setRefreshing] = useState(false);


  const [showForm, setShowForm] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchPengajuan();
    setTimeout(() => setRefreshing(false), 500);
  };

  const updateStatus = async (id, status) => {
    setLoadingId(id);
    try {
      const response = await fetch(`${API_URL}/kalender/pengajuan/${id}/status`, {
        method: "PUT",
        headers: {
          ...AUTH_HEADER,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status })
      });

      const result = await response.json();
      if (result.success) {
        alert(`Pengajuan berhasil di${status === "approved" ? "setujui" : "tolak"}!`);
        handleRefresh();
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Gagal mengupdate status");
    } finally {
      setLoadingId(null);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";


    try {

      const date = new Date(dateString);
      if (!isNaN(date.getTime())) {
        return date.toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "long",
          year: "numeric"
        });
      }


      return dateString;
    } catch {
      return dateString;
    }
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return "-";

    try {
      const date = new Date(dateString);
      if (!isNaN(date.getTime())) {
        return date.toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        }).replace(",", "");
      }
      return dateString;
    } catch {
      return dateString;
    }
  };


  const pendingData = data.filter(item => item.status === "pending");
  const pendingCount = pendingData.length;
  const totalCount = data.length;
  const displayData = selectedFilter === "pending" ? pendingData : data;

  if (showForm) {
    return (
      <PengajuanForm
        onSuccess={() => {

          fetchPengajuan();
          setShowForm(false);
          alert("✅ Pengajuan berhasil dikirim! Menunggu persetujuan admin lain.");
        }}
        onCancel={() => setShowForm(false)}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* HEADER */}
      <div className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Pengajuan Kalender</h2>
            <p className="text-sm text-gray-600 mt-1">
              {pendingCount} menunggu persetujuan • {totalCount} total pengajuan
            </p>
          </div>

          <div className="flex gap-3">
            {/* TOMBOL BUAT PENGAJUAN BARU */}
            <button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Tambah Agenda
            </button>

            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors text-sm font-medium"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? "Memuat..." : "Refresh Data"}
            </button>
          </div>
        </div>

        {/* FILTER */}
        <div className="flex items-center gap-4 mb-6">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Status:</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedFilter("pending")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedFilter === "pending"
                  ? "bg-yellow-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
            >
              Pending ({pendingCount})
            </button>
            <button
              onClick={() => setSelectedFilter("all")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedFilter === "all"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
            >
              Semua ({totalCount})
            </button>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-xl shadow-sm border overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left font-semibold text-gray-700 w-[15%]">Tanggal</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-700 w-[20%]">Upacara</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-700 w-[15%]">Lokasi</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-700 w-[20%]">Pawukon & Wewaran</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-700 w-[15%]">Diajukan</th>
              <th className="px-6 py-3 text-center font-semibold text-gray-700 w-[15%]">Aksi</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {displayData.length > 0 ? (
              displayData.map((item) => (
                <tr
                  key={item.id}
                  className={`hover:bg-gray-50 transition-colors ${loadingId === item.id ? 'bg-yellow-50 animate-pulse' : ''
                    }`}
                >
                  {/* TANGGAL */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-blue-500 flex-shrink-0" />
                      <span className="font-medium text-gray-900 text-sm">
                        {formatDate(item.tanggal)}
                      </span>
                    </div>
                  </td>

                  {/* UPACARA */}
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">
                      {item.upacara || "-"}
                    </div>
                  </td>

                  {/* LOKASI */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-green-500 flex-shrink-0" />
                      <span className="text-gray-700">{item.lokasi || "-"}</span>
                    </div>
                  </td>

                  {/* PAWUKON & WEWARAN */}
                  <td className="px-6 py-4">
                    <div className="space-y-1 text-sm">
                      {item.pawukon && (
                        <div className="flex items-center gap-1">
                          <span className="font-medium text-gray-600">Pawukon:</span>
                          <span className="text-gray-800">{item.pawukon}</span>
                        </div>
                      )}
                      {item.wewaran && (
                        <div className="flex items-center gap-1">
                          <span className="font-medium text-gray-600">Wewaran:</span>
                          <span className="text-gray-800">{item.wewaran}</span>
                        </div>
                      )}
                      {!item.pawukon && !item.wewaran && (
                        <span className="text-gray-400 italic">-</span>
                      )}
                    </div>
                  </td>

                  {/* DIAJUKAN */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <span>{formatDateTime(item.created_at) || "-"}</span>
                    </div>
                    {item.diajukan_oleh && (
                      <div className="text-xs text-gray-500 mt-1">
                        Oleh: {item.diajukan_oleh}
                      </div>
                    )}
                  </td>

                  {/* AKSI */}
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      {/* TOMBOL LIHAT */}
                      <button
                        onClick={() => setDetailModal(item)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-xs font-medium"
                        title="Lihat detail pengajuan"
                      >
                        <Eye className="w-3 h-3" />
                        Lihat
                      </button>

                      {/* TOMBOL SETUJUI/TOLAK */}
                      {item.status === "pending" && (
                        <>
                          <button
                            onClick={() => updateStatus(item.id, "approved")}
                            disabled={loadingId === item.id}
                            className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 text-xs font-medium"
                          >
                            {loadingId === item.id ? (
                              <div className="animate-spin w-3 h-3 border-2 border-white border-t-transparent rounded-full"></div>
                            ) : (
                              <>
                                <CheckCircle className="w-3 h-3" />
                                Setujui
                              </>
                            )}
                          </button>

                          <button
                            onClick={() => {
                              const reason = prompt("Alasan penolakan:");
                              if (reason !== null) {
                                updateStatus(item.id, "rejected");
                              }
                            }}
                            disabled={loadingId === item.id}
                            className="flex items-center gap-1 px-3 py-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 text-xs font-medium"
                          >
                            <XCircle className="w-3 h-3" />
                            Tolak
                          </button>
                        </>
                      )}
                    </div>

                    {/* STATUS JIKA BUKAN PENDING */}
                    {item.status !== "pending" && (
                      <div className="text-center text-xs mt-2">
                        {item.status === "approved" ? (
                          <span className="inline-flex items-center gap-1 text-green-600 font-medium">
                            <CheckCircle className="w-3 h-3" />
                            Disetujui
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-red-600 font-medium">
                            <XCircle className="w-3 h-3" />
                            Ditolak
                          </span>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="px-6 py-12 text-center">
                  <div className="text-gray-400">
                    {selectedFilter === "pending" ? (
                      <>
                        <CheckCheck className="w-12 h-12 mx-auto mb-3 text-green-300" />
                        <p className="text-gray-500 mb-2">
                          Tidak ada pengajuan pending
                        </p>
                        <p className="text-sm text-gray-400 mb-4">
                          Semua pengajuan sudah diproses ✓
                        </p>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p className="text-gray-500 mb-2">
                          Belum ada pengajuan sama sekali
                        </p>
                        <p className="text-sm text-gray-400">
                          Pengajuan akan muncul di sini
                        </p>
                      </>
                    )}

                    {/* TOMBOL BUAT PENGAJUAN DI STATE KOSONG */}
                    <div className="mt-4">
                      <button
                        onClick={() => setShowForm(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                      >
                        <Plus className="w-4 h-4" />
                        Buat Pengajuan Pertama
                      </button>
                      <p className="text-xs text-gray-500 mt-2">
                        Ajukan agenda baru untuk dimasukkan ke kalender
                      </p>
                    </div>

                    <button
                      onClick={handleRefresh}
                      className="mt-3 text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Refresh Data
                    </button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL DETAIL PENGAJUAN */}
      {detailModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-2xl font-bold text-white">Detail Pengajuan</h3>
                  <p className="text-blue-100 text-sm mt-1">
                    Informasi lengkap pengajuan agenda
                  </p>
                </div>
                <button
                  onClick={() => setDetailModal(null)}
                  className="text-white hover:text-blue-200 text-2xl"
                >
                  &times;
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto max-h-[60vh]">
              <div className="space-y-4">
                {/* STATUS */}
                <div className="flex items-center gap-3 mb-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${detailModal.status === "approved" ? "bg-green-100 text-green-800" :
                      detailModal.status === "rejected" ? "bg-red-100 text-red-800" :
                        "bg-yellow-100 text-yellow-800"
                    }`}>
                    {detailModal.status === "approved" ? "Disetujui" :
                      detailModal.status === "rejected" ? "Ditolak" : "Menunggu"}
                  </span>
                  <span className="text-sm text-gray-600">
                    ID: {detailModal.id}
                  </span>
                </div>

                {/* DETAIL GRID */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* KOLOM KIRI */}
                  <div className="space-y-4">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-gray-900 mb-2">Tanggal Upacara</h4>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-blue-600" />
                        <span className="text-lg font-medium">{formatDate(detailModal.tanggal) || "-"}</span>
                      </div>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-gray-900 mb-2">Nama Upacara</h4>
                      <p className="text-lg font-medium text-blue-700">{detailModal.upacara || "-"}</p>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-gray-900 mb-2">Lokasi</h4>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-green-600" />
                        <span className="text-gray-700">{detailModal.lokasi || "-"}</span>
                      </div>
                    </div>
                  </div>

                  {/* KOLOM KANAN */}
                  <div className="space-y-4">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-gray-900 mb-2">Kalender Bali</h4>
                      <div className="space-y-2">
                        {detailModal.pawukon && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Pawukon:</span>
                            <span className="font-medium">{detailModal.pawukon}</span>
                          </div>
                        )}
                        {detailModal.wewaran && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Wewaran:</span>
                            <span className="font-medium">{detailModal.wewaran}</span>
                          </div>
                        )}
                        {detailModal.wuku && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Wuku:</span>
                            <span className="font-medium">{detailModal.wuku}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-gray-900 mb-2">Info Pengaju</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Diajukan pada:</span>
                          <span className="font-medium">{formatDateTime(detailModal.created_at) || "-"}</span>
                        </div>
                        {detailModal.updated_at && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Diupdate:</span>
                            <span className="font-medium">{formatDateTime(detailModal.updated_at)}</span>
                          </div>
                        )}
                        {detailModal.diajukan_oleh && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Diajukan oleh:</span>
                            <span className="font-medium">{detailModal.diajukan_oleh}</span>
                          </div>
                        )}
                        {detailModal.user_email && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Email pengaju:</span>
                            <span className="font-medium">{detailModal.user_email}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* DESKRIPSI LENGKAP */}
                {detailModal.deskripsi && (
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <h4 className="font-semibold text-gray-900 mb-2">Deskripsi Lengkap Upacara</h4>
                    <p className="text-gray-700 whitespace-pre-line">{detailModal.deskripsi}</p>
                  </div>
                )}

                {/* CATATAN LAINNYA */}
                {(detailModal.catatan || detailModal.keterangan) && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-900 mb-2">Catatan Tambahan</h4>
                    <p className="text-gray-600">{detailModal.catatan || detailModal.keterangan}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="px-6 py-2 border-t border-gray-200 bg-gray-50">
              <div className="flex justify-between items-center">
                <div>
                  {detailModal.status === "pending" ? (
                    <span className="text-sm text-yellow-600 font-medium">
                      ⏳ Menunggu persetujuan
                    </span>
                  ) : detailModal.status === "approved" ? (
                    <span className="text-sm text-green-600 font-medium">
                      ✅ Disetujui
                    </span>
                  ) : (
                    <span className="text-sm text-red-600 font-medium">
                      ❌ Ditolak
                    </span>
                  )}
                </div>

                <div className="flex gap-3">
                  {detailModal.status === "pending" && (
                    <>
                      <button
                        onClick={() => {
                          updateStatus(detailModal.id, "approved");
                          setDetailModal(null);
                        }}
                        disabled={loadingId === detailModal.id}
                        className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium text-sm"
                      >
                        Setujui Pengajuan
                      </button>
                      <button
                        onClick={() => {
                          const reason = prompt("Alasan penolakan:");
                          if (reason !== null) {
                            updateStatus(detailModal.id, "rejected");
                            setDetailModal(null);
                          }
                        }}
                        disabled={loadingId === detailModal.id}
                        className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium text-sm"
                      >
                        Tolak Pengajuan
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => setDetailModal(null)}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 font-medium text-sm"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* INFO BOX */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-start gap-3">
          <div className="text-blue-500 mt-0.5">ℹ️</div>
          <div className="text-sm text-blue-700">
            <p className="font-medium mb-1">Cara Kerja Pengajuan:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Klik <strong>"Tambah Agenda"</strong> untuk mengajukan agenda baru</li>
              <li>Pengajuan akan masuk ke tabel pending dengan status "Menunggu"</li>
              <li>Setelah disetujui, akan tercatat di Riwayat</li>
              <li>Agenda yang disetujui akan langsung muncul di Kalender</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}