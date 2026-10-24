import React from 'react'
import {
  ResponsiveContainer,
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  BarChart as RechartsBarChart,
  Bar,
} from 'recharts'
import { BarChart3 } from 'lucide-react'

const PALETTE = ['#254336', '#6B8F71', '#D9A467', '#F78B83', '#E8E0CC']

function ChartEmpty({ label = 'No data available yet' }) {
  return (
    <div className="w-full h-full min-h-[220px] flex flex-col items-center justify-center p-6 text-center bg-[#FAF8F2] border border-dashed border-[#E2DCCB] rounded-2xl select-none">
      <div className="w-10 h-10 rounded-full bg-[#E8E0CC]/50 text-[#6B7A70] flex items-center justify-center mb-2">
        <BarChart3 size={20} />
      </div>
      <p className="text-xs font-semibold text-[#1F2A24]">{label}</p>
      <p className="text-[11px] text-[#6B7A70] mt-0.5 max-w-xs">
        Charts update automatically as orders and sales occur.
      </p>
    </div>
  )
}

export function LineChart({
  data = [],
  xKey = 'date',
  yKey = 'value',
  height = 280,
  strokeColor = '#254336',
  className = '',
}) {
  if (!data || data.length === 0) {
    return <ChartEmpty label="No sales trend data yet" />
  }

  return (
    <div className={`w-full bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-4 sm:p-5 shadow-soft ${className}`}>
      <ResponsiveContainer width="100%" height={height}>
        <RechartsLineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2DCCB" vertical={false} />
          <XAxis
            dataKey={xKey}
            tick={{ fill: '#6B7A70', fontSize: 11 }}
            axisLine={{ stroke: '#E2DCCB' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#6B7A70', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#FAF8F2',
              borderColor: '#E2DCCB',
              borderRadius: '12px',
              boxShadow: '0 4px 14px rgba(37,67,54,0.1)',
              fontSize: '12px',
              fontFamily: 'Inter',
            }}
          />
          <Line
            type="monotone"
            dataKey={yKey}
            stroke={strokeColor}
            strokeWidth={2.5}
            dot={{ fill: strokeColor, r: 3 }}
            activeDot={{ r: 6, fill: '#6B8F71' }}
          />
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  )
}

export function DonutChart({
  data = [], // [{ name: 'Delivered', value: 40 }]
  height = 240,
  centerLabel = 'Total',
  centerValue,
  className = '',
}) {
  if (!data || data.length === 0 || data.every((d) => !d.value)) {
    return <ChartEmpty label="No order breakdown yet" />
  }

  const total = data.reduce((acc, d) => acc + (Number(d.value) || 0), 0)

  return (
    <div className={`w-full bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-4 sm:p-5 shadow-soft ${className}`}>
      <div className="relative" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <RechartsPieChart>
            <Pie
              data={data}
              innerRadius="65%"
              outerRadius="85%"
              paddingAngle={4}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#FAF8F2',
                borderColor: '#E2DCCB',
                borderRadius: '12px',
                fontSize: '12px',
              }}
            />
          </RechartsPieChart>
        </ResponsiveContainer>

        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[11px] font-bold text-[#6B7A70] uppercase tracking-wider">
            {centerLabel}
          </span>
          <span className="text-xl sm:text-2xl font-bold font-serif text-[#1F2A24]">
            {centerValue !== undefined ? centerValue : total}
          </span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-3 border-t border-[#E2DCCB]/60 mt-2 text-xs">
        {data.map((entry, index) => (
          <div key={entry.name} className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: PALETTE[index % PALETTE.length] }}
            />
            <span className="text-[#6B7A70] font-medium">{entry.name}</span>
            <span className="font-bold text-[#1F2A24]">
              {total > 0 ? Math.round((entry.value / total) * 100) : 0}%
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function BarChart({
  data = [],
  xKey = 'name',
  yKey = 'value',
  height = 240,
  barColor = '#254336',
  className = '',
}) {
  if (!data || data.length === 0) {
    return <ChartEmpty label="No comparative data yet" />
  }

  return (
    <div className={`w-full bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-4 sm:p-5 shadow-soft ${className}`}>
      <ResponsiveContainer width="100%" height={height}>
        <RechartsBarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2DCCB" vertical={false} />
          <XAxis
            dataKey={xKey}
            tick={{ fill: '#6B7A70', fontSize: 11 }}
            axisLine={{ stroke: '#E2DCCB' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#6B7A70', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#FAF8F2',
              borderColor: '#E2DCCB',
              borderRadius: '12px',
              fontSize: '12px',
            }}
          />
          <Bar dataKey={yKey} fill={barColor} radius={[6, 6, 0, 0]} />
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default LineChart
