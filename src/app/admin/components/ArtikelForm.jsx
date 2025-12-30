import { Save, X, Upload, Calendar } from "lucide-react";
import { useState, useEffect } from "react";
import Image from "next/image";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
const AUTH_HEADER = {
  Authorization: "Basic " + btoa("admin@gmail.com:admin123"),
};

export default function ArtikelForm({
  formMode,
  formData,
  setFormData,
  setFormMode,
  editingId,
  fetchArtikel,
  resetForm
}) {
  const [loading, setLoading] = useState(false);
  const [kategoriOptions, setKategoriOptions] = useState([]);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    const fetchKategori = async () => {
      try {
        const res = await fetch(`${API_URL}/kategori-artikel`);
        const json = await res.json();
        if (json.success) {
          setKategoriOptions(json.data || []);
        }
      } catch (error) {
        console.error("Gagal fetch kategori:", error);
      }
    };
    fetchKategori();
  }, []);

  useEffect(() => {
    if (formData.gambar_file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(formData.gambar_file);
    } else if (formData.gambar) {
      // Fix: Tambahkan base URL untuk gambar dari server
      if (formData.gambar.startsWith('http')) {
        setImagePreview(formData.gambar);
      } else {
        const STORAGE_URL = process.env.NEXT_PUBLIC_STORAGE_URL || "http://127.0.0.1:8000/storage";
        setImagePreview(`${STORAGE_URL}/${formData.gambar}`);
      }
    } else {
      setImagePreview(null);
    }
  }, [formData.gambar, formData.gambar_file]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formDataToSend = new FormData();

      formDataToSend.append('judul', formData.judul || '');
      formDataToSend.append('excerpt', formData.excerpt || '');
      formDataToSend.append('konten', formData.konten || '');
      formDataToSend.append('kategori_artikel_id', formData.kategori_artikel_id || '');
      formDataToSend.append('tanggal_publikasi', formData.tanggal_publikasi || '');

      // PERBAIKAN: Selalu kirim nilai checkbox, bahkan jika false
      formDataToSend.append('tampilkan_di_kalender', formData.tampilkan_di_kalender ? '1' : '0');

      if (formData.gambar_file) {
        formDataToSend.append('gambar', formData.gambar_file);
      }

      let url = `${API_URL}/artikel`;
      let method = 'POST';

      if (formMode === 'edit' && editingId) {
        url = `${API_URL}/artikel/${editingId}`;
        method = 'POST'; // Gunakan POST untuk FormData dengan _method PUT
        formDataToSend.append('_method', 'PUT');
      }

      console.log('Data yang dikirim:', {
        judul: formData.judul,
        tanggal_publikasi: formData.tanggal_publikasi,
        tampilkan_di_kalender: formData.tampilkan_di_kalender
      });

      const response = await fetch(url, {
        method,
        headers: {
          ...AUTH_HEADER,
          // JANGAN set Content-Type untuk FormData, biarkan browser yang set
        },
        body: formDataToSend,
      });

      const result = await response.json();

      if (response.ok && result.success) {
        alert(formMode === 'add' ? 'Artikel berhasil ditambahkan!' : 'Artikel berhasil diupdate!');
        resetForm();
        fetchArtikel();
      } else {
        console.error('Response error:', result);
        throw new Error(result.message || result.errors || 'Gagal menyimpan artikel');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Gagal menyimpan artikel: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('Ukuran gambar maksimal 5MB');
        return;
      }
      setFormData({
        ...formData,
        gambar_file: file,
        gambar: null // Clear gambar lama jika upload baru
      });
    }
  };

  const removeImage = () => {
    setFormData({
      ...formData,
      gambar_file: null,
      gambar: null
    });
    setImagePreview(null);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden mb-6">
        <div className="px-6 py-4 border-b bg-gradient-to-r from-red-50 to-white">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">
              {formMode === "add" ? "Tambah Artikel Baru" : "Edit Artikel"}
            </h2>
            <button
              onClick={resetForm}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <p className="text-sm text-gray-600 mt-1">
            {formMode === "add"
              ? "Isi form berikut untuk menambahkan artikel baru"
              : "Perbarui informasi artikel"}
          </p>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Judul */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Judul Artikel <span className="text-red-500">*</span>
              </label>
              <input
                required
                type="text"
                placeholder="Masukkan judul artikel"
                value={formData.judul || ''}
                onChange={e => setFormData({ ...formData, judul: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-red-500 focus:ring-2 focus:ring-red-200 transition"
              />
            </div>

            {/* Kategori */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Kategori <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={formData.kategori_artikel_id || ''}
                onChange={e => setFormData({ ...formData, kategori_artikel_id: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-red-500 focus:ring-2 focus:ring-red-200 transition"
              >
                <option value="">Pilih Kategori</option>
                {kategoriOptions.map(kategori => (
                  <option key={kategori.id} value={kategori.id}>
                    {kategori.nama_kategori}
                  </option>
                ))}
              </select>
            </div>

            {/* Tanggal Publikasi */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tanggal Publikasi <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  required
                  type="date"
                  value={formData.tanggal_publikasi || ''}
                  onChange={e => setFormData({ ...formData, tanggal_publikasi: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:border-red-500 focus:ring-2 focus:ring-red-200 transition"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Format: YYYY-MM-DD
              </p>
            </div>

            {/* Excerpt */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ringkasan (Excerpt)
              </label>
              <textarea
                rows="3"
                placeholder="Ringkasan singkat artikel (akan ditampilkan di list artikel)"
                value={formData.excerpt || ''}
                onChange={e => setFormData({ ...formData, excerpt: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-red-500 focus:ring-2 focus:ring-red-200 transition"
              />
              <p className="text-xs text-gray-500 mt-1">
                Maksimal 500 karakter
              </p>
            </div>

            {/* Gambar */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gambar Utama
              </label>

              {/* Image Preview */}
              {imagePreview && (
                <div className="mb-4">
                  <div className="relative w-full h-48 rounded-lg overflow-hidden border border-gray-200">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-full hover:bg-red-700 z-10"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* File Input */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-red-400 transition-colors">
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <label className="cursor-pointer">
                  <span className="text-red-600 hover:text-red-700 font-medium">
                    {imagePreview ? 'Ganti Gambar' : 'Upload Gambar'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
                <p className="text-xs text-gray-500 mt-2">
                  PNG, JPG, JPEG maksimal 5MB
                </p>
              </div>
            </div>

            {/* Konten */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Konten Artikel <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                rows="15"
                placeholder="Tulis konten artikel disini..."
                value={formData.konten || ''}
                onChange={e => setFormData({ ...formData, konten: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-red-500 focus:ring-2 focus:ring-red-200 transition font-sans"
              />
            </div>

            {/* Tampilkan di Kalender */}
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg border">
                <input
                  type="checkbox"
                  id="tampilkan_di_kalender"
                  checked={formData.tampilkan_di_kalender || false}
                  onChange={e => setFormData({ ...formData, tampilkan_di_kalender: e.target.checked })}
                  className="w-5 h-5 text-red-600 rounded focus:ring-red-500"
                />
                <div className="flex-1">
                  <label
                    htmlFor="tampilkan_di_kalender"
                    className="text-sm font-medium text-gray-700 cursor-pointer"
                  >
                    Tampilkan di Kalender
                  </label>
                  <p className="text-xs text-gray-500 mt-1">
                    Jika dicentang, artikel akan muncul di kalendar website pada tanggal publikasi yang ditentukan.
                  </p>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-medium ${formData.tampilkan_di_kalender
                  ? 'bg-green-100 text-green-800'
                  : 'bg-gray-100 text-gray-800'
                  }`}>
                  {formData.tampilkan_di_kalender ? 'AKTIF' : 'NON-AKTIF'}
                </div>
              </div>
            </div>
          </div>


          {/* Form Actions */}
          <div className="flex flex-col sm:flex-row gap-3 justify-end mt-8 pt-6 border-t">
            <button
              type="button"
              onClick={resetForm}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              disabled={loading}
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  {formMode === 'add' ? 'Simpan Artikel' : 'Update Artikel'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <div className="text-blue-500">💡</div>
          <div className="text-sm text-blue-700">
            <p className="font-medium mb-1">Tips:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Artikel baru akan otomatis berstatus <strong>Draft</strong></li>
              <li>Untuk menampilkan di website, ubah status menjadi <strong>Publish</strong></li>
              <li>Pastikan tanggal publikasi sesuai dengan waktu artikel ingin ditampilkan</li>
              <li>Jika ingin artikel muncul di kalender, centang <strong>"Tampilkan di Kalender"</strong></li>
              <li>Artikel yang tampil di kalender hanya yang sudah dipublish</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}