import addCommasToMoney from '../utils/addCommasToNos'
import { deleteResource } from './supabaseTables'

const SECTIONS = ['Materials', 'Tools', 'Others']

function ResourceTable({ title, resources, onDelete, showRate }) {
  return (
    <div className="mt-5">
      <h3 className="font-Poppins text-sm font-semibold uppercase text-primary-content/75">
        {title} {resources.length > 0 && `(${resources.length})`}
      </h3>
      <div className="overflow-x-auto font-Roboto">
        <table className="table table-zebra table-sm">
          <thead className="bg-primary-content text-neutral-content">
            <tr>
              <th>Name</th>
              <th>Quantity</th>
              <th>Unit</th>
              {showRate && <th>Rate (₦)</th>}
              {showRate && <th>Cost</th>}
              <th>Added by</th>
              <th>Added on</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {resources.length === 0 ? (
              <tr>
                <td colSpan={showRate ? 8 : 6} className="text-center opacity-60">
                  Nothing added here yet.
                </td>
              </tr>
            ) : (
              resources.map(
                ({ id, name, quantity, unit, rate, cost, added_by_name, created_at }) => (
                  <tr key={id} className="capitalize">
                    <td>{name}</td>
                    <td>{quantity}</td>
                    <td>{unit || '—'}</td>
                    {showRate && <td>{addCommasToMoney(rate)}</td>}
                    {showRate && <td>{addCommasToMoney(cost)}</td>}
                    <td className="normal-case">{added_by_name || '—'}</td>
                    <td className="normal-case">
                      {created_at
                        ? new Date(created_at).toLocaleString()
                        : '—'}
                    </td>
                    <td>
                      <button
                        onClick={() => onDelete(id)}
                        className="btn btn-outline btn-error btn-xs"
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
    <section className="mt-5">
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
