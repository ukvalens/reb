import React from "react";
import * as FileSaver from "file-saver";
import * as XLSX from "xlsx";
import { FiDownload } from "react-icons/fi";

interface ExportToExcelProps {
  fileData: any[];
  fileName: string;
  btnName?: string;
  className?: string;
  showIcon?: boolean;
}

const DownloadCSV: React.FC<ExportToExcelProps> = ({
  fileData,
  fileName,
  btnName = "CSV",
  className = "flex items-center gap-1 px-2 py-1 pr-3 rounded text-green-700 bg-white border hover:text-white hover:bg-green-700 border-green-600 font-bold",
  showIcon = true,
}) => {
  const fileType = ".csv";
  const fileExtension = ".csv";

  const exportToCSV = (apiData: any[], fileName: string) => {
    const ws = XLSX.utils.json_to_sheet(apiData);
    const wb = { Sheets: { data: ws }, SheetNames: ["data"] };
    const excelBuffer = XLSX.write(wb, { bookType: "csv", type: "array" });
    const data = new Blob([excelBuffer], { type: fileType });
    FileSaver.saveAs(data, fileName + fileExtension);
  };

  return (
    <button
      onClick={(e) => exportToCSV(fileData, fileName)}
      className={className}
    >
      {showIcon && (
        <div>
          <FiDownload
            className="text-xl"
            style={{ marginTop: "3px", marginBottom: "3px" }}
          />
        </div>
      )}
      {btnName}
    </button>
  );
};

export default React.memo(DownloadCSV);
