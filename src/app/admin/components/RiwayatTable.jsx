"use client";

import { CheckCircle, XCircle, Calendar, MapPin, Clock, Filter, User, History, Eye, Download, Trash2, AlertCircle, ChevronDown, ChevronUp } from "lucide-react";
import { useState, useEffect } from "react";

export default function RiwayatTable({ riwayatData, fetchRiwayat, onDeleteEvents }) {
  const data = Array.isArray(riwayatData) ? riwayatData : [];
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [processedTimestamps, setProcessedTimestamps] = useState({});
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteStatus, setDeleteStatus] = useState({ success: 0, failed: 0 });
  const [expandedItems, setExpandedItems] = useState([]);

  // Format tanggal dengan waktu
  const formatDateTime = (dateString) => {
    if (!dateString || dateString === "null") return "-";
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      
      return date.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return dateString;
    }
  };

  // Format tanggal saja
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      
      return date.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric"
      });
    } catch {
      return dateString;
    }
  };

  // Fungsi untuk mendapatkan waktu validasi
  const getValidationTime = (item) => {
    if (processedTimestamps[item.id]) {
      return processedTimestamps[item.id];
    }
    if (item.updated_at && item.updated_at !== "null") return item.updated_at;
    if (item.status === "approved" && item.approved_at) return item.approved_at;
    if (item.status === "rejected" && item.rejected_at) return item.rejected_at;
    if (item.created_at) return item.created_at;
    return `ID: ${item.id}`;
  };

  // Filter data
  let filteredData = data.filter(item => {
    if (selectedFilter === "all") return true;
    return item.status === selectedFilter;
  });

  // Sort data
  filteredData = [...filteredData].sort((a, b) => {
    const getSortDate = (item) => {
      const validationTime = getValidationTime(item);
      try {
        const date = new Date(validationTime);
        if (!isNaN(date.getTime())) return date;
      } catch {}
      return new Date(item.id || 0);
    };
    
    const dateA = getSortDate(a);
    const dateB = getSortDate(b);
    return sortBy === "newest" ? dateB - dateA : dateA - dateB;
  });

  // Statistik
  const totalRiwayat = data.length;
  const approvedCount = data.filter(item => item.status === "approved").length;
  const rejectedCount = data.filter(item => item.status === "rejected").length;

  // Load saved timestamps dari localStorage
  useEffect(() => {
    try {
      const savedTimestamps = JSON.parse(localStorage.getItem('processedTimestamps') || '{}');
      setProcessedTimestamps(savedTimestamps);
    } catch (e) {
      console.error("Error loading from localStorage:", e);
    }
  }, []);

  // Handle select/deselect item
  const handleSelectItem = (id) => {
    setSelectedItems(prev => {
      if (prev.includes(id)) {
        return prev.filter(itemId => itemId !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  // Handle select all
  const handleSelectAll = () => {
    if (selectAll || selectedItems.length === filteredData.length) {
      setSelectedItems([]);
      setSelectAll(false);
    } else {
      const allIds = filteredData.map(item => item.id).filter(id => id);
      setSelectedItems(allIds);
      setSelectAll(true);
    }
  };

  // Toggle expanded item
  const toggleExpanded = (id) => {
    setExpandedItems(prev => {
      if (prev.includes(id)) {
        return prev.filter(itemId => itemId !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  // Handle delete selected items
  const handleDeleteSelected = async () => {
    if (selectedItems.length === 0) return;
    
    if (!window.confirm(
      `⚠️ **HAPUS ${selectedItems.length} ITEM RIWAYAT**\n\n` +
      `Apa Anda yakin ingin menghapus ${selectedItems.length} item dari riwayat?\n` +
      `Klik "OK" untuk melanjutkan, atau "Cancel" untuk membatalkan.`
    )) {
      return;
    }
    
    setIsDeleting(true);
    setDeleteStatus({ success: 0, failed: 0 });
    
    try {
      // Panggil fungsi delete dari parent dengan callback
      const result = await onDeleteEvents(selectedItems);
      
      console.log("Delete result from parent:", result);
      
      if (result && result.success) {
        // Reset selections
        setSelectedItems([]);
        setSelectAll(false);
        
        // Tampilkan hasil
        if (result.failed && result.failed.length > 0) {
          alert(
            `📊 **Hasil Penghapusan**\n\n` +
            `✅ ${result.successful?.length || 0} item berhasil dihapus\n` +
            `❌ ${result.failed.length} item gagal dihapus\n\n` +
            `Data yang gagal mungkin masih muncul di tabel.`
          );
        } else {
          alert(`✅ ${result.successful?.length || selectedItems.length} item berhasil dihapus dari riwayat dan kalender.`);
        }
        
        // Refresh data
        if (fetchRiwayat) {
          await fetchRiwayat();
        }
      } else {
        alert(`❌ Gagal menghapus data: ${result?.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error("Error in handleDeleteSelected:", error);
      alert("Terjadi kesalahan saat menghapus. Silakan coba lagi.");
    } finally {
      setIsDeleting(false);
      setDeleteStatus({ success: 0, failed: 0 });
    }
  };

  // Export to CSV
  const exportToCSV = () => {
    const csvContent = [
      ["Tanggal Upacara", "Upacara", "Lokasi", "Status", "Pengaju", "Email", "Waktu Validasi", "Validator"],
      ...filteredData.map(item => [
        formatDate(item.tanggal || item.tanggal_mulai),
        item.upacara || item.nama_upacara || "",
        item.lokasi || item.pura?.nama_pura || "",
        item.status === "approved" ? "Disetujui" : "Ditolak",
        item.diajukan_oleh || item.user?.name || "",
        item.email || item.user?.email || "",
        formatDateTime(getValidationTime(item)),
        item.validated_by || "-"
      ])
    ].map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `riwayat-validasi-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  // Helper untuk mendapatkan nama pura
  const getPuraName = (item) => {
    return item.lokasi || item.pura?.nama_pura || item.pura?.nama || item.nama_pura || "Pura";
  };

  // Helper untuk mendapatkan nama upacara
  const getUpacaraName = (item) => {
    return item.upacara || item.nama_upacara || "Upacara";
  };

  // Render detail item yang diperluas
  const renderExpandedDetails = (item) => {
    const isApproved = item.status === "approved";
    
    return (
      <div className="p-4 bg-gray-50 border-t border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-medium text-gray-700 mb-2">Detail Pengajuan:</h4>
            <div className="space-y-2 text-sm">
              {item.deskripsi && (
                <div>
                  <span className="font-medium text-gray-600">Deskripsi:</span>
                  <p className="text-gray-700 mt-1">{item.deskripsi}</p>
                </div>
              )}
              {(item.pawukon || item.wewaran) && (
                <div className="flex gap-4">
                  {item.pawukon && (
                    <div>
                      <span className="font-medium text-gray-600">Pawukon:</span>
                      <p className="text-gray-700">{item.pawukon}</p>
                    </div>
                  )}
                  {item.wewaran && (
                    <div>
                      <span className="font-medium text-gray-600">Wewaran:</span>
                      <p className="text-gray-700">{item.wewaran}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          
          <div>
            <h4 className="font-medium text-gray-700 mb-2">Info Validasi:</h4>
            <div className="space-y-2 text-sm">
              <div>
                <span className="font-medium text-gray-600">Status:</span>
                <span className={`ml-2 px-2 py-1 rounded-full text-xs ${
                  isApproved 
                    ? "bg-green-100 text-green-800" 
                    : "bg-red-100 text-red-800"
                }`}>
                  {isApproved ? "Disetujui" : "Ditolak"}
                  {isApproved && " (Tampil di Kalender)"}
                </span>
              </div>
              {item.validated_by && (
                <div>
                  <span className="font-medium text-gray-600">Validator:</span>
                  <p className="text-gray-700">{item.validated_by}</p>
                </div>
              )}
              {item.status_notes && (
                <div>
                  <span className="font-medium text-gray-600">Catatan:</span>
                  <p className="text-gray-700">{item.status_notes}</p>
                </div>
              )}
              <div>
                <span className="font-medium text-gray-600">Waktu Validasi:</span>
                <p className="text-gray-700">{formatDateTime(getValidationTime(item))}</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Warning untuk data approved */}
        {isApproved && (
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-yellow-600" />
              <span className="text-sm font-medium text-yellow-700">
                Data ini sedang tampil di Kalender. Jika dihapus, akan hilang dari Kalender juga.
              </span>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Riwayat Validasi</h2>
          <p className="text-sm text-gray-600 mt-1">
            Arsip pengajuan yang sudah diproses - Hapus data juga akan menghapus dari Kalender
          </p>
        </div>

        {/* Statistik Card */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Riwayat</p>
                <p className="text-2xl font-bold text-gray-900">{totalRiwayat}</p>
              </div>
              <div className="p-2 bg-gray-100 rounded-lg">
                <History className="w-5 h-5 text-gray-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Disetujui</p>
                <p className="text-2xl font-bold text-green-600">{approvedCount}</p>
              </div>
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Ditolak</p>
                <p className="text-2xl font-bold text-red-600">{rejectedCount}</p>
              </div>
              <div className="p-2 bg-red-100 rounded-lg">
                <XCircle className="w-5 h-5 text-red-600" />
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Dipilih</p>
                <p className="text-2xl font-bold text-blue-600">{selectedItems.length}</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg">
                <AlertCircle className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filter, Sort, dan Delete Controls */}
        <div className="mb-6 bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <Filter className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Filter Status</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    setSelectedFilter("all");
                    setSelectedItems([]);
                    setSelectAll(false);
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedFilter === "all"
                      ? "bg-gray-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  Semua ({totalRiwayat})
                </button>
                <button
                  onClick={() => {
                    setSelectedFilter("approved");
                    setSelectedItems([]);
                    setSelectAll(false);
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedFilter === "approved"
                      ? "bg-green-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  Disetujui ({approvedCount})
                </button>
                <button
                  onClick={() => {
                    setSelectedFilter("rejected");
                    setSelectedItems([]);
                    setSelectAll(false);
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedFilter === "rejected"
                      ? "bg-red-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  Ditolak ({rejectedCount})
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-3 mb-3">
                <History className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Urutkan</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setSortBy("newest")}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                    sortBy === "newest"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  Terbaru
                </button>
                <button
                  onClick={() => setSortBy("oldest")}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                    sortBy === "oldest"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  Terlama
                </button>
              </div>
            </div>
          </div>

          {/* Delete Status Bar */}
          {isDeleting && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-blue-800">
                    Menghapus {selectedItems.length} item...
                  </p>
                  <div className="flex items-center gap-4 mt-1">
                    <span className="text-xs text-green-600">
                      ✅ {deleteStatus.success} berhasil
                    </span>
                    <span className="text-xs text-red-600">
                      ❌ {deleteStatus.failed} gagal
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-4 border-t border-gray-100 flex flex-wrap gap-3 items-center justify-between">
            <div className="flex items-center gap-3">
              {selectedItems.length > 0 && (
                <>
                  <button
                    onClick={handleDeleteSelected}
                    disabled={isDeleting}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors text-sm font-medium ${
                      isDeleting
                        ? "bg-gray-400 text-white cursor-not-allowed"
                        : "bg-red-600 text-white hover:bg-red-700"
                    }`}
                  >
                    <Trash2 className="w-4 h-4" />
                    {isDeleting ? "Menghapus..." : `Hapus (${selectedItems.length})`}
                  </button>
                  <button
                    onClick={() => {
                      setSelectedItems([]);
                      setSelectAll(false);
                    }}
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                  >
                    Batal Pilih
                  </button>
                </>
              )}
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  // Toggle semua expanded
                  if (expandedItems.length === filteredData.length) {
                    setExpandedItems([]);
                  } else {
                    setExpandedItems(filteredData.map(item => item.id).filter(id => id));
                  }
                }}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
              >
                {expandedItems.length === filteredData.length ? "Tutup Semua" : "Buka Semua"}
              </button>
              <button
                onClick={exportToCSV}
                disabled={filteredData.length === 0}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors text-sm font-medium ${
                  filteredData.length > 0
                    ? "bg-green-600 text-white hover:bg-green-700"
                    : "bg-gray-200 text-gray-500 cursor-not-allowed"
                }`}
              >
                <Download className="w-4 h-4" />
                Export CSV ({filteredData.length})
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Table - RAPI dengan checkbox */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-gray-700 w-[5%]">
                  <input
                    type="checkbox"
                    checked={selectAll || (filteredData.length > 0 && selectedItems.length === filteredData.length)}
                    onChange={handleSelectAll}
                    disabled={filteredData.length === 0}
                    className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:bg-gray-100"
                  />
                </th>
                <th className="px-6 py-3 text-left font-semibold text-gray-700 w-[12%]">Status</th>
                <th className="px-6 py-3 text-left font-semibold text-gray-700 w-[18%]">Tanggal Upacara</th>
                <th className="px-6 py-3 text-left font-semibold text-gray-700 w-[25%]">Upacara</th>
                <th className="px-6 py-3 text-left font-semibold text-gray-700 w=[15%]">Lokasi</th>
                <th className="px-6 py-3 text-left font-semibold text-gray-700 w=[15%]">Waktu Validasi</th>
                <th className="px-6 py-3 text-left font-semibold text-gray-700 w=[5%]"></th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredData.length > 0 ? (
                filteredData.map((item) => {
                  const validationTime = getValidationTime(item);
                  const formattedValidationTime = formatDateTime(validationTime);
                  const isSelected = selectedItems.includes(item.id);
                  const isApproved = item.status === "approved";
                  const isExpanded = expandedItems.includes(item.id);
                  
                  return (
                    <>
                      <tr 
                        key={item.id} 
                        className={`hover:bg-gray-50 transition-colors ${isSelected ? 'bg-blue-50' : ''}`}
                      >
                        {/* CHECKBOX */}
                        <td className="px-6 py-4">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleSelectItem(item.id)}
                            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                        </td>
                        
                        {/* STATUS */}
                        <td className="px-6 py-4">
                          <div className="flex flex-col gap-1">
                            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                              isApproved
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}>
                              {isApproved ? (
                                <CheckCircle className="w-3 h-3" />
                              ) : (
                                <XCircle className="w-3 h-3" />
                              )}
                              {isApproved ? "Disetujui" : "Ditolak"}
                            </span>
                            {isApproved && (
                              <span className="text-xs text-gray-500 flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                Ada di kalender
                              </span>
                            )}
                          </div>
                        </td>
                        
                        {/* TANGGAL UPACARA */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-blue-500 flex-shrink-0" />
                            <div>
                              <div className="font-medium text-gray-900 text-sm">
                                {formatDate(item.tanggal || item.tanggal_mulai)}
                              </div>
                              <div className="text-xs text-gray-500">
                                {(item.pawukon || item.wewaran) && (
                                  <div>
                                    {item.pawukon && <span>{item.pawukon}</span>}
                                    {item.wewaran && item.pawukon && <span> • </span>}
                                    {item.wewaran && <span>{item.wewaran}</span>}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                        
                        {/* UPACARA */}
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900">
                            {getUpacaraName(item)}
                          </div>
                          {item.deskripsi && (
                            <div className="text-xs text-gray-600 mt-1 line-clamp-1">
                              {item.deskripsi}
                            </div>
                          )}
                        </td>

                        {/* LOKASI */}
                        <td className="px-6 py-4">
                          <div className="flex items-start gap-2">
                            <MapPin className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                            <div>
                              <div className="text-gray-700">{getPuraName(item)}</div>
                              {item.diajukan_oleh && (
                                <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                                  <User className="w-3 h-3" />
                                  {item.diajukan_oleh}
                                  {item.email && ` (${item.email})`}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* WAKTU VALIDASI */}
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-600">
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-gray-400 flex-shrink-0" />
                              <span>{formattedValidationTime}</span>
                            </div>
                          </div>
                        </td>

                        {/* EXPAND BUTTON */}
                        <td className="px-6 py-4">
                          <button
                            onClick={() => toggleExpanded(item.id)}
                            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                          >
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 text-gray-500" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-gray-500" />
                            )}
                          </button>
                        </td>
                      </tr>
                      
                      {/* EXPANDED DETAILS */}
                      {isExpanded && (
                        <tr>
                          <td colSpan="7" className="p-0">
                            {renderExpandedDetails(item)}
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center">
                    <div className="text-gray-400">
                      <History className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p className="text-gray-500 mb-2">
                        {selectedFilter === "all" 
                          ? "Belum ada riwayat validasi" 
                          : selectedFilter === "approved"
                            ? "Belum ada pengajuan yang disetujui"
                            : "Belum ada pengajuan yang ditolak"}
                      </p>
                      {selectedFilter !== "all" && (
                        <button
                          onClick={() => setSelectedFilter("all")}
                          className="mt-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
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
      </div>

      {/* Info Box */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-start gap-3">
          <div className="text-blue-500 mt-0.5">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h1m0-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          </div>
          <div className="text-sm text-blue-700">
            <p className="font-medium mb-1">📌 Panduan Penghapusan Data:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li><span className="font-semibold">Data Disetujui:</span> Dihapus dari Riwayat + Kalender</li>
              <li><span className="font-semibold">Data Ditolak:</span> Hanya dihapus dari Riwayat</li>
              <li>Pilih item dengan checkbox, lalu klik tombol "Hapus"</li>
              <li>Gunakan "Buka Semua" untuk melihat detail lengkap</li>
              <li>Export CSV untuk backup sebelum menghapus</li>
              <li className="font-semibold text-red-600">⚠️ Penghapusan tidak dapat dibatalkan</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}