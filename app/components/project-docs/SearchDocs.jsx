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
      className="m-2 flex items-center justify-around"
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
        placeholder="Search Docs"
        className="input input-bordered input-primary w-full"
      />
    </form>
  )
}

export default SearchDocs
