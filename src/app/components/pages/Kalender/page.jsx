"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Calendar, ChevronLeft, ChevronRight, MapPin, Clock, CheckCircle, XCircle, Info, Plus, Search, User, FileText, Share2, BookOpen, HelpCircle } from "lucide-react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export default function KalenderPage() {
  const months = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];

  const daysOfWeek = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  // MODAL STATE
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [pengajuanModalOpen, setPengajuanModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");

  // DATA STATE
  const [selectedEvents, setSelectedEvents] = useState([]);
  const [events, setEvents] = useState({});
  const [puraList, setPuraList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");
  const [notificationType, setNotificationType] = useState("success");
  const [showInstructions, setShowInstructions] = useState(false);

  // Form state untuk pengajuan
  const [formData, setFormData] = useState({
    pura_id: "",
    nama_upacara: "",
    deskripsi: "",
    tanggal_mulai: "",
    wewaran: "",
    pawukon: ""
  });

  // Fetch data kalender dari API - DIPERBAIKI!
  const fetchKalenderData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/kalender?year=${selectedYear}&month=${selectedMonth + 1}`);
      const data = await res.json();

      if (data.success) {
        console.log("📅 Calendar API response:", data.data);

        // NORMALISASI DATA UNTUK KALENDER BULANAN!
        const normalizedEvents = {};

        if (data.data.events) {
          Object.keys(data.data.events).forEach(dateStr => {
            const dateEvents = data.data.events[dateStr] || [];

            // Normalisasi setiap event
            const normalizedDateEvents = dateEvents.map(event => {
              // Cek apakah ini artikel
              const isArtikel = event.type === "artikel" || event.slug || event.isArtikel;

              // Cek apakah ini agenda
              const isAgenda = (event.nama_upacara || event.namaUpacara || event.type === "pengajuan") && !isArtikel;

              return {
                ...event,
                namaUpacara: event.namaUpacara || event.nama_upacara || event.title || "Acara",
                namaPura: event.namaPura || event.nama_pura || event.lokasi || "Pura",
                status: event.status || "disetujui",
                deskripsi: event.deskripsi || event.description,
                pawukon: event.pawukon,
                wewaran: event.wewaran,
                isArtikel: isArtikel,
                isAgenda: isAgenda,
                slug: event.slug
              };
            });

            normalizedEvents[dateStr] = normalizedDateEvents;
          });
        }

        console.log("📊 Normalized calendar events:", normalizedEvents);
        setEvents(normalizedEvents);
      } else {
        console.log("❌ No calendar data");
        setEvents({});
      }
    } catch (error) {
      console.error("Error:", error);
      setEvents({});
    } finally {
      setLoading(false);
    }
  };

  // Fetch daftar pura untuk dropdown
  const fetchPuraList = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/pura`);
      const data = await res.json();

      if (data.success) {
        setPuraList(data.data || []);
      }
    } catch (error) {
      console.error("Error fetching pura list:", error);
    }
  };

  // Ambil semua events untuk tanggal tertentu - DIPERBAIKI!
  const fetchAllEventsByDate = async (date) => {
    try {
      console.log("📋 Fetching ALL events for date:", date);
      const res = await fetch(`${API_BASE_URL}/kalender/events-by-date?date=${date}`);
      const data = await res.json();

      if (data.success && data.data && data.data.events) {
        console.log("✅ ALL Events found:", data.data.events);

        // NORMALISASI SEDERHANA
        const normalizedEvents = data.data.events.map(event => {
          // Cek apakah ini artikel
          const isArtikel = event.type === "artikel" || event.slug || event.isArtikel;

          // Cek apakah ini agenda
          const isAgenda = (event.nama_upacara || event.namaUpacara || event.type === "pengajuan") && !isArtikel;

          return {
            ...event,
            namaUpacara: event.namaUpacara || event.nama_upacara || event.title || "Acara",
            namaPura: event.namaPura || event.nama_pura || event.lokasi || "Pura",
            status: event.status || "disetujui",
            deskripsi: event.deskripsi || event.description,
            pawukon: event.pawukon,
            wewaran: event.wewaran,
            isArtikel: isArtikel,
            isAgenda: isAgenda,
            slug: event.slug
          };
        });

        console.log(" Normalized ALL events:", normalizedEvents.map(e => ({
          name: e.namaUpacara,
          isArtikel: e.isArtikel,
          isAgenda: e.isAgenda,
          type: e.type
        })));

        return normalizedEvents;
      } else {
        console.log("Tidak ada events untuk tanggal ini");
        return [];
      }
    } catch (error) {
      console.error("❌ Error fetching events:", error);
      return [];
    }
  };

  // Handle klik tanggal
  const handleDateClick = async (day) => {
    const dateStr = `${day.toString().padStart(2, "0")}-${(selectedMonth + 1).toString().padStart(2, "0")}-${selectedYear}`;
    console.log(" Click on date:", dateStr);
    setSelectedDate(dateStr);
    const year = selectedYear;
    const month = (selectedMonth + 1).toString().padStart(2, "0");
    const dayFormatted = day.toString().padStart(2, "0");
    const dateForInput = `${year}-${month}-${dayFormatted}`;

    setFormData(prev => ({
      ...prev,
      tanggal_mulai: dateForInput // ← INI YANG BIKIN OTOMATIS TERISI
    }));

    // TAMPILKAN EVENT YANG SUDAH ADA DI STATE (untuk responsif)
    const existingEvents = events[dateStr] || [];
    console.log("Existing events in state:", existingEvents);

    if (existingEvents.length > 0) {
      setSelectedEvents(existingEvents);
      setDetailModalOpen(true);
    } else {
      // Jika tidak ada di state, fetch dari API
      const eventsData = await fetchAllEventsByDate(dateStr);

      if (eventsData.length > 0) {
        setSelectedEvents(eventsData);
        setDetailModalOpen(true);
      } else {
        // Jika tidak ada event, langsung buka modal pengajuan
        setPengajuanModalOpen(true);
      }
    }
  };

  // Submit pengajuan baru
  const submitPengajuan = async () => {
    if (!formData.pura_id || !formData.nama_upacara) {
      showNotificationMessage("Pura dan nama upacara harus diisi", "error");
      return;
    }

    if (!formData.tanggal_mulai) {
      showNotificationMessage("Tanggal mulai harus diisi", "error");
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/kalender/pengajuan`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          tanggal_mulai: new Date(formData.tanggal_mulai).toISOString().split('T')[0]
        })
      });

      const result = await res.json();

      if (result.success) {
        showNotificationMessage("Pengajuan berhasil dikirim! Menunggu persetujuan admin.", "success");
        setPengajuanModalOpen(false);
        resetForm();
        fetchKalenderData(); // REFRESH KALENDER
      } else {
        showNotificationMessage(result.message || "Gagal mengirim pengajuan", "error");
      }
    } catch (error) {
      console.error("Error:", error);
      showNotificationMessage("Terjadi kesalahan saat mengirim pengajuan", "error");
    }
  };

  // Helper functions
  const showNotificationMessage = (message, type = "success") => {
    setNotificationMessage(message);
    setNotificationType(type);
    setShowNotification(true);

    setTimeout(() => {
      setShowNotification(false);
    }, 5000);
  };

  const resetForm = () => {
    setFormData({
      pura_id: "",
      nama_upacara: "",
      deskripsi: "",
      tanggal_mulai: "",
      wewaran: "",
      pawukon: ""
    });
  };

  const formatDateForDisplay = (dateString) => {
    if (!dateString) return "";
    const [day, month, year] = dateString.split("-");
    return `${parseInt(day)} ${months[parseInt(month) - 1]} ${year}`;
  };

  // Calendar functions
  const getDaysInMonth = (month, year) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (month, year) => {
    const day = new Date(year, month, 1).getDay();
    return day === 0 ? 6 : day - 1;
  };

  const navigateMonth = (direction) => {
    if (direction === "prev") {
      if (selectedMonth === 0) {
        setSelectedMonth(11);
        setSelectedYear(selectedYear - 1);
      } else {
        setSelectedMonth(selectedMonth - 1);
      }
    } else {
      if (selectedMonth === 11) {
        setSelectedMonth(0);
        setSelectedYear(selectedYear + 1);
      } else {
        setSelectedMonth(selectedMonth + 1);
      }
    }
  };

  // Effects
  useEffect(() => {
    console.log("🔄 Fetching data for:", months[selectedMonth], selectedYear);
    fetchKalenderData();
    fetchPuraList();
  }, [selectedMonth, selectedYear]);

  // Calendar generation
  const daysInMonth = getDaysInMonth(selectedMonth, selectedYear);
  const firstDayIndex = getFirstDayOfMonth(selectedMonth, selectedYear);

  const calendarDays = [];

  // Previous month days
  const prevMonthDays = getDaysInMonth(selectedMonth === 0 ? 11 : selectedMonth - 1, selectedMonth === 0 ? selectedYear - 1 : selectedYear);
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    calendarDays.push({
      day: prevMonthDays - i,
      type: "prev",
      date: null
    });
  }

  // Current month days
  for (let i = 1; i <= daysInMonth; i++) {
    const dateStr = `${i.toString().padStart(2, "0")}-${(selectedMonth + 1).toString().padStart(2, "0")}-${selectedYear}`;
    const dateEvents = events[dateStr] || [];
    console.log(`📅 Date ${dateStr} has ${dateEvents.length} events`);

    calendarDays.push({
      day: i,
      type: "current",
      date: dateStr,
      events: dateEvents
    });
  }

  // Next month days
  const totalCells = Math.ceil(calendarDays.length / 7) * 7;
  const nextDays = totalCells - calendarDays.length;
  for (let i = 1; i <= nextDays; i++) {
    calendarDays.push({
      day: i,
      type: "next",
      date: null
    });
  }

  // Helper untuk menentukan warna lingkaran - DIPERBAIKI
  const getCircleColor = (events) => {
    if (!events || events.length === 0) return "";

    console.log(`Color check for ${events.length} events`);

    // HITUNG JUMLAH TIPE
    let hasArtikel = false;
    let hasAgenda = false;

    events.forEach(event => {
      console.log(`  - Event: ${event.namaUpacara}, isArtikel: ${event.isArtikel}, isAgenda: ${event.isAgenda}`);
      if (event.isArtikel) hasArtikel = true;
      if (event.isAgenda) hasAgenda = true;
    });

    console.log(`  Result: artikel=${hasArtikel}, agenda=${hasAgenda}`);

    if (hasArtikel && hasAgenda) {
      return "bg-gradient-to-br from-orange-500 to-blue-500";
    } else if (hasArtikel) {
      return "bg-orange-500";
    } else if (hasAgenda) {
      return "bg-blue-500";
    }

    return "";
  };

  // Helper untuk menentukan jumlah event
  const getEventCount = (events) => {
    return events.length;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Notification */}
      {showNotification && (
        <div className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg text-white font-medium animate-slide-in ${notificationType === "success" ? "bg-green-500" : "bg-red-500"
          }`}>
          {notificationMessage}
        </div>
      )}

      {/* Header */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Kalender Upacara Bali
          </h1>
          <p className="text-gray-600">
            Klik tanggal untuk melihat detail acara
          </p>
        </div>

        {/* Panduan Penggunaan */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200 p-5 mb-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <HelpCircle className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Cara Menggunakan Kalender</h3>
                <p className="text-gray-600 text-sm">Panduan lengkap penggunaan kalender upacara</p>
              </div>
            </div>
            <button
              onClick={() => setShowInstructions(!showInstructions)}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              {showInstructions ? "Sembunyikan" : "Lihat Panduan"}
            </button>
          </div>

          {showInstructions && (
            <div className="mt-4 space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center mt-0.5">
                  <span className="text-xs font-bold text-red-600">1</span>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">Klik Tanggal</h4>
                  <p className="text-gray-600 text-sm">Klik pada tanggal di kalender untuk melihat acara/artikel pada hari tersebut</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center mt-0.5">
                  <span className="text-xs font-bold text-orange-600">2</span>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">Lingkaran Warna</h4>
                  <p className="text-gray-600 text-sm">
                    • <span className="text-orange-600 font-medium">Orange</span>: Ada artikel upacara
                    <br />
                    • <span className="text-blue-600 font-medium">Biru</span>: Ada acara/agenda upacara
                    <br />
                    • <span className="font-medium">Gradient orange-biru</span>: Ada artikel DAN acara
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center mt-0.5">
                  <span className="text-xs font-bold text-green-600">3</span>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">Ajukan Acara Baru</h4>
                  <p className="text-gray-600 text-sm">Klik tanggal yang kosong atau tombol "Ajukan Acara Baru" untuk mengusulkan acara upacara baru</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center mt-0.5">
                  <span className="text-xs font-bold text-purple-600">4</span>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">Navigasi Bulan</h4>
                  <p className="text-gray-600 text-sm">Gunakan tombol panah atau dropdown untuk berpindah bulan/tahun</p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-blue-200">
                <p className="text-sm text-blue-700">
                  <span className="font-medium">ℹ️ Info:</span> Semua agenda (pending/approved) berwarna biru. Klik untuk lihat detail.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Calendar Controls */}
        <div className="bg-white rounded-xl shadow-sm border p-4 mb-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigateMonth("prev")}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Bulan sebelumnya"
              >
                <ChevronLeft className="w-5 h-5 text-gray-700" />
              </button>

              <div className="text-center">
                <h2 className="text-xl font-bold text-gray-900">
                  {months[selectedMonth]} {selectedYear}
                </h2>
              </div>

              <button
                onClick={() => navigateMonth("next")}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Bulan berikutnya"
              >
                <ChevronRight className="w-5 h-5 text-gray-700" />
              </button>
            </div>

            <div className="flex gap-2">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 text-sm"
                title="Pilih bulan"
              >
                {months.map((month, index) => (
                  <option key={index} value={index}>{month}</option>
                ))}
              </select>

              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 text-sm"
                title="Pilih tahun"
              >
                {Array.from({ length: 10 }, (_, i) => 2024 + i).map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>

              <button
                onClick={() => {
                  const today = new Date();
                  setSelectedMonth(today.getMonth());
                  setSelectedYear(today.getFullYear());
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
                title="Kembali ke bulan ini"
              >
                Hari Ini
              </button>
            </div>
          </div>

          {/* Calendar Grid - KOMPAK */}
          <div className="overflow-x-auto">
            <div className="min-w-[600px]">
              {/* Day Headers */}
              <div className="grid grid-cols-7 gap-1 mb-2">
                {daysOfWeek.map((day, index) => (
                  <div
                    key={day}
                    className={`text-center font-medium py-2 text-sm ${index >= 5 ? "text-red-600" : "text-gray-600"}`}
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Days - MINIMALIS */}
              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
                </div>
              ) : (
                <div className="grid grid-cols-7 gap-1">
                  {calendarDays.map((dayData, index) => {
                    const isWeekend = index % 7 >= 5;
                    const isToday = dayData.type === "current" &&
                      new Date().getDate() === dayData.day &&
                      new Date().getMonth() === selectedMonth &&
                      new Date().getFullYear() === selectedYear;

                    if (dayData.type !== "current") {
                      return (
                        <div
                          key={index}
                          className="aspect-square p-1 flex items-center justify-center text-gray-300"
                        >
                          <span className="text-sm">{dayData.day}</span>
                        </div>
                      );
                    }

                    const hasEvents = dayData.events.length > 0;
                    const circleColor = getCircleColor(dayData.events);
                    const eventCount = getEventCount(dayData.events);

                    return (
                      <button
                        key={index}
                        onClick={() => handleDateClick(dayData.day)}
                        className={`aspect-square p-1 flex flex-col items-center justify-center rounded-lg transition-all duration-200 relative group
                          ${isToday ? "bg-red-50" : ""}
                          ${hasEvents ? "hover:bg-gray-50 cursor-pointer" : "hover:bg-gray-50"}
                        `}
                        title={hasEvents ? `Klik untuk melihat ${eventCount} acara` : "Klik untuk mengajukan acara baru"}
                      >
                        {/* Tanggal */}
                        <div className={`text-sm font-medium ${isToday ? "text-red-600" :
                            isWeekend ? "text-red-500" :
                              "text-gray-700"
                          }`}>
                          {dayData.day}
                        </div>

                        {/* Lingkaran warna jika ada event */}
                        {hasEvents && (
                          <div className="mt-1 relative">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${circleColor} text-white text-xs font-bold shadow-sm`}>
                              {eventCount}
                            </div>
                            {/* Tooltip */}
                            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                              {eventCount} acara - Klik untuk lihat
                              {circleColor.includes("gradient") && " (artikel + acara)"}
                              {circleColor === "bg-orange-500" && " (artikel saja)"}
                              {circleColor === "bg-blue-500" && " (acara saja)"}
                            </div>
                          </div>
                        )}

                        {/* Indikator untuk tanggal tanpa event */}
                        {!hasEvents && (
                          <div className="mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="w-6 h-6 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center">
                              <Plus className="w-3 h-3 text-gray-400" />
                            </div>
                            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                              Klik untuk ajukan acara
                            </div>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Legend & Quick Notes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="bg-white rounded-xl border p-4">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2 text-sm">
              <Info className="w-4 h-4 text-gray-600" />
              Keterangan Warna
            </h3>
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center">
                  <span className="text-white text-xs font-bold"></span>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-900">Artikel Upacara</span>
                  <p className="text-xs text-gray-500">1 artikel atau lebih (warna ORANGE)</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center">
                  <span className="text-white text-xs font-bold"></span>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-900">Acara Upacara</span>
                  <p className="text-xs text-gray-500">Semua acara/agenda (warna BIRU)</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-blue-500 flex items-center justify-center">
                  <span className="text-white text-xs font-bold"></span>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-900">Artikel + Acara</span>
                  <p className="text-xs text-gray-500">Ada artikel DAN acara (warna GRADIENT)</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border p-4">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2 text-sm">
              <Clock className="w-4 h-4 text-gray-600" />
              Statistik Bulan Ini
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Acara (Biru):</span>
                <span className="font-bold text-gray-900">
                  {Object.values(events).flat().filter(e => e.isAgenda).length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Artikel (Orange):</span>
                <span className="font-bold text-gray-900">
                  {Object.values(events).flat().filter(e => e.isArtikel).length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Tanggal dengan Event:</span>
                <span className="font-bold text-gray-900">
                  {Object.keys(events).length}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <button
            onClick={() => setPengajuanModalOpen(true)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-lg hover:from-red-700 hover:to-orange-600 font-medium transition-all shadow-sm hover:shadow-md"
          >
            <Plus className="w-5 h-5" />
            Ajukan Acara Baru
          </button>
          <p className="text-gray-500 text-sm mt-2">
            Ajukan acara upacara untuk ditampilkan di kalender (akan ditinjau admin terlebih dahulu)
          </p>
        </div>
      </div>

      {/* =============================== */}
      {/* MODAL: DETAIL EVENT */}
      {/* =============================== */}
      {detailModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-red-600 to-orange-500 p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-2xl font-bold text-white mb-1">
                    {formatDateForDisplay(selectedDate)}
                  </h3>
                  <div className="flex items-center gap-3 text-white/90 text-sm">
                    <span className="flex items-center gap-1">
                      <BookOpen className="w-4 h-4" />
                      Artikel: {selectedEvents.filter(e => e.isArtikel).length}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      Acara: {selectedEvents.filter(e => e.isAgenda).length}
                    </span>
                    <span className="flex items-center gap-1">
                      📋 Total: {selectedEvents.length}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setDetailModalOpen(false)}
                  className="text-white hover:text-white/80 text-2xl"
                >
                  &times;
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              {selectedEvents.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-gray-400 text-4xl mb-4">📅</div>
                  <h4 className="text-xl font-semibold text-gray-700 mb-2">
                    Tidak ada acara
                  </h4>
                  <p className="text-gray-600 mb-6">
                    Belum ada acara yang dijadwalkan untuk tanggal ini.
                  </p>
                  <button
                    onClick={() => {
                      setDetailModalOpen(false);
                      setPengajuanModalOpen(true);
                    }}
                    className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
                  >
                    Ajukan Acara Baru
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {selectedEvents.filter(e => e.isAgenda).map((event, index) => (
                    <div
                      key={event.id || `agenda-${index}`}
                      className="border-l-4 border-blue-500 bg-blue-50 p-4 rounded-r-lg"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h5 className="font-bold text-gray-900 text-lg">
                            {event.namaUpacara || event.nama_upacara || "Acara Upacara"}
                          </h5>
                          <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                            <MapPin className="w-4 h-4" />
                            <span>{event.namaPura || event.nama_pura || event.lokasi || "Pura"}</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            Acara
                          </span>
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            Disetujui
                          </span>
                        </div>
                      </div>

                      {/* Detail Acara */}
                      <div className="space-y-3">
                        {/* Pawukon & Wewaran */}
                        {(event.pawukon || event.wewaran) && (
                          <div className="flex gap-3">
                            {event.pawukon && (
                              <div className="bg-white/70 p-2 rounded">
                                <div className="text-xs text-gray-600">Pawukon</div>
                                <div className="font-semibold text-sm">{event.pawukon}</div>
                              </div>
                            )}
                            {event.wewaran && (
                              <div className="bg-white/70 p-2 rounded">
                                <div className="text-xs text-gray-600">Wewaran</div>
                                <div className="font-semibold text-sm">{event.wewaran}</div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Deskripsi Agenda - DIPERBAIKI */}
                        <div className="bg-white/50 p-3 rounded-lg">
                          <div className="text-xs font-medium text-gray-600 mb-1">Deskripsi Acara:</div>
                          <p className="text-gray-700 text-sm whitespace-pre-line">
                            {event.deskripsi || "Deskripsi tidak tersedia"}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Tampilkan Artikel (Orange) */}
                  {selectedEvents.filter(e => e.isArtikel).length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                        <h4 className="text-lg font-bold text-gray-800">Artikel Upacara</h4>
                        <span className="ml-2 px-2 py-1 bg-orange-100 text-orange-800 text-xs font-medium rounded-full">
                          {selectedEvents.filter(e => e.isArtikel).length}
                        </span>
                      </div>
                      <div className="space-y-3">
                        {selectedEvents.filter(e => e.isArtikel).map((event, index) => (
                          <div
                            key={event.id || `artikel-${index}`}
                            className="border-l-4 border-orange-500 bg-orange-50 p-4 rounded-r-lg"
                          >
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <h5 className="font-bold text-gray-900 text-lg">
                                  {event.namaUpacara || event.nama_upacara || event.title || "Artikel Upacara"}
                                </h5>
                                <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                                  <MapPin className="w-4 h-4" />
                                  <span>{event.namaPura || event.nama_pura || event.lokasi || "Pura"}</span>
                                </div>
                              </div>
                              <span className="px-3 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                                Artikel
                              </span>
                            </div>

                            {/* Deskripsi Artikel */}
                            {event.deskripsi && (
                              <div className="mb-3">
                                <p className="text-gray-700 text-sm">{event.deskripsi}</p>
                              </div>
                            )}

                            {/* Link ke artikel lengkap */}
                            {event.slug && (
                              <Link
                                href={`/artikel/${event.slug}`}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 text-sm font-medium"
                              >
                                <BookOpen className="w-4 h-4" />
                                Baca Artikel Lengkap
                              </Link>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
              <div className="flex flex-col sm:flex-row justify-between gap-3">
                <button
                  onClick={() => setDetailModalOpen(false)}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 font-medium"
                >
                  Tutup
                </button>
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setDetailModalOpen(false);
                      const formattedDate = selectedDate.split("-").reverse().join("-");
                      setFormData(prev => ({
                        ...prev,
                        tanggal_mulai: formattedDate
                      }));
                      setPengajuanModalOpen(true);
                    }}
                    className="px-6 py-2 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-lg hover:from-red-700 hover:to-orange-600 font-medium"
                  >
                    Tambah Acara di Tanggal Ini
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Pengajuan Acara */}
      {pengajuanModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-6">
          <div className="bg-white rounded-2xl w-full max-w-md">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-4 mt-3">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-2xl font-bold text-white">
                    Ajukan Acara Baru
                  </h3>
                  <p className="text-blue-100 text-sm mt-1">
                    {selectedDate ? `Tanggal: ${formatDateForDisplay(selectedDate)}` : "Isi formulir untuk mengajukan acara baru"}
                  </p>
                </div>
                <button
                  onClick={() => setPengajuanModalOpen(false)}
                  className="text-white hover:text-blue-200 text-2xl"
                >
                  &times;
                </button>
              </div>
            </div>

            {/* Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitPengajuan();
              }}
              className="p-6 space-y-2"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pura <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={formData.pura_id}
                  onChange={(e) => setFormData({ ...formData, pura_id: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Pilih Pura</option>
                  {puraList.map((pura) => (
                    <option key={pura.id} value={pura.id}>
                      {pura.nama_pura || pura.nama}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nama Upacara <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.nama_upacara}
                  onChange={(e) => setFormData({ ...formData, nama_upacara: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Contoh: Upacara Piodalan"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tanggal <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={formData.tanggal_mulai}
                  onChange={(e) => setFormData({ ...formData, tanggal_mulai: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pawukon
                  </label>
                  <input
                    type="text"
                    value={formData.pawukon}
                    onChange={(e) => setFormData({ ...formData, pawukon: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Contoh: Sinta"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Wewaran
                  </label>
                  <input
                    type="text"
                    value={formData.wewaran}
                    onChange={(e) => setFormData({ ...formData, wewaran: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Contoh: Umanis"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Deskripsi
                </label>
                <textarea
                  value={formData.deskripsi}
                  onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                  rows="3"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Deskripsi lengkap upacara..."
                />
              </div>

              <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                <p className="text-sm text-blue-700">
                  <span className="font-medium">Catatan:</span> Pengajuan akan ditinjau oleh admin terlebih dahulu sebelum ditampilkan di kalender. Semua acara akan muncul dengan warna biru.
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setPengajuanModalOpen(false)}
                  className="flex-1 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                >
                  Kirim Pengajuan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Global Styles */}
      <style jsx global>{`
        @keyframes slide-in {
          from {
            opacity: 0;
            transform: translateX(100px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}