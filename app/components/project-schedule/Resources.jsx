import addCommasToMoney from '../utils/addCommasToNos'
import { deleteResource, endRental } from './supabaseTables'

const SECTIONS = ['Materials', 'Tools', 'Others']

// The is_active flag only flips to false when someone clicks "End
// rental", or once an hour when the billing job syncs it - it doesn't
// update the instant an end date passes. Deriving the display status
// from the date too means it's correct immediately, not just after
// the next hourly run.
function isCurrentlyActive(is_active, rental_end_date) {
  if (!is_active) return false
  if (!rental_end_date) return true
  return new Date(rental_end_date) >= new Date(new Date().toDateString())
}

function ResourceTable({ title, resources, onDelete, onEndRental, showRate }) {
  return (
    <div className="mt-4">
      <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
        {title} {resources.length > 0 && `(${resources.length})`}
      </p>
      <div className="mt-2 overflow-x-auto rounded-lg border border-line">
        <table className="table w-full">
          <thead>
            <tr className="border-b border-line bg-panel font-Roboto text-xs uppercase tracking-widest text-steel">
              <th className="p-3 text-left font-normal">Name</th>
              <th className="p-3 text-left font-normal">Quantity</th>
              <th className="p-3 text-left font-normal">Unit</th>
              {showRate && <th className="p-3 text-left font-normal">Rate</th>}
              {showRate && <th className="p-3 text-left font-normal">Billing</th>}
              <th className="p-3 text-left font-normal">Added by</th>
              <th className="p-3 text-left font-normal">Added on</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody className="bg-panel">
            {resources.length === 0 ? (
              <tr>
                <td colSpan={showRate ? 8 : 6} className="p-6 text-center font-Roboto text-sm text-steel">
                  Nothing added here yet.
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
                    <tr key={id} className="border-b border-line last:border-b-0">
                      <td className="p-3 font-Roboto text-sm capitalize text-concrete">{name}</td>
                      <td className="p-3 font-Roboto text-sm tabular-nums text-concrete">{quantity}</td>
                      <td className="p-3 font-Roboto text-sm text-steel">{unit || '—'}</td>
                      {showRate && (
                        <td className="p-3 font-Roboto text-sm tabular-nums text-steel">
                          {addCommasToMoney(rate)}
                          {rate_period && <span className="text-xs text-steel">/{rate_period.toLowerCase()}</span>}
                        </td>
                      )}
                      {showRate && (
                        <td className="p-3">
                          {rate_period ? (
                            <div>
                              <span
                                className={`rounded-lg px-2 py-1 font-Roboto text-xs uppercase tracking-widest ${
                                  active ? 'bg-chalk/10 text-chalk' : 'bg-line text-steel'
                                }`}
                              >
                                {active ? 'Active rental' : 'Ended'}
                              </span>
                              <p className="mt-1 font-Roboto text-xs text-steel">
                                from {rental_start_date}
                                {rental_end_date ? ` to ${rental_end_date}` : ''}
                              </p>
                              {active && (
                                <button
                                  onClick={() => onEndRental(id)}
                                  className="mt-1 rounded-lg border border-line px-2 py-1 font-Roboto text-xs uppercase tracking-widest text-steel hover:border-safety hover:text-safety"
                                >
                                  End rental
                                </button>
                              )}
                            </div>
                          ) : (
                            <span className="font-Roboto text-xs tabular-nums text-steel">
                              {addCommasToMoney(cost)}
                            </span>
                          )}
                        </td>
                      )}
                      <td className="p-3 font-Roboto text-sm text-steel">{added_by_name || '—'}</td>
                      <td className="p-3 font-Roboto text-xs uppercase tracking-widest text-steel">
                        {created_at ? new Date(created_at).toLocaleString() : '—'}
                      </td>
                      <td className="p-3">
                        <button
                          onClick={() => onDelete(id)}
                          className="rounded-lg border border-line px-2 py-1 font-Roboto text-xs uppercase tracking-widest text-steel transition-colors hover:border-red-500 hover:text-red-700"
                        >
                          remove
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
  const handleDelete = async (id) => {
    const { success } = await deleteResource(id)
    if (success) {
      setResources(resources.filter((resource) => resource.id !== id))
    }
  }

  const handleEndRental = async (id) => {
    const { data } = await endRental(id)
    if (data) {
      setResources(resources.map((r) => (r.id === id ? data : r)))
    }
  }

  return (
    <section className="mt-2">
      {SECTIONS.map((section) => (
        <ResourceTable
          key={section}
          title={section}
          resources={resources.filter((r) => r.resource_group === section)}
          onDelete={handleDelete}
          onEndRental={handleEndRental}
          showRate={section !== 'Materials'}
        />
      ))}
    </section>
  )
}

export default Resources
