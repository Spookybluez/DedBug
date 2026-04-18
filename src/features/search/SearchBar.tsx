export function SearchBar() {
  return (
    <form className="search-bar" role="search">
      <label className="field search-bar__field">
        <span className="field__label">Search programs</span>
        <input
          className="field__control search-bar__input"
          type="search"
          name="program-search"
          placeholder="Search by name, platform, or deadline"
        />
      </label>
      <button className="button-primary search-bar__button" type="submit">
        Scan
      </button>
    </form>
  );
}
