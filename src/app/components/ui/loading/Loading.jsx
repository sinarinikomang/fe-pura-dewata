"use client";

export default function LoadingScreen() {
  return (
    <div className="w-full h-screen flex flex-col items-center justify-center bg-white text-white">
      {/* Spinner */}
      <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />

      {/* Text */}
      <p className="mt-6 text-lg tracking-wide text-orange-400">
        Memuat konten...
      </p>
    </div>
  );
}
