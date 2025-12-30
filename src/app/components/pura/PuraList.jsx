'use client';

import { useEffect } from "react";
import usePuraStore from "../../store/puraStore";
import PuraCard from "./PuraCard";

export default function PuraList() {
  const { getPuraUntukHalaman } = usePuraStore();
  const puraUntukHalaman = getPuraUntukHalaman();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-8">
      {puraUntukHalaman.map((pura) => (
        <PuraCard key={pura.id} pura={pura} />
      ))}
    </div>
  );
}