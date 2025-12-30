"use client";

export default function DebugInfo({ data, title = "Debug Info" }) {
  if (process.env.NODE_ENV === 'production') return null;

  return (
    <div className="mt-8 p-4 bg-gray-100 rounded-lg border border-gray-300">
      <h3 className="font-bold text-lg mb-2">{title}</h3>
      <pre className="text-sm overflow-auto max-h-60">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
}