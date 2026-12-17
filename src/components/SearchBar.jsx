const SUGGESTED_QUERIES = [
  'Inception',
  'Interstellar',
  'The Dark Knight',
  'Blade Runner',
  'Spirited Away',
  'Breaking Bad',
]

export function SearchBar({
  query,
  onQueryChange,
  type,
  onTypeChange,
  year,
  onYearChange,
  onResetFilters,
}) {
  const hasFilters = type !== 'all' || year.trim() !== ''

  return (
    <section className="search-section" aria-label="Movie search">
      <div className="search-row">
        <div className="search-input-wrap">
          <svg
            className="search-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            className="search-input"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search movies, series, or episodes..."
            aria-label="Search movies"
            autoComplete="off"
          />
          {query && (
            <button
              type="button"
              className="clear-input-btn"
              onClick={() => onQueryChange('')}
              aria-label="Clear search"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </div>

        <div className="filter-group">
          <select
            className="filter-select"
            value={type}
            onChange={(e) => onTypeChange(e.target.value)}
            aria-label="Filter by media type"
          >
            <option value="all">All types</option>
            <option value="movie">Movies</option>
            <option value="series">Series</option>
            <option value="episode">Episodes</option>
          </select>

          <input
            type="text"
            inputMode="numeric"
            maxLength={4}
            className="filter-year"
            value={year}
            onChange={(e) => onYearChange(e.target.value.replace(/\D/g, ''))}
            placeholder="Year"
            aria-label="Filter by release year"
          />

          {hasFilters && (
            <button
              type="button"
              className="reset-filter-btn"
              onClick={onResetFilters}
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {!query.trim() && (
        <div className="suggestions-row">
          <span className="suggestions-label">Try:</span>
          <div className="suggestions-list">
            {SUGGESTED_QUERIES.map((item) => (
              <button
                key={item}
                type="button"
                className="suggestion-chip"
                onClick={() => onQueryChange(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
