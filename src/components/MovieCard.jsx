import { useState } from 'react'

export function MovieCard({ movie, isFavorite, onToggleFavorite, onSelect }) {
  const [failedPoster, setFailedPoster] = useState(null)
  const hasPoster =
    Boolean(movie.Poster) &&
    movie.Poster !== 'N/A' &&
    failedPoster !== movie.Poster

  function handleFavoriteClick(event) {
    event.stopPropagation()
    onToggleFavorite(movie)
  }

  return (
    <article
      className="movie-card"
      onClick={() => onSelect(movie)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect(movie)
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View details for ${movie.Title}`}
    >
      <div className="poster-frame">
        {hasPoster ? (
          <img
            src={movie.Poster}
            alt={`${movie.Title} poster`}
            loading="lazy"
            onError={() => setFailedPoster(movie.Poster)}
          />
        ) : (
          <div className="poster-fallback">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <path d="m3 16 5-5 4 4 3-3 6 6" />
              <circle cx="9" cy="9" r="1.5" />
            </svg>
            <span>No Poster</span>
          </div>
        )}

        <button
          type="button"
          className={`fav-toggle-btn ${isFavorite ? 'is-favorited' : ''}`}
          onClick={handleFavoriteClick}
          aria-label={isFavorite ? `Remove ${movie.Title} from favorites` : `Add ${movie.Title} to favorites`}
          aria-pressed={isFavorite}
        >
          <svg viewBox="0 0 24 24" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
            <path d="M12 20.5s-7.5-4.6-9.5-9A5.4 5.4 0 0 1 12 6.2a5.4 5.4 0 0 1 9.5 5.3c-2 4.4-9.5 9-9.5 9Z" />
          </svg>
        </button>
      </div>

      <div className="movie-card-body">
        <div className="movie-card-meta">
          <span className="type-badge">{movie.Type || 'movie'}</span>
          <span className="year-text">{movie.Year}</span>
        </div>
        <h3 className="movie-card-title" title={movie.Title}>
          {movie.Title}
        </h3>
      </div>
    </article>
  )
}
