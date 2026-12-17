import { useState } from 'react'
import { MovieCard } from './MovieCard'

export function FavoritesView({
  favorites,
  onToggleFavorite,
  onSelectMovie,
  onClearFavorites,
  onBrowseMovies,
}) {
  const [filterText, setFilterText] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)

  const normalizedFilter = filterText.trim().toLowerCase()
  const visibleFavorites = normalizedFilter
    ? favorites.filter(
        (movie) =>
          movie.Title.toLowerCase().includes(normalizedFilter) ||
          String(movie.Year || '').includes(normalizedFilter),
      )
    : favorites

  if (favorites.length === 0) {
    return (
      <section className="empty-state">
        <div className="empty-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M12 20.5s-7.5-4.6-9.5-9A5.4 5.4 0 0 1 12 6.2a5.4 5.4 0 0 1 9.5 5.3c-2 4.4-9.5 9-9.5 9Z" />
          </svg>
        </div>
        <h2>No favorites yet</h2>
        <p>
          Save movies or series while searching, then pick any title from here to
          revisit its ratings and details.
        </p>
        <button type="button" className="primary-btn" onClick={onBrowseMovies}>
          Browse Movies
        </button>
      </section>
    )
  }

  return (
    <section className="favorites-section" aria-label="Favorite movies">
      <div className="section-header">
        <div>
          <h1 className="section-title">Your Favorites</h1>
          <p className="section-subtitle">
            {favorites.length} saved {favorites.length === 1 ? 'title' : 'titles'} — select any card to view details and ratings
          </p>
        </div>

        <div className="favorites-actions">
          {favorites.length > 3 && (
            <input
              type="search"
              className="favorites-filter"
              value={filterText}
              onChange={(event) => setFilterText(event.target.value)}
              placeholder="Filter favorites..."
              aria-label="Filter saved favorites"
            />
          )}

          {confirmClear ? (
            <div className="confirm-clear-group">
              <button
                type="button"
                className="danger-btn"
                onClick={() => {
                  onClearFavorites()
                  setConfirmClear(false)
                  setFilterText('')
                }}
              >
                Confirm Clear
              </button>
              <button
                type="button"
                className="ghost-btn"
                onClick={() => setConfirmClear(false)}
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="ghost-btn"
              onClick={() => setConfirmClear(true)}
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {visibleFavorites.length === 0 ? (
        <div className="empty-state compact">
          <h3>No matching favorites</h3>
          <p>Nothing in your saved list matches “{filterText}”.</p>
        </div>
      ) : (
        <div className="movie-grid">
          {visibleFavorites.map((movie) => (
            <MovieCard
              key={movie.imdbID}
              movie={movie}
              isFavorite
              onToggleFavorite={onToggleFavorite}
              onSelect={onSelectMovie}
            />
          ))}
        </div>
      )}
    </section>
  )
}
