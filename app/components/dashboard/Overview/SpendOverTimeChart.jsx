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
    <section className="rounded-lg border border-line bg-panel p-4">
      <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
        Cumulative Spend Over Time
      </p>
      {chartData.length === 0 ? (
        <p className="flex h-[240px] items-center justify-center font-Roboto text-sm text-steel">
          Log an expenditure to see your spend trend here.
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={chartData} margin={{ top: 16, right: 16, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#C7510C" stopOpacity={0.32} />
                <stop offset="100%" stopColor="#C7510C" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#D7DEE7" />
            <XAxis
              dataKey="date"
              tick={{ fill: '#526176', fontSize: 11, fontFamily: 'var(--font-roboto)' }}
              axisLine={{ stroke: '#D7DEE7' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#526176', fontSize: 11, fontFamily: 'var(--font-roboto)' }}
              axisLine={{ stroke: '#D7DEE7' }}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                background: '#FFFFFF',
                border: '1px solid #D7DEE7',
                borderRadius: 8,
                fontFamily: 'var(--font-roboto)',
                fontSize: 12,
              }}
              labelStyle={{ color: '#162944' }}
              itemStyle={{ color: '#162944' }}
            />
            <Area
              type="monotone"
              dataKey="total"
              stroke="#C7510C"
              strokeWidth={2}
              fill="url(#spendFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </section>
  )
}
