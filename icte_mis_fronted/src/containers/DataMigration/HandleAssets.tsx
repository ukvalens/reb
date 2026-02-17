import React, { Component, useState } from "react";
import BackButton from "../../components/Fragments/BackButton";
import SearchInput from "../../components/Fragments/SearchInput";
import * as XLSX from "xlsx";
import { capitalizeFirstLetters, commaFy, search } from "../../utils/functions";
import {
  BrandInterface,
  CategoryInterface,
  SchoolInterface,
  SubCategoryInterface,
} from "../../actions";
import { BsCheckCircleFill, BsCheckSquareFill } from "react-icons/bs";
import Alert, { AlertType } from "../../components/Alert/Alert";
import {
  AssetConditionEnum,
  AssetUserEnum,
  DataMigrationConditions,
  DataMigrationDataInterface,
  DataMigrationSchoolLevels,
  DataMigrationUsers,
  FC_UploadAssetsMigration,
  assetLevelEnum,
} from "../../actions/assets.action";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { UploadedDataSummaryValidation } from "./UploadedDataSummaryValidation";
import { MdClose } from "react-icons/md";

export const trimItem = (item: any) => {
  return typeof item === "string"
    ? item.trim()
    : item !== undefined
    ? item
    : "";
};

const validateAssetCondition = (condition: string) => {
  if (
    condition?.toLowerCase()?.trim() !==
      AssetConditionEnum.GOOD.toLowerCase() &&
    condition?.toLowerCase()?.trim() !== AssetConditionEnum.BAD.toLowerCase() &&
    condition?.toLowerCase()?.trim() !==
      AssetConditionEnum.OBSOLETE.toLowerCase()
  ) {
    return false;
  }
  return true;
};

const validateAssetUser = (user: string) => {
  if (
    user?.toLowerCase()?.trim() !== AssetUserEnum.HEAD_TEACHER.toLowerCase() &&
    user?.toLowerCase()?.trim() !== AssetUserEnum.SCHOOL.toLowerCase() &&
    user?.toLowerCase()?.trim() !== AssetUserEnum.STAFF.toLowerCase() &&
    user?.toLowerCase()?.trim() !== AssetUserEnum.STUDENT.toLowerCase() &&
    user?.toLowerCase()?.trim() !== AssetUserEnum.TEACHER.toLowerCase()
  ) {
    return false;
  }
  return true;
};

const validateAssetLevel = (level: string) => {
  if (
    level?.toLowerCase()?.trim() !== assetLevelEnum.PRE_PRIMARY.toLowerCase() &&
    level?.toLowerCase()?.trim() !== assetLevelEnum.PRIMARY.toLowerCase() &&
    level?.toLowerCase()?.trim() !== assetLevelEnum.SECONDARY.toLowerCase()
  ) {
    return false;
  }
  return true;
};

export interface DataMigrationDataUploadInterface {
  asset_code: string | undefined;
  condition: AssetConditionEnum | undefined;
  level: assetLevelEnum | undefined;
  serial_number: string | undefined;
  user: AssetUserEnum | undefined;
  price: string | undefined;
  delivery_date: string | undefined;
  warranty_period: string | undefined;
  distribution_date: string | undefined;
  currency: string | undefined;
  [key: string]: string | undefined;
  subcategory: string;
  brand: string;
  supplier: string;
}

interface HandleAssetsProps {
  selectedCategory: CategoryInterface;
  selectedSchool: SchoolInterface;
  assetsFile: File;
  onBack: () => void;
  onSubmitted: () => void;
  subcategories: SubCategoryInterface[];
  brands: BrandInterface[];
}
interface HandleAssetsState {
  searchData: string;
  error: string;
  dataToBeSubmitted: {
    sheet_name: string;
    data: DataMigrationDataUploadInterface[];
  }[];
  selectedSheetName: string;
  selectedCell: {
    columnKey: string;
    serial_number: string;
    value: string;
    index: string;
  };
  itemToBeRemoved: {
    serial_number: string;
    index: string;
    asset_code: string;
  } | null;
  success: string;
  loading: boolean;
  isValidated: boolean;
}

