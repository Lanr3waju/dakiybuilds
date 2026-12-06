'use client'
import { DakiyStore } from '@/context/context'
import { useContext, useMemo } from 'react'
import addCommasToMoney from '../utils/addCommasToNos'

const categories = ['Labor', 'Material', 'Equipment', 'Subcontractor', 'Others']

export default function BudgetExpenditureChart() {
  const { budgets, expenditures, project } = useContext(DakiyStore)
  const currency = project?.currency || 'USD'

  const rows = useMemo(() => {
    const expenditureByCategory = expenditures.reduce((acc, exp) => {
      const category = exp.category
      const amount = parseFloat(exp.amount || 0)
      if (!acc[category]) acc[category] = 0
      acc[category] += amount
      return acc
    }, {})

    return categories
      .map((name) => {
        const budget = parseFloat(budgets[name] || 0)
        const spent = expenditureByCategory[name] || 0
        const percent = budget > 0 ? (spent / budget) * 100 : spent > 0 ? 100 : 0
        return { name, budget, spent, percent }
      })
      .sort((a, b) => b.percent - a.percent)
  }, [budgets, expenditures])

  const barColor = (percent) => {
    if (percent > 100) return 'bg-red-500'
    if (percent >= 75) return 'bg-safety'
    return 'bg-chalk'
  }

  return (
    <section className="rounded-lg border border-line bg-panel p-4">
      <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
        Budget Burn by Category
      </p>
      <div className="mt-4 flex flex-col gap-4">
        {rows.map(({ name, budget, spent, percent }) => (
          <div key={name}>
            <div className="flex items-baseline justify-between font-Roboto text-sm">
              <span className="text-concrete">{name}</span>
              <span className="font-Roboto text-xs tabular-nums text-steel">
                {currency} {addCommasToMoney(spent)} / {addCommasToMoney(budget)}
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-line">
              <div
                className={`h-full rounded-full transition-[width] duration-500 ${barColor(percent)}`}
                style={{ width: `${Math.min(percent, 100)}%` }}
              />
            </div>
            {percent > 100 && (
              <p className="mt-1 font-Roboto text-xs uppercase tracking-widest text-red-700">
                {Math.round(percent - 100)}% over budget
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
