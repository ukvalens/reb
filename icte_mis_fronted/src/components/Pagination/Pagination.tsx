import React from "react";
import { GrFormNextLink, GrFormPreviousLink } from "react-icons/gr";

interface PaginationProps {
  total_pages: number;
  current_page: number;
  onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({
  total_pages,
  current_page,
  onPageChange,
}) => {
  const handlePrevious = () => {
    if (current_page > 1) {
      onPageChange(current_page - 1);
    }
  };

  const handleNext = () => {
    if (current_page < total_pages) {
      onPageChange(current_page + 1);
    }
  };

  const handlePageClick = (page: number) => {
    if (page !== current_page) {
      onPageChange(page);
    }
  };

  const renderPageNumbers = () => {
    const pageNumbers = [];

    let startNumber, endNumber;

    if (current_page < 2) {
      startNumber = 1;
      endNumber = Math.min(total_pages, current_page + 2);
    } else if (current_page === total_pages) {
      startNumber = Math.max(total_pages - 2, 1);
      endNumber = total_pages;
    } else {
      startNumber = current_page - 1;
      endNumber = current_page + 1;
    }

    for (let i = startNumber; i <= endNumber; i++) {
      pageNumbers.push(
        <button
          key={i}
          onClick={() => handlePageClick(i)}
          className={`mx-0.5 px-2 py-1 border rounded-full hover:bg-primary-100 hover:text-primary-700 text-xs cursor-pointer ${
            i === current_page
              ? "bg-primary-700 text-white"
              : "bg-white text-primary-700"
          }`}
        >
          {i}
        </button>
      );
    }

    return pageNumbers;
  };

  return (
    <div className="flex justify-center items-center mt-4">
      <button
        onClick={handlePrevious}
        className={`mx-1 px-2 py-1 flex items-center gap-1 border cursor-pointer text-xs rounded-md  hover:bg-primary-100 hover:text-primary-700   ${
          current_page === 1
            ? "bg-gray-300 cursor-not-allowed"
            : "bg-white text-primary-700"
        }`}
        disabled={current_page === 1}
      >
        <GrFormPreviousLink />
      </button>
      {renderPageNumbers()}
      <button
        onClick={handleNext}
        className={`mx-1 px-2 py-1 flex items-center gap-1 border cursor-pointer text-xs rounded-md  hover:bg-primary-100 hover:text-primary-700 ${
          current_page === total_pages
            ? "bg-gray-300 cursor-not-allowed"
            : "bg-white text-primary-700"
        }`}
        disabled={current_page === total_pages}
      >
        <GrFormNextLink />
      </button>
    </div>
  );
};

export default Pagination;
