const API_BASE = 'https://v3-cinemeta.strem.io'
const PAGE_SIZE = 50

async function request(path, signal) {
  const response = await fetch(`${API_BASE}${path}`, { signal })

  if (!response.ok) {
    throw new Error(`Ошибка Cinemeta API (${response.status}). Попробуйте ещё раз позже.`)
  }

  const payload = await response.json()
  if (!payload || typeof payload !== 'object') {
    throw new Error('Cinemeta вернул некорректный ответ.')
  }
  return payload
}

function normalizeMovie(meta) {
  const id = meta?.imdb_id || meta?.id
  if (typeof id !== 'string' || typeof meta.name !== 'string') return null

  const year = String(meta.year || meta.releaseInfo || '').match(/\d{4}/)?.[0] || ''
  const releaseDate = typeof meta.released === 'string' && /^\d{4}-\d{2}-\d{2}/.test(meta.released)
    ? meta.released.slice(0, 10)
    : year ? `${year}-01-01` : ''
  const rating = Number.parseFloat(meta.imdbRating)
  const genres = Array.isArray(meta.genres)
    ? meta.genres
    : Array.isArray(meta.genre) ? meta.genre : []

  return {
    ...meta,
    id,
    title: meta.name,
    release_date: releaseDate,
    vote_average: Number.isFinite(rating) ? rating : 0,
    popularity: Number(meta.popularity ?? meta.popularities?.moviedb) || 0,
    genre_ids: genres.filter((genre) => typeof genre === 'string'),
    overview: typeof meta.description === 'string' ? meta.description : '',
    poster: typeof meta.poster === 'string' ? meta.poster : '',
    backdrop: typeof meta.background === 'string' ? meta.background : '',
    detailsLoaded: typeof meta.description === 'string' || genres.length > 0,
  }
}

export async function fetchGenres(signal) {
  const payload = await request('/manifest.json', signal)
  const movieCatalog = payload.catalogs?.find((catalog) => catalog.type === 'movie' && catalog.id === 'top')
  if (!Array.isArray(movieCatalog?.genres)) throw new Error('Не удалось получить список жанров Cinemeta.')

  return movieCatalog.genres
    .filter((genre) => typeof genre === 'string')
    .map((genre) => ({ id: genre, name: genre }))
}

export async function fetchMovieDetails(id, signal) {
  const payload = await request(`/meta/movie/${encodeURIComponent(id)}.json`, signal)
  const movie = normalizeMovie(payload.meta)
  if (!movie) throw new Error('Cinemeta вернул некорректные данные о фильме.')
  return movie
}

async function fetchSearchDetails(movies, signal) {
  const detailedMovies = []
  let detailErrorCount = 0

  for (let index = 0; index < movies.length; index += 5) {
    const batch = movies.slice(index, index + 5)
    const details = await Promise.all(batch.map(async (movie) => {
      try {
        return await fetchMovieDetails(movie.id, signal)
      } catch (error) {
        if (error.name === 'AbortError') throw error
        detailErrorCount += 1
        return movie
      }
    }))
    detailedMovies.push(...details)
  }
  return { movies: detailedMovies, detailErrorCount }
}

export async function fetchMovies({ query, genres, year, sortBy, page }, signal) {
  const catalog = year
    ? 'year'
    : !query && sortBy === 'rating' ? 'imdbRating' : 'top'
  let path = `/catalog/movie/${catalog}`

  if (query) {
    path += `/search=${encodeURIComponent(query)}`
  } else if (year) {
    path += `/genre=${encodeURIComponent(year)}`
  } else if (genres.length) {
    path += `/genre=${encodeURIComponent(genres[0])}`
  }

  const skip = (page - 1) * PAGE_SIZE
  const pagination = page > 1 ? `?skip=${skip}` : ''
  const payload = await request(`${path}.json${pagination}`, signal)
  if (!Array.isArray(payload.metas)) throw new Error('Cinemeta вернул некорректный список фильмов.')

  let results = payload.metas.map(normalizeMovie).filter(Boolean)
  let detailErrorCount = 0
  if (query) {
    const searchDetails = await fetchSearchDetails(results, signal)
    results = searchDetails.movies
    detailErrorCount = searchDetails.detailErrorCount
  }

  if (sortBy === 'rating') results.sort((a, b) => b.vote_average - a.vote_average)
  if (sortBy === 'release_date') {
    results.sort((a, b) => (b.release_date || '').localeCompare(a.release_date || ''))
  }

  return {
    results,
    detailErrorCount,
    page,
    totalPages: payload.metas.length === PAGE_SIZE ? page + 1 : page,
  }
}
