import { Component } from "react";
import { DataMigrationDataUploadInterface, trimItem } from "./HandleAssets";
import BackButton from "../../components/Fragments/BackButton";
import {
  BrandInterface,
  CategoryInterface,
  SchoolInterface,
  SubCategoryInterface,
} from "../../actions";
import Alert, { AlertType } from "../../components/Alert/Alert";
import { capitalizeFirstLetters, commaFy } from "../../utils/functions";
import { NoResultFound } from "../../components/Fragments/NoResultFound";
import { MdInfoOutline } from "react-icons/md";
import { BsCheckCircleFill } from "react-icons/bs";
import { ValidateItem } from "./ValidateItem";
import {
  DataMigrationSchoolLevels,
  DataMigrationUsers,
  DataMigrationConditions,
  assetLevelEnum,
  AssetUserEnum,
  AssetConditionEnum,
} from "../../actions/assets.action";

const ValidationComponent = (props: {
  title: string;
  total: number;
  isValid: boolean;
  onValidate: () => void;
  selected: boolean;
  addBlur: boolean;
}) => {
  return (
    <div
      className={`border ${
        props.isValid === false
          ? props.selected === true
            ? "border-none hidden"
            : "border-red-500 bg-red-50"
          : "border-gray-200 bg-white"
      } p-3 w-full rounded-lg mb-2 group ${
        props.addBlur
          ? "animate__animated animate__fadeIn animate__faster filter blur"
          : ""
      }`}
    >
      <div
        className={`font-normal text-primary-800 text-sm ${
          props.selected === true ? "" : ""
        }`}
      >
        {capitalizeFirstLetters(props.title)}
      </div>
      <div className="flex flex-row items-center justify-between gap-3">
        <div className="text-xl font-bold">{commaFy(props.total)}</div>
        {props.isValid === false ? (
          <div
            onClick={() => props.addBlur === false && props.onValidate()}
            className="rounded-lg font-normal px-4 py-2 pl-2 flex flex-row items-center gap-1 justify-center text-sm bg-white text-accent-950 cursor-pointer w-max group-hover:bg-green-600 group-hover:text-white"
          >
            <div>
              <MdInfoOutline className="text-lg animate-pulse" />
            </div>
            <span>Validate</span>
          </div>
        ) : (
          <div className="flex flex-row items-center justify-end gap-2 text-sm text-green-600">
            <div>
              <BsCheckCircleFill className="text-green text-lg text-green-500" />
            </div>
            <div>Valid</div>
          </div>
        )}
      </div>
    </div>
  );
};

interface UploadedDataSummaryValidationProps {
  brands: BrandInterface[];
  subcategories: SubCategoryInterface[];
  selectedCategory: CategoryInterface;
  selectedSchool: SchoolInterface;
  selectedExcelData: DataMigrationDataUploadInterface[];
  onApproved: (data: DataMigrationDataUploadInterface[]) => void;
  onCancel: () => void;
}
interface UploadedDataSummaryValidationState {
  isValidated: boolean;
  loading: boolean;
  error: string;
  success: string;
  onValidateItem: {
    type: "SUBCATEGORY" | "BRAND" | "LEVEL" | "USER" | "CONDITION";
    value: string;
    validData: string[];
  } | null;
  tempData: DataMigrationDataUploadInterface[];
}

export class UploadedDataSummaryValidation extends Component<
  UploadedDataSummaryValidationProps,
  UploadedDataSummaryValidationState
