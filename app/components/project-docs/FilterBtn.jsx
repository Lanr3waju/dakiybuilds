const categories = [
  'Drawings',
  'Contract Documents',
  'Schedules',
  'Work Orders',
  'Change Orders',
  'Payment Requests & Receipts',
]

function FilterBtn({
  categoryFilter,
  setCategoryFilter,
  sortNewestFirst,
  setSortNewestFirst,
}) {
  return (
    <details className="dropdown">
      <summary className="btn btn-circle btn-accent m-1 text-xs font-semibold text-neutral-content">
        Filter
      </summary>
      <ul className="menu dropdown-content z-[1] w-56 rounded-box bg-base-100 p-2 shadow">
        <li className="menu-title">Format</li>
        <li>
          <a
            className={categoryFilter === '' ? 'active' : ''}
            onClick={() => setCategoryFilter('')}
          >
            All categories
          </a>
        </li>
        {categories.map((category) => (
          <li key={category}>
            <a
              className={categoryFilter === category ? 'active' : ''}
              onClick={() => setCategoryFilter(category)}
            >
              {category}
            </a>
          </li>
        ))}
        <li className="menu-title mt-2">Date uploaded</li>
        <li>
          <a
            className={sortNewestFirst ? 'active' : ''}
            onClick={() => setSortNewestFirst(true)}
          >
            Newest first
          </a>
        </li>
        <li>
          <a
            className={!sortNewestFirst ? 'active' : ''}
            onClick={() => setSortNewestFirst(false)}
          >
            Oldest first
          </a>
        </li>
      </ul>
    </details>
  )
}
export default FilterBtn
