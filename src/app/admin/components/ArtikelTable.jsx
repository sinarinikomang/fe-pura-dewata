import { Plus, Edit, Trash, CheckCircle, EyeOff, Eye, ExternalLink, Clock, Calendar } from "lucide-react";
import { useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
const AUTH_HEADER = {
  Authorization: "Basic " + btoa("admin@gmail.com:admin123"),
};

export default function ArtikelTable({
  artikelData,
  fetchArtikel,
  setFormMode,
  setFormData,
  setEditingId,
}) {
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("all");

  const startAddArtikel = () => {
    setFormMode("add");
    setFormData({
      judul: "",
      excerpt: "",
      konten: "",
      kategori_artikel_id: "",
      tanggal_publikasi: new Date().toISOString().split('T')[0],
      gambar_file: null,
      tampilkan_di_kalender: false
    });
    setEditingId(null);
  };

  const startEditArtikel = (artikel) => {
    setFormMode("edit");
    setFormData({
      id: artikel.id,
      judul: artikel.judul || "",
      slug: artikel.slug || "",
      excerpt: artikel.excerpt || "",
      konten: artikel.konten || artikel.content || "",
      kategori_artikel_id: artikel.kategori_artikel_id || artikel.kategori?.id || "",
      tanggal_publikasi: artikel.tanggal_publikasi || new Date().toISOString().split('T')[0],
      gambar: artikel.gambar || "",
      tampilkan_di_kalender: artikel.tampilkan_di_kalender || false,
      status: artikel.status || false
    });
    setEditingId(artikel.id);
  };

  const deleteArtikel = async (id) => {
    if (!confirm("Yakin ingin menghapus artikel ini?")) return;

    setUpdatingId(id);
    try {
      const response = await fetch(`${API_URL}/artikel/${id}`, {
        method: "DELETE",
        headers: AUTH_HEADER,
      });

      const result = await response.json();
      if (result.success) {
        alert("Artikel berhasil dihapus!");
        fetchArtikel();
      } else {
        throw new Error(result.message || 'Gagal menghapus artikel');
      }
    } catch (err) {
      console.error("Error deleting artikel:", err);
      alert("Gagal menghapus artikel: " + err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    setUpdatingId(id);
    const endpoint = currentStatus ? "draft" : "publish";
    const action = currentStatus ? "draft" : "publish";

    try {
      console.log(`Mengubah artikel ID ${id} ke ${action}`);

      const response = await fetch(`${API_URL}/artikel/${id}/${endpoint}`, {
        method: "PATCH",
        headers: AUTH_HEADER,
      });

      const result = await response.json();
      console.log(`Response ${action}:`, result);

      if (result.success) {
        // Refetch data
        await fetchArtikel();

        // Trigger user page refresh
        try {
          await fetch(`${API_URL}/artikel?_=${Date.now()}`, { cache: 'no-store' });
          console.log('User page refresh triggered');
        } catch (e) {
          console.log('User page refresh skipped');
        }

        alert(`Artikel berhasil di${action}!`);
      } else {
        throw new Error(result.message || 'Gagal mengubah status');
      }
    } catch (err) {
      console.error("Error toggle status:", err);
      alert("Gagal mengubah status artikel: " + err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      });
    } catch {
      return dateString;
    }
  };

  const getExcerpt = (excerpt) => {
    if (!excerpt || excerpt.trim() === "") return "-";
    return excerpt.length > 100 ? excerpt.substring(0, 100) + "..." : excerpt;
  };

  const viewOnWebsite = (slug, status) => {
    if (slug && status) {
      window.open(`/artikel/${slug}`, '_blank');
    } else {
      alert("Artikel belum dipublish atau tidak memiliki slug");
    }
  };


  const filteredArtikels = artikelData.filter(artikel => {
    if (selectedStatus === "all") return true;
    if (selectedStatus === "published") return artikel.status === true;
    if (selectedStatus === "draft") return artikel.status === false;
    return true;
  });


  const totalArtikel = artikelData.length;
  const publishedCount = artikelData.filter(a => a.status).length;
  const draftCount = artikelData.filter(a => !a.status).length;

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header dengan statistik */}
      <div className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Manajemen Artikel</h2>
            <p className="text-sm text-gray-600 mt-1">
              Kelola artikel untuk ditampilkan di website
            </p>
          </div>

          <button
            onClick={startAddArtikel}
            className="flex items-center gap-2 px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium shadow-sm"
          >
            <Plus className="w-4 h-4" /> Tambah Artikel Baru
          </button>
        </div>

        {/* Statistik Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Artikel</p>
                <p className="text-2xl font-bold text-gray-900">{totalArtikel}</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg">
                <Calendar className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Published</p>
                <p className="text-2xl font-bold text-green-600">{publishedCount}</p>
              </div>
              <div className="p-2 bg-green-100 rounded-lg">
                <Eye className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Draft</p>
                <p className="text-2xl font-bold text-gray-600">{draftCount}</p>
              </div>
              <div className="p-2 bg-gray-100 rounded-lg">
                <EyeOff className="w-5 h-5 text-gray-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filter Status */}
        <div className="mb-4 flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedStatus("all")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedStatus === "all"
                ? "bg-red-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
          >
            Semua ({totalArtikel})
          </button>
          <button
            onClick={() => setSelectedStatus("published")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedStatus === "published"
                ? "bg-green-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
          >
            Published ({publishedCount})
          </button>
          <button
            onClick={() => setSelectedStatus("draft")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedStatus === "draft"
                ? "bg-gray-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
          >
            Draft ({draftCount})
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border overflow-x-auto">
        <table className="w-full min-w-[1000px]">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left font-semibold text-gray-700 w-8/24">Judul</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-700 w-2/24">Kategori</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-700 w-2/24">Status</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-700 w-2/24">Tanggal</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-700 w-5/24">Excerpt</th>
              <th className="px-6 py-3 text-center font-semibold text-gray-700 w-3/24">Aksi</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {Array.isArray(filteredArtikels) && filteredArtikels.length > 0 ? (
              filteredArtikels.map((artikel) => (
                <tr
                  key={artikel.id}
                  className={`hover:bg-gray-50 transition-colors ${updatingId === artikel.id ? 'bg-yellow-50 animate-pulse' : ''
                    } ${!artikel.status ? 'opacity-80' : ''}`}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-start gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-900 line-clamp-2">
                          {artikel.judul || "-"}
                        </div>
                        <div className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                          <span>Slug: {artikel.slug || "-"}</span>
                        </div>
                      </div>
                      {artikel.status && (
                        <button
                          onClick={() => viewOnWebsite(artikel.slug, artikel.status)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Lihat di website"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      {artikel.kategori?.nama_kategori || "-"}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    {artikel.status ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <Eye className="w-3 h-3" />
                        Publish
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        <EyeOff className="w-3 h-3" />
                        Draft
                      </span>
                    )}
                  </td>

                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(artikel.tanggal_publikasi || artikel.created_at)}
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-600 line-clamp-2">
                      {getExcerpt(artikel.excerpt)}
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => startEditArtikel(artikel)}
                        disabled={updatingId === artikel.id}
                        className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Edit artikel"
                      >
                        <Edit className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => toggleStatus(artikel.id, artikel.status)}
                        disabled={updatingId === artikel.id}
                        className={`p-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${artikel.status
                            ? "text-gray-600 hover:bg-gray-100"
                            : "text-green-600 hover:bg-green-50"
                          }`}
                        title={artikel.status ? "Ubah ke Draft" : "Publish artikel"}
                      >
                        {updatingId === artikel.id ? (
                          <span className="animate-spin block w-4 h-4 border-2 border-current border-t-transparent rounded-full"></span>
                        ) : artikel.status ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <CheckCircle className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        onClick={() => deleteArtikel(artikel.id)}
                        disabled={updatingId === artikel.id}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Hapus artikel"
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
                    <div className="text-4xl mb-3">📄</div>
                    <p className="text-gray-500 mb-2">
                      {selectedStatus === "all"
                        ? "Belum ada artikel"
                        : selectedStatus === "published"
                          ? "Belum ada artikel yang dipublish"
                          : "Belum ada artikel dalam draft"}
                    </p>
                    {selectedStatus === "all" && (
                      <button
                        onClick={startAddArtikel}
                        className="mt-2 text-sm text-red-600 hover:text-red-700 font-medium"
                      >
                        + Tambah artikel pertama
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
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-start gap-3">
          <div className="text-blue-500 mt-0.5">ℹ️</div>
          <div className="text-sm text-blue-700">
            <p className="font-medium mb-1">Informasi:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Artikel dengan status <span className="font-semibold">Publish</span> akan langsung tampil di halaman user</li>
              <li>Artikel dengan status <span className="font-semibold">Draft</span> hanya terlihat di admin</li>
              <li>Halaman user auto-refresh setiap 10 detik untuk update real-time</li>
              <li>Pastikan tanggal publikasi sudah diisi saat publish</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}