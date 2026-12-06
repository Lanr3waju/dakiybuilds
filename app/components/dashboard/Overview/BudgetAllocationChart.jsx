'use client'
import { useContext, useMemo } from 'react'
import { DakiyStore } from '@/context/context'
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const COLORS = ['#C7510C', '#0E5A87', '#526176', '#16704A', '#112B49']

export default function BudgetAllocationChart() {
  const { budgets } = useContext(DakiyStore)

  const chartData = useMemo(() => {
    const categories = ['Labor', 'Material', 'Equipment', 'Subcontractor', 'Others']
    return categories
      .map((name) => ({ name, value: parseFloat(budgets[name] || 0) }))
      .filter((entry) => entry.value > 0)
  }, [budgets])

  return (
    <section className="rounded-lg border border-line bg-panel p-4">
      <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
        Budget Allocation
      </p>
      {chartData.length === 0 ? (
        <p className="flex h-[240px] items-center justify-center font-Roboto text-sm text-steel">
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
                background: '#FFFFFF',
                border: '1px solid #D7DEE7',
                borderRadius: 8,
                fontFamily: 'var(--font-roboto)',
                fontSize: 12,
              }}
              labelStyle={{ color: '#162944' }}
              itemStyle={{ color: '#162944' }}
            />
            <Legend
              wrapperStyle={{ fontFamily: 'var(--font-roboto)', fontSize: 11, color: '#526176' }}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </section>
  )
}
