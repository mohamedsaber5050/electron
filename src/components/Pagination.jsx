const Pagination = ({ currentPage, totalPages, onPageChange, maxVisiblePages = 4 }) => {
    const getPaginationItems = () => {
        const items = [];
        const startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
        const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

        // Adjust startPage if endPage is at the limit
        const adjustedStartPage = Math.max(1, endPage - maxVisiblePages + 1);

        // "First" and "..." at the beginning
        if (adjustedStartPage > 1) {
            items.push(
                <button key="first" onClick={() => onPageChange(1)} className="w-10 h-10 rounded-lg text-light-700 hover:bg-light-100">
                    1
                </button>
            );
            if (adjustedStartPage > 2) {
                items.push(<span key="start-ellipsis" className="w-10 h-10 flex items-center justify-center text-light-500">...</span>);
            }
        }

        // Page numbers
        for (let i = adjustedStartPage; i <= endPage; i++) {
            items.push(
                <button
                    key={i}
                    onClick={() => onPageChange(i)}
                    className={`w-10 h-10 rounded-lg ${currentPage === i ? 'bg-primary-500 text-white' : 'text-light-700 hover:bg-light-100'}`}
                >
                    {i}
                </button>
            );
        }

        // "..." and "Last" at the end
        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                items.push(<span key="end-ellipsis" className="w-10 h-10 flex items-center justify-center text-light-500">...</span>);
            }
            items.push(
                <button key="last" onClick={() => onPageChange(totalPages)} className="w-10 h-10 rounded-lg text-light-700 hover:bg-light-100">
                    {totalPages}
                </button>
            );
        }

        return items;
    };

    if (totalPages <= 1) {
        return null;
    }

    return (
        <div className="flex items-center gap-2">
            <button
                className="p-2 text-light-700 hover:bg-light-100 rounded-lg disabled:text-light-400 disabled:cursor-not-allowed"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
            >
                السابق
            </button>

            {getPaginationItems()}

            <button
                className="p-2 text-light-700 hover:bg-light-100 rounded-lg disabled:text-light-400 disabled:cursor-not-allowed"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
            >
                التالي
            </button>
        </div>
    );
};

export default Pagination;
