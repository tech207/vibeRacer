'use client'

import {
  LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'

export default function RevenueChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 9, fill: 'rgba(232,232,240,0.3)', fontFamily: 'Space Mono' }}
          tickLine={false}
          axisLine={false}
          interval={4}
        />
        <YAxis
          tick={{ fontSize: 9, fill: 'rgba(232,232,240,0.3)', fontFamily: 'Space Mono' }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => v >= 1000 ? `$${(v / 1000).toFixed(0)}k` : `$${v}`}
          width={40}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#1A1A24',
            border: '1px solid rgba(0,255,178,0.2)',
            borderRadius: '8px',
            fontFamily: 'Space Mono',
            fontSize: '11px',
            color: '#E8E8F0',
          }}
          formatter={(v) => [`NT$${v.toLocaleString()}`, '營收']}
          labelStyle={{ color: 'rgba(232,232,240,0.4)', marginBottom: 2 }}
        />
        <Line
          type="monotone"
          dataKey="revenue"
          stroke="#00FFB2"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: '#00FFB2', strokeWidth: 0 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
