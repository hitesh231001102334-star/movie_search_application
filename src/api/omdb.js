const OMDB_BASE_URL = 'https://www.omdbapi.com/'
const MAX_CACHE_ENTRIES = 60

const searchCache = new Map()
const detailCache = new Map()

export function normalizeApiKey(rawValue) {
  const trimmed = (rawValue || '').trim()
  if (!trimmed) return ''
  const match = trimmed.match(/(?:^|[?&])apikey=([^&\s]+)/i)
  return match ? match[1].trim() : trimmed
}

function setBoundedCache(cache, key, value) {
  if (cache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = cache.keys().next().value
    cache.delete(oldestKey)
  }
  cache.set(key, value)
}

function deduplicateMovies(items) {
  const seen = new Set()
  return items.filter((item) => {
    if (!item?.imdbID || seen.has(item.imdbID)) {
      return false
    }
    seen.add(item.imdbID)
    return true
  })
}

export async function searchMovies({ query, type, year, page, apiKey }, signal) {
  const params = new URLSearchParams({
    apikey: apiKey.trim(),
    s: query.trim(),
    page: String(page),
  })

  if (type && type !== 'all') {
    params.set('type', type)
  }

  if (year && year.trim()) {
    params.set('y', year.trim())
  }

  const cacheKey = params.toString()
  if (searchCache.has(cacheKey)) {
    return searchCache.get(cacheKey)
  }

  const response = await fetch(`${OMDB_BASE_URL}?${cacheKey}`, { signal })
  const data = await response.json()

  if (!response.ok || data.Response === 'False') {
    throw new Error(data.Error || 'Could not fetch movies from OMDb.')
  }

  const movies = deduplicateMovies(data.Search || [])
  const result = {
    movies,
    totalResults: Number(data.totalResults) || movies.length,
  }

  setBoundedCache(searchCache, cacheKey, result)
  return result
}

export async function getMovieDetails({ imdbID, apiKey }, signal) {
  const params = new URLSearchParams({
    apikey: apiKey.trim(),
    i: imdbID,
    plot: 'full',
  })

  const cacheKey = params.toString()
  if (detailCache.has(cacheKey)) {
    return detailCache.get(cacheKey)
  }

  const response = await fetch(`${OMDB_BASE_URL}?${cacheKey}`, { signal })
  const data = await response.json()

  if (!response.ok || data.Response === 'False') {
    throw new Error(data.Error || 'Could not load movie details.')
  }

  setBoundedCache(detailCache, cacheKey, data)
  return data
}
