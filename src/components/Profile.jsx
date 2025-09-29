import React, { useState } from "react";
import { Line, Doughnut } from "react-chartjs-2";
import ScorePill from "./ScorePill";
import { parseTransactions, scoreFromTransactions } from "../utils/scoring";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  ArcElement,
  Tooltip,
  Legend
);

export default function Profile({ user, onBack }) {
  const [smsList, setSmsList] = useState(user.sms);
  const [month, setMonth] = useState("2025-09"); // default month
  const [newSms, setNewSms] = useState("");

  // Filter SMS by selected month
  const filteredSms = smsList.filter((s) => s.date.startsWith(month));
  const tx = parseTransactions(filteredSms);
  const result = scoreFromTransactions(tx);

  // Chart data (cashflow trend)
  const labels = tx.map((t) => t.date);
  const amounts = tx.map((t) => (t.type === "in" ? t.amount : -t.amount));
  const chartData = {
    labels,
    datasets: [
      {
        label: "Cashflow (INR)",
        data: amounts,
        tension: 0.4,
        borderColor: "#22d3ee",
        backgroundColor: "rgba(34, 211, 238, 0.2)",
        borderWidth: 3,
        pointBackgroundColor: "#22d3ee",
      },
    ],
  };

  // Loan eligibility
  const getEligibility = (score) =>
    score >= 70
      ? "✅ Eligible for up to ₹50,000 micro-loan"
      : score >= 40
      ? "⚠️ Eligible for up to ₹20,000 loan"
      : "❌ Not eligible. Improve score to qualify.";

  // SMS Simulator
  const addSms = () => {
    if (!newSms.trim()) return;
    setSmsList([
      ...smsList,
      { date: `${month}-28`, text: newSms }, // new SMS in current month
    ]);
    setNewSms("");
  };

  // Export CSV
  const exportCSV = () => {
    const csv = tx.map((t) => `${t.date},${t.type},${t.amount}`).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${user.name}-${month}-transactions.csv`;
    a.click();
  };

  // Future prediction
  const predictNextMonth = () => {
    const totalIn = tx.filter((t) => t.type === "in").reduce((a, b) => a + b.amount, 0);
    const totalOut = tx.filter((t) => t.type === "out").reduce((a, b) => a + b.amount, 0);
    const net = totalIn - totalOut;
    return Math.max(0, Math.min(100, result.score + (net > 0 ? 5 : -5)));
  };

  // Health meter data
  const doughnutData = {
    labels: ["Score", "Remaining"],
    datasets: [
      {
        data: [result.score, 100 - result.score],
        backgroundColor: [
          result.score >= 70 ? "#10b981" : result.score >= 40 ? "#facc15" : "#ef4444",
          "#1e293b",
        ],
        borderWidth: 0,
      },
    ],
  };

  return (
    <div>
      {/* Header */}
      <div className="bg-gradient-to-r from-cyan-600 to-teal-700 p-6 rounded-2xl text-white shadow-xl mb-6">
        <button onClick={onBack} className="text-sm underline text-slate-200">
          ← Back
        </button>
        <h2 className="text-3xl font-bold mt-2">{user.name}</h2>
        <div className="text-sm opacity-90">
          {user.role} • {user.phone}
        </div>
        <div className="mt-4">
          <ScorePill score={result.score} />
          <span className="ml-2 text-xs opacity-80">Interpretable Score</span>
        </div>
      </div>

      {/* Month Selector */}
      <div className="flex gap-4 mb-6">
        {["2025-08", "2025-09", "2025-10"].map((m) => (
          <button
            key={m}
            onClick={() => setMonth(m)}
            className={`px-4 py-2 rounded-lg text-sm ${
              month === m ? "bg-cyan-600 text-white" : "bg-slate-800/70 text-slate-300"
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Cashflow Chart */}
        <div className="card md:col-span-2">
          <h3 className="font-semibold mb-2 text-white">Monthly Cashflow</h3>
          {tx.length > 0 ? (
            <Line
              data={chartData}
              options={{
                plugins: { legend: { labels: { color: "#e2e8f0" } } },
                scales: {
                  x: { ticks: { color: "#94a3b8" } },
                  y: { ticks: { color: "#94a3b8" } },
                },
              }}
            />
          ) : (
            <p className="text-slate-400 text-sm">No SMS data for this month.</p>
          )}
        </div>

        {/* Score Breakdown */}
        <div className="card">
          <h3 className="font-semibold mb-2 text-white">Why this score?</h3>
          <div className="space-y-3 text-sm text-slate-300">
            {result.explanation.map((e, i) => (
              <p key={i}>
                <strong>{e.k}:</strong> {e.v}
              </p>
            ))}
          </div>
        </div>
      </div>

      {/* Loan Eligibility */}
      <div className="mt-6 card text-slate-200">
        <h3 className="font-semibold mb-2">Loan Eligibility</h3>
        <p>{getEligibility(result.score)}</p>
      </div>

      {/* Future Prediction */}
      <div className="mt-6 card text-slate-200">
        <h3 className="font-semibold mb-2">Future Prediction (Beta)</h3>
        <p>
          📈 Projected Score Next Month:{" "}
          <span
            className={
              predictNextMonth() >= result.score
                ? "text-emerald-400"
                : "text-red-400"
            }
          >
            {predictNextMonth()}
          </span>
        </p>
      </div>

      {/* Health Meter */}
      <div className="mt-6 card">
        <h3 className="font-semibold mb-2 text-white">Financial Health Meter</h3>
        <div className="relative w-40 h-40 mx-auto">
          <Doughnut
            data={doughnutData}
            options={{
              cutout: "80%",
              plugins: { legend: { display: false } },
            }}
          />
          <div className="absolute inset-0 flex items-center justify-center text-xl font-bold text-white">
            {result.score}
          </div>
        </div>
        <p className="mt-2 text-sm text-slate-400 text-center">
          {result.score >= 70 ? "Excellent" : result.score >= 40 ? "Stable" : "Risky"}
        </p>
      </div>

      {/* SMS Inbox Simulator */}
      <div className="mt-6 card">
        <h3 className="font-semibold mb-2 text-white">SMS Inbox Simulator</h3>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Paste SMS text here..."
            className="flex-1 px-3 py-2 rounded-lg bg-slate-800/70 border border-slate-600 text-sm text-slate-200"
            value={newSms}
            onChange={(e) => setNewSms(e.target.value)}
          />
          <button
            onClick={addSms}
            className="px-4 py-2 rounded-lg bg-cyan-600 text-white"
          >
            Add
          </button>
        </div>
      </div>

      {/* Export Data */}
      <div className="mt-6 card">
        <h3 className="font-semibold mb-2 text-white">Export Data</h3>
        <button
          onClick={exportCSV}
          className="px-4 py-2 rounded-lg bg-emerald-600 text-white"
        >
          Download CSV
        </button>
      </div>

      {/* Fairness & Compliance */}
      <div className="mt-6 card text-slate-300">
        <h3 className="font-semibold mb-2 text-white">Fairness & Compliance</h3>
        <p>✔ Scores are based only on SMS cashflow patterns, not personal attributes.</p>
        <p>✔ Explainable factors provided for every score.</p>
        <p>✔ Model version: v0.1 (Demo)</p>
      </div>
    </div>
  );
}
