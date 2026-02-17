import React, { Fragment, useState } from "react";
import SearchInput from "../Fragments/SearchInput";
import ExportToExcel from "../GenerateReport/ExportToExcel";
import { search } from "../../utils/functions";

const PaginatedTable = (props: {
  theadData: string[];
  keys: string[];
  data: any[];
  onSelected: (item: any) => void;
  tdClassName?: string;
  thClassName?: string;
  style?: React.CSSProperties | undefined;
  dataToDownload: any[];
  downloadDataTitle?: string;
  rowsPerPage: number;
  currentPage: number;
  onSetSelectedPage: (page: number) => void;
  total_pages: number;
}) => {
  const [searchValue, setSearchValue] = useState<string>("");
  const rowsPerPage = props.rowsPerPage;

  const handlePrevPage = () => {
    const pageNumber: number =
      props.currentPage === 1 ? 1 : props.currentPage - 1;
    props.onSetSelectedPage !== undefined &&
      props.onSetSelectedPage(pageNumber);
  };

  const handleNextPage = () => {
    const pageNumber: number =
      props.currentPage === props.total_pages
        ? props.total_pages
        : props.currentPage + 1;
    props.onSetSelectedPage !== undefined &&
      props.onSetSelectedPage(pageNumber);
  };

  const startIdx = (props.currentPage - 1) * rowsPerPage;
  const paginatedData = search(
    props.data.slice(startIdx, startIdx + rowsPerPage),
    searchValue
  ) as any[];

  return (
    <Fragment>
      <div className="flex flow-row items-center justify-between w-full gap-3 mb-2 pr-1">
        <div className="w-full">
          <SearchInput
            searchData={searchValue}
            onChange={(value: string) => setSearchValue(value)}
          />
        </div>
        {props.dataToDownload.length > 0 && (
          <div>
            <ExportToExcel
              fileData={props.dataToDownload}
              fileName={`${props.downloadDataTitle}`}
              btnName="Download Excel"
              className="flex flex-row items-center gap-2 bg-green-500 hover:bg-green-600 text-white p-1 px-4 pl-2 rounded-md"
            />
          </div>
        )}
      </div>
      <div className="w-full overflow-x-auto" style={props.style}>
        <table className="w-auto min-w-full bg-white border border-gray-200 text-xs text-left">
          <thead>
            <tr>
              {props.theadData.map((item, i) => (
                <th key={i + 1} className="py-2 px-2 border w-1 truncate">
                  {item}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item, i) => (
              <tr key={i + 1}>
                {props.keys.map((key, k) => (
                  <td key={k + 1} className="py-2 px-2 border w-1 truncate">
                    {item[key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-1 flex justify-between items-center">
        <button
          onClick={handlePrevPage}
          className="bg-gray-100 hover:bg-accent-400 text-gray-800 hover:text-accent-900 font-normal py-2 px-4 rounded-lg text-sm"
          disabled={props.currentPage === 1}
        >
          Previous
        </button>
        <span className="text-gray-700 text-xs">
          Page {props.currentPage} of {props.total_pages}
        </span>
        <button
          onClick={handleNextPage}
          className="bg-gray-100 hover:bg-accent-400 text-gray-800 hover:text-accent-900 font-normal py-2 px-4 rounded-lg text-sm"
          disabled={props.currentPage === props.total_pages}
        >
          Next
        </button>
      </div>
    </Fragment>
  );
};

export default PaginatedTable;
