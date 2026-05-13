'use client'

import {
  PieChart, Pie, Cell,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts'

export default function OrderStatusPie({ data }) {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-[220px]">
        <p className="font-space text-xs text-[#E8E8F0]/25">暫無資料</p>
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="45%"
          innerRadius={52}
          outerRadius={78}
          paddingAngle={3}
          dataKey="value"
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: '#1A1A24',
            border: '1px solid rgba(0,255,178,0.2)',
            borderRadius: '8px',
            fontFamily: 'Space Mono',
            fontSize: '11px',
            color: '#E8E8F0',
          }}
          formatter={(v, name) => [v, name]}
        />
        <Legend
          iconType="circle"
          iconSize={6}
          formatter={(value) => (
            <span style={{ fontSize: '9px', fontFamily: 'Space Mono', color: 'rgba(232,232,240,0.45)' }}>
              {value}
            </span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
