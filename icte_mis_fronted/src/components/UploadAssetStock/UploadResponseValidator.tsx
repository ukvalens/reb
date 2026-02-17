import React, { Component, Fragment } from "react";
import {
  BrandInterface,
  CategoryInterface,
  SubCategoryInterface,
} from "../../actions";
import BackButton from "../Fragments/BackButton";
import {
  BsCheckCircleFill,
  BsCheckSquareFill,
  BsQuestionCircle,
  BsTrash3,
} from "react-icons/bs";
import { IoIosUndo } from "react-icons/io";
import Alert, { AlertType } from "../Alert/Alert";
import { NoResultFound } from "../Fragments/NoResultFound";
import { RiFileExcel2Line } from "react-icons/ri";

interface UploadResponseValidatorProps {
  dataForValidation: any[];
  selectedCategory: CategoryInterface;
  selectedSubcategory: SubCategoryInterface;
  selectedBrand: BrandInterface;
  cancelProcess: () => void;
  proceedProcess: (data: any[]) => void;
  uploadAgainData: () => void;
}
interface UploadResponseValidatorState {
  selectedCell: {
    serial_number: string;
    columnKey: string;
    value: string;
    id: string;
  };
  data: any[];
  removeRow: boolean;
  removeRowItem: {
    serial_number: string;
    id: number;
  } | null;
  error: string;
}

export class UploadResponseValidator extends Component<
  UploadResponseValidatorProps,
  UploadResponseValidatorState
