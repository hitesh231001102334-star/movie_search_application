export function Header({ activeTab, onTabChange, favoritesCount }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <button
          type="button"
          className="brand"
          onClick={() => onTabChange('search')}
        >
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <rect x="3" y="4" width="18" height="16" rx="2.5" />
              <path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" />
            </svg>
          </span>
          <span className="brand-text">CineVault</span>
        </button>

        <nav className="nav-tabs" aria-label="Primary">
          <button
            type="button"
            className={`nav-tab ${activeTab === 'search' ? 'is-active' : ''}`}
            onClick={() => onTabChange('search')}
          >
            Search
          </button>
          <button
            type="button"
            className={`nav-tab ${activeTab === 'favorites' ? 'is-active' : ''}`}
            onClick={() => onTabChange('favorites')}
          >
            <span>Favorites</span>
            <span className="count-pill">{favoritesCount}</span>
          </button>
        </nav>
      </div>
    </header>
  )
}
