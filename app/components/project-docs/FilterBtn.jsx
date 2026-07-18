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
    <div ref={containerRef} className="dropdown relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="btn btn-circle btn-accent m-1 text-xs font-semibold text-neutral-content"
      >
        Filter
      </button>
      {open && (
        <ul className="menu dropdown-content absolute z-[1] w-56 rounded-box bg-base-100 p-2 shadow">
          <li className="menu-title">Format</li>
          <li>
            <a
              className={categoryFilter === '' ? 'active' : ''}
              onClick={() => selectCategory('')}
            >
              All categories
            </a>
          </li>
          {categories.map((category) => (
            <li key={category}>
              <a
                className={categoryFilter === category ? 'active' : ''}
                onClick={() => selectCategory(category)}
              >
                {category}
              </a>
            </li>
          ))}
          <li className="menu-title mt-2">Date uploaded</li>
          <li>
            <a
              className={sortNewestFirst ? 'active' : ''}
              onClick={() => selectSort(true)}
            >
              Newest first
            </a>
          </li>
          <li>
            <a
              className={!sortNewestFirst ? 'active' : ''}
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