const DisplayValidatedData = (props: {
  serial_number: string;
  data?: string;
  fixed: boolean;
  isUnique: boolean;
  isValid: boolean;
  onSubmitData: (data: string) => void;
  validData: string[];
}) => {
  const [open, setOpen] = useState(false);
  if (props.data === undefined || props.data === "") {
    return (
      <td
        className={`${
          props.fixed === true
            ? "sticky left-0 bg-white text-primary-800 p-2"
            : ""
        } ${
          props.isValid === false
            ? "bg-red-50 text-red-700"
            : "bg-gray-50 text-gray-400 p-2"
        } border border-gray-200 truncate relative`}
      >
        {props.isValid === false ? (
          <div
            className="cursor-pointer hover:text-primary-800 px-2 py-1 w-full"
            onClick={() => setOpen(true)}
          >
            Missing
          </div>
        ) : (
          ""
        )}
        {open === true && (
          <div className="fixed p-2 bg-green-50 rounded-lg z-10 border-2 border-green-500 animate__animated animate__fadeInRight animate__faster">
            <div className="flex flex-row items-center justify-between gap-5 w-full mb-3">
              <div className="font-bold uppercase text-primary-800 text-base">
                {props.serial_number} - Choose Correct Missing Value
              </div>
              <div
                onClick={() => setOpen(false)}
                className="p-1 pr-2 cursor-pointer"
              >
                <MdClose className="text-xl text-red-600 cursor-pointer" />
              </div>
            </div>
            <div>
              {props.validData.map((val, v) => (
                <div
                  key={v + 1}
                  className={`flex flex-row items-center gap-2 w-full text-gray-600 bg-white hover:bg-primary-700 hover:text-white cursor-pointer p-2 pl-3 rounded-md mb-1`}
                  onClick={() => {
                    props.onSubmitData(val);
                    setOpen(false);
                  }}
                >
                  <div className="capitalize">{val}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </td>
    );
  }
  return (
    <td
      className={`${
        props.fixed === true ? "sticky left-0 bg-white text-primary-800" : ""
      } ${
        props.isValid === false ? "bg-red-50 text-red-700" : ""
      } p-2 border border-gray-200 truncate hover:bg-primary-50 hover:text-primary-800 cursor-pointer`}
    >
      {props.data}
    </td>
  );
};

const DuplicatedItem = (props: {
  data: {
    serial_number: string;
    index: string;
  };
  fixed: boolean;
  toBeRemoved: {
    serial_number: string;
    index: string;
    asset_code: string;
  } | null;
  onResolveItem: () => void;
  setToBeResolved: () => void;
}) => {
  return (
    <td
      className={`${
        props.fixed === true ? "sticky left-0 bg-white text-primary-800" : ""
      } p-0 px-0 border border-gray-200 truncate bg-red-50 text-red-700 cursor-pointer`}
    >
      {props.toBeRemoved?.serial_number !== props.data.serial_number &&
      props.toBeRemoved?.index !== props.data.index ? (
        <div className="py-1 px-2" onClick={() => props.setToBeResolved()}>
          {props.data.serial_number}(Duplicated)
        </div>
      ) : (
        <div className="bg-green-50 text-green-700 hover:bg-green-100 px-3 py-2 pr-2 font-bold rounded-md w-max text-sm text-center">
          {props.data.serial_number}__{props.toBeRemoved.asset_code}{" "}
          <span
            onClick={props.onResolveItem}
            className="px-3 py-1 rounded-md bg-green-600 text-white"
          >
            Apply
          </span>
        </div>
      )}
    </td>
  );
};

export class HandleAssets extends Component<
  HandleAssetsProps,
  HandleAssetsState
> {
  constructor(props: HandleAssetsProps) {
    super(props);
    this.state = {
      searchData: "",
      error: "",
      dataToBeSubmitted: [],
      selectedSheetName: "",
      selectedCell: {
        columnKey: "",
        index: "",
        serial_number: "",
        value: "",
      },
      itemToBeRemoved: null,
      success: "",
      loading: false,
      isValidated: false,
    };
  }

  getBrandByName = (brand_name: string) => {
    const res = (this.props.brands ?? []).find(
      (itm) => itm.name.toLowerCase().trim() === brand_name.toLowerCase().trim()
    );
    return res ?? null;
  };

  getSubcategoryByName = (subcategory_name: string) => {
    const res = (this.props.subcategories ?? []).find(
      (itm) =>
        itm.name.toLowerCase().trim() === subcategory_name.toLowerCase().trim()
    );
    return res ?? null;
  };

  readExcelFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const data = new Uint8Array(event.target?.result as ArrayBuffer);
      const workbook = XLSX.read(data, { type: "array" });

      workbook.SheetNames.forEach((sheetName, i) => {
        const worksheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json(worksheet);
        this.setState({
          dataToBeSubmitted: [
            ...this.state.dataToBeSubmitted,
            {
              sheet_name: sheetName,
              data: json
                .filter(
                  (itm: any) =>
                    itm.serial_number !== undefined &&
                    itm.serial_number?.trim() !== ""
                )
                .map((item: any, index) => ({
                  ...item,
                  asset_code: trimItem(item.asset_code),
                  condition: trimItem(item.condition),
                  level: trimItem(item.level),
                  serial_number: trimItem(item.serial_number),
                  user: trimItem(item.user),
                  price: trimItem(item.price),
                  delivery_date: trimItem(item.delivery_date),
                  warranty_period: trimItem(item.warranty_period),
                  distribution_date: trimItem(item.distribution_date),
                  currency: trimItem(item.currency),
                  subcategory: trimItem(item.subcategory),
                  brand: trimItem(item.brand),
                  supplier: trimItem(item.supplier),
                  index: i + index + 1,
                })) as DataMigrationDataUploadInterface[],
            },
          ],
        });
      });
    };
    reader.readAsArrayBuffer(file);
  };
  getSheetData = () => {
    var response:
      | {
          sheet_name: string;
          data: DataMigrationDataUploadInterface[];
        }
      | undefined = undefined;
    if (this.state.dataToBeSubmitted.length === 0) {
      return [];
    }
    if (this.state.selectedSheetName === "") {
      this.setState({
        selectedSheetName: this.state.dataToBeSubmitted[0].sheet_name,
      });
      response = this.state.dataToBeSubmitted.find(
        (itm) => itm.sheet_name === this.state.dataToBeSubmitted[0].sheet_name
      );
    } else {
      response = this.state.dataToBeSubmitted.find(
        (itm) => itm.sheet_name === this.state.selectedSheetName
      );
    }
    if (response !== undefined) {
      const duplicatedSerialNumber = response.data.filter(
        (itm) =>
          this.getSerialNumberCounts(
            itm.serial_number ?? "",
            itm.asset_code ?? ""
          ) > 1 ||
          trimItem(itm.brand) === "" ||
          trimItem(itm.subcategory) === "" ||
          trimItem(itm.serial_number) === "" ||
          trimItem(itm.asset_code) === "" ||
          trimItem(itm.level) === "" ||
          trimItem(itm.condition) === "" ||
          trimItem(itm.user) === ""
      );
      const remainingAssets = response.data.filter(
        (itm) =>
          duplicatedSerialNumber.find(
            (test) => test.serial_number === itm.serial_number
          ) === undefined
      );
      return [...duplicatedSerialNumber, ...remainingAssets];
    }
    return [];
  };

  getAllSheetsData = (): DataMigrationDataUploadInterface[] => {
    var response: DataMigrationDataUploadInterface[] = [];
    if (this.state.dataToBeSubmitted.length === 0) {
      return [];
    }
    for (const item of this.state.dataToBeSubmitted) {
      if (item.data.length > 0) {
        response = [...response, ...item.data];
      }
    }
    return response;
  };

  getSerialNumberCounts = (serial_number: string, asset_code: string) => {
    // Check this one
    var response: number = 0;
    for (const item of this.state.dataToBeSubmitted) {
      response += item.data.filter(
        (itm) => itm.serial_number === serial_number
      ).length;
    }
    return response;
  };

  getTotalDuplicates = () => {
    var total: number = 0;
    if (this.getAllSheetsData().length > 0) {
      total = this.getAllSheetsData().filter(
        (itm) =>
          this.getSerialNumberCounts(
            itm.serial_number ?? "",
            itm.asset_code ?? ""
          ) > 1
      ).length;
    }
    return total;
  };

  updateSpecificationCellValue = (data: {
    serial_number: string;
    column: string;
    value: string;
    index: number;
  }) => {
    if (this.state.loading === false) {
      const sheetsList: {
        sheet_name: string;
        data: DataMigrationDataUploadInterface[];
      }[] = [];
      for (const sheet of this.state.dataToBeSubmitted) {
        for (const col of this.props.selectedCategory.attributes ?? []) {
          if (col.name === data.column) {
            const response = sheet.data.map((item: any) => ({
              ...item,
              [col.name]:
                item.serial_number === data.serial_number &&
                data.column === col.name &&
                item.index === data.index
                  ? data.value
                  : item[col.name],
            })) as DataMigrationDataUploadInterface[];
            sheetsList.push({
              data: response,
              sheet_name: sheet.sheet_name,
            });
          }
        }
      }
      this.setState({
        dataToBeSubmitted: sheetsList,
        selectedCell: {
          serial_number: "",
          value: "",
          index: "",
          columnKey: "",
        },
      });
    }
  };

  ResolveDuplicateItem = (data: { serial_number: string; index: number }) => {
    if (this.state.loading === false) {
      const sheetsList: {
        sheet_name: string;
        data: DataMigrationDataUploadInterface[];
      }[] = [];
      for (const sheet of this.state.dataToBeSubmitted) {
        const response = sheet.data.map((item) => ({
          ...item,
          serial_number:
            item.serial_number === data.serial_number &&
            item.index?.toString() === data.index.toString()
              ? item.serial_number + "__" + item.asset_code
              : item.serial_number,
        }));
        sheetsList.push({
          data: response,
          sheet_name: sheet.sheet_name,
        });
      }
      this.setState({
        dataToBeSubmitted: sheetsList,
      });
    }
  };

  componentDidMount(): void {
    if (this.props.assetsFile) {
      this.readExcelFile(this.props.assetsFile);
    }
  }

  //   Submit data
  onSubmitData = () => {
    // validation
    for (const sheet of this.state.dataToBeSubmitted) {
      for (const item of sheet.data) {
        // Missing serial number validation
        if (
          item.serial_number === undefined ||
          item.serial_number?.trim() === ""
        ) {
          return this.setState({
            error: `Missing serial number in sheet ${sheet.sheet_name}`,
          });
        }
        // Missing asset code validation
        if (item.asset_code === undefined || item.asset_code?.trim() === "") {
          return this.setState({
            error: `Missing serial number in sheet ${sheet.sheet_name}`,
          });
        }
        // Duplication check
        if (
          this.getSerialNumberCounts(
            item.serial_number ?? "",
            item.asset_code ?? ""
          ) > 1
        ) {
          return this.setState({
            error: `${item.serial_number} is duplicated in sheet ${sheet.sheet_name}`,
          });
        }
        // Asset code validation
        if (item.asset_code === undefined || item.asset_code?.trim() === "") {
          return this.setState({
            error: `Missing asset code on serial number ${item.serial_number} in sheet ${sheet.sheet_name}`,
          });
        }
        // Validate subcategory
        if (this.getSubcategoryByName(item.subcategory) === null) {
          return this.setState({
            error: `Invalid subcategory: ${item.subcategory} on serial number ${item.serial_number} in sheet ${sheet.sheet_name}`,
          });
        }
        // Validate brand name
        if (this.getBrandByName(item.brand) === null) {
          return this.setState({
            error: `Invalid brand: ${item.brand} on serial number ${item.serial_number} in sheet ${sheet.sheet_name}`,
          });
        }
        // Validation: condition
        if (validateAssetCondition(item.condition ?? "") === false) {
          return this.setState({
            error: `Invalid condition ${item.condition} is not valid on serial number ${item.serial_number} in sheet ${sheet.sheet_name}`,
          });
        }
        // Validation: condition
        if (validateAssetLevel(item.level ?? "") === false) {
          return this.setState({
            error: `Invalid level ${item.level} is not valid on serial number ${item.serial_number} in sheet ${sheet.sheet_name}`,
          });
        }
        // Validation: condition
        if (validateAssetUser(item.user ?? "") === false) {
          return this.setState({
            error: `Invalid user ${item.user} is not valid on serial number ${item.serial_number} in sheet ${sheet.sheet_name}`,
          });
        }
        // Attributes validation
        for (const attribute of this.props.selectedCategory.attributes ?? []) {
          if (
            item[attribute.name] !== undefined &&
            attribute.values?.find(
              (testData) =>
                (testData ?? "").trim() === (item[attribute.name] ?? "").trim()
            ) === undefined
          ) {
            return this.setState({
              error: `Invalid ${attribute.name} of ${
                item[attribute.name]
              } on serial number ${item.serial_number} in sheet ${
                sheet.sheet_name
              }`,
            });
          }
        }
      }
    }

    // Formatting data
    var formattedData: DataMigrationDataInterface[] = [];
    var tempData: DataMigrationDataUploadInterface[] = [];
    for (const item of this.state.dataToBeSubmitted) {
      tempData = [...tempData, ...item.data];
    }

    formattedData = tempData.map((item) => ({
      assets_categories_id:
        this.props.selectedCategory.assets_categories_id.toString(),
      assets_tag: item.asset_code,
      condition: item.condition ?? "",
      delivery_date: item.delivery_date ?? "",
      distribution_date: item.distribution_date ?? "",
      level_code: item.level ?? "", // Placed enum
      name: this.props.selectedCategory.assets_categories_name,
      price: item.price ?? "",
      school_code: this.props.selectedSchool.school_code,
      serial_number: item.serial_number,
      specification: {},
      users: item.user ?? "",
      warrant_period: item.warranty_period ?? "",
      currency: item.currency,
      supplier_name: item.supplier,
      assets_sub_categories_id:
        this.getSubcategoryByName(item.subcategory) === null
          ? ""
          : this.getSubcategoryByName(item.subcategory)!.id,
      brand_id:
        this.getBrandByName(item.brand) === null
          ? ""
          : this.getBrandByName(item.brand)!.id,
    })) as DataMigrationDataInterface[];

    for (const attribute of this.props.selectedCategory.attributes ?? []) {
      const attributeName = attribute.name;
      formattedData = formattedData.map((item) => ({
        ...item,
        specification: {
          ...item.specification,
          [attributeName]: item.specification[attributeName] ?? "",
        },
      }));
    }

    this.setState({ loading: true });
    FC_UploadAssetsMigration(
      formattedData,
      (
        loading: boolean,
        res: {
          type: "SUCCESS" | "ERROR";
          msg: string;
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ success: res.msg, loading: false, error: "" });
          setTimeout(() => {
            this.props.onSubmitted();
          }, 400000);
        }
        if (res?.type === "ERROR") {
          this.setState({ error: res.msg, success: "", loading: false });
        }
      }
    );
  };

  resolveAllDuplicates = () => {
    for (const item of this.getAllSheetsData()) {
      if (
        this.getSerialNumberCounts(
          item.serial_number ?? "",
          item.asset_code ?? ""
        ) > 1
      ) {
        this.ResolveDuplicateItem({
          index: parseInt(item.index ?? ""),
          serial_number: item.serial_number ?? "",
        });
      }
    }
  };

  onUpdateDataItem = (data: {
    type: "SUBCATEGORY" | "BRAND" | "LEVEL" | "USER" | "CONDITION";
    serial_number: string;
    updatedData: string;
  }) => {
    if (
      window.confirm(
        `Are you sure do you want to add ${capitalizeFirstLetters(
          data.updatedData
        )} on ${data.serial_number}?`
      ) === true
    ) {
      var response: {
        data: DataMigrationDataUploadInterface[];
        sheet_name: string;
      }[] = [];
      for (const item of this.state.dataToBeSubmitted) {
        var tempData: DataMigrationDataUploadInterface[] = [];
        switch (data.type) {
          case "SUBCATEGORY":
            tempData = item.data.map((item) => ({
              ...item,
              subcategory:
                item.serial_number === data.serial_number
                  ? data.updatedData
                  : item.subcategory,
            }));
            break;
          case "BRAND":
            tempData = item.data.map((item) => ({
              ...item,
              brand:
                item.serial_number === data.serial_number
                  ? data.updatedData
                  : item.brand,
            }));
            break;
          case "LEVEL":
            tempData = item.data.map((item) => ({
              ...item,
              level:
                item.serial_number === data.serial_number
                  ? (data.updatedData as assetLevelEnum)
                  : item.level,
            }));
            break;
          case "CONDITION":
            tempData = item.data.map((item) => ({
              ...item,
              condition:
                item.serial_number === data.serial_number
                  ? (data.updatedData as AssetConditionEnum)
                  : item.condition,
            }));
            break;
          case "USER":
            tempData = item.data.map((item) => ({
              ...item,
              user:
                item.serial_number === data.serial_number
                  ? (data.updatedData as AssetUserEnum)
                  : item.user,
            }));
            break;
        }
        response.push({
          data: tempData,
          sheet_name: item.sheet_name,
        });
      }

      this.setState({ dataToBeSubmitted: response });
    }
  };

  render() {
    if (
      this.state.isValidated === false &&
      this.getAllSheetsData().length > 0
    ) {
      return (
        <UploadedDataSummaryValidation
          brands={this.props.brands}
          subcategories={this.props.subcategories}
          selectedCategory={this.props.selectedCategory}
          selectedSchool={this.props.selectedSchool}
          selectedExcelData={this.getAllSheetsData()}
          onApproved={(data: DataMigrationDataUploadInterface[]) =>
            this.setState({
              dataToBeSubmitted: [
                {
                  sheet_name: "Validated Data",
                  data: data,
                },
              ],
              isValidated: true,
            })
          }
          onCancel={this.props.onBack}
        />
      );
    }
    return (
      <div className="p-3">
        <div className="flex flex-row items-start justify-between gap-2 w-full">
          <div className="flex flex-row items-start gap-2">
            <BackButton
              title="Back"
              className="bg-accent-200 text-accent-900 rounded-md text-sm mt-1"
              onClick={() =>
                this.state.loading === false && this.props.onBack()
              }
            />
            <div>
              <div className="uppercase text-xl font-bold">
                {this.props.selectedSchool.school_name}
              </div>
              <div className="text-xs font-light">Uploaded data validation</div>
              <div className="flex flex-row items-center text-sm mb-2 mt-3">
                {this.state.dataToBeSubmitted.map((item, i) => (
                  <div
                    key={i + 1}
                    onClick={() =>
                      this.setState({ selectedSheetName: item.sheet_name })
                    }
                    className={`px-6 py-3 border-b-2 ${
                      this.state.selectedSheetName === item.sheet_name
                        ? "border-accent-600 font-bold"
                        : "cursor-pointer border-gray-50 hover:border-accent-600 hover:text-accent-900"
                    }`}
                  >
                    {capitalizeFirstLetters(item.sheet_name)}{" "}
                    <span className="text-xs px-2 py-1 rounded-full text-accent-900 bg-accent-200 font-light">
                      Total: {commaFy(item.data.length)}
                    </span>
                  </div>
                ))}
                {this.getTotalDuplicates() > 0 && (
                  <div className="px-3 py-1 pr-1 ml-3 text-center rounded-md bg-accent-200 text-accent-950 cursor-pointer flex flex-row items-center justify-center gap-2">
                    <div>
                      {this.getTotalDuplicates()} Duplicate Found
                      {this.getTotalDuplicates() > 1 ? "s" : ""}
                    </div>
                    <div
                      onClick={() => this.resolveAllDuplicates()}
                      className="px-3 py-2 bg-green-600 text-white rounded-md text-sm"
                    >
                      Resolve All
                    </div>
                  </div>
                )}
              </div>
              {/* {this.state.success !== "" && (
                <div className="pb-2">
                  <Alert
                    alertType={AlertType.SUCCESS}
                    title={this.state.success}
                    close={() => this.setState({ error: "", success: "" })}
                  />
                </div>
              )} */}
              {this.state.error !== "" && (
                <div className="pb-2">
                  <Alert
                    alertType={AlertType.DANGER}
                    title={this.state.error}
                    close={() => this.setState({ error: "", success: "" })}
                  />
                </div>
              )}
            </div>
          </div>
          <div className="rounded-md p-3 bg-primary-50 mb-1">
            <div>
              <span className="text-gray-400">Category: </span>
              <span className="font-bold">
                {capitalizeFirstLetters(
                  this.props.selectedCategory.assets_categories_name
                )}
              </span>
            </div>

            {this.state.loading === false &&
            this.state.success === "" &&
            this.getTotalDuplicates() === 0 ? (
              <div
                onClick={() => this.onSubmitData()}
                className="px-4 py-2 mt-3 text-center gap-2 rounded-md bg-green-600 hover:bg-green-700 text-white cursor-pointer"
              >
                Submit Assets Data
              </div>
            ) : (
              <div></div>
            )}
          </div>
        </div>
        {this.state.loading === false && this.state.success === "" ? (
          <div>
            <div className="">
              <SearchInput
                searchData={this.state.searchData}
                onChange={(value: string) =>
                  this.setState({ searchData: value })
                }
              />
            </div>
            {/* Table here */}
            <div
              className="py-2 w-full overflow-x-auto overflow-y-auto"
              style={{ height: "calc(100vh - 200px)" }}
            >
              <table className="table-fixed text-xs text-left w-auto min-w-full">
                <thead>
                  <tr>
                    <th className="p-2 border border-gray-200 text-center">
                      #
                    </th>
                    <th className="p-2 border border-gray-200 truncate">
                      Serial Number
                    </th>
                    <th className="p-2 border border-gray-200 truncate bg-primary-50 text-primary-800 sticky left-0">
                      Engraving Code
                    </th>
                    <th className="p-2 border border-gray-200 truncate">
                      Subcategory
                    </th>
                    <th className="p-2 border border-gray-200 truncate">
                      Brand
                    </th>
                    <th className="p-2 border border-gray-200 truncate">
                      Condition
                    </th>
                    <th className="p-2 border border-gray-200 truncate">
                      User
                    </th>
                    <th className="p-2 border border-gray-200 truncate">
                      Level
                    </th>
                    {(this.props.selectedCategory.attributes ?? []).map(
                      (item, i) => (
                        <th className="p-2 border truncate" key={i + 1}>
                          {item.name}
                        </th>
                      )
                    )}

                    <th className="p-2 border border-gray-200 truncate">
                      Price
                    </th>
                    <th className="p-2 border border-gray-200 truncate">
                      Currency
                    </th>
                    <th className="p-2 border border-gray-200 truncate">
                      Delivery Date
                    </th>
                    <th className="p-2 border border-gray-200 truncate">
                      Warranty Period
                    </th>
                    <th className="p-2 border border-gray-200 truncate">
                      Distribution Date
                    </th>
                    <th className="p-2 border border-gray-200 truncate">
                      Supplier
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {this.state.dataToBeSubmitted.length > 0 &&
                    (
                      search(
                        this.getSheetData(),
                        this.state.searchData
                      ) as any[]
                    ).map((item, i) => (
                      <tr key={i + 1}>
                        <td className="p-2 border border-gray-200 truncate w-1 text-center">
                          {i + 1}
                        </td>
                        {this.getSerialNumberCounts(
                          item.serial_number ?? "",
                          item.asset_code ?? ""
                        ) > 1 ? (
                          <DuplicatedItem
                            data={{
                              serial_number: item.serial_number ?? "",
                              index: item.index ?? "",
                            }}
                            onResolveItem={() =>
                              this.ResolveDuplicateItem({
                                serial_number: item.serial_number,
                                index: item.index,
                              })
                            }
                            fixed={false}
                            toBeRemoved={this.state.itemToBeRemoved}
                            setToBeResolved={() =>
                              this.setState({
                                itemToBeRemoved: {
                                  serial_number: item.serial_number,
                                  index: item.index,
                                  asset_code: item.asset_code,
                                },
                              })
                            }
                          />
                        ) : (
                          <DisplayValidatedData
                            data={item.serial_number}
                            isUnique={true}
                            fixed={false}
                            isValid={
                              item.serial_number === undefined ||
                              trimItem(item.serial_number) === ""
                                ? false
                                : true
                            }
                            onSubmitData={(data: string) => {}}
                            validData={[]}
                            serial_number={item.serial_number}
                          />
                        )}
                        <DisplayValidatedData
                          data={item.asset_code}
                          isUnique={false}
                          fixed={true}
                          isValid={
                            item.asset_code === undefined ||
                            trimItem(item.asset_code) === ""
                              ? false
                              : true
                          }
                          onSubmitData={(data: string) => {}}
                          validData={[]}
                          serial_number={item.serial_number}
                        />
                        <DisplayValidatedData
                          data={item.subcategory}
                          isUnique={false}
                          fixed={false}
                          isValid={
                            this.getSubcategoryByName(item.subcategory) !== null
                              ? true
                              : false
                          }
                          onSubmitData={(data: string) =>
                            this.onUpdateDataItem({
                              serial_number: item.serial_number,
                              type: "SUBCATEGORY",
                              updatedData: data,
                            })
                          }
                          validData={this.props.subcategories.map(
                            (subcategory) => subcategory.name
                          )}
                          serial_number={item.serial_number}
                        />
                        <DisplayValidatedData
                          data={item.brand}
                          isUnique={false}
                          fixed={false}
                          isValid={
                            this.getBrandByName(item.brand) !== null
                              ? true
                              : false
                          }
                          onSubmitData={(data: string) =>
                            this.onUpdateDataItem({
                              serial_number: item.serial_number,
                              type: "BRAND",
                              updatedData: data,
                            })
                          }
                          validData={this.props.brands.map(
                            (brand) => brand.name
                          )}
                          serial_number={item.serial_number}
                        />
                        <DisplayValidatedData
                          data={item.condition}
                          isUnique={false}
                          fixed={false}
                          isValid={validateAssetCondition(item.condition)}
                          onSubmitData={(data: string) =>
                            this.onUpdateDataItem({
                              serial_number: item.serial_number,
                              type: "CONDITION",
                              updatedData: data,
                            })
                          }
                          validData={DataMigrationConditions}
                          serial_number={item.serial_number}
                        />
                        <DisplayValidatedData
                          data={item.user}
                          isUnique={false}
                          fixed={false}
                          isValid={validateAssetUser(item.user)}
                          onSubmitData={(data: string) =>
                            this.onUpdateDataItem({
                              serial_number: item.serial_number,
                              type: "USER",
                              updatedData: data,
                            })
                          }
                          validData={DataMigrationUsers}
                          serial_number={item.serial_number}
                        />
                        <DisplayValidatedData
                          data={item.level}
                          isUnique={false}
                          fixed={false}
                          isValid={validateAssetLevel(item.level)}
                          onSubmitData={(data: string) =>
                            this.onUpdateDataItem({
                              serial_number: item.serial_number,
                              type: "LEVEL",
                              updatedData: data,
                            })
                          }
                          validData={DataMigrationSchoolLevels}
                          serial_number={item.serial_number}
                        />
                        {(this.props.selectedCategory.attributes ?? []).map(
                          (itemData, ia) => (
                            <td key={ia + 1}>
                              {this.state.selectedCell.serial_number ===
                                item.serial_number &&
                              this.state.selectedCell.index === item.index &&
                              this.state.selectedCell.columnKey ===
                                itemData.name ? (
                                <div
                                  className="relative"
                                  style={{ minWidth: "300px" }}
                                >
                                  <input
                                    className="p-2 border border-primary-700 rounded truncate hover:border-primary-700 hover:text-primary-800 cursor-pointer h-full w-full focus:outline-none text-primary-800"
                                    value={this.state.selectedCell.value}
                                    disabled={true}
                                    autoFocus={true}
                                    title={this.state.selectedCell.value}
                                  />
                                  <BsCheckSquareFill
                                    onClick={() => {
                                      this.updateSpecificationCellValue({
                                        serial_number:
                                          this.state.selectedCell.serial_number,
                                        column: itemData.name,
                                        value: this.state.selectedCell.value,
                                        index: item.index,
                                      });
                                    }}
                                    className="text-2xl absolute right-1 text-primary-800 top-1 bottom-0 cursor-pointer"
                                  />
                                  <div
                                    className="absolute left-0 right-0 bg-white rounded-md p-2 shadow-xl border animate__animated animate__fadeInUp animate__faster"
                                    style={{ minWidth: "300px" }}
                                  >
                                    {itemData.values?.map((val, v) => (
                                      <div
                                        key={v + 1}
                                        className={`flex flex-row items-center gap-2 w-full ${
                                          val === this.state.selectedCell.value
                                            ? "bg-primary-50 text-primary-700"
                                            : "text-gray-400 hover:bg-primary-50 hover:text-primary-700"
                                        } cursor-pointer p-2 rounded-md mb-0`}
                                        onClick={() =>
                                          this.updateSpecificationCellValue({
                                            serial_number:
                                              this.state.selectedCell
                                                .serial_number,
                                            column: itemData.name,
                                            value: val,
                                            index: item.index,
                                          })
                                        }
                                      >
                                        {val ===
                                        this.state.selectedCell.value ? (
                                          <div>
                                            <BsCheckCircleFill className="text-lg text-green-600" />
                                          </div>
                                        ) : (
                                          <div className="w-5"></div>
                                        )}
                                        <div className="">{val}</div>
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
                                        index: item.index,
                                      },
                                    })
                                  }
                                  className={`p-2 border rounded truncate ${
                                    itemData.values?.find(
                                      (testData) =>
                                        (testData ?? "")
                                          .toLowerCase()
                                          .trim() ===
                                        (item[itemData.name] ?? "")
                                          .toLowerCase()
                                          .trim()
                                    ) === undefined
                                      ? (item[itemData.name] ?? "").trim() !==
                                        ""
                                        ? "bg-red-50 text-red-600 border-red-200"
                                        : "bg-gray-50"
                                      : "hover:border-primary-700 hover:text-primary-800"
                                  } cursor-pointer w-full h-8`}
                                  style={{ minWidth: "300px" }}
                                >
                                  {item[itemData.name] === "" ? (
                                    <div className="text-xs italic"></div>
                                  ) : (
                                    item[itemData.name]
                                  )}
                                </div>
                              )}
                            </td>
                          )
                        )}
                        <DisplayValidatedData
                          data={item.price}
                          isUnique={false}
                          fixed={false}
                          isValid={true}
                          onSubmitData={(data: string) => {}}
                          validData={[]}
                          serial_number={item.serial_number}
                        />
                        <DisplayValidatedData
                          data={item.currency}
                          isUnique={false}
                          fixed={false}
                          isValid={true}
                          onSubmitData={(data: string) => {}}
                          validData={[]}
                          serial_number={item.serial_number}
                        />
                        <DisplayValidatedData
                          data={item.delivery_date}
                          isUnique={false}
                          fixed={false}
                          isValid={true}
                          onSubmitData={(data: string) => {}}
                          validData={[]}
                          serial_number={item.serial_number}
                        />
                        <DisplayValidatedData
                          data={item.warranty_period}
                          isUnique={false}
                          fixed={false}
                          isValid={true}
                          onSubmitData={(data: string) => {}}
                          validData={[]}
                          serial_number={item.serial_number}
                        />
                        <DisplayValidatedData
                          data={item.distribution_date}
                          isUnique={false}
                          fixed={false}
                          isValid={true}
                          onSubmitData={(data: string) => {}}
                          validData={[]}
                          serial_number={item.serial_number}
                        />
                        <DisplayValidatedData
                          data={item.supplier}
                          isUnique={false}
                          fixed={false}
                          isValid={true}
                          onSubmitData={(data: string) => {}}
                          validData={[]}
                          serial_number={item.serial_number}
                        />
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : this.state.success !== "" ? (
          <div className="bg-green-50 text-green-600 text-center rounded-lg p-4 py-8 flex flex-col items-center justify-center gap-3">
            <div>
              <BsCheckCircleFill className="text-8xl text-green-500 animate__animated animate__bounceIn animate__faster" />
            </div>
            <div className="text-4xl font-bold text-black">
              Migration Succeeded
            </div>
            <div className="text-black text-lg">{this.state.success}</div>
            <div
              onClick={() => this.props.onSubmitted()}
              className="px-6 py-2 mt-3 text-center gap-2 text-lg rounded-lg bg-primary-700 hover:bg-primary-800 text-white cursor-pointer"
            >
              Assets migrated, Continue
            </div>
          </div>
        ) : (
          <div className="bg-gray-50 text-center rounded-lg p-4 py-8 flex flex-col items-center justify-center gap-3">
            <div>
              <AiOutlineLoading3Quarters className="animate-spin text-8xl text-yellow-500" />
            </div>
            <div className="animate__animated animate__fadeIn animate__infinite">
              Loading, Please wait...
            </div>
          </div>
        )}
      </div>
    );
  }
}
