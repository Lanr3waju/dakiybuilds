import addCommasToMoney from '../utils/addCommasToNos'
import { deleteResource } from './supabaseTables'

const SECTIONS = ['Materials', 'Tools', 'Others']

function ResourceTable({ title, resources, onDelete, showRate }) {
  return (
    <div className="mt-4">
      <p className="font-Mono text-xs uppercase tracking-widest text-chalk">
        {title} {resources.length > 0 && `(${resources.length})`}
      </p>
      <div className="mt-2 overflow-x-auto rounded-sm border border-line">
        <table className="table w-full">
          <thead>
            <tr className="border-b border-line bg-panel font-Mono text-[10px] uppercase tracking-widest text-steel">
              <th className="p-3 text-left font-normal">Name</th>
              <th className="p-3 text-left font-normal">Quantity</th>
              <th className="p-3 text-left font-normal">Unit</th>
              {showRate && <th className="p-3 text-left font-normal">Rate</th>}
              {showRate && <th className="p-3 text-left font-normal">Cost</th>}
              <th className="p-3 text-left font-normal">Added by</th>
              <th className="p-3 text-left font-normal">Added on</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody className="bg-panel">
            {resources.length === 0 ? (
              <tr>
                <td colSpan={showRate ? 8 : 6} className="p-6 text-center font-Plex text-sm text-steel">
                  Nothing added here yet.
                </td>
              </tr>
            ) : (
              resources.map(
                ({ id, name, quantity, unit, rate, cost, added_by_name, created_at }) => (
                  <tr key={id} className="border-b border-line last:border-b-0">
                    <td className="p-3 font-Plex text-sm capitalize text-concrete">{name}</td>
                    <td className="p-3 font-Mono text-sm tabular-nums text-concrete">{quantity}</td>
                    <td className="p-3 font-Plex text-sm text-steel">{unit || '—'}</td>
                    {showRate && <td className="p-3 font-Mono text-sm tabular-nums text-steel">{addCommasToMoney(rate)}</td>}
                    {showRate && <td className="p-3 font-Mono text-sm tabular-nums text-steel">{addCommasToMoney(cost)}</td>}
                    <td className="p-3 font-Plex text-sm text-steel">{added_by_name || '—'}</td>
                    <td className="p-3 font-Mono text-[10px] uppercase tracking-widest text-steel">
                      {created_at ? new Date(created_at).toLocaleString() : '—'}
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => onDelete(id)}
                        className="rounded-sm border border-line px-2 py-1 font-Mono text-[10px] uppercase tracking-widest text-steel transition-colors hover:border-red-500 hover:text-red-400"
                      >
                        remove
                      </button>
                    </td>
                  </tr>
                )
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

  return (
    <section className="mt-2">
      {SECTIONS.map((section) => (
        <ResourceTable
          key={section}
          title={section}
          resources={resources.filter((r) => r.resource_group === section)}
          onDelete={handleDelete}
          showRate={section !== 'Materials'}
        />
      ))}
    </section>
  )
}

export default Resources
