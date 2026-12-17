import { useEffect, useState } from 'react'
import { normalizeApiKey, searchMovies } from './api/omdb'
import { FavoritesView } from './components/FavoritesView'
import { Header } from './components/Header'
import { MovieCard } from './components/MovieCard'
import { MovieDetailsModal } from './components/MovieDetailsModal'
import { Pagination } from './components/Pagination'
import { SearchBar } from './components/SearchBar'
import { useDebounce } from './hooks/useDebounce'
import { useLocalStorage } from './hooks/useLocalStorage'
import './App.css'

const ENV_API_KEY = normalizeApiKey(import.meta.env.VITE_OMDB_API_KEY)

export function App() {
  const [activeTab, setActiveTab] = useState('search')
  const [query, setQuery] = useState('')
  const [type, setType] = useState('all')
  const [year, setYear] = useState('')
  const [page, setPage] = useState(1)

  const [favorites, setFavorites] = useLocalStorage('omdb_favorites', [])
  const [selectedMovie, setSelectedMovie] = useState(null)

  const [searchState, setSearchState] = useState({
    key: '',
    movies: [],
    totalResults: 0,
    error: '',
  })

  const debouncedQuery = useDebounce(query, 450)
  const debouncedYear = useDebounce(year, 450)

  const apiKey = ENV_API_KEY
  const trimmedQuery = debouncedQuery.trim()
  const trimmedYear = debouncedYear.trim()
  const isQueryReady = trimmedQuery.length >= 2 && Boolean(apiKey)

  const currentSearchKey = isQueryReady
    ? `${trimmedQuery}|${type}|${trimmedYear}|${page}|${apiKey}`
    : ''

  useEffect(() => {
    if (!currentSearchKey) return

    const controller = new AbortController()

    async function runSearch() {
      try {
        const result = await searchMovies(
          {
            query: trimmedQuery,
            type,
            year: trimmedYear,
            page,
            apiKey,
          },
          controller.signal,
        )
        setSearchState({
          key: currentSearchKey,
          movies: result.movies,
          totalResults: result.totalResults,
          error: '',
        })
      } catch (err) {
        if (err.name === 'AbortError') return
        setSearchState({
          key: currentSearchKey,
          movies: [],
          totalResults: 0,
          error: err.message || 'Something went wrong while searching.',
        })
      }
    }

    runSearch()

    return () => controller.abort()
  }, [currentSearchKey, trimmedQuery, type, trimmedYear, page, apiKey])

  function handleQueryChange(nextQuery) {
    setQuery(nextQuery)
    setPage(1)
  }

  function handleTypeChange(nextType) {
    setType(nextType)
    setPage(1)
  }

  function handleYearChange(nextYear) {
    setYear(nextYear)
    setPage(1)
  }

  function handleResetFilters() {
    setType('all')
    setYear('')
    setPage(1)
  }

  function handlePageChange(nextPage) {
    setPage(nextPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function toggleFavorite(movie) {
    setFavorites((prev) => {
      const exists = prev.some((item) => item.imdbID === movie.imdbID)
      if (exists) {
        return prev.filter((item) => item.imdbID !== movie.imdbID)
      }
      return [
        {
          imdbID: movie.imdbID,
          Title: movie.Title,
          Year: movie.Year,
          Type: movie.Type,
          Poster: movie.Poster,
        },
        ...prev,
      ]
    })
  }

  const favoriteIds = new Set(favorites.map((item) => item.imdbID))
  const isDebouncing =
    Boolean(apiKey) &&
    query.trim().length >= 2 &&
    (query.trim() !== trimmedQuery || year.trim() !== trimmedYear)
  const isSearching =
    isDebouncing || (isQueryReady && searchState.key !== currentSearchKey)
  const activeResults =
    isQueryReady && searchState.key === currentSearchKey ? searchState : null

  return (
    <div className="app-shell">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        favoritesCount={favorites.length}
      />

      <main className="main-container">
        {activeTab === 'favorites' ? (
          <FavoritesView
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
            onSelectMovie={setSelectedMovie}
            onClearFavorites={() => setFavorites([])}
            onBrowseMovies={() => setActiveTab('search')}
          />
        ) : (
          <>
            <section className="hero-intro">
              <h1>Find your next watch</h1>
              <p>
                Search across films, series, and episodes with full cast details,
                critic scores, and a saved watchlist.
              </p>
            </section>

            <SearchBar
              query={query}
              onQueryChange={handleQueryChange}
              type={type}
              onTypeChange={handleTypeChange}
              year={year}
              onYearChange={handleYearChange}
              onResetFilters={handleResetFilters}
            />

            {!apiKey ? (
              <div className="empty-state compact">
                <h3>OMDb API key required</h3>
                <p>
                  Set VITE_OMDB_API_KEY in your .env file to start searching titles
                  and viewing ratings.
                </p>
              </div>
            ) : query.trim().length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" strokeLinecap="round" />
                  </svg>
                </div>
                <h2>Start typing to search</h2>
                <p>
                  Results update automatically after you pause typing, or pick one of
                  the titles above.
                </p>
              </div>
            ) : query.trim().length < 2 ? (
              <div className="empty-state compact">
                <p>Type at least 2 characters to search OMDb.</p>
              </div>
            ) : isSearching ? (
              <section aria-label="Loading search results">
                <div className="results-bar">
                  <span className="status-text">Searching for “{trimmedQuery}”…</span>
                </div>
                <div className="movie-grid">
                  {Array.from({ length: 10 }, (_, index) => (
                    <div key={index} className="movie-card-skeleton">
                      <div className="skeleton-poster-card" />
                      <div className="skeleton-card-lines">
                        <div className="skeleton-line short" />
                        <div className="skeleton-line" />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : activeResults?.error ? (
              <div className="empty-state compact">
                <h3>No results found</h3>
                <p>{activeResults.error}</p>
              </div>
            ) : activeResults && activeResults.movies.length > 0 ? (
              <section aria-label="Search results">
                <div className="results-bar">
                  <span className="status-text">
                    {activeResults.totalResults.toLocaleString()} results for “
                    {trimmedQuery}”
                  </span>
                  <span className="page-indicator">Page {page}</span>
                </div>

                <div className="movie-grid">
                  {activeResults.movies.map((movie) => (
                    <MovieCard
                      key={movie.imdbID}
                      movie={movie}
                      isFavorite={favoriteIds.has(movie.imdbID)}
                      onToggleFavorite={toggleFavorite}
                      onSelect={setSelectedMovie}
                    />
                  ))}
                </div>

                <Pagination
                  currentPage={page}
                  totalResults={activeResults.totalResults}
                  onPageChange={handlePageChange}
                />
              </section>
            ) : null}
          </>
        )}
      </main>

      <MovieDetailsModal
        imdbID={selectedMovie?.imdbID || null}
        fallbackMovie={selectedMovie}
        apiKey={apiKey}
        isFavorite={
          selectedMovie ? favoriteIds.has(selectedMovie.imdbID) : false
        }
        onToggleFavorite={toggleFavorite}
        onClose={() => setSelectedMovie(null)}
      />
    </div>
  )
}

export default App
