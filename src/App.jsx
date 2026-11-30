import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { fetchGenres, fetchMovies } from './services/cinemeta'
import Filters from './components/Filters'
import MovieGrid from './components/MovieGrid'
import MovieModal from './components/MovieModal'
import SearchBar from './components/SearchBar'
import './App.css'

const MovieChart = lazy(() => import('./components/MovieChart'))

const initialFilters = {
  genres: [],
  year: '',
  rating: '0',
  sortBy: 'popularity',
}

function App() {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [filters, setFilters] = useState(initialFilters)
  const [genres, setGenres] = useState([])
  const [genreError, setGenreError] = useState('')
  const [movies, setMovies] = useState([])
  const [selectedMovie, setSelectedMovie] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const [metadataWarning, setMetadataWarning] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const requestId = useRef(0)
  const controller = useRef(null)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 400)
    return () => window.clearTimeout(timer)
  }, [query])

  useEffect(() => {
    const abortController = new AbortController()
    fetchGenres(abortController.signal)
      .then(setGenres)
      .catch((genreError) => {
        if (genreError.name !== 'AbortError') setGenreError(genreError.message)
      })
    return () => abortController.abort()
  }, [])

  const fetchPage = useCallback(async (nextPage, append = false) => {
    controller.current?.abort()
    const abortController = new AbortController()
    controller.current = abortController
    const currentRequestId = ++requestId.current

    try {
      const response = await fetchMovies(
        { query: debouncedQuery, ...filters, page: nextPage },
        abortController.signal,
      )

      if (currentRequestId !== requestId.current) return
      setMovies((current) => append ? [...current, ...response.results] : response.results)
      setPage(response.page)
      setTotalPages(response.totalPages)
      setError('')
      setMetadataWarning(response.detailErrorCount
        ? `Не удалось получить подробные данные для ${response.detailErrorCount} фильмов. Их рейтинг и описание могут отсутствовать.`
        : '')
    } catch (requestError) {
      if (requestError.name !== 'AbortError' && currentRequestId === requestId.current) {
        setError(requestError.message)
        if (!append) setMovies([])
      }
    } finally {
      if (currentRequestId === requestId.current) {
        setLoading(false)
        setLoadingMore(false)
      }
    }
  }, [debouncedQuery, filters])

  useEffect(() => {
    const timer = window.setTimeout(() => fetchPage(1), 0)
    return () => {
      window.clearTimeout(timer)
      controller.current?.abort()
    }
  }, [fetchPage])

  const visibleMovies = useMemo(() => {
    let result = movies.filter((movie) => {
      const matchesGenres = filters.genres.length === 0
        || filters.genres.every((genreId) => movie.genre_ids?.includes(genreId))
      const matchesYear = !filters.year
        || movie.release_date?.startsWith(filters.year)
      const matchesRating = Number(movie.vote_average) >= Number(filters.rating)
      return matchesGenres && matchesYear && matchesRating
    })

    if (debouncedQuery) {
      result = [...result].sort((a, b) => {
        if (filters.sortBy === 'rating') return b.vote_average - a.vote_average
        if (filters.sortBy === 'release_date') {
          return (b.release_date || '').localeCompare(a.release_date || '')
        }
        return b.popularity - a.popularity
      })
    }

    return result
  }, [movies, filters, debouncedQuery])

  const handleLoadMore = () => {
    setLoadingMore(true)
    fetchPage(page + 1, true)
  }
  const updateFilter = (key, value) => {
    controller.current?.abort()
    requestId.current += 1
    setLoading(true)
    setLoadingMore(false)
    setError('')
    setMetadataWarning('')
    setFilters((current) => ({ ...current, [key]: value }))
  }
  const updateQuery = (value) => {
    controller.current?.abort()
    requestId.current += 1
    setLoading(true)
    setLoadingMore(false)
    setError('')
    setMetadataWarning('')
    setQuery(value)
  }
  const clearFilters = () => {
    const alreadyClear = !query && filters.genres.length === 0 && !filters.year
      && filters.rating === initialFilters.rating && filters.sortBy === initialFilters.sortBy
    if (alreadyClear) return
    controller.current?.abort()
    requestId.current += 1
    setLoading(true)
    setLoadingMore(false)
    setError('')
    setMetadataWarning('')
    setQuery('')
    setFilters(initialFilters)
  }
  const retrySearch = () => {
    setLoading(true)
    setError('')
    setMetadataWarning('')
    fetchPage(1)
  }

  return (
    <div className="app-shell">
      <main>
        <section className="search-section" aria-label="Поиск фильмов">
          <SearchBar value={query} onChange={updateQuery} />
        </section>

        <section className="filters-panel" aria-label="Фильтры фильмов">
          <div className="section-heading filter-heading">
            <div>
              <span className="section-kicker">ТОЧНЕЕ В ЦЕЛЬ</span>
              <h2>Настройте поиск</h2>
            </div>
            <button type="button" className="reset-button" onClick={clearFilters}>Сбросить фильтры <span aria-hidden="true">↺</span></button>
          </div>
          <Filters genres={genres} genreError={genreError} filters={filters} onChange={updateFilter} />
        </section>

        <section className="chart-section">
          <div className="section-heading chart-heading">
            <div>
              <span className="section-kicker">ВЗГЛЯД НА КОЛЛЕКЦИЮ</span>
              <h2>Карта кино</h2>
            </div>
            <div className="chart-legend"><span className="legend-dot" /> рейтинг IMDb</div>
          </div>
          <Suspense fallback={<div className="chart-card chart-placeholder">Загружаем визуализацию…</div>}>
            <MovieChart movies={visibleMovies} loading={loading} onSelect={setSelectedMovie} />
          </Suspense>
        </section>

        <section className="results-section">
          <div className="section-heading results-heading">
            <div>
              <span className="section-kicker">ВЫБРАНО ДЛЯ ВАС</span>
              <h2>Фильмы <span className="result-count">{loading ? '…' : visibleMovies.length}</span></h2>
            </div>
            <span className="results-caption">Рейтинги IMDb · Cinemeta API</span>
          </div>
          <MovieGrid
            movies={visibleMovies}
            loading={loading}
            error={error}
            onSelect={setSelectedMovie}
            onRetry={retrySearch}
          />
          {!loading && !error && metadataWarning && <p className="api-warning" role="status">{metadataWarning}</p>}
          {!loading && !error && page < totalPages && (
            <button type="button" className="load-more" onClick={handleLoadMore} disabled={loadingMore}>
              {loadingMore ? 'Загружаем…' : 'Показать ещё фильмы'} <span aria-hidden="true">↓</span>
            </button>
          )}
        </section>
      </main>

      {selectedMovie && <MovieModal movie={selectedMovie} genres={genres} onClose={() => setSelectedMovie(null)} />}
    </div>
  )
}

export default App
