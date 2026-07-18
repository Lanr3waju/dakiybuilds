import FilterBtn from './FilterBtn'

function SearchDocs({
  searchTerm,
  setSearchTerm,
  categoryFilter,
  setCategoryFilter,
  sortNewestFirst,
  setSortNewestFirst,
}) {
  return (
    <form
      className="flex items-center gap-3"
      onSubmit={(e) => e.preventDefault()}
    >
      <FilterBtn
        categoryFilter={categoryFilter}
        setCategoryFilter={setCategoryFilter}
        sortNewestFirst={sortNewestFirst}
        setSortNewestFirst={setSortNewestFirst}
      />
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Search documents"
        className="input input-bordered w-full"
      />
    </form>
  )
}

export default SearchDocs
