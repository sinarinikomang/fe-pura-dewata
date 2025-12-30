"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import PuraTable from "./components/PuraTable";
import ArtikelTable from "./components/ArtikelTable";
import PengajuanTable from "./components/PengajuanTable";
import RiwayatTable from "./components/RiwayatTable";
import PuraForm from "./components/PuraForm";
import ArtikelForm from "./components/ArtikelForm";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
const AUTH_HEADER = {
  Authorization: "Basic " + btoa("admin@gmail.com:admin123"),
};

export default function AdminPage() {
  const router = useRouter();

  const [activeMenu, setActiveMenu] = useState("pura");
  const [isAuthChecked, setIsAuthChecked] = useState(false);
  const [loading, setLoading] = useState({
    pura: false,
    artikel: false,
    pengajuan: false,
    riwayat: false
  });

  const [formMode, setFormMode] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({});

  // ======================
  // DATA STATE - DEFAULT ARRAY KOSONG
  // ======================
  const [puraData, setPuraData] = useState([]);
  const [artikelData, setArtikelData] = useState([]);
  const [pengajuanData, setPengajuanData] = useState([]);
  const [riwayatData, setRiwayatData] = useState([]);

  // ======================
  // AUTH CHECK
  // ======================
  useEffect(() => {
    const isLogin = localStorage.getItem("isAdminLogin");
    if (!isLogin) {
      router.replace("/admin/login");
    } else {
      setIsAuthChecked(true);
      // Load data awal berdasarkan menu aktif
      if (activeMenu === "pura") fetchPura();
      if (activeMenu === "artikel") fetchArtikel();
      if (activeMenu === "pengajuan") fetchPengajuan();
      if (activeMenu === "riwayat") fetchRiwayat();
    }
  }, []);

  // Load data saat menu berubah
  useEffect(() => {
    if (!isAuthChecked) return;

    if (activeMenu === "pura") fetchPura();
    if (activeMenu === "artikel") fetchArtikel();
    if (activeMenu === "pengajuan") fetchPengajuan();
    if (activeMenu === "riwayat") fetchRiwayat();
  }, [activeMenu, isAuthChecked]);

  // ======================
  // FETCH PURA
  // ======================
  const fetchPura = async () => {
    setLoading(prev => ({ ...prev, pura: true }));
    try {
      const res = await fetch(`${API_URL}/pura`);
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

      const json = await res.json();
      setPuraData(Array.isArray(json.data) ? json.data : []);
    } catch (err) {
      console.error("Gagal fetch pura:", err);
      setPuraData([]);
    } finally {
      setLoading(prev => ({ ...prev, pura: false }));
    }
  };

  // ======================
  // FETCH ARTIKEL (ADMIN)
  // ======================
  const fetchArtikel = async () => {
    setLoading(prev => ({ ...prev, artikel: true }));
    try {
      const res = await fetch(`${API_URL}/artikel/admin/list`, {
        headers: AUTH_HEADER,
      });

      if (!res.ok) {
        if (res.status === 401) {
          alert("Session expired. Silakan login kembali.");
          localStorage.removeItem("isAdminLogin");
          router.replace("/admin/login");
          return;
        }
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const json = await res.json();

      if (json.success) {
        const data = Array.isArray(json.data) ? json.data : [];
        console.log(`✅ Artikel loaded: ${data.length} items`);
        setArtikelData(data);
      } else {
        console.error("API tidak mengembalikan success:", json);
        setArtikelData([]);
      }
    } catch (err) {
      console.error("Gagal fetch artikel:", err);
      if (err.message.includes("401")) {
        localStorage.removeItem("isAdminLogin");
        router.replace("/admin/login");
      }
      setArtikelData([]);
    } finally {
      setLoading(prev => ({ ...prev, artikel: false }));
    }
  };

  // ======================
  // FETCH PENGAJUAN KALENDER
  // ======================
  const fetchPengajuan = async () => {
    setLoading(prev => ({ ...prev, pengajuan: true }));
    try {
      const res = await fetch(`${API_URL}/kalender/pengajuan-pending`, {
        headers: AUTH_HEADER,
      });

      if (!res.ok) {
        console.error(`HTTP error! status: ${res.status}`);
        setPengajuanData([]);
        return;
      }

      const json = await res.json();

      if (json.success) {
        const data = Array.isArray(json.data) ? json.data : [];
        console.log(`✅ Pengajuan loaded: ${data.length} items`);
        setPengajuanData(data);
      } else {
        console.error("API tidak mengembalikan success:", json);
        setPengajuanData([]);
      }
    } catch (err) {
      console.error("Gagal fetch pengajuan:", err);
      setPengajuanData([]);
    } finally {
      setLoading(prev => ({ ...prev, pengajuan: false }));
    }
  };

  // ======================
  // FETCH RIWAYAT KALENDER
  // ======================
  const fetchRiwayat = async () => {
    setLoading(prev => ({ ...prev, riwayat: true }));
    try {
      const res = await fetch(`${API_URL}/kalender/riwayat-validasi`, {
        headers: AUTH_HEADER,
      });

      if (!res.ok) {
        console.error(`HTTP error! status: ${res.status}`);
        setRiwayatData([]);
        return;
      }

      const json = await res.json();

      if (json.success) {
        const data = Array.isArray(json.data) ? json.data : [];
        console.log(`✅ Riwayat loaded: ${data.length} items`);
        setRiwayatData(data);
      } else {
        console.error("API tidak mengembalikan success:", json);
        setRiwayatData([]);
      }
    } catch (err) {
      console.error("Gagal fetch riwayat:", err);
      setRiwayatData([]);
    } finally {
      setLoading(prev => ({ ...prev, riwayat: false }));
    }
  };

  // ======================
  // DELETE PURA
  // ======================
  const deletePura = async (id) => {
    if (!confirm("Hapus Pura ini?")) return;

    try {
      const res = await fetch(`${API_URL}/pura/${id}`, {
        method: "DELETE",
        headers: AUTH_HEADER,
      });

      const json = await res.json();
      alert(json.message || "Berhasil dihapus");
      fetchPura();
    } catch (err) {
      console.error(err);
      alert("Gagal menghapus data");
    }
  };

  // ======================
  // DELETE RIWAYAT & KALENDER EVENT
  // ======================
  const deleteRiwayatEvents = async (ids) => {
    console.log("Deleting riwayat events:", ids);

    try {
      // Hapus satu per satu dengan Promise.allSettled
      const deleteResults = await Promise.allSettled(
        ids.map(async (id) => {
          try {
            // Delete dari API kalender
            const deleteRes = await fetch(`${API_URL}/kalender/pengajuan/${id}`, {
              method: "DELETE",
              headers: AUTH_HEADER,
            });

            if (!deleteRes.ok) {
              throw new Error(`HTTP ${deleteRes.status}: ${deleteRes.statusText}`);
            }

            const deleteJson = await deleteRes.json();
            console.log(`Delete result for ${id}:`, deleteJson);

            return { id, success: true, data: deleteJson };
          } catch (error) {
            console.error(`Error deleting event ${id}:`, error);
            return { id, success: false, error: error.message };
          }
        })
      );

      // Analisis hasil
      const successfulDeletes = deleteResults.filter(r => r.value?.success).map(r => r.value.id);
      const failedDeletes = deleteResults.filter(r => !r.value?.success).map(r => r.value?.id);

      console.log("Delete summary:", {
        successful: successfulDeletes,
        failed: failedDeletes
      });

      // Update state lokal - hapus data yang berhasil dihapus
      if (successfulDeletes.length > 0) {
        setRiwayatData(prev => prev.filter(item => !successfulDeletes.includes(item.id)));
      }

      // Return hasil untuk ditampilkan di component
      return {
        success: true,
        successful: successfulDeletes,
        failed: failedDeletes,
        message: successfulDeletes.length === ids.length
          ? `${successfulDeletes.length} item berhasil dihapus`
          : `${successfulDeletes.length} berhasil, ${failedDeletes.length} gagal`
      };

    } catch (error) {
      console.error("Error in deleteRiwayatEvents:", error);
      return {
        success: false,
        error: error.message,
        message: "Terjadi kesalahan saat menghapus data"
      };
    }
  };

  // ======================
  // LOGOUT
  // ======================
  const handleLogout = () => {
    localStorage.removeItem("isAdminLogin");
    router.push("/admin/login");
  };

  // ======================
  // RESET FORM
  // ======================
  const resetForm = () => {
    setFormMode(null);
    setFormData({});
    setEditingId(null);
  };

  // ======================
  // LOADING COMPONENT
  // ======================
  const LoadingSpinner = ({ text = "Memuat..." }) => (
    <div className="flex items-center justify-center py-20">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
        <p className="mt-3 text-gray-600">{text}</p>
      </div>
    </div>
  );

  if (!isAuthChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
          <p className="mt-3 text-gray-600">Memeriksa autentikasi...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header handleLogout={handleLogout} router={router} />

      <div className="flex pt-6 min-h-screen">
        <Sidebar activeMenu={activeMenu} setActiveMenu={setActiveMenu} />

        <main className="flex-1 px-6 py-8 md:px-10 md:py-10">
          {/* FORM PURA */}
          {activeMenu === "pura" && formMode && (
            <PuraForm
              formMode={formMode}
              formData={formData}
              setFormData={setFormData}
              setFormMode={setFormMode}
              editingId={editingId}
              fetchPura={fetchPura}
              resetForm={resetForm}
            />
          )}

          {/* FORM ARTIKEL */}
          {activeMenu === "artikel" && formMode && (
            <ArtikelForm
              formMode={formMode}
              formData={formData}
              setFormData={setFormData}
              setFormMode={setFormMode}
              editingId={editingId}
              fetchArtikel={fetchArtikel}
              resetForm={resetForm}
            />
          )}

          {/* LOADING STATE */}
          {loading[activeMenu] ? (
            <LoadingSpinner text={`Memuat data ${activeMenu}...`} />
          ) : (
            <>
              {/* TABLE PURA */}
              {activeMenu === "pura" && !formMode && (
                <PuraTable
                  puraData={puraData}
                  setFormMode={setFormMode}
                  setFormData={setFormData}
                  setEditingId={setEditingId}
                  deletePura={deletePura}
                />
              )}

              {/* TABLE ARTIKEL */}
              {activeMenu === "artikel" && !formMode && (
                <ArtikelTable
                  artikelData={artikelData}
                  fetchArtikel={fetchArtikel}
                  setFormMode={setFormMode}
                  setFormData={setFormData}
                  setEditingId={setEditingId}
                />
              )}

              {/* TABLE PENGAJUAN */}
              {activeMenu === "pengajuan" && !formMode && (
                <PengajuanTable
                  pengajuanData={pengajuanData}
                  fetchPengajuan={fetchPengajuan}
                />
              )}

              {/* TABLE RIWAYAT */}
              {activeMenu === "riwayat" && !formMode && (
                <RiwayatTable
                  riwayatData={riwayatData}
                  fetchRiwayat={fetchRiwayat}
                  onDeleteEvents={deleteRiwayatEvents}
                />
              )}
            </>
          )}

          {/* INFO BOX */}
          {!formMode && !loading[activeMenu] && (
            <div className="mt-8 p-4 bg-gray-50 border border-gray-200 rounded-lg">
              <div className="text-sm text-gray-600">
                <p className="font-medium mb-1">Menu aktif: <span className="capitalize text-red-600">{activeMenu}</span></p>
                <p>
                  {activeMenu === "pura" && `Total: ${puraData.length} pura`}
                  {activeMenu === "artikel" && `Total: ${artikelData.length} artikel`}
                  {activeMenu === "pengajuan" && `Total: ${pengajuanData.length} pengajuan pending`}
                  {activeMenu === "riwayat" && `Total: ${riwayatData.length} riwayat validasi`}
                </p>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* FOOTER */}
      <footer className="border-t bg-white py-4 px-6">
        <div className="max-w-7xl mx-auto">
          <p className="text-sm text-gray-600 text-center">
            Admin Panel • Pura Dewata • {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  );
}