> {
  constructor(props: UploadedDataSummaryValidationProps) {
    super(props);
    this.state = {
      loading: false,
      error: "",
      success: "",
      isValidated: false,
      onValidateItem: null,
      tempData: this.props.selectedExcelData,
    };
  }

  getDistinctSubcategories = () => {
    var response: {
      subcategory_name: string;
      total: number;
      isValid: boolean;
    }[] = [];
    for (const item of this.state.tempData) {
      if (
        item.subcategory !== undefined &&
        item.subcategory !== "" &&
        response.find(
          (itm) =>
            itm.subcategory_name !== undefined &&
            trimItem(itm.subcategory_name).toLowerCase() ===
              trimItem(item.subcategory).toLowerCase()
        ) === undefined
      ) {
        response.push({
          subcategory_name: trimItem(item.subcategory),
          total: this.state.tempData.filter(
            (itm) =>
              trimItem(itm.subcategory).toLowerCase() ===
              trimItem(item.subcategory).toLowerCase()
          ).length,
          isValid:
            this.props.subcategories.find(
              (itm) =>
                trimItem(itm.name).toLowerCase() ===
                trimItem(item.subcategory).toLowerCase()
            ) === undefined
              ? false
              : true,
        });
      }
    }
    return response;
  };

  getDistinctBrands = () => {
    var response: { brand_name: string; total: number; isValid: boolean }[] =
      [];
    for (const item of this.state.tempData) {
      if (
        item.brand !== undefined &&
        item.brand !== "" &&
        response.find(
          (itm) =>
            trimItem(itm.brand_name).toLowerCase() ===
            trimItem(item.brand).toLowerCase()
        ) === undefined
      ) {
        response.push({
          brand_name: trimItem(item.brand),
          total: this.state.tempData.filter(
            (itm) =>
              trimItem(itm.brand).toLowerCase() ===
              trimItem(item.brand).toLowerCase()
          ).length,
          isValid:
            this.props.brands.find(
              (itm) =>
                trimItem(itm.name).toLowerCase() ===
                trimItem(item.brand).toLowerCase()
            ) === undefined
              ? false
              : true,
        });
      }
    }
    return response;
  };

  getDistinctLevels = () => {
    var response: { level_name: string; total: number; isValid: boolean }[] =
      [];
    for (const item of this.state.tempData) {
      if (
        item.level !== undefined &&
        item.level !== ("" as assetLevelEnum) &&
        response.find(
          (itm) =>
            trimItem(itm.level_name).toLowerCase() ===
            trimItem(item.level).toLowerCase()
        ) === undefined
      ) {
        response.push({
          level_name: trimItem(item.level),
          total: this.state.tempData.filter(
            (itm) =>
              trimItem(itm.level).toLowerCase() ===
              trimItem(item.level).toLowerCase()
          ).length,
          isValid:
            DataMigrationSchoolLevels.find(
              (itm) =>
                trimItem(itm).toLowerCase() ===
                trimItem(item.level).toLowerCase()
            ) === undefined
              ? false
              : true,
        });
      }
    }
    return response;
  };
  getDistinctUsers = () => {
    var response: { user: string; total: number; isValid: boolean }[] = [];
    for (const item of this.state.tempData) {
      if (
        item.user !== undefined &&
        item.user !== ("" as AssetUserEnum) &&
        response.find(
          (itm) =>
            trimItem(itm.user).toLowerCase() ===
            trimItem(item.user).toLowerCase()
        ) === undefined
      ) {
        response.push({
          user: trimItem(item.user),
          total: this.state.tempData.filter(
            (itm) =>
              trimItem(itm.user).toLowerCase() ===
              trimItem(item.user).toLowerCase()
          ).length,
          isValid:
            DataMigrationUsers.find(
              (itm) =>
                trimItem(itm).toLowerCase() ===
                trimItem(item.user).toLowerCase()
            ) === undefined
              ? false
              : true,
        });
      }
    }
    return response;
  };
  getDistinctConditions = () => {
    var response: { condition: string; total: number; isValid: boolean }[] = [];
    for (const item of this.state.tempData) {
      if (
        item.condition !== undefined &&
        item.condition !== ("" as AssetConditionEnum) &&
        response.find(
          (itm) =>
            trimItem(itm.condition).toLowerCase() ===
            trimItem(item.condition).toLowerCase()
        ) === undefined
      ) {
        response.push({
          condition: trimItem(item.condition),
          total: this.state.tempData.filter(
            (itm) =>
              trimItem(itm.condition).toLowerCase() ===
              trimItem(item.condition).toLowerCase()
          ).length,
          isValid:
            DataMigrationConditions.find(
              (itm) =>
                trimItem(itm).toLowerCase() ===
                trimItem(item.condition).toLowerCase()
            ) === undefined
              ? false
              : true,
        });
      }
    }
    return response;
  };
  //   On Update data
  onUpdateDataItem = (data: {
    type: "SUBCATEGORY" | "BRAND" | "LEVEL" | "USER" | "CONDITION";
    oldData: string;
    updatedData: string;
  }) => {
    if (
      window.confirm(
        `Are you sure do you want to replace ${
          data.oldData
        } to ${capitalizeFirstLetters(data.updatedData)}?`
      ) === true
    ) {
      switch (data.type) {
        case "SUBCATEGORY":
          this.setState({
            tempData: this.state.tempData.map((item) => ({
              ...item,
              subcategory:
                trimItem(item.subcategory).toLowerCase() ===
                trimItem(data.oldData).toLowerCase()
                  ? data.updatedData
                  : item.subcategory,
            })),
          });
          break;
        case "BRAND":
          this.setState({
            tempData: this.state.tempData.map((item) => ({
              ...item,
              brand:
                trimItem(item.brand).toLowerCase() ===
                trimItem(data.oldData).toLowerCase()
                  ? data.updatedData
                  : item.brand,
            })),
          });
          break;
        case "LEVEL":
          this.setState({
            tempData: this.state.tempData.map((item) => ({
              ...item,
              level:
                trimItem(item.level).toLowerCase() ===
                trimItem(data.oldData).toLowerCase()
                  ? (data.updatedData as assetLevelEnum)
                  : item.level,
            })),
          });
          break;
        case "CONDITION":
          this.setState({
            tempData: this.state.tempData.map((item) => ({
              ...item,
              condition:
                trimItem(item.condition).toLowerCase() ===
                trimItem(data.oldData).toLowerCase()
                  ? (data.updatedData as AssetConditionEnum)
                  : item.condition,
            })),
          });
          break;
        case "USER":
          this.setState({
            tempData: this.state.tempData.map((item) => ({
              ...item,
              user:
                trimItem(item.user).toLowerCase() ===
                trimItem(data.oldData).toLowerCase()
                  ? (data.updatedData as AssetUserEnum)
                  : item.user,
            })),
          });
          break;
      }
      this.setState({ onValidateItem: null });
    }
  };
  isAllDataValidated = (): boolean => {
    if (
      this.getDistinctSubcategories().filter((itm) => itm.isValid === false)
        .length > 0
    ) {
      return false;
    }
    if (
      this.getDistinctBrands().filter((itm) => itm.isValid === false).length > 0
    ) {
      return false;
    }
    if (
      this.getDistinctLevels().filter((itm) => itm.isValid === false).length > 0
    ) {
      return false;
    }
    if (
      this.getDistinctConditions().filter((itm) => itm.isValid === false)
        .length > 0
    ) {
      return false;
    }
    if (
      this.getDistinctUsers().filter((itm) => itm.isValid === false).length > 0
    ) {
      return false;
    }
    return true;
  };
  render() {
    return (
      <div className="p-3">
        <div className="flex flex-row items-start justify-between gap-2 w-full">
          <div className="flex flex-row items-start gap-2">
            <BackButton
              title="Cancel Action"
              className="bg-accent-200 text-accent-900 rounded-md text-sm mt-1"
              onClick={() =>
                this.state.loading === false && this.props.onCancel()
              }
            />
            <div>
              <div className="uppercase text-xl font-bold">
                {this.props.selectedSchool.school_name}
              </div>
              <div className="text-xs font-light">
                Uploaded data validation {this.state.tempData.length}
              </div>

              {this.state.success !== "" && (
                <div className="pb-2">
                  <Alert
                    alertType={AlertType.SUCCESS}
                    title={this.state.success}
                    close={() => this.setState({ error: "", success: "" })}
                  />
                </div>
              )}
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
              this.isAllDataValidated() === true && (
                <div
                  onClick={() => this.props.onApproved(this.state.tempData)}
                  className="px-4 py-2 mt-3 text-center gap-2 rounded-md bg-green-600 hover:bg-green-700 text-white cursor-pointer"
                >
                  Continue to Preview
                </div>
              )}
          </div>
        </div>
        <div className="grid grid-cols-12 h-full mt-2 gap-3">
          {/* Subcategories list */}
          <div className="col-span-12 md:col-span-6 lg:col-span-4 h-full bg-gray-50 p-3">
            <div
              className={`font-bold text-base mb-1 pl-1 uppercase ${
                this.state.onValidateItem === null
                  ? ""
                  : "animate__animated animate__fadeIn animate__faster filter blur"
              }`}
            >
              Subcategories
            </div>
            <div>
              {this.getDistinctSubcategories().length === 0 ? (
                <NoResultFound
                  title="No Subcategories Found"
                  description="Cancel this action and make a valid excel format"
                />
              ) : (
                this.getDistinctSubcategories().map((item, i) => (
                  <div className="w-full relative" key={i + 1}>
                    <ValidationComponent
                      key={i + 1}
                      title={item.subcategory_name}
                      total={item.total}
                      isValid={item.isValid}
                      onValidate={() =>
                        this.setState({
                          onValidateItem: {
                            type: "SUBCATEGORY",
                            value: item.subcategory_name,
                            validData: this.props.subcategories.map(
                              (subcategory) => subcategory.name
                            ),
                          },
                        })
                      }
                      selected={
                        this.state.onValidateItem?.type === "SUBCATEGORY"
                          ? true
                          : false
                      }
                      addBlur={
                        this.state.onValidateItem !== null ? true : false
                      }
                    />
                    {this.state.onValidateItem?.type === "SUBCATEGORY" &&
                      this.state.onValidateItem.value ===
                        item.subcategory_name && (
                        <ValidateItem
                          itemType={this.state.onValidateItem.type}
                          validData={this.state.onValidateItem.validData}
                          currentData={this.state.onValidateItem.value}
                          onClose={() =>
                            this.setState({ onValidateItem: null })
                          }
                          onSuccess={(data: {
                            oldData: string;
                            validData: string;
                          }) =>
                            this.state.onValidateItem !== null &&
                            this.onUpdateDataItem({
                              oldData: data.oldData,
                              type: this.state.onValidateItem.type,
                              updatedData: data.validData,
                            })
                          }
                        />
                      )}
                  </div>
                ))
              )}
            </div>
          </div>
          {/* Brands list */}
          <div className="col-span-12 md:col-span-6 lg:col-span-4 h-full bg-gray-50 p-3">
            <div
              className={`font-bold text-base mb-1 pl-1 uppercase ${
                this.state.onValidateItem === null
                  ? ""
                  : "animate__animated animate__fadeIn animate__faster filter blur"
              }`}
            >
              Brands
            </div>
            <div>
              {this.getDistinctBrands().length === 0 ? (
                <NoResultFound
                  title="No Brands Found"
                  description="Cancel this action and make a valid excel format"
                />
              ) : (
                this.getDistinctBrands().map((item, i) => (
                  <div className="w-full relative" key={i + 1}>
                    <ValidationComponent
                      key={i + 1}
                      title={item.brand_name}
                      total={item.total}
                      isValid={item.isValid}
                      onValidate={() =>
                        this.setState({
                          onValidateItem: {
                            type: "BRAND",
                            value: item.brand_name,
                            validData: this.props.brands.map(
                              (brand) => brand.name
                            ),
                          },
                        })
                      }
                      selected={
                        this.state.onValidateItem?.type === "BRAND"
                          ? true
                          : false
                      }
                      addBlur={
                        this.state.onValidateItem !== null ? true : false
                      }
                    />
                    {this.state.onValidateItem?.type === "BRAND" &&
                      this.state.onValidateItem.value === item.brand_name && (
                        <ValidateItem
                          itemType={this.state.onValidateItem.type}
                          validData={this.state.onValidateItem.validData}
                          currentData={this.state.onValidateItem.value}
                          onClose={() =>
                            this.setState({ onValidateItem: null })
                          }
                          onSuccess={(data: {
                            oldData: string;
                            validData: string;
                          }) =>
                            this.state.onValidateItem !== null &&
                            this.onUpdateDataItem({
                              oldData: data.oldData,
                              type: this.state.onValidateItem.type,
                              updatedData: data.validData,
                            })
                          }
                        />
                      )}
                  </div>
                ))
              )}
            </div>
          </div>
          {/* Levels */}
          <div className="col-span-12 md:col-span-6 lg:col-span-4 h-full bg-gray-50 p-3">
            <div
              className={`font-bold text-base mb-1 pl-1 uppercase ${
                this.state.onValidateItem === null
                  ? ""
                  : "animate__animated animate__fadeIn animate__faster filter blur"
              }`}
            >
              Levels
            </div>
            <div>
              {this.getDistinctLevels().length === 0 ? (
                <NoResultFound
                  title="No Levels Found"
                  description="Cancel this action and make a valid excel format"
                />
              ) : (
                this.getDistinctLevels().map((item, i) => (
                  <div className="w-full relative" key={i + 1}>
                    <ValidationComponent
                      key={i + 1}
                      title={item.level_name}
                      total={item.total}
                      isValid={item.isValid}
                      onValidate={() =>
                        this.setState({
                          onValidateItem: {
                            type: "LEVEL",
                            value: item.level_name,
                            validData: DataMigrationSchoolLevels,
                          },
                        })
                      }
                      selected={
                        this.state.onValidateItem?.type === "LEVEL"
                          ? true
                          : false
                      }
                      addBlur={
                        this.state.onValidateItem !== null ? true : false
                      }
                    />
                    {this.state.onValidateItem?.type === "LEVEL" &&
                      this.state.onValidateItem.value === item.level_name && (
                        <ValidateItem
                          itemType={this.state.onValidateItem.type}
                          validData={this.state.onValidateItem.validData}
                          currentData={this.state.onValidateItem.value}
                          onClose={() =>
                            this.setState({ onValidateItem: null })
                          }
                          onSuccess={(data: {
                            oldData: string;
                            validData: string;
                          }) =>
                            this.state.onValidateItem !== null &&
                            this.onUpdateDataItem({
                              oldData: data.oldData,
                              type: this.state.onValidateItem.type,
                              updatedData: data.validData,
                            })
                          }
                        />
                      )}
                  </div>
                ))
              )}
            </div>
          </div>
          {/* Users */}
          <div className="col-span-12 md:col-span-6 lg:col-span-4 h-full bg-gray-50 p-3">
            <div
              className={`font-bold text-base mb-1 pl-1 uppercase ${
                this.state.onValidateItem === null
                  ? ""
                  : "animate__animated animate__fadeIn animate__faster filter blur"
              }`}
            >
              User groups
            </div>
            <div>
              {this.getDistinctUsers().length === 0 ? (
                <NoResultFound
                  title="No User groups Found"
                  description="Cancel this action and make a valid excel format"
                />
              ) : (
                this.getDistinctUsers().map((item, i) => (
                  <div className="w-full relative" key={i + 1}>
                    <ValidationComponent
                      key={i + 1}
                      title={item.user}
                      total={item.total}
                      isValid={item.isValid}
                      onValidate={() =>
                        this.setState({
                          onValidateItem: {
                            type: "USER",
                            value: item.user,
                            validData: DataMigrationUsers,
                          },
                        })
                      }
                      selected={
                        this.state.onValidateItem?.type === "USER"
                          ? true
                          : false
                      }
                      addBlur={
                        this.state.onValidateItem !== null ? true : false
                      }
                    />
                    {this.state.onValidateItem?.type === "USER" &&
                      this.state.onValidateItem.value === item.user && (
                        <ValidateItem
                          itemType={this.state.onValidateItem.type}
                          validData={this.state.onValidateItem.validData}
                          currentData={this.state.onValidateItem.value}
                          onClose={() =>
                            this.setState({ onValidateItem: null })
                          }
                          onSuccess={(data: {
                            oldData: string;
                            validData: string;
                          }) =>
                            this.state.onValidateItem !== null &&
                            this.onUpdateDataItem({
                              oldData: data.oldData,
                              type: this.state.onValidateItem.type,
                              updatedData: data.validData,
                            })
                          }
                        />
                      )}
                  </div>
                ))
              )}
            </div>
          </div>
          {/* Conditions */}
          <div className="col-span-12 md:col-span-6 lg:col-span-4 h-full bg-gray-50 p-3">
            <div
              className={`font-bold text-base mb-1 pl-1 uppercase ${
                this.state.onValidateItem === null
                  ? ""
                  : "animate__animated animate__fadeIn animate__faster filter blur"
              }`}
            >
              Conditions
            </div>
            <div>
              {this.getDistinctConditions().length === 0 ? (
                <NoResultFound
                  title="No Conditions Found"
                  description="Cancel this action and make a valid excel format"
                />
              ) : (
                this.getDistinctConditions().map((item, i) => (
                  <div className="w-full relative" key={i + 1}>
                    <ValidationComponent
                      key={i + 1}
                      title={item.condition}
                      total={item.total}
                      isValid={item.isValid}
                      onValidate={() =>
                        this.setState({
                          onValidateItem: {
                            type: "CONDITION",
                            value: item.condition,
                            validData: DataMigrationConditions,
                          },
                        })
                      }
                      selected={
                        this.state.onValidateItem?.type === "CONDITION"
                          ? true
                          : false
                      }
                      addBlur={
                        this.state.onValidateItem !== null ? true : false
                      }
                    />
                    {this.state.onValidateItem?.type === "CONDITION" &&
                      this.state.onValidateItem.value === item.condition && (
                        <ValidateItem
                          itemType={this.state.onValidateItem.type}
                          validData={this.state.onValidateItem.validData}
                          currentData={this.state.onValidateItem.value}
                          onClose={() =>
                            this.setState({ onValidateItem: null })
                          }
                          onSuccess={(data: {
                            oldData: string;
                            validData: string;
                          }) =>
                            this.state.onValidateItem !== null &&
                            this.onUpdateDataItem({
                              oldData: data.oldData,
                              type: this.state.onValidateItem.type,
                              updatedData: data.validData,
                            })
                          }
                        />
                      )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }
}
