import { Calendar, MapPin, FileText, Save, X, ChevronDown, Search, BookOpen, CheckCircle, AlertCircle } from "lucide-react";
import { useState, useEffect } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
const AUTH_HEADER = {
  'Authorization': 'Basic ' + btoa('admin@gmail.com:admin123'),
  'Content-Type': 'application/json'
};

export default function PengajuanForm({ onSuccess, onCancel }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    pura_id: "",
    nama_upacara: "",
    tanggal: "",
    pawukon: "",
    wewaran: "",
    deskripsi: ""
  });


  const [mode, setMode] = useState("pending");


  const [kabupatenList, setKabupatenList] = useState([]);
  const [puraList, setPuraList] = useState([]);
  const [filteredPura, setFilteredPura] = useState([]);
  const [selectedKabupaten, setSelectedKabupaten] = useState("");
  const [searchPura, setSearchPura] = useState("");
  const [showKabupatenDropdown, setShowKabupatenDropdown] = useState(false);
  const [showPuraDropdown, setShowPuraDropdown] = useState(false);
  const [loadingData, setLoadingData] = useState(false);


  const safeToString = (value) => {
    if (value === null || value === undefined) return "";
    if (typeof value === 'string') return value.trim();
    if (typeof value === 'number') return value.toString();
    if (typeof value === 'object') {
      return value.nama_kabupaten || value.nama || value.kabupaten || JSON.stringify(value);
    }
    return String(value);
  };


  useEffect(() => {
    const fetchData = async () => {
      setLoadingData(true);
      try {

        const kabRes = await fetch(`${API_URL}/kabupaten`);
        const kabJson = await kabRes.json();

        if (kabJson.success) {
          const kabData = Array.isArray(kabJson.data) ? kabJson.data : [];
          const formattedKab = kabData.map(k => ({
            id: k.id || k.kabupaten_id || Math.random(),
            nama_kabupaten: safeToString(k.nama_kabupaten || k.nama || k.kabupaten || k)
          })).filter(k => k.nama_kabupaten !== "");

          setKabupatenList(formattedKab);
        } else {
          setKabupatenList([]);
        }


        const puraRes = await fetch(`${API_URL}/pura`);
        const puraJson = await puraRes.json();

        if (puraJson.success) {
          const puraData = Array.isArray(puraJson.data) ? puraJson.data : [];
          setPuraList(puraData);
          setFilteredPura(puraData);
        } else {
          setPuraList([]);
          setFilteredPura([]);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        setKabupatenList([]);
        setPuraList([]);
        setFilteredPura([]);
      } finally {
        setLoadingData(false);
      }
    };

    fetchData();
  }, []);


  const getPuraKabupaten = (pura) => {
    const possibleFields = ['kabupaten', 'kabupaten_nama', 'nama_kabupaten', 'kabupaten_id'];

    for (const field of possibleFields) {
      if (pura[field] !== undefined && pura[field] !== null) {
        const value = safeToString(pura[field]);
        if (value.trim() !== "") {
          return value;
        }
      }
    }

    return "";
  };


  useEffect(() => {
    let filtered = puraList;

    if (selectedKabupaten && selectedKabupaten.trim() !== "") {
      const selectedKabLower = selectedKabupaten.toLowerCase().trim();

      filtered = filtered.filter(pura => {
        const puraKabupaten = getPuraKabupaten(pura);
        if (!puraKabupaten) return false;

        const puraKabLower = puraKabupaten.toLowerCase();


        return puraKabLower === selectedKabLower ||
          puraKabLower.includes(selectedKabLower) ||
          selectedKabLower.includes(puraKabLower);
      });
    }


    if (searchPura && searchPura.trim() !== "") {
      const searchLower = searchPura.toLowerCase().trim();
      filtered = filtered.filter(pura => {
        const namaPura = safeToString(pura.nama_pura || pura.nama);
        const lokasi = safeToString(pura.lokasi || pura.alamat);
        const kabupaten = getPuraKabupaten(pura);

        return (
          namaPura.toLowerCase().includes(searchLower) ||
          lokasi.toLowerCase().includes(searchLower) ||
          kabupaten.toLowerCase().includes(searchLower)
        );
      });
    }

    setFilteredPura(filtered);
  }, [selectedKabupaten, searchPura, puraList]);


  const getPuraCountByKabupaten = (kabupatenName) => {
    if (!kabupatenName) return puraList.length;

    const kabLower = kabupatenName.toLowerCase().trim();
    return puraList.filter(pura => {
      const puraKabupaten = getPuraKabupaten(pura);
      if (!puraKabupaten) return false;

      const puraKabLower = puraKabupaten.toLowerCase();
      return puraKabLower === kabLower ||
        puraKabLower.includes(kabLower) ||
        kabLower.includes(puraKabLower);
    }).length;
  };


  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();


    if (!formData.pura_id) {
      alert("Silakan pilih pura terlebih dahulu!");
      return;
    }

    if (!formData.nama_upacara.trim()) {
      alert("Silakan isi nama upacara!");
      return;
    }

    if (!formData.tanggal) {
      alert("Silakan pilih tanggal upacara!");
      return;
    }

    if (!formData.deskripsi.trim()) {
      alert("Silakan isi deskripsi upacara!");
      return;
    }

    setLoading(true);

    try {
      const selectedPura = puraList.find(p => p.id == formData.pura_id);

      if (!selectedPura) {
        alert("Pura yang dipilih tidak valid!");
        setLoading(false);
        return;
      }


      const submissionData = {
        pura_id: formData.pura_id,
        nama_upacara: formData.nama_upacara,
        deskripsi: formData.deskripsi,
        tanggal_mulai: formData.tanggal,
        wewaran: formData.wewaran || "",
        pawukon: formData.pawukon || "",

        lokasi: safeToString(selectedPura.nama_pura || selectedPura.nama),
        email: "admin@gmail.com",
        user_email: "admin@gmail.com",
        diajukan_oleh: "Admin"
      };


      if (mode === "direct") {
        submissionData.status = "approved";
        submissionData.validated_by = "Admin";
        submissionData.notes = "Dibuat langsung oleh admin";
      }

      console.log("Mengirim pengajuan dengan mode:", mode);
      console.log("Data yang dikirim:", submissionData);


      let endpoint, headers;

      if (mode === "direct") {

        endpoint = `${API_URL}/kalender/admin/create`;
        headers = AUTH_HEADER;
        console.log("Endpoint: ADMIN (/kalender/admin/create)");
      } else {

        endpoint = `${API_URL}/kalender/pengajuan`;
        headers = { 'Content-Type': 'application/json' };
        console.log("Endpoint: PUBLIC (/kalender/pengajuan)");
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: headers,
        body: JSON.stringify(submissionData)
      });

      console.log("Response status:", response.status);
      const responseText = await response.text();
      console.log("Response text:", responseText);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${responseText}`);
      }

      const result = JSON.parse(responseText);

      if (result.success) {
        let successMessage = "✅ ";

        if (mode === "direct") {
          successMessage += "Agenda berhasil dibuat dan langsung aktif di kalender!";

          if (result.data?.id) {
            const timestamp = new Date().toISOString();
            const savedTimestamps = JSON.parse(localStorage.getItem('processedTimestamps') || '{}');
            savedTimestamps[result.data.id] = timestamp;
            localStorage.setItem('processedTimestamps', JSON.stringify(savedTimestamps));
          }
        } else {
          successMessage += "Pengajuan berhasil dikirim! Menunggu persetujuan admin lain.";
        }

        alert(successMessage);


        setFormData({
          pura_id: "",
          nama_upacara: "",
          tanggal: "",
          pawukon: "",
          wewaran: "",
          deskripsi: ""
        });
        setSelectedKabupaten("");
        setSearchPura("");

        if (onSuccess) onSuccess();
      } else {
        const errorMsg = result.message || result.error || "Gagal mengirim pengajuan";
        throw new Error(errorMsg);
      }
    } catch (error) {
      console.error("Error submitting form:", error);

      let userMessage = "Gagal mengirim pengajuan\n\n";

      if (error.message.includes("Failed to fetch")) {
        userMessage += "Server tidak dapat dijangkau. Pastikan:\n";
        userMessage += "1. Backend Laravel berjalan (php artisan serve)\n";
        userMessage += "2. Port 8000 terbuka\n";
      } else if (error.message.includes("401")) {
        userMessage += "Autentikasi gagal. Periksa kredensial admin.\n";
        userMessage += "Pastikan email: admin@gmail.com, password: admin123\n";
        userMessage += "(Mode: " + mode + ")";
      } else {
        userMessage += "Error: " + error.message;
      }

      alert(userMessage);
    } finally {
      setLoading(false);
    }
  };

  const selectPura = (pura) => {
    setFormData(prev => ({
      ...prev,
      pura_id: pura.id,
      nama_upacara: `Upacara di ${safeToString(pura.nama_pura || pura.nama)}`
    }));
    setSearchPura(safeToString(pura.nama_pura || pura.nama));
    setShowPuraDropdown(false);
  };

  const getSelectedPuraName = () => {
    if (!formData.pura_id) return "";
    const pura = puraList.find(p => p.id == formData.pura_id);
    return pura ? safeToString(pura.nama_pura || pura.nama) : "";
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Form Pengajuan Agenda</h2>
            <p className="text-sm text-gray-600 mt-1">
              Isi form untuk mengajukan agenda baru
            </p>
          </div>

          {onCancel && (
            <button
              onClick={onCancel}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          )}
        </div>

        {/* Mode Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Pilih Mode Pengajuan
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Mode: Ajukan ke Admin Lain */}
            <div
              onClick={() => setMode("pending")}
              className={`p-4 border rounded-lg cursor-pointer transition-all ${mode === "pending"
                  ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100"
                  : "border-gray-200 hover:border-gray-300"
                }`}
            >
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-full ${mode === "pending" ? "bg-blue-100" : "bg-gray-100"
                  }`}>
                  <AlertCircle className={`w-5 h-5 ${mode === "pending" ? "text-blue-600" : "text-gray-500"
                    }`} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    Ajukan ke Admin Lain
                  </h3>
                  <p className="text-sm text-gray-600">
                    Pengajuan masuk ke tabel pending dan perlu persetujuan admin
                  </p>
                  <div className="mt-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${mode === "pending"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-gray-100 text-gray-600"
                      }`}>
                      Status: Pending
                    </span>
                  </div>
                </div>
              </div>
            </div>


            <div
              onClick={() => setMode("direct")}
              className={`p-4 border rounded-lg cursor-pointer transition-all ${mode === "direct"
                  ? "border-green-500 bg-green-50 ring-2 ring-green-100"
                  : "border-gray-200 hover:border-gray-300"
                }`}
            >
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-full ${mode === "direct" ? "bg-green-100" : "bg-gray-100"
                  }`}>
                  <CheckCircle className={`w-5 h-5 ${mode === "direct" ? "text-green-600" : "text-gray-500"
                    }`} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    Buat Langsung (Admin)
                  </h3>
                  <p className="text-sm text-gray-600">
                    Agenda langsung aktif di kalender tanpa perlu persetujuan admin
                  </p>
                  <div className="mt-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${mode === "direct"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-600"
                      }`}>
                      Status: Langsung Approved
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Info berdasarkan mode */}
          <div className={`mt-4 p-3 rounded-lg text-sm ${mode === "direct"
              ? "bg-green-50 border border-green-200 text-green-700"
              : "bg-blue-50 border border-blue-200 text-blue-700"
            }`}>
            {mode === "direct" ? (
              <>
                <span className="font-medium">Mode Langsung Aktif:</span> Agenda akan langsung muncul di Kalender dan tercatat di Riwayat dengan pengaju "Admin".
              </>
            ) : (
              <>
                <span className="font-medium">Mode Pending:</span> Pengajuan masuk ke tabel pending dan perlu persetujuan admin lain. Setelah disetujui, baru muncul di Kalender.
              </>
            )}
          </div>
        </div>
      </div>

      {/* Form Container */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <form onSubmit={handleSubmit} className="space-y-6">

          {/* DROPDOWN PURA DENGAN FILTER KABUPATEN */}
          <div className="space-y-4">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <MapPin className="w-4 h-4" />
              Pilih Pura *
              <span className="text-xs text-gray-500 ml-auto">
                {filteredPura.length} pura tersedia
                {selectedKabupaten && ` di ${selectedKabupaten}`}
              </span>
            </label>

            {/* Filter Kabupaten - DIPERBAIKI */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="block text-sm font-medium text-gray-700">
                  Filter Kabupaten
                </label>
                {selectedKabupaten && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedKabupaten("");
                      setSearchPura("");
                    }}
                    className="text-xs text-red-600 hover:text-red-700 font-medium"
                  >
                    Reset filter
                  </button>
                )}
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowKabupatenDropdown(!showKabupatenDropdown)}
                  className="w-full flex justify-between items-center px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 hover:border-gray-400 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span className="truncate">
                      {selectedKabupaten || "Semua Kabupaten"}
                    </span>
                    {selectedKabupaten && (
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                        {filteredPura.length} pura
                      </span>
                    )}
                  </div>
                  <ChevronDown className={`w-4 h-4 transition-transform ${showKabupatenDropdown ? 'rotate-180' : ''}`} />
                </button>

                {showKabupatenDropdown && (
                  <div className="absolute z-20 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    <div className="sticky top-0 bg-white border-b px-3 py-2">
                      <div className="text-xs text-gray-500 font-medium">Pilih kabupaten:</div>
                    </div>
                    <div className="py-1">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedKabupaten("");
                          setShowKabupatenDropdown(false);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-gray-100 text-sm font-medium border-b"
                      >
                        <div className="flex justify-between items-center">
                          <span>Semua Kabupaten</span>
                          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                            {puraList.length} pura
                          </span>
                        </div>
                      </button>

                      {loadingData ? (
                        <div className="px-4 py-3 text-sm text-gray-500">
                          Memuat data kabupaten...
                        </div>
                      ) : kabupatenList.length > 0 ? (
                        kabupatenList.map((kab, index) => {
                          const puraCount = getPuraCountByKabupaten(kab.nama_kabupaten);

                          return (
                            <button
                              key={kab.id || index}
                              type="button"
                              onClick={() => {
                                setSelectedKabupaten(kab.nama_kabupaten);
                                setShowKabupatenDropdown(false);
                              }}
                              className={`w-full text-left px-4 py-3 hover:bg-gray-100 text-sm ${selectedKabupaten === kab.nama_kabupaten ? 'bg-blue-50' : ''
                                }`}
                            >
                              <div className="flex justify-between items-center">
                                <span>{kab.nama_kabupaten}</span>
                                <span className={`text-xs px-2 py-1 rounded ${puraCount > 0
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-gray-100 text-gray-500'
                                  }`}>
                                  {puraCount} pura
                                </span>
                              </div>
                            </button>
                          );
                        })
                      ) : (
                        <div className="px-4 py-3 text-sm text-gray-500">
                          Tidak ada data kabupaten
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Pesan jika tidak ada pura di kabupaten terpilih */}
            {selectedKabupaten && filteredPura.length === 0 && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="text-sm text-yellow-700">
                  <div className="font-medium">⚠️ Tidak ada pura ditemukan di "{selectedKabupaten}"</div>
                  <p className="text-xs mt-1">
                    Coba pilih kabupaten lain atau reset filter untuk melihat semua pura.
                  </p>
                </div>
              </div>
            )}

            {/* Dropdown Pura */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cari dan Pilih Pura *
              </label>
              <div className="relative">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    value={searchPura}
                    onChange={(e) => {
                      setSearchPura(e.target.value);
                      if (!showPuraDropdown) setShowPuraDropdown(true);
                    }}
                    onFocus={() => setShowPuraDropdown(true)}
                    placeholder={selectedKabupaten
                      ? `Cari pura di ${selectedKabupaten}...`
                      : "Cari pura..."}
                    className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPuraDropdown(!showPuraDropdown)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2"
                  >
                    <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${showPuraDropdown ? 'rotate-180' : ''}`} />
                  </button>
                </div>

                {showPuraDropdown && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    {loadingData ? (
                      <div className="p-4 text-center text-gray-500 text-sm">
                        <div className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div>
                        Memuat data pura...
                      </div>
                    ) : filteredPura.length === 0 ? (
                      <div className="p-4 text-center text-gray-500 text-sm">
                        {puraList.length === 0 ? (
                          <div>Tidak ada data pura</div>
                        ) : (
                          <div>
                            <div>Tidak ada pura ditemukan</div>
                            {selectedKabupaten && (
                              <button
                                type="button"
                                onClick={() => setSelectedKabupaten("")}
                                className="text-blue-600 hover:text-blue-700 text-xs mt-2"
                              >
                                Tampilkan semua pura
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="py-1">
                        <div className="sticky top-0 bg-gray-50 px-3 py-2 text-xs text-gray-500 border-b">
                          {selectedKabupaten
                            ? `Pura di ${selectedKabupaten}: ${filteredPura.length} ditemukan`
                            : `Semua pura: ${filteredPura.length} ditemukan`}
                        </div>
                        {filteredPura.map(pura => (
                          <button
                            key={pura.id}
                            type="button"
                            onClick={() => selectPura(pura)}
                            className={`w-full text-left px-4 py-3 hover:bg-gray-100 text-sm border-b ${formData.pura_id == pura.id ? 'bg-blue-50' : ''
                              }`}
                          >
                            <div className="font-medium">{safeToString(pura.nama_pura || pura.nama)}</div>
                            <div className="text-xs text-gray-500 mt-1">
                              {safeToString(pura.lokasi || pura.alamat || "")}
                              {getPuraKabupaten(pura) && ` • ${getPuraKabupaten(pura)}`}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Selected Pura Info */}
              {formData.pura_id && (
                <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="text-sm font-medium text-green-800">✓ Pura dipilih:</div>
                      <div className="font-bold text-green-900">{getSelectedPuraName()}</div>
                      <div className="text-xs text-green-600 mt-1">
                        {(() => {
                          const pura = puraList.find(p => p.id == formData.pura_id);
                          return pura ? getPuraKabupaten(pura) : "";
                        })()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFormData(prev => ({ ...prev, pura_id: "" }));
                        setSearchPura("");
                      }}
                      className="text-xs text-red-600 hover:text-red-700"
                    >
                      Ganti pura
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* NAMA UPACARA */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <BookOpen className="w-4 h-4" />
              Nama Upacara *
            </label>
            <input
              type="text"
              name="nama_upacara"
              value={formData.nama_upacara}
              onChange={handleChange}
              required
              placeholder="Contoh: Upacara Piodalan, Upacara Melasti, Upacara Nyepi"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <p className="text-xs text-gray-500">
              Tulis nama upacara dengan jelas dan spesifik
            </p>
          </div>

          {/* Tanggal */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <Calendar className="w-4 h-4" />
              Tanggal Upacara *
            </label>
            <input
              type="date"
              name="tanggal"
              value={formData.tanggal}
              onChange={handleChange}
              required
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Pawukon & Wewaran */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Pawukon
              </label>
              <input
                type="text"
                name="pawukon"
                value={formData.pawukon}
                onChange={handleChange}
                placeholder="Contoh: Sinta"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Wewaran
              </label>
              <input
                type="text"
                name="wewaran"
                value={formData.wewaran}
                onChange={handleChange}
                placeholder="Contoh: Umanis"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Deskripsi */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <FileText className="w-4 h-4" />
              Deskripsi Lengkap Upacara *
            </label>
            <textarea
              name="deskripsi"
              value={formData.deskripsi}
              onChange={handleChange}
              required
              rows="5"
              placeholder="Deskripsi lengkap upacara..."
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
            />
          </div>



          {/* Submit Button */}
          <div className="pt-4 border-t border-gray-200">
            <div className="flex justify-end gap-3">
              {onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
                >
                  Batal
                </button>
              )}

              <button
                type="submit"
                disabled={loading || !formData.pura_id}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed ${mode === "direct"
                    ? "bg-green-600 text-white hover:bg-green-700"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                  }`}
              >
                {loading ? (
                  <>
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                    Mengirim...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    {mode === "direct" ? "Buat Langsung" : "Kirim Pengajuan"}
                  </>
                )}
              </button>
            </div>
            <p className={`text-xs mt-3 ${mode === "direct" ? "text-green-600" : "text-gray-500"
              }`}>
              {mode === "direct"
                ? "✓ Agenda akan langsung aktif di Kalender dan tercatat di Riwayat"
                : "* Pengajuan akan masuk ke tabel 'Pengajuan Kalender Pending' dan perlu persetujuan admin"}
            </p>

            {/* Validation warning */}
            {!formData.pura_id && (
              <p className="text-xs text-red-600 mt-2">
                ⚠️ Silakan pilih pura terlebih dahulu sebelum mengirim
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}