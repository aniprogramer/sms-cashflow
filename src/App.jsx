import React, { useEffect, useState } from "react";
import usersData from "./data/users.json";
import Dashboard from "./components/Dashboard";
import Profile from "./components/Profile";
import { parseTransactions, scoreFromTransactions } from "./utils/scoring";

export default function App() {
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const enriched = usersData.map((u) => {
      const tx = parseTransactions(u.sms);
      const { score } = scoreFromTransactions(tx);
      let label = score >= 70 ? "Good" : score >= 40 ? "Medium" : "Low";
      return { ...u, meta: { score, label } };
    });
    setUsers(enriched);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 p-6">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">SMS Cashflow Scoring</h1>
            <div className="text-sm text-slate-500">
              Explainable, inclusive lending demo
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-slate-600">Demo Mode</div>
            <div className="px-3 py-1 rounded-lg bg-black shadow-sm text-sm">
              v0.1
            </div>
          </div>
        </header>

        <main className="p-6 rounded-2xl bg-slate-900">
          {!selected ? (
            <Dashboard users={users} onSelect={(u) => setSelected(u)} />
          ) : (
            <Profile user={selected} onBack={() => setSelected(null)} />
          )}
        </main>
      </div>
    </div>
  );
}
