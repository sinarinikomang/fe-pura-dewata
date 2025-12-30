"use client";

import { Save, X, Upload, MapPin, Eye, EyeOff } from "lucide-react";
import { useEffect, useState, useRef } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export default function PuraForm({
  formMode,
  formData,
  setFormData,
  setFormMode,
  editingId,
  fetchPura,
}) {
  const [kabupatenList, setKabupatenList] = useState([]);
  const [kategoriList, setKategoriList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [thumbnailPreview, setThumbnailPreview] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [allGalleryItems, setAllGalleryItems] = useState([]);
  const galleryInputRef = useRef(null);

  useEffect(() => {
    fetchKabupaten();
    fetchKategori();
  }, []);

  // FIXED: Load semua data saat form edit dibuka - SIMPLIFIED VERSION
  useEffect(() => {
    console.log("=== LOADING FORM DATA ===", {
      mode: formMode,
      id: editingId,
      formData: formData,
    });

    if (formMode === "edit" && editingId && Object.keys(formData).length > 0) {
      // Reset state
      setThumbnailPreview(null);
      setThumbnailFile(null);
      setAllGalleryItems([]);

      // 1. Set thumbnail preview dari data yang ada
      const thumbnailPath = formData.gambar_card || formData.gambar;
      if (thumbnailPath && typeof thumbnailPath === "string") {
        const thumbnailUrl = thumbnailPath.startsWith("http")
          ? thumbnailPath
          : `${process.env.NEXT_PUBLIC_STORAGE_URL}/${thumbnailPath}`;
        setThumbnailPreview(thumbnailUrl);
        console.log("Thumbnail loaded:", thumbnailUrl);
      }

      // 2. Set galeri dari data yang ada - SIMPLE VERSION
      const galleryItems = [];
      const thumbnailPathForCheck = formData.gambar_card || formData.gambar;

      if (formData.galeri && Array.isArray(formData.galeri)) {
        formData.galeri.forEach((item, index) => {
          // Ambil path gambar dari berbagai format
          let imagePath = "";

          if (typeof item === "string" && item.trim() !== "") {
            imagePath = item;
          } else if (item && typeof item === "object") {
            // Handle object dari API response
            imagePath = item.foto || item.path || item.gambar || "";
          }

          if (imagePath && imagePath.trim() !== "") {
            const fullUrl = imagePath.startsWith("http")
              ? imagePath
              : `${process.env.NEXT_PUBLIC_STORAGE_URL}/${imagePath}`;

            const isThumbnail = imagePath === thumbnailPathForCheck;

            galleryItems.push({
              type: "existing",
              data: imagePath,
              preview: fullUrl,
              isThumbnail: isThumbnail,
              index: index,
            });

            console.log(`Gallery item ${index}:`, {
              path: imagePath,
              isThumbnail: isThumbnail,
            });
          }
        });
      }

      // 3. Set semua gallery items
      console.log("Total gallery items loaded:", galleryItems.length);
      setAllGalleryItems(galleryItems);

      // 4. Set lokasi iframe jika ada
      if (formData.lokasi_iframe) {
        setFormData({
          ...formData,
          link_lokasi: formData.lokasi_iframe,
        });
      }
    } else if (formMode === "add") {
      // Reset untuk form tambah
      setThumbnailPreview(null);
      setThumbnailFile(null);
      setAllGalleryItems([]);
    }
  }, [formMode, editingId, formData]);

  const fetchKabupaten = async () => {
    try {
      const res = await fetch(`${API_URL}/kabupaten`);
      const json = await res.json();
      setKabupatenList(json.data || []);
    } catch (err) {
      console.error("Error fetch kabupaten:", err);
    }
  };

  const fetchKategori = async () => {
    try {
      const res = await fetch(`${API_URL}/kategori-pura`);
      const json = await res.json();
      setKategoriList(json.data || []);
    } catch (err) {
      console.error("Error fetch kategori:", err);
    }
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setThumbnailFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setThumbnailPreview(reader.result);
      reader.readAsDataURL(file);
      console.log("Thumbnail file selected:", file.name);
    }
  };

  const handleGalleryChange = (e) => {
    const files = Array.from(e.target.files);
    console.log("Files selected for gallery:", files.length);

    if (files.length > 0) {
      const newGalleryItems = [...allGalleryItems];

      files.forEach((file, fileIndex) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const newItem = {
            type: "new",
            data: file,
            preview: reader.result,
            index: newGalleryItems.length,
            isThumbnail: false, // New files are never thumbnails
          };
          newGalleryItems.push(newItem);

          // Update state setelah semua file selesai diproses
          if (fileIndex === files.length - 1) {
            setAllGalleryItems(newGalleryItems);
            console.log("Gallery updated. Total items:", newGalleryItems.length);
          }
        };
        reader.readAsDataURL(file);
      });

      // Reset input file
      if (galleryInputRef.current) {
        galleryInputRef.current.value = null;
      }
    }
  };

  const removeGalleryImage = (index) => {
    console.log("Removing gallery image at index:", index);

    const newGalleryItems = [...allGalleryItems];
    const removedItem = newGalleryItems.splice(index, 1)[0];

    // Jika yang dihapus adalah thumbnail, reset thumbnail state
    if (removedItem.isThumbnail) {
      setThumbnailPreview(null);
      setThumbnailFile(null);
      // Update formData juga
      setFormData({
        ...formData,
        gambar_card: null,
        gambar: null
      });
    }

    // Update indices
    newGalleryItems.forEach((item, idx) => {
      item.index = idx;
    });

    setAllGalleryItems(newGalleryItems);
    console.log("After removal - gallery items:", newGalleryItems.length);
  };

  const clearAllNewImages = () => {
    console.log("Clearing all new images");

    // Hanya hapus yang baru, pertahankan yang existing
    const existingItems = allGalleryItems.filter(
      (item) => item.type === "existing"
    );

    // Reset indices
    existingItems.forEach((item, idx) => {
      item.index = idx;
    });

    setAllGalleryItems(existingItems);
    console.log("After clearing - existing items:", existingItems.length);
  };

  const submitPura = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // VALIDASI DASAR
      if (!formData.nama_pura?.trim()) throw new Error("Nama pura wajib diisi");
      if (!formData.kabupaten_id) throw new Error("Kabupaten wajib dipilih");
      if (!formData.kategori_pura_id)
        throw new Error("Kategori wajib dipilih");

      // PERBAIKAN: Gunakan field yang sesuai dengan API
      const deskripsiSingkat = formData.deskripsi_singkat || formData.deskripsi;
      if (!deskripsiSingkat?.trim())
        throw new Error("Deskripsi singkat wajib diisi");
      if (!formData.sejarah?.trim()) throw new Error("Sejarah wajib diisi");

      // Untuk edit, gambar tidak wajib diupload ulang
      if (formMode === "add" && !thumbnailFile) {
        throw new Error("Thumbnail wajib diupload");
      }

      // BUAT FormData
      const formDataToSend = new FormData();
      formDataToSend.append("nama_pura", formData.nama_pura);
      formDataToSend.append("kabupaten_id", formData.kabupaten_id);
      formDataToSend.append("kategori_pura_id", formData.kategori_pura_id);
      formDataToSend.append("deskripsi_singkat", deskripsiSingkat);
      formDataToSend.append("sejarah", formData.sejarah || "");

      // LOKASI IFRAME - kirim apa adanya
      if (formData.link_lokasi) {
        formDataToSend.append("lokasi_iframe", formData.link_lokasi);
      } else if (formData.lokasi_iframe) {
        formDataToSend.append("lokasi_iframe", formData.lokasi_iframe);
      }

      // HANDLE THUMBNAIL - SIMPLE LOGIC
      if (thumbnailFile) {
        // Upload thumbnail baru
        console.log("Uploading new thumbnail:", thumbnailFile.name);
        formDataToSend.append("fotos[]", thumbnailFile);
      } else if (
        formMode === "edit" &&
        (formData.gambar_card || formData.gambar)
      ) {
        // Keep existing thumbnail
        const existingThumbnail = formData.gambar_card || formData.gambar;
        console.log("Keeping existing thumbnail:", existingThumbnail);
        formDataToSend.append("gambar_existing", existingThumbnail);
      }

      // HANDLE GALLERY - SIMPLE LOGIC
      console.log("Gallery items before sending:", {
        total: allGalleryItems.length,
        existing: allGalleryItems.filter((item) => item.type === "existing")
          .length,
        new: allGalleryItems.filter((item) => item.type === "new").length,
      });

      // Kirim semua existing gallery items (kecuali thumbnail)
      const existingItems = allGalleryItems.filter(
        (item) => item.type === "existing"
      );

      if (existingItems.length > 0) {
        existingItems.forEach((item, index) => {
          if (typeof item.data === "string" && !item.isThumbnail) {
            console.log(`Sending existing gallery ${index}:`, item.data);
            formDataToSend.append("galeri_existing[]", item.data);
          }
        });
      }

      // Kirim new gallery files
      const newItems = allGalleryItems.filter((item) => item.type === "new");
      if (newItems.length > 0) {
        newItems.forEach((item, index) => {
          if (item.data instanceof File) {
            console.log(`Uploading new gallery file ${index}:`, item.data.name);
            formDataToSend.append("fotos[]", item.data);
          }
        });
      }

      // BASIC AUTH
      const username = "admin@gmail.com";
      const password = "admin123";
      const authHeader = "Basic " + btoa(`${username}:${password}`);

      // TENTUKAN URL
      const url =
        formMode === "edit"
          ? `${API_URL}/pura/${editingId}`
          : `${API_URL}/pura`;

      // JIKA EDIT, TAMBAH _method PUT (untuk Laravel)
      if (formMode === "edit") {
        formDataToSend.append("_method", "PUT");
      }

      // DEBUG LOG
      console.log("=== SENDING DATA ===");
      console.log("URL:", url);
      console.log("Form data:");
      for (let [key, value] of formDataToSend.entries()) {
        console.log(
          `  ${key}:`,
          value instanceof File ? `File: ${value.name}` : value
        );
      }

      // KIRIM KE API
      const res = await fetch(url, {
        method: "POST", // Selalu POST, karena kita pakai _method untuk PUT
        body: formDataToSend,
        headers: {
          Authorization: authHeader,
        },
      });

      // HANDLE RESPONSE
      console.log("Response Status:", res.status, res.statusText);
      const contentType = res.headers.get("content-type");

      if (!contentType || !contentType.includes("application/json")) {
        const errorText = await res.text();
        console.error("Server returned non-JSON response:", errorText.substring(0, 500));
        throw new Error(`Server error ${res.status}: ${res.statusText}`);
      }

      const json = await res.json();
      console.log("Response dari API:", json);

      if (json.success) {
        alert(
          formMode === "edit"
            ? "Pura berhasil diperbarui!"
            : "Pura berhasil ditambahkan!"
        );
        fetchPura();
        resetForm();
      } else {
        let errorMessage = json.message || json.error || "Gagal menyimpan data pura";

        // Jika ada validation errors
        if (json.errors) {
          const errorDetails = Object.values(json.errors).flat().join(", ");
          errorMessage = `${errorMessage}: ${errorDetails}`;
        }

        throw new Error(errorMessage);
      }
    } catch (err) {
      console.error("Submit error:", err);
      setError(
        err.message ||
        "Terjadi kesalahan. Periksa console untuk detail lebih lanjut."
      );
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormMode(null);
    setFormData({});
    setThumbnailPreview(null);
    setThumbnailFile(null);
    setAllGalleryItems([]);
    setError("");
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border p-6 mb-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {formMode === "edit" ? "Edit Pura" : "Tambah Pura Baru"}
          </h2>
          <p className="text-gray-600 mt-1">
            Isi form untuk {formMode === "edit" ? "mengedit" : "menambahkan"}{" "}
            data pura
          </p>
        </div>
        <button
          onClick={resetForm}
          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-red-400"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700 font-medium">{error}</p>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={submitPura} className="space-y-6">
        {/* NAMA PURA */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nama Pura <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={formData.nama_pura || ""}
            onChange={(e) =>
              setFormData({ ...formData, nama_pura: e.target.value })
            }
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
            placeholder="Contoh: Pura Besakih"
          />
        </div>

        {/* KABUPATEN & KATEGORI */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Kabupaten <span className="text-red-500">*</span>
            </label>
            <select
              required
              value={formData.kabupaten_id || ""}
              onChange={(e) =>
                setFormData({ ...formData, kabupaten_id: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition bg-white"
            >
              <option value="">-- Pilih Kabupaten --</option>
              {kabupatenList.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nama_kabupaten}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Kategori Pura <span className="text-red-500">*</span>
            </label>
            <select
              required
              value={formData.kategori_pura_id || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  kategori_pura_id: e.target.value,
                })
              }
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition bg-white"
            >
              <option value="">-- Pilih Kategori --</option>
              {kategoriList.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nama_kategori}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* DESKRIPSI SINGKAT */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Deskripsi Singkat <span className="text-red-500">*</span>
          </label>
          <textarea
            required
            rows={3}
            value={formData.deskripsi_singkat || formData.deskripsi || ""}
            onChange={(e) =>
              setFormData({
                ...formData,
                deskripsi_singkat: e.target.value,
                deskripsi: e.target.value, // Jaga kompatibilitas
              })
            }
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
            placeholder="Deskripsi singkat tentang pura..."
          />

        </div>

        {/* SEJARAH */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Sejarah <span className="text-red-500">*</span>
          </label>
          <textarea
            required
            rows={4}
            value={formData.sejarah || ""}
            onChange={(e) =>
              setFormData({ ...formData, sejarah: e.target.value })
            }
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition"
            placeholder="Sejarah atau latar belakang pura..."
          />
        </div>

        {/* LOKASI GOOGLE MAPS */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="w-5 h-5 text-gray-600" />
            <label className="block text-sm font-medium text-gray-700">
              Lokasi Google Maps
            </label>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-3">
            <p className="text-sm text-blue-700 mb-2">
              <strong>Cara mendapatkan iframe:</strong>
            </p>
            <ol className="text-sm text-blue-600 list-decimal pl-5 space-y-1">
              <li>Buka Google Maps</li>
              <li>Cari lokasi pura</li>
              <li>Klik tombol "Share" (Bagikan)</li>
              <li>Pilih tab "Embed a map"</li>
              <li>Copy kode iframe</li>
            </ol>
          </div>

          <div className="space-y-2">
            <textarea
              rows={4}
              value={formData.link_lokasi || formData.lokasi_iframe || ""}
              onChange={(e) =>
                setFormData({ ...formData, link_lokasi: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition font-mono text-sm"
              placeholder="Tempel kode iframe dari Google Maps di sini..."
            />

            {formData.link_lokasi &&
              formData.link_lokasi.includes("<iframe") && (
                <div className="mt-3">
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    Preview:
                  </p>
                  <div className="relative w-full h-96 border border-gray-300 rounded-xl overflow-hidden">
                    <div
                      className="w-full h-full"
                      dangerouslySetInnerHTML={{
                        __html: formData.link_lokasi
                          .replace(/width="[^"]*"/g, 'width="100%"')
                          .replace(/width:\s*[^;]*;/g, "width: 100%;"),
                      }}
                    />
                  </div>
                </div>
              )}
          </div>
        </div>

        {/* THUMBNAIL UTAMA */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Thumbnail Utama <span className="text-red-500">*</span>
            <span className="text-gray-500 ml-2">
              (Foto pertama akan menjadi thumbnail card)
            </span>
            {formMode === "edit" && (
              <span className="text-orange-600 ml-2 text-sm font-medium">
                {thumbnailPreview
                  ? "Gambar existing akan dipertahankan jika tidak diganti"
                  : ""}
              </span>
            )}
          </label>
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1">
              <div className="relative border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center hover:border-orange-500 transition group">
                <div className="flex flex-col items-center">
                  <Upload className="w-12 h-12 text-gray-400 group-hover:text-orange-500 mb-3 transition" />
                  <p className="text-gray-600 font-medium mb-1">
                    {formMode === "edit" ? "Ganti Thumbnail" : "Upload Thumbnail"}
                  </p>
                  <p className="text-sm text-gray-500">
                    Klik atau drag & drop file gambar
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    Format: JPG, PNG, GIF • Max: 2MB
                  </p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  required={formMode === "add"}
                  onChange={handleThumbnailChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer rounded-2xl"
                />
              </div>
            </div>
            {(thumbnailPreview || (formMode === "edit" && formData.gambar_card)) && (
              <div className="md:w-48">
                <p className="text-sm text-gray-700 mb-2">Preview:</p>
                <div className="w-full h-48 rounded-xl overflow-hidden border shadow-sm">
                  {thumbnailPreview ? (
                    <img
                      src={thumbnailPreview}
                      alt="Thumbnail preview"
                      className="w-full h-full object-cover"
                    />
                  ) : formData.gambar_card &&
                    typeof formData.gambar_card === "string" ? (
                    <img
                      src={
                        formData.gambar_card.startsWith("http")
                          ? formData.gambar_card
                          : `${process.env.NEXT_PUBLIC_STORAGE_URL}/${formData.gambar_card}`
                      }
                      alt="Existing thumbnail"
                      className="w-full h-full object-cover"
                    />
                  ) : null}
                </div>
                {formMode === "edit" && (
                  <p className="text-xs text-gray-500 mt-2">
                    Klik area upload untuk mengganti gambar
                  </p>
                )}
              </div>
            )}
          </div>
          {formMode === "edit" && !thumbnailPreview && !formData.gambar_card && (
            <p className="text-amber-600 text-sm mt-2">
              ⚠️ Belum ada thumbnail untuk pura ini. Silakan upload thumbnail.
            </p>
          )}
        </div>

        {/* GALERI TAMBAHAN */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Galeri Tambahan
            <span className="text-gray-500 ml-2">
              (Foto tambahan untuk halaman detail)
            </span>
            <span className="text-orange-600 ml-2 text-sm font-medium">
              Semua foto tampil di sini. Pilih lagi untuk menambah lebih banyak.
            </span>
          </label>

          {/* Upload Area */}
          <div className="relative border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center hover:border-orange-500 transition group mb-6">
            <div className="flex flex-col items-center">
              <Upload className="w-12 h-12 text-gray-400 group-hover:text-orange-500 mb-3 transition" />
              <p className="text-gray-600 font-medium mb-1">
                {allGalleryItems.length > 0
                  ? "Tambah Foto Lagi"
                  : "Upload Foto ke Galeri"}
              </p>
              <p className="text-sm text-gray-500 mb-2">
                Klik untuk memilih satu atau beberapa file gambar
              </p>
              <p className="text-xs text-gray-400">
                Format: JPG, PNG, GIF • Max: 2MB per file
              </p>
              {allGalleryItems.length > 0 && (
                <div className="mt-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-medium">
                    <Eye className="w-3 h-3" />
                    {allGalleryItems.length} foto di galeri
                  </div>
                </div>
              )}
            </div>
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleGalleryChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer rounded-2xl"
            />
          </div>

          {/* PREVIEW GALERI - SEMUA FOTO TAMPIL */}
          {allGalleryItems.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm font-medium text-gray-700">
                    Semua Foto di Galeri ({allGalleryItems.length}):
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <div className="flex items-center gap-1">

                    </div>
                  </div>
                </div>
                {allGalleryItems.filter((item) => item.type === "new").length >
                  0 && (
                    <button
                      type="button"
                      onClick={clearAllNewImages}
                      className="text-sm text-red-600 hover:text-red-800 font-medium flex items-center gap-1"
                    >
                      <EyeOff className="w-4 h-4" />
                      Hapus Semua yang Baru
                    </button>
                  )}
              </div>

              {/* Grid untuk semua foto */}
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {allGalleryItems.map((item, idx) => {
                  const isExisting = item.type === "existing";
                  const isThumbnail = item.isThumbnail;

                  return (
                    <div
                      key={`gallery-${idx}`}
                      className={`relative group rounded-xl overflow-hidden border shadow-sm ${isExisting
                        ? isThumbnail
                          ? "border-amber-300 border-2"
                          : "border-green-200"
                        : "border-blue-200"
                        }`}
                    >
                      <img
                        src={item.preview}
                        alt={`Gallery ${idx + 1}`}
                        className="w-full h-32 object-cover"
                        onError={(e) => {
                          console.error(
                            `Error loading image ${idx}:`,
                            item.preview
                          );
                          e.target.src =
                            "https://via.placeholder.com/150x150?text=Error";
                        }}
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-200"></div>
                      {!isThumbnail && (
                        <button
                          type="button"
                          onClick={() => removeGalleryImage(idx)}
                          className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition shadow-lg"
                          title="Hapus gambar dari galeri"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2">
                        <div className="flex items-center justify-between">
                          <p className="text-white text-xs font-medium">
                            #{idx + 1}
                          </p>
                          <span
                            className={`text-xs px-1.5 py-0.5 rounded ${isThumbnail
                              ? "bg-amber-500 text-white"
                              : isExisting
                                ? "bg-green-500 text-white"
                                : "bg-blue-500 text-white"
                              }`}
                          >
                            {isThumbnail ? "Thumb" : isExisting ? "Exist" : "Baru"}
                          </span>
                        </div>
                      </div>
                      {/* Indikator type */}
                      <div
                        className={`absolute top-2 left-2 w-3 h-3 rounded-full ${isThumbnail
                          ? "bg-amber-500"
                          : isExisting
                            ? "bg-green-500"
                            : "bg-blue-500"
                          }`}
                      ></div>
                    </div>
                  );
                })}
              </div>

              {/* Summary */}
              <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <span className="font-medium">Total:</span>{" "}
                    {allGalleryItems.length} foto
                  </div>
                  <div className="text-gray-600">

                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {formMode === "edit"
                    ? "Thumbnail tidak bisa dihapus. Upload file baru untuk mengganti thumbnail."
                    : "Klik ikon X di pojok kanan atas foto untuk menghapus"}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* TOMBOL AKSI */}
        <div className="flex flex-wrap gap-4 pt-6 border-t border-gray-200">
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-3 bg-orange-500 text-white rounded-xl font-semibold hover:bg-orange-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3 shadow-md hover:shadow-lg"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Menyimpan...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                {formMode === "edit" ? "Update Pura" : "Simpan Pura"}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={resetForm}
            className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition border border-gray-300"
          >
            Batal
          </button>
          <div className="text-xs text-gray-500 mt-2 md:mt-0 md:ml-4">
            <span className="text-red-500">*</span> Wajib diisi
            {formMode === "edit" && (
              <span className="ml-2 text-orange-600">
                (Untuk edit, gambar tidak wajib diupload ulang)
              </span>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}