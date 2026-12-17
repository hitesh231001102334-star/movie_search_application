const RESULTS_PER_PAGE = 10
const MAX_OMDB_PAGES = 100

function buildPageList(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const pages = [1]
  const start = Math.max(2, currentPage - 1)
  const end = Math.min(totalPages - 1, currentPage + 1)

  if (start > 2) {
    pages.push('ellipsis-left')
  }

  for (let p = start; p <= end; p += 1) {
    pages.push(p)
  }

  if (end < totalPages - 1) {
    pages.push('ellipsis-right')
  }

  pages.push(totalPages)
  return pages
}

export function Pagination({ currentPage, totalResults, onPageChange }) {
  const totalPages = Math.min(
    MAX_OMDB_PAGES,
    Math.ceil(totalResults / RESULTS_PER_PAGE),
  )

  if (totalPages <= 1) return null

  const startItem = (currentPage - 1) * RESULTS_PER_PAGE + 1
  const endItem = Math.min(currentPage * RESULTS_PER_PAGE, totalResults)
  const pageItems = buildPageList(currentPage, totalPages)

  return (
    <nav className="pagination-bar" aria-label="Search results pagination">
      <span className="pagination-summary">
        Showing {startItem}–{endItem} of {totalResults}
      </span>

      <div className="pagination-controls">
        <button
          type="button"
          className="page-btn"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
        >
          Prev
        </button>

        {pageItems.map((item) =>
          typeof item === 'string' ? (
            <span key={item} className="page-ellipsis" aria-hidden="true">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className={`page-btn ${item === currentPage ? 'is-active' : ''}`}
              onClick={() => onPageChange(item)}
              aria-current={item === currentPage ? 'page' : undefined}
            >
              {item}
            </button>
          ),
        )}

        <button
          type="button"
          className="page-btn"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
        >
          Next
        </button>
      </div>
    </nav>
  )
}
