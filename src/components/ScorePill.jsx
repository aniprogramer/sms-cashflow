// src/components/ScorePill.jsx
import React from 'react'

export default function ScorePill({ score }) {
  const gradient =
    score >= 70
      ? 'from-green-400 to-emerald-500 shadow-emerald-500/40'
      : score >= 40
      ? 'from-yellow-400 to-orange-500 shadow-yellow-500/40'
      : 'from-red-500 to-pink-600 shadow-pink-500/40'

  return (
    <div
      className={`text-white text-sm font-bold px-4 py-1 rounded-full bg-gradient-to-r ${gradient} shadow-lg`}
    >
      {score}
    </div>
  )
}
