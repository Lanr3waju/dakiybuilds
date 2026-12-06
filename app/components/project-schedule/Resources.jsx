import { useContext } from 'react'
import addCommasToMoney from '../utils/addCommasToNos'
import { deleteResource, endRental } from './supabaseTables'
import { DakiyStore } from '@/context/context'

const SECTIONS = [
  { key: 'Materials', label: 'Delivered Materials Consignments', empty: 'No material deliveries logged yet.' },
  { key: 'Tools', label: 'Plant & Heavy Equipment on Site', empty: 'No plant or machinery registered on site.' },
  { key: 'Others', label: 'Consumables & Site Sundries', empty: 'No site consumables recorded yet.' },
]

function isCurrentlyActive(is_active, rental_end_date) {
  if (!is_active) return false
  if (!rental_end_date) return true
  return new Date(rental_end_date) >= new Date(new Date().toDateString())
}

function ResourceTable({ section, resources, onDelete, onEndRental, showRate }) {
  return (
    <div className="mt-6">
      <div className="flex items-center justify-between">
        <p className="font-Jakarta text-xs font-semibold uppercase tracking-[0.15em] text-chalk">
          {section.label} {resources.length > 0 && <span className="text-steel">({resources.length})</span>}
        </p>
      </div>

      <div className="mt-2.5 overflow-x-auto rounded-xl border border-line bg-panel shadow-sm">
        <table className="table w-full">
          <thead>
            <tr className="border-b border-line bg-canvas/60 font-Jakarta text-[11px] font-semibold uppercase tracking-wider text-steel">
              <th className="p-3 text-left">Item / Specification</th>
              <th className="p-3 text-left">Delivered Qty</th>
              <th className="p-3 text-left">Unit</th>
              {showRate && <th className="p-3 text-left">Hire Rate</th>}
              {showRate && <th className="p-3 text-left">Operational Status</th>}
              <th className="p-3 text-left">Received By</th>
              <th className="p-3 text-left">Log Date</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {resources.length === 0 ? (
              <tr>
                <td colSpan={showRate ? 8 : 6} className="p-6 text-center font-Jakarta text-sm text-steel">
                  {section.empty}
                </td>
              </tr>
            ) : (
              resources.map(
                ({
                  id,
                  name,
                  quantity,
                  unit,
                  rate,
                  cost,
                  added_by_name,
                  created_at,
                  rate_period,
                  rental_start_date,
                  rental_end_date,
                  is_active,
                }) => {
                  const active = isCurrentlyActive(is_active, rental_end_date)
                  return (
                    <tr key={id} className="transition-colors hover:bg-canvas/50">
                      <td className="p-3 font-Jakarta text-sm font-medium capitalize text-concrete">
                        {name}
                      </td>
                      <td className="p-3 font-Jakarta text-sm font-semibold tabular-nums text-concrete">
                        {quantity}
                      </td>
                      <td className="p-3 font-Jakarta text-xs font-medium text-steel">
                        <span className="rounded border border-line/60 bg-canvas px-1.5 py-0.5">
                          {unit || '—'}
                        </span>
                      </td>
                      {showRate && (
                        <td className="p-3 font-Jakarta text-sm tabular-nums text-concrete">
                          {rate ? addCommasToMoney(rate) : '—'}
                          {rate_period && <span className="text-xs text-steel">/{rate_period.toLowerCase()}</span>}
                        </td>
                      )}
                      {showRate && (
                        <td className="p-3">
                          {rate_period ? (
                            <div>
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-Jakarta text-[10px] font-bold uppercase tracking-wider ${
                                  active
                                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                    : 'bg-line text-steel'
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    active ? 'bg-emerald-500' : 'bg-steel'
                                  }`}
                                />
                                {active ? 'Active on Site' : 'Off-Hired / Ended'}
                              </span>
                              <p className="mt-1 font-Jakarta text-[11px] text-steel">
                                {rental_start_date}
                                {rental_end_date ? ` to ${rental_end_date}` : ''}
                              </p>
                              {active && (
                                <button
                                  onClick={() => onEndRental(id)}
                                  className="mt-1 rounded-md border border-line bg-canvas px-2 py-0.5 font-Jakarta text-[10px] font-semibold uppercase tracking-wider text-steel transition-colors hover:border-safety hover:text-safety"
                                >
                                  Off-Hire Plant
                                </button>
                              )}
                            </div>
                          ) : (
                            <span className="font-Jakarta text-xs tabular-nums text-steel">
                              {cost ? addCommasToMoney(cost) : '—'}
                            </span>
                          )}
                        </td>
                      )}
                      <td className="p-3 font-Jakarta text-sm text-steel">{added_by_name || '—'}</td>
                      <td className="p-3 font-Jakarta text-xs tabular-nums text-steel">
                        {created_at ? new Date(created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => onDelete(id)}
                          className="rounded-lg border border-line px-2.5 py-1 font-Jakarta text-xs text-steel transition-colors hover:border-red-400 hover:bg-red-500/10 hover:text-red-500"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  )
                }
              )
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Resources({ resources, setResources }) {
  const { isDemo } = useContext(DakiyStore)

  const handleDelete = async (id) => {
    if (isDemo) {
      window.dispatchEvent(
        new CustomEvent('dakiy-demo-guard', {
          detail: {
            action: 'remove a resource record',
            trigger: 'mutation',
          },
        })
      )
      return
    }

    if (!confirm('Are you sure you want to remove this site record?')) return
    const { success } = await deleteResource(id)
    if (success) {
      setResources(resources.filter((resource) => resource.id !== id))
    }
  }

  const handleEndRental = async (id) => {
    if (isDemo) {
      window.dispatchEvent(
        new CustomEvent('dakiy-demo-guard', {
          detail: {
            action: 'off-hire equipment',
            trigger: 'mutation',
          },
        })
      )
      return
    }

    const { data } = await endRental(id)
    if (data) {
      setResources(resources.map((r) => (r.id === id ? data : r)))
    }
  }

  return (
    <section className="mt-3">
      {SECTIONS.map((sec) => (
        <ResourceTable
          key={sec.key}
          section={sec}
          resources={resources.filter((r) => r.resource_group === sec.key)}
          onDelete={handleDelete}
          onEndRental={handleEndRental}
          showRate={sec.key !== 'Materials'}
        />
      ))}
    </section>
  )
}

export default Resources
