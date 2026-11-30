function SearchBar({ value, onChange }) {
  return (
    <label className="search-bar">
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Какой фильм ищем?"
        aria-label="Поиск фильма по названию"
      />
      <span className="search-hint">НАЗВАНИЕ ФИЛЬМА</span>
    </label>
  )
}

export default SearchBar
