'use client'
import { useContext, useMemo } from 'react'
import { DakiyStore } from '@/context/context'
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const COLORS = ['#FF6A13', '#4FC3E0', '#5B6B7F', '#EDEAE3', '#161E2E']

export default function BudgetAllocationChart() {
  const { budgets } = useContext(DakiyStore)

  const chartData = useMemo(() => {
    const categories = ['Labor', 'Material', 'Equipment', 'Subcontractor', 'Others']
    return categories
      .map((name) => ({ name, value: parseFloat(budgets[name] || 0) }))
      .filter((entry) => entry.value > 0)
  }, [budgets])

  return (
    <section className="rounded-sm border border-line bg-panel p-4">
      <p className="font-Mono text-xs uppercase tracking-widest text-chalk">
        Budget Allocation
      </p>
      {chartData.length === 0 ? (
        <p className="flex h-[240px] items-center justify-center font-Plex text-sm text-steel">
          Set up your project budget to see the breakdown here.
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={2}
            >
              {chartData.map((entry, index) => (
                <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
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
            <Legend
              wrapperStyle={{ fontFamily: 'var(--font-mono-plex)', fontSize: 11, color: '#5B6B7F' }}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </section>
  )
}
