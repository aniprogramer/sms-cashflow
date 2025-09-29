import React from "react";

export default function SummaryCard({ title, value, color }) {
  const textColor =
    color === "emerald"
      ? "text-emerald-400"
      : color === "yellow"
      ? "text-yellow-400"
      : color === "red"
      ? "text-red-400"
      : "text-white";

  return (
    <div className="card text-center">
      <p className="text-xs text-slate-400">{title}</p>
      <p className={`text-xl font-bold ${textColor}`}>{value}</p>
    </div>
  );
}
