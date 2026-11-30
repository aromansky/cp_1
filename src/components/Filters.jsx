const sortOptions = [
  { value: 'popularity', label: 'Популярности' },
  { value: 'rating', label: 'Рейтингу' },
  { value: 'release_date', label: 'Дате выхода' },
]
const maxReleaseYear = new Date().getFullYear() + 5

function Filters({ genres, genreError, filters, onChange }) {
  const toggleGenre = (genreId) => {
    const next = filters.genres.includes(genreId)
      ? filters.genres.filter((id) => id !== genreId)
      : [...filters.genres, genreId]
    onChange('genres', next)
  }

  return (
    <div className="filter-controls">
      <label className="filter-field genre-field">
        <span className="field-label">ЖАНРЫ <span className="field-note">МОЖНО ВЫБРАТЬ НЕСКОЛЬКО</span></span>
        <span className="genre-list">
          {genres.length === 0 && <span className="genre-loading">{genreError || 'Загружаем жанры…'}</span>}
          {genres.map((genre) => (
            <button
              type="button"
              key={genre.id}
              className={`genre-chip${filters.genres.includes(String(genre.id)) ? ' is-selected' : ''}`}
              onClick={() => toggleGenre(String(genre.id))}
              aria-pressed={filters.genres.includes(String(genre.id))}
            >
              {genre.name}
            </button>
          ))}
        </span>
      </label>
      <label className="filter-field">
        <span className="field-label">ГОД ВЫХОДА</span>
        <input
          type="number"
          min="1900"
          max={maxReleaseYear}
          value={filters.year}
          onChange={(event) => onChange('year', event.target.value)}
          placeholder="Любой год"
          aria-label="Год выхода"
        />
      </label>
      <label className="filter-field rating-field">
        <span className="field-label">РЕЙТИНГ ОТ <strong>{Number(filters.rating).toFixed(1)}</strong></span>
        <input
          type="range"
          min="0"
          max="9"
          step="0.5"
          value={filters.rating}
          onChange={(event) => onChange('rating', event.target.value)}
          aria-label="Минимальный рейтинг"
        />
        <span className="range-ends"><span>Любой</span><span>9+</span></span>
      </label>
      <label className="filter-field">
        <span className="field-label">СОРТИРОВКА</span>
        <select value={filters.sortBy} onChange={(event) => onChange('sortBy', event.target.value)}>
          {sortOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>
    </div>
  )
}

export default Filters
