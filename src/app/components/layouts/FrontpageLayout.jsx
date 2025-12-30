"use client";
import Navbar from "../ui/navbar/Navbar";

export default function FrontpageLayout({ children }) {
  return (
    <div className="min-h-screen w-full bg-transparent">
      {/* NAVBAR */}
      <Navbar />

      {/* MAIN CONTENT */}
      <div className="">{children}</div>
    </div>
  );
}
