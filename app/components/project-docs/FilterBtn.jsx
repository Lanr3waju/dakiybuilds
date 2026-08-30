'use client'
import { useEffect, useRef, useState } from 'react'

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
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const selectCategory = (category) => {
    setCategoryFilter(category)
    setOpen(false)
  }

  const selectSort = (newestFirst) => {
    setSortNewestFirst(newestFirst)
    setOpen(false)
  }

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="rounded-lg border border-chalk px-3 py-2.5 font-Roboto text-xs uppercase tracking-widest text-chalk"
      >
        Filter
      </button>
      {open && (
        <ul className="absolute z-10 mt-1 w-56 rounded-lg border border-line bg-canvas p-2 shadow-lg">
          <li className="px-2 py-1 font-Roboto text-xs uppercase tracking-widest text-steel">
            Format
          </li>
          <li>
            <a
              className={`block cursor-pointer rounded-lg px-2 py-1.5 font-Roboto text-sm ${categoryFilter === '' ? 'bg-line text-concrete' : 'text-steel hover:bg-line/40'}`}
              onClick={() => selectCategory('')}
            >
              All categories
            </a>
          </li>
          {categories.map((category) => (
            <li key={category}>
              <a
                className={`block cursor-pointer rounded-lg px-2 py-1.5 font-Roboto text-sm ${categoryFilter === category ? 'bg-line text-concrete' : 'text-steel hover:bg-line/40'}`}
                onClick={() => selectCategory(category)}
              >
                {category}
              </a>
            </li>
          ))}
          <li className="mt-2 px-2 py-1 font-Roboto text-xs uppercase tracking-widest text-steel">
            Date uploaded
          </li>
          <li>
            <a
              className={`block cursor-pointer rounded-lg px-2 py-1.5 font-Roboto text-sm ${sortNewestFirst ? 'bg-line text-concrete' : 'text-steel hover:bg-line/40'}`}
              onClick={() => selectSort(true)}
            >
              Newest first
            </a>
          </li>
          <li>
            <a
              className={`block cursor-pointer rounded-lg px-2 py-1.5 font-Roboto text-sm ${!sortNewestFirst ? 'bg-line text-concrete' : 'text-steel hover:bg-line/40'}`}
              onClick={() => selectSort(false)}
            >
              Oldest first
            </a>
          </li>
        </ul>
      )}
    </div>
  )
}
export default FilterBtn
