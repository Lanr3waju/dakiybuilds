'use client'
import { useContext, useMemo } from 'react'
import { DakiyStore } from '@/context/context'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

export default function SpendOverTimeChart() {
  const { expenditures } = useContext(DakiyStore)

  const chartData = useMemo(() => {
    if (!expenditures || expenditures.length === 0) return []

    const sorted = [...expenditures].sort(
      (a, b) => new Date(a.created_at) - new Date(b.created_at)
    )

    let running = 0
    return sorted.map((exp) => {
      running += parseFloat(exp.amount || 0)
      return {
        date: new Date(exp.created_at).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
        }),
        total: running,
      }
    })
  }, [expenditures])

  return (
    <section className="rounded-sm border border-line bg-panel p-4">
      <p className="font-Mono text-xs uppercase tracking-widest text-chalk">
        Cumulative Spend Over Time
      </p>
      {chartData.length === 0 ? (
        <p className="flex h-[240px] items-center justify-center font-Plex text-sm text-steel">
          Log an expenditure to see your spend trend here.
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={chartData} margin={{ top: 16, right: 16, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FF6A13" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#FF6A13" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#2A3648" />
            <XAxis
              dataKey="date"
              tick={{ fill: '#5B6B7F', fontSize: 11, fontFamily: 'var(--font-mono-plex)' }}
              axisLine={{ stroke: '#2A3648' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#5B6B7F', fontSize: 11, fontFamily: 'var(--font-mono-plex)' }}
              axisLine={{ stroke: '#2A3648' }}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                background: '#161E2E',
                border: '1px solid #2A3648',
                fontFamily: 'var(--font-plex)',
                fontSize: 12,
              }}
              labelStyle={{ color: '#EDEAE3' }}
              itemStyle={{ color: '#EDEAE3' }}
            />
            <Area
              type="monotone"
              dataKey="total"
              stroke="#FF6A13"
              strokeWidth={2}
              fill="url(#spendFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </section>
  )
}
