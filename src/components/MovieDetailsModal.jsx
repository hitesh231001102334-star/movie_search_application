import { useEffect, useState } from 'react'
import { getMovieDetails } from '../api/omdb'

function isAvailable(value) {
  return Boolean(value) && value !== 'N/A'
}

function getMetascoreTone(score) {
  const num = Number(score)
  if (Number.isNaN(num)) return 'neutral'
  if (num >= 61) return 'high'
  if (num >= 40) return 'mid'
  return 'low'
}

export function MovieDetailsModal({
  imdbID,
  apiKey,
  isFavorite,
  onToggleFavorite,
  onClose,
  fallbackMovie,
}) {
  const [detailState, setDetailState] = useState({
    id: null,
    movie: null,
    error: '',
  })
  const [retryCount, setRetryCount] = useState(0)
  const [failedPoster, setFailedPoster] = useState(null)

  useEffect(() => {
    if (!imdbID || !apiKey) return

    const controller = new AbortController()

    async function loadDetails() {
      try {
        const movie = await getMovieDetails(
          { imdbID, apiKey },
          controller.signal,
        )
        setDetailState({ id: imdbID, movie, error: '' })
      } catch (err) {
        if (err.name === 'AbortError') return
        setDetailState({
          id: imdbID,
          movie: null,
          error: err.message || 'Unable to load movie details.',
        })
      }
    }

    loadDetails()

    return () => controller.abort()
  }, [imdbID, apiKey, retryCount])

  useEffect(() => {
    if (!imdbID) return

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [imdbID, onClose])

  if (!imdbID) return null

  const isLoading = Boolean(apiKey) && detailState.id !== imdbID
  const movie = detailState.id === imdbID ? detailState.movie : null
  const error = !apiKey
    ? 'Add your OMDb API key to view full movie details.'
    : detailState.id === imdbID
      ? detailState.error
      : ''

  const activeData = movie || fallbackMovie
  const posterUrl = activeData?.Poster
  const hasPoster =
    isAvailable(posterUrl) && failedPoster !== posterUrl

  const genres = isAvailable(movie?.Genre)
    ? movie.Genre.split(',').map((item) => item.trim())
    : []

  const ratings = Array.isArray(movie?.Ratings) ? movie.Ratings : []

  const infoRows = movie
    ? [
        { label: 'Director', value: movie.Director },
        { label: 'Writer', value: movie.Writer },
        { label: 'Cast', value: movie.Actors },
        { label: 'Released', value: movie.Released },
        { label: 'Language', value: movie.Language },
        { label: 'Country', value: movie.Country },
        { label: 'Box Office', value: movie.BoxOffice },
        { label: 'Awards', value: movie.Awards },
      ].filter((row) => isAvailable(row.value))
    : []

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-movie-title"
    >
      <div className="modal-panel" onClick={(event) => event.stopPropagation()}>
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close details"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
          </svg>
        </button>

        {isLoading ? (
          <div className="modal-loading">
            <div className="skeleton-poster" />
            <div className="skeleton-details">
              <div className="skeleton-line wide" />
              <div className="skeleton-line medium" />
              <div className="skeleton-line" />
              <div className="skeleton-line" />
              <div className="skeleton-line short" />
            </div>
          </div>
        ) : error ? (
          <div className="modal-error">
            <h3>Could not load details</h3>
            <p>{error}</p>
            {apiKey && (
              <button
                type="button"
                className="primary-btn"
                onClick={() => {
                  setDetailState({ id: null, movie: null, error: '' })
                  setRetryCount((count) => count + 1)
                }}
              >
                Try Again
              </button>
            )}
          </div>
        ) : movie ? (
          <div className="modal-content">
            <div className="modal-poster-col">
              <div className="modal-poster-frame">
                {hasPoster ? (
                  <img
                    src={posterUrl}
                    alt={`${movie.Title} poster`}
                    onError={() => setFailedPoster(posterUrl)}
                  />
                ) : (
                  <div className="poster-fallback">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                      <rect x="3" y="4" width="18" height="16" rx="2" />
                      <path d="m3 16 5-5 4 4 3-3 6 6" />
                    </svg>
                    <span>No Poster</span>
                  </div>
                )}
              </div>

              <button
                type="button"
                className={`modal-fav-btn ${isFavorite ? 'is-favorited' : ''}`}
                onClick={() =>
                  onToggleFavorite({
                    imdbID: movie.imdbID,
                    Title: movie.Title,
                    Year: movie.Year,
                    Type: movie.Type,
                    Poster: movie.Poster,
                  })
                }
              >
                <svg viewBox="0 0 24 24" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                  <path d="M12 20.5s-7.5-4.6-9.5-9A5.4 5.4 0 0 1 12 6.2a5.4 5.4 0 0 1 9.5 5.3c-2 4.4-9.5 9-9.5 9Z" />
                </svg>
                <span>{isFavorite ? 'Saved in Favorites' : 'Add to Favorites'}</span>
              </button>
            </div>

            <div className="modal-info-col">
              <div className="modal-meta-badges">
                {isAvailable(movie.Type) && (
                  <span className="type-badge">{movie.Type}</span>
                )}
                {isAvailable(movie.Year) && <span>{movie.Year}</span>}
                {isAvailable(movie.Rated) && (
                  <span className="rated-badge">{movie.Rated}</span>
                )}
                {isAvailable(movie.Runtime) && <span>{movie.Runtime}</span>}
              </div>

              <h2 id="modal-movie-title" className="modal-title">
                {movie.Title}
              </h2>

              {genres.length > 0 && (
                <div className="genre-list">
                  {genres.map((genre) => (
                    <span key={genre} className="genre-pill">
                      {genre}
                    </span>
                  ))}
                </div>
              )}

              {(isAvailable(movie.imdbRating) ||
                isAvailable(movie.Metascore) ||
                ratings.length > 0) && (
                <div className="ratings-section">
                  <div className="ratings-highlight">
                    {isAvailable(movie.imdbRating) && (
                      <div className="imdb-score-box">
                        <span className="star-icon" aria-hidden="true">★</span>
                        <div>
                          <div className="score-value">
                            <strong>{movie.imdbRating}</strong>
                            <span>/10</span>
                          </div>
                          {isAvailable(movie.imdbVotes) && (
                            <div className="score-sub">{movie.imdbVotes} votes</div>
                          )}
                        </div>
                      </div>
                    )}

                    {isAvailable(movie.Metascore) && (
                      <div className="metascore-box">
                        <span className={`metascore-pill tone-${getMetascoreTone(movie.Metascore)}`}>
                          {movie.Metascore}
                        </span>
                        <span className="score-sub">Metascore</span>
                      </div>
                    )}
                  </div>

                  {ratings.length > 0 && (
                    <div className="ratings-grid">
                      {ratings.map((item) => (
                        <div key={item.Source} className="rating-card">
                          <span className="rating-source">{item.Source}</span>
                          <span className="rating-value">{item.Value}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {isAvailable(movie.Plot) && (
                <div className="plot-block">
                  <h3>Synopsis</h3>
                  <p>{movie.Plot}</p>
                </div>
              )}

              {infoRows.length > 0 && (
                <dl className="credits-grid">
                  {infoRows.map((row) => (
                    <div key={row.label} className="credit-row">
                      <dt>{row.label}</dt>
                      <dd>{row.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
