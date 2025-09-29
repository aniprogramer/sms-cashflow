import React, { useState, useMemo } from "react";
import ScorePill from "./ScorePill";
import SummaryCard from "./SummaryCard";

export default function Dashboard({ users, onSelect }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");

  const getPersona = (score) => {
    if (score >= 70) return "🛡️";
    if (score >= 40) return "⚖️";
    return "🚨";
  };

  const filteredUsers = users.filter((u) => {
    const matchesName = u.name.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === "All" || u.meta.label === filter;
    return matchesName && matchesFilter;
  });

  const summary = useMemo(() => {
    const total = users.length;
    const avg = Math.round(
      users.reduce((sum, u) => sum + (u.meta?.score || 0), 0) / total
    );
    const good = users.filter((u) => u.meta.label === "Good").length;
    const medium = users.filter((u) => u.meta.label === "Medium").length;
    const low = users.filter((u) => u.meta.label === "Low").length;
    return { avg, good, medium, low, total };
  }, [users]);

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold gradient-text">Dashboard</h2>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard title="Avg Score" value={summary.avg} />
        <SummaryCard title="Good" value={`${summary.good}`} color="emerald" />
        <SummaryCard
          title="Medium"
          value={`${summary.medium}`}
          color="yellow"
        />
        <SummaryCard title="Low" value={`${summary.low}`} color="red" />
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col md:flex-row gap-4 items-center">
        <input
          type="text"
          placeholder="Search users..."
          className="flex-1 px-3 py-2 rounded-lg bg-slate-800/70 border border-slate-600 text-sm text-slate-200"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="relative">
          <select
            className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-600 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 appearance-none w-40"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="Good">Good</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          {/* Custom Arrow */}
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
            ▼
          </span>
        </div>
      </div>

      {/* User Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filteredUsers.map((u) => (
          <div
            key={u.id}
            className="card hover:scale-105 hover:border-cyan-400/50 transition cursor-pointer"
            onClick={() => onSelect(u)}
          >
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{getPersona(u.meta.score)}</span>
                <div>
                  <div className="text-lg font-semibold text-white">
                    {u.name}
                  </div>
                  <div className="text-xs text-slate-400">{u.role}</div>
                </div>
              </div>
              <div className="text-right">
                <ScorePill score={u.meta.score} />
                <div className="text-xs mt-1 text-slate-400">
                  {u.meta.label}
                </div>
              </div>
            </div>
            <div className="mt-2 text-xs text-slate-400">
              {u.sms.length} SMS / alerts
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
