import { ChevronLeft, ChevronRight } from "lucide-react";
import "./Pagination.scss";

function Pagination({ currentPage, totalPages, onPageChange, label = "Pages" }) {
    if (totalPages <= 1) return null;

    const startPage = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
    const endPage = Math.min(totalPages, startPage + 4);
    const pages = Array.from(
        { length: endPage - startPage + 1 },
        (_, index) => startPage + index
    );

    return (
        <nav className="pagination" aria-label={label}>
            <button
                className="pagination__button pagination__arrow"
                type="button"
                aria-label="Previous page"
                disabled={currentPage === 1}
                onClick={() => onPageChange(currentPage - 1)}
            >
                <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <div className="pagination__pages">
                {startPage > 1 && (
                    <>
                        <button className="pagination__button" type="button" aria-label="Page 1" onClick={() => onPageChange(1)}>1</button>
                        {startPage > 2 && <span className="pagination__ellipsis" aria-hidden="true">…</span>}
                    </>
                )}
                {pages.map((page) => (
                    <button
                        key={page}
                        className="pagination__button"
                        type="button"
                        aria-label={`Page ${page}`}
                        aria-current={currentPage === page ? "page" : undefined}
                        onClick={() => onPageChange(page)}
                    >
                        {page}
                    </button>
                ))}
                {endPage < totalPages && (
                    <>
                        {endPage < totalPages - 1 && <span className="pagination__ellipsis" aria-hidden="true">…</span>}
                        <button className="pagination__button" type="button" aria-label={`Page ${totalPages}`} onClick={() => onPageChange(totalPages)}>{totalPages}</button>
                    </>
                )}
            </div>
            <span className="pagination__summary" aria-live="polite">Page {currentPage} of {totalPages}</span>
            <button
                className="pagination__button pagination__arrow"
                type="button"
                aria-label="Next page"
                disabled={currentPage === totalPages}
                onClick={() => onPageChange(currentPage + 1)}
            >
                <ChevronRight size={18} aria-hidden="true" />
            </button>
        </nav>
    );
}

export default Pagination;
