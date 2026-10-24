import React, { useState } from 'react'
import { BarChart3 } from 'lucide-react'

const PALETTE = ['#254336', '#6B8F71', '#D9A467', '#F78B83', '#7A9A8B']

function ChartEmpty({ label = 'No data available yet' }) {
  return (
    <div className="w-full h-full min-h-[220px] flex flex-col items-center justify-center p-6 text-center bg-[#FAF8F2] border border-dashed border-[#E2DCCB] rounded-2xl select-none">
      <div className="w-10 h-10 rounded-full bg-[#E8E0CC]/50 text-[#6B7A70] flex items-center justify-center mb-2">
        <BarChart3 size={20} />
      </div>
      <p className="text-xs font-semibold text-[#1F2A24]">{label}</p>
      <p className="text-[11px] text-[#6B7A70] mt-0.5 max-w-xs">
        Charts update automatically as real customer orders and sales occur.
      </p>
    </div>
  )
}

export function LineChart({
  data = [],
  xKey = 'date',
  yKey = 'value',
  height = 240,
  strokeColor = '#254336',
  className = '',
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null)

  if (!data || data.length === 0 || data.every((d) => !d[yKey])) {
    return <ChartEmpty label="No sales trend data yet" />
  }

  const values = data.map((d) => Number(d[yKey]) || 0)
  const maxVal = Math.max(...values, 100)
  const minVal = 0

  const width = 500
  const chartH = 180
  const padLeft = 40
  const padRight = 20
  const padTop = 20
  const padBottom = 30

  const availW = width - padLeft - padRight
  const availH = chartH - padTop - padBottom

  const points = data.map((d, i) => {
    const x = padLeft + (i / Math.max(1, data.length - 1)) * availW
    const y = padTop + availH - ((d[yKey] - minVal) / (maxVal - minVal)) * availH
    return { x, y, data: d }
  })

  const pathD = points.reduce((acc, pt, i) => {
    return i === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`
  }, '')

  const areaD = `${pathD} L ${points[points.length - 1].x} ${padTop + availH} L ${points[0].x} ${padTop + availH} Z`

  return (
    <div className={`w-full bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-4 sm:p-5 shadow-soft ${className}`}>
      <div className="w-full relative" style={{ height }}>
        <svg viewBox={`0 0 ${width} ${chartH}`} className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id="lineAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.25" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid lines */}
          {[0, 0.5, 1].map((pct, idx) => {
            const y = padTop + availH * (1 - pct)
            const labelVal = Math.round(minVal + (maxVal - minVal) * pct)
            return (
              <g key={idx}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#E2DCCB"
                  strokeDasharray="3 3"
                />
                <text x={padLeft - 6} y={y + 3} textAnchor="end" fill="#6B7A70" fontSize="10" fontFamily="Inter">
                  ₹{labelVal}
                </text>
              </g>
            )
          })}

          {/* Area Fill */}
          <path d={areaD} fill="url(#lineAreaGrad)" />

          {/* Line Path */}
          <path d={pathD} fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Data Points */}
          {points.map((pt, i) => (
            <g key={i} className="cursor-pointer" onMouseEnter={() => setHoveredIdx(i)} onMouseLeave={() => setHoveredIdx(null)}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={hoveredIdx === i ? 6 : 4}
                fill={hoveredIdx === i ? '#6B8F71' : strokeColor}
                stroke="#FAF8F2"
                strokeWidth="2"
              />
              <text
                x={pt.x}
                y={padTop + availH + 16}
                textAnchor="middle"
                fill="#6B7A70"
                fontSize="10"
                fontFamily="Inter"
              >
                {pt.data[xKey]}
              </text>
            </g>
          ))}
        </svg>

        {/* Hover Tooltip */}
        {hoveredIdx !== null && (
          <div
            className="absolute -top-2 bg-[#254336] text-[#FAF8F2] px-2.5 py-1 rounded-xl text-[11px] font-bold shadow-lift pointer-events-none transform -translate-x-1/2"
            style={{ left: `${(points[hoveredIdx].x / width) * 100}%` }}
          >
            ₹{points[hoveredIdx].data[yKey]}
          </div>
        )}
      </div>
    </div>
  )
}

export function DonutChart({
  data = [],
  height = 240,
  centerLabel = 'Total',
  centerValue,
  className = '',
}) {
  if (!data || data.length === 0 || data.every((d) => !d.value)) {
    return <ChartEmpty label="No order breakdown yet" />
  }

  const total = data.reduce((acc, d) => acc + (Number(d.value) || 0), 0)
  const size = 160
  const strokeWidth = 24
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius

  let accumulatedPercent = 0

  return (
    <div className={`w-full bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-4 sm:p-5 shadow-soft ${className}`}>
      <div className="relative flex items-center justify-center" style={{ height: height - 60 }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="#E8E0CC"
            strokeWidth={strokeWidth}
          />
          {data.map((item, idx) => {
            const val = Number(item.value) || 0
            const percent = total > 0 ? val / total : 0
            const strokeDashoffset = circumference * (1 - percent)
            const rotation = accumulatedPercent * 360
            accumulatedPercent += percent

            return (
              <circle
                key={item.name}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke={PALETTE[idx % PALETTE.length]}
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                transform={`rotate(${rotation} ${size / 2} ${size / 2})`}
              />
            )
          })}
        </svg>

        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
          <span className="text-[10px] font-bold text-[#6B7A70] uppercase tracking-wider">
            {centerLabel}
          </span>
          <span className="text-xl font-bold font-serif text-[#1F2A24]">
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
              {total > 0 ? Math.round(((Number(entry.value) || 0) / total) * 100) : 0}%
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

  const values = data.map((d) => Number(d[yKey]) || 0)
  const maxVal = Math.max(...values, 10)
  const width = 450
  const chartH = 180
  const padLeft = 35
  const padRight = 15
  const padTop = 15
  const padBottom = 25

  const availW = width - padLeft - padRight
  const availH = chartH - padTop - padBottom
  const barWidth = Math.min(36, Math.max(16, (availW / data.length) * 0.6))

  return (
    <div className={`w-full bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-4 sm:p-5 shadow-soft ${className}`}>
      <div className="w-full relative" style={{ height }}>
        <svg viewBox={`0 0 ${width} ${chartH}`} className="w-full h-full">
          {/* Horizontal lines */}
          {[0, 0.5, 1].map((pct, idx) => {
            const y = padTop + availH * (1 - pct)
            return (
              <line
                key={idx}
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#E2DCCB"
                strokeDasharray="3 3"
              />
            )
          })}

          {/* Bars */}
          {data.map((d, i) => {
            const val = Number(d[yKey]) || 0
            const bH = (val / maxVal) * availH
            const x = padLeft + (i / data.length) * availW + (availW / data.length - barWidth) / 2
            const y = padTop + availH - bH

            return (
              <g key={i}>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={bH}
                  rx="4"
                  fill={barColor}
                  className="hover:opacity-80 transition-opacity cursor-pointer"
                />
                <text
                  x={x + barWidth / 2}
                  y={padTop + availH + 15}
                  textAnchor="middle"
                  fill="#6B7A70"
                  fontSize="10"
                  fontFamily="Inter"
                >
                  {d[xKey]}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}

export default LineChart
