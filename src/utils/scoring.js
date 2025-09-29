export function parseTransactions(smsList) {
  const tx = smsList.map(s => {
    const amountMatch =
      s.text.match(/INR\\s?([0-9,]+)/i) || s.text.match(/(\\d{3,6})/)
    const amount = amountMatch
      ? Number(String(amountMatch[1]).replace(/,/g, ''))
      : 0
    const lower = s.text.toLowerCase()
    const type = lower.includes('received') || lower.includes('deposit')
      ? 'in'
      : lower.includes('withdrawal') ||
        lower.includes('withdraw') ||
        lower.includes('paid') ||
        lower.includes('sent')
      ? 'out'
      : 'other'
    return { date: s.date, amount, type, raw: s.text }
  })
  return tx
}

export function scoreFromTransactions(tx) {
  const inflows = tx.filter(t => t.type === 'in').map(t => t.amount)
  const outflows = tx.filter(t => t.type === 'out').map(t => t.amount)
  const totalIn = inflows.reduce((a, b) => a + b, 0)
  const totalOut = outflows.reduce((a, b) => a + b, 0)
  const freq = tx.length
  const avgIn = inflows.length ? totalIn / inflows.length : 0
  const volatility = tx.length
    ? Math.max(...tx.map(t => t.amount)) - Math.min(...tx.map(t => t.amount))
    : 0

  const f_consistency = Math.min(1, inflows.length / 4)
  const f_surplus =
    totalIn === 0 ? 0 : Math.max(0, (totalIn - totalOut) / Math.max(1, totalIn))
  const f_frequency = Math.min(1, freq / 6)
  const f_volatility = 1 - Math.tanh(volatility / 10000)

  const score = Math.round(
    (0.4 * f_consistency +
      0.35 * f_surplus +
      0.15 * f_frequency +
      0.1 * f_volatility) *
      100
  )

  const explanation = []
  explanation.push({ k: 'Total Inflows', v: totalIn })
  explanation.push({ k: 'Total Outflows', v: totalOut })
  explanation.push({ k: 'Transaction Frequency', v: freq })
  explanation.push({ k: 'Avg Inflow per credit', v: Math.round(avgIn) })
  explanation.push({ k: 'Volatility', v: Math.round(volatility) })

  return {
    score,
    factors: { f_consistency, f_surplus, f_frequency, f_volatility },
    explanation,
  }
}
