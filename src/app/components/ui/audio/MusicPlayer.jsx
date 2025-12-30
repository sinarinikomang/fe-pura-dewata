"use client";
import { useEffect, useRef, useState } from "react";

export default function MusicPlayer() {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoPlayed, setAutoPlayed] = useState(false);

  // ▶ AUTO PLAY ketika user scroll sedikit saja
  useEffect(() => {
    const triggerAutoPlay = () => {
      if (!autoPlayed && audioRef.current) {
        audioRef.current.volume = 0.5;

        audioRef.current.play()
          .then(() => {
            setIsPlaying(true);
            setAutoPlayed(true);
          })
          .catch(() => {});
      }
    };

    window.addEventListener("scroll", triggerAutoPlay, { once: true });
    return () => window.removeEventListener("scroll", triggerAutoPlay);
  }, [autoPlayed]);

  // ▶ PLAY / PAUSE INSTANT tanpa delay
  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      // **Pause langsung tanpa delay**
      audioRef.current.pause();
      audioRef.current.currentTime = 0; // reset ke awal
      setIsPlaying(false);
    } else {
      audioRef.current.volume = 0.5;
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  return (
    <div>
      {/* AUDIO */}
      <audio ref={audioRef} src="/music/background_music.mp3" loop />

      {/* TOMBOL POJOK KANAN BAWAH */}
      <button
        onClick={togglePlay}
        className="
          fixed bottom-5 right-5 z-50
          bg-orange-500 hover:bg-orange-600
          text-white px-4 py-2 rounded-full
          shadow-lg transition-all
        "
      >
        {isPlaying ? "Pause" : "Play"}
      </button>
    </div>
  );
}