> {
  constructor(props: UploadResponseValidatorProps) {
    super(props);
    this.state = {
      selectedCell: {
        columnKey: "",
        serial_number: "",
        value: "",
        id: "",
      },
      data: this.props.dataForValidation
        .filter((itm) => itm.serial_number !== "serial_number")
        .map((item, i) => ({
          ...item,
          id: i + 1,
        })),
      removeRow: false,
      removeRowItem: null,
      error: "",
    };
  }
  updateCellValue = (data: {
    serial_number: string;
    column: string;
    value: string;
    id: number;
  }) => {
    for (const col of this.props.selectedCategory.attributes ?? []) {
      if (col.name === data.column) {
        const response = this.state.data.map((item) => ({
          ...item,
          [col.name]:
            item.serial_number === data.serial_number && item.id === data.id
              ? data.value
              : item[col.name],
        }));
        this.setState({
          data: response,
          selectedCell: {
            columnKey: "",
            serial_number: "",
            value: "",
            id: "",
          },
        });
        return;
      }
    }
  };
  updateSerialNumber = (
    serial_number: string,
    updated_serial_number: string,
    id: number
  ) => {
    this.setState({
      data: this.state.data.map((item) => ({
        ...item,
        serial_number:
          item.serial_number === serial_number && item.id === id
            ? updated_serial_number
            : item.serial_number,
      })),
      selectedCell: {
        columnKey: "",
        serial_number: "",
        value: "",
        id: "",
      },
    });
  };
  removeAsset = (id: number) => {
    this.setState({
      data: this.state.data.filter((itm) => itm.id !== id),
      removeRowItem: null,
    });
  };
  submitData = () => {
    const getEmptySerialNumber = this.state.data.find(
      (itm) => itm.serial_number === ""
    );
    if (getEmptySerialNumber !== undefined) {
      return this.setState({
        error: "Please fill all serial numbers are required",
      });
    }
    // Verify data
    for (const item of this.props.selectedCategory.attributes ?? []) {
      const getEmptyData = this.state.data.find((itm) => itm[item.name] === "");
      const getInvalidData = this.state.data.find(
        (itm) =>
          item.values?.find((test) => test === itm[item.name]) === undefined
      );
      if (getEmptyData !== undefined) {
        return this.setState({
          error:
            item.name +
            " is required for asset having serial number " +
            getEmptyData.serial_number,
        });
      }
      if (getInvalidData !== undefined) {
        return this.setState({
          error:
            "Asset " +
            getInvalidData.serial_number +
            +" is having invalid " +
            item.name +
            " value of " +
            getInvalidData[item.name],
        });
      }
    }
    this.props.proceedProcess(this.state.data);
  };
  render() {
    // const tableColumns = this.props.dataForValidation.shift();
    return (
      <Fragment>
        <div className="min-h-screen">
          <div className="flex flex-row items-center justify-between gap-0 px-2 py-2">
            <div className="flex flex-row items-center gap-2">
              <BackButton
                title="Cancel process"
                className="bg-red-50 text-red-700 text-sm rounded-lg mr-2 truncate"
                onClick={this.props.cancelProcess}
              />
              <div className="font-bold mr-2 w-96">
                Uploaded Data Validation
              </div>
              <div className="bg-primary-50 text-primary-800 text-xs px-3 py-1 rounded-full truncate">
                {this.props.selectedCategory.assets_categories_name}
              </div>
              <div className="bg-primary-50 text-primary-800 text-xs px-3 py-1 rounded-full truncate">
                {this.props.selectedSubcategory.name}
              </div>
              <div className="bg-primary-50 text-primary-800 text-xs px-3 py-1 rounded-full truncate">
                {this.props.selectedBrand.name}
              </div>
            </div>
            <div className="flex flex-row items-center justify-end gap-2 w-full">
              <div
                onClick={() =>
                  this.setState({ removeRow: !this.state.removeRow })
                }
                className="border border-red-400 hover:border-white rounded-md px-4 py-2 text-sm cursor-pointer hover:bg-red-600 hover:text-white flex flex-row items-center gap-2 pl-2 group"
              >
                <div>
                  {this.state.removeRow === false ? (
                    <BsTrash3 className="text-base text-red-700 group-hover:text-white" />
                  ) : (
                    <IoIosUndo className="text-base text-red-700 group-hover:text-white" />
                  )}
                </div>
                <span>{this.state.removeRow === true ? "Back" : "Remove"}</span>
              </div>
              {this.state.removeRow === false && this.state.data.length > 0 && (
                <div
                  onClick={() => this.submitData()}
                  className="h-9 bg-green-600 text-white px-4 py-2 pl-3 rounded-md font-bold cursor-pointer hover:bg-green-700 flex flex-row items-center justify-center gap-2"
                >
                  <BsCheckCircleFill className="text-base" />
                  <span>Save assets data</span>
                </div>
              )}
            </div>
          </div>
          {this.state.error !== "" && (
            <div className="p-2">
              <Alert
                alertType={AlertType.DANGER}
                title={"Validation error"}
                description={this.state.error}
                close={() => this.setState({ error: "" })}
              />
            </div>
          )}
          <div className="w-full overflow-x-auto min-h-screen">
            {this.state.data.length === 0 ? (
              <div className="p-3">
                <NoResultFound
                  title="No data uploaded found!"
                  description="Please click the following button to upload again!"
                  button={
                    <div
                      onClick={this.props.uploadAgainData}
                      className="bg-primary-700 text-white px-4 py-2 pl-3 rounded-md font-bold cursor-pointer hover:bg-primary-800 flex flex-row items-center justify-center gap-2 mt-2"
                    >
                      <RiFileExcel2Line className="text-xl" />
                      <span>Upload Assets Excel</span>
                    </div>
                  }
                />
              </div>
            ) : (
              <table className="text-xs text-left min-w-full">
                <thead>
                  <tr>
                    {this.state.removeRow === true && (
                      <th className="p-2 border"></th>
                    )}
                    <th className="p-2 border w-1 text-center">#</th>
                    <th className="p-2 border truncate">Serial Number</th>
                    {(this.props.selectedCategory.attributes ?? []).map(
                      (item, i) => (
                        <th className="p-2 border truncate" key={i + 1}>
                          {item.name}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {this.state.data.map((item, i) => (
                    <tr key={i + 1}>
                      {this.state.removeRow === true && (
                        <td className="px-1 w-1 relative">
                          <div
                            onClick={() =>
                              this.setState({
                                removeRowItem:
                                  this.state.removeRowItem?.serial_number ===
                                    item.serial_number &&
                                  this.state.removeRowItem?.id === item.id
                                    ? {
                                        id: "",
                                        serial_number: "",
                                      }
                                    : {
                                        id: item.id,
                                        serial_number: item.serial_number,
                                      },
                              })
                            }
                            className={`flex items-center justify-center h-8 w-8 rounded ${
                              this.state.removeRowItem?.serial_number ===
                                item.serial_number &&
                              this.state.removeRowItem?.id === item.id
                                ? "border-yellow-600 bg-yellow-600 text-white"
                                : "text-red-700 bg-red-50 hover:bg-red-600 hover:text-white border border-red-500 hover:border-red-600"
                            } cursor-pointer animate__animated animate__bounceIn animate__faster`}
                          >
                            {this.state.removeRowItem?.serial_number ===
                              item.serial_number &&
                            this.state.removeRowItem?.id === item.id ? (
                              <IoIosUndo className="text-base" />
                            ) : (
                              <BsTrash3 className="text-base" />
                            )}
                          </div>
                          {this.state.removeRow === true &&
                            this.state.removeRowItem?.serial_number ===
                              item.serial_number &&
                            this.state.removeRowItem?.id === item.id && (
                              <div
                                className="absolute left-10 top-1 p-3 py-2 pb-3 bg-yellow-600 text-white shadow-xl z-20 rounded-md flex flex-row gap-2 animate__animated animate__bounceIn animate__faster"
                                style={{ minWidth: "400px" }}
                              >
                                <div>
                                  <BsQuestionCircle className="text-4xl" />
                                </div>
                                <div className="w-full -mt-1">
                                  <div className="font-bold text-base">
                                    Remove{" "}
                                    {this.state.removeRowItem?.serial_number}
                                  </div>
                                  <div className="text-xs">
                                    Are you sure do you want to remove asset{" "}
                                    {this.state.removeRowItem?.serial_number}?
                                  </div>
                                  <div className="flex flex-row items-center justify-end gap-2 mt-2">
                                    <div
                                      onClick={() =>
                                        this.setState({ removeRowItem: null })
                                      }
                                      className="rounded-md bg-yellow-600 border border-white cursor-pointer text-white px-3 py-1"
                                    >
                                      Cancel
                                    </div>
                                    <div
                                      onClick={() => this.removeAsset(item.id)}
                                      className="rounded-md bg-white hover:bg-red-600 cursor-pointer text-black hover:text-white border border-white px-3 py-1"
                                    >
                                      Remove
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                        </td>
                      )}
                      <td className="">
                        <div className="w-8 text-center border rounded h-8 flex items-center justify-center">
                          {i + 1}
                        </div>
                      </td>
                      <td>
                        {this.state.selectedCell.columnKey ===
                          "serial_number" &&
                        this.state.selectedCell.serial_number ===
                          item.serial_number &&
                        this.state.selectedCell.id === item.id ? (
                          <div className="relative">
                            <input
                              className="p-2 border border-primary-700 rounded truncate hover:border-primary-700 hover:text-primary-800 cursor-pointer h-full w-full focus:outline-none text-primary-800"
                              value={this.state.selectedCell.value}
                              onChange={(e) =>
                                this.setState({
                                  selectedCell: {
                                    ...this.state.selectedCell,
                                    value: e.target.value,
                                    id: item.id,
                                  },
                                })
                              }
                              autoFocus={true}
                            />
                            <BsCheckSquareFill
                              onClick={() => {
                                this.updateSerialNumber(
                                  this.state.selectedCell.serial_number,
                                  this.state.selectedCell.value,
                                  item.id
                                );
                              }}
                              className="text-2xl absolute right-1 text-primary-800 top-1 bottom-0 cursor-pointer"
                            />
                          </div>
                        ) : (
                          <div
                            onClick={() =>
                              this.setState({
                                selectedCell: {
                                  columnKey: "serial_number",
                                  serial_number: item.serial_number,
                                  value: item.serial_number,
                                  id: item.id,
                                },
                              })
                            }
                            className={`p-2 border rounded truncate ${
                              item.serial_number === ""
                                ? "border-red-500 text-red-600 hover:bg-red-50"
                                : this.state.data.filter(
                                    (itm) =>
                                      itm.serial_number === item.serial_number
                                  ).length > 1
                                ? "bg-red-100 text-red-800 font-bold border-red-300"
                                : "hover:border-primary-700 hover:text-primary-800"
                            } cursor-pointer h-full w-full`}
                          >
                            {item.serial_number === "" ? (
                              <span className="text-xs italic">Missing</span>
                            ) : (
                              item.serial_number
                            )}
                            {this.state.data.filter(
                              (itm) => itm.serial_number === item.serial_number
                            ).length > 1 && "(Duplicated)"}
                          </div>
                        )}
                      </td>
                      {(this.props.selectedCategory.attributes ?? []).map(
                        (itemData, ia) => (
                          <td key={ia + 1}>
                            {this.state.selectedCell.serial_number ===
                              item.serial_number &&
                            this.state.selectedCell.columnKey ===
                              itemData.name &&
                            this.state.selectedCell.id === item.id ? (
                              <div className="relative">
                                <input
                                  className="p-2 border border-primary-700 rounded truncate hover:border-primary-700 hover:text-primary-800 cursor-pointer h-full w-full focus:outline-none text-primary-800"
                                  value={this.state.selectedCell.value}
                                  disabled={true}
                                  autoFocus={true}
                                />
                                <BsCheckSquareFill
                                  onClick={() => {
                                    this.updateCellValue({
                                      column: this.state.selectedCell.columnKey,
                                      serial_number:
                                        this.state.selectedCell.serial_number,
                                      value: this.state.selectedCell.value,
                                      id: item.id,
                                    });
                                  }}
                                  className="text-2xl absolute right-1 text-primary-800 top-1 bottom-0 cursor-pointer"
                                />
                                <div className="absolute left-0 right-0 bg-white rounded-md p-2 shadow-xl border animate__animated animate__fadeInUp animate__faster">
                                  {itemData.values?.map((val, v) => (
                                    <div
                                      key={v + 1}
                                      className={`flex flex-row items-center gap-2 w-full ${
                                        val === this.state.selectedCell.value
                                          ? "bg-primary-50 text-primary-700"
                                          : "text-gray-400 hover:bg-primary-50 hover:text-primary-700"
                                      } cursor-pointer p-2 rounded-md mb-2`}
                                      onClick={() =>
                                        this.updateCellValue({
                                          column:
                                            this.state.selectedCell.columnKey,
                                          serial_number:
                                            this.state.selectedCell
                                              .serial_number,
                                          value: val,
                                          id: item.id,
                                        })
                                      }
                                    >
                                      {val === this.state.selectedCell.value ? (
                                        <div>
                                          <BsCheckCircleFill className="text-lg text-green-600" />
                                        </div>
                                      ) : (
                                        <div className="w-5"></div>
                                      )}
                                      <div>{val}</div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ) : (
                              <div
                                onClick={() =>
                                  this.setState({
                                    selectedCell: {
                                      columnKey: itemData.name,
                                      serial_number: item.serial_number,
                                      value: item[itemData.name],
                                      id: item.id,
                                    },
                                  })
                                }
                                className={`p-2 border rounded truncate ${
                                  item[itemData.name] === "" ||
                                  itemData.values?.find(
                                    (testData) =>
                                      (testData ?? "").trim() ===
                                      (item[itemData.name] ?? "").trim()
                                  ) === undefined
                                    ? "border-red-500 text-red-600 hover:bg-red-50"
                                    : "hover:border-primary-700 hover:text-primary-800"
                                } cursor-pointer h-full w-full`}
                              >
                                {item[itemData.name] === "" ? (
                                  <span className="text-xs italic">
                                    Missing
                                  </span>
                                ) : (
                                  item[itemData.name]
                                )}
                              </div>
                            )}
                          </td>
                        )
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </Fragment>
    );
  }
}
