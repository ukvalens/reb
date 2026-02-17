import React, { Component, Fragment } from "react";
import { connect } from "react-redux";
import { StoreState } from "../../reducers";
import {
  Auth,
  BrandInterface,
  CategoryInterface,
  FC_GetAllBrands,
  FC_GetAllCategories,
  FC_GetAllSubCategories,
  SubCategoryInterface,
  System,
} from "../../actions";
import BackButton from "../Fragments/BackButton";
import {
  BsCheckCircle,
  BsCheckCircleFill,
  BsDatabaseAdd,
  BsTable,
  BsTrash3,
} from "react-icons/bs";
import { DragDropFile, RejectedFileInterface } from "../FileUpload/FileUpload";
import {
  LanguageEnum,
  capitalizeFirstLetters,
  commaFy,
  errorToText,
} from "../../utils/functions";
import { MdImportantDevices, MdKeyboardArrowDown } from "react-icons/md";
import { NoResultFound } from "../Fragments/NoResultFound";
import Alert, { AlertType } from "../Alert/Alert";
import Modal, { ModalSize, Themes } from "../Modal/Modal";
import DownloadCSV from "../GenerateReport/DownloadCSV";
import SelectCustom from "../SelectCustom/SelectCustom";
import { UploadResponseValidator } from "./UploadResponseValidator";
import { FiUploadCloud } from "react-icons/fi";
import {
  AssetConditionEnum,
  CreateAssetsDataItemsInterface,
  FC_CreateAssets,
  assetLevelEnum,
} from "../../actions/assets.action";
import Loading from "../Loading/Loading";
import {
  FC_GetAllSuppliers,
  SupplierInterface,
} from "../../actions/suppliers.actions";

import { BatchDefinitionInterface } from "../../containers/Assets/DistributionDashboard";
import Input from "../Fragments/Input";

const allowedExtensions = ["csv"];

interface UploadAssetStockProps {
  auth: Auth;
  system: System;
  onGoBack: () => void;
  onSuccess: () => void;
  supplier_id?: string;
  donor_id?: string;
  batch_details_id?: string;
  batch_details?: BatchDefinitionInterface;
}
interface UploadAssetStockState {
  uploadedAssets: {
    file: File;
    preview: string;
  } | null;
  loading: boolean;
  error: string | null;
  uploadedData: {
    category: CategoryInterface;
    subcategory: SubCategoryInterface;
    selectedBrand: BrandInterface;
    data: any[];
  }[];
  categories: CategoryInterface[] | null;
  openSelectCategory: boolean;
  selectedCategory: CategoryInterface | null;
  selectedSubCategory: SubCategoryInterface | null;
  openSelectSubCategory: boolean;
  subcategories: SubCategoryInterface[] | null;
  loadingSubcategories: boolean;
  brands: BrandInterface[] | null;
  openSelectBrand: boolean;
  openSelectSupplier: boolean;
  selectedBrand: BrandInterface | null;
  suppliers: SupplierInterface[] | null;
  selectedSupplier: SupplierInterface | null;
  dataForValidation: any[];
  uploadNewAssets: boolean;
  submitting: boolean;
  success: string;
  currency: string;
  delivery_date: string;
  price: string;
  warranty_period: string;
}

class _UploadAssetStock extends Component<
  UploadAssetStockProps,
  UploadAssetStockState
> {
  constructor(props: UploadAssetStockProps) {
    super(props);
    this.state = {
      uploadedAssets: null,
      loading: false,
      error: null,
      uploadedData: [],
      categories: null,
      selectedCategory: null,
      openSelectCategory: false,
      selectedSubCategory: null,
      openSelectSubCategory: false,
      subcategories: null,
      loadingSubcategories: false,
      brands: null,
      openSelectBrand: false,
      openSelectSupplier: false,
      selectedBrand: null,
      suppliers: null,
      selectedSupplier: null,
      dataForValidation: [],
      uploadNewAssets: true,
      submitting: false,
      success: "",
      currency: "",
      delivery_date: "",
      price: "",
      warranty_period: "",
    };
  }
  getDefaultTemplateObj = () => {
    var response = {
      serial_number: "",
    };
    if (this.state.selectedCategory !== null) {
      for (const item of this.state.selectedCategory.attributes ?? []) {
        response = {
          ...response,
          [item.name]: "",
        };
      }
    }
    return response;
  };

  handleUploadedData = async (file: File) => {
    const responseData: any[] = [];
    try {
      // 1. create url from the file
      const fileUrl = URL.createObjectURL(file);

      // 2. use fetch API to read the file
      const response = await fetch(fileUrl);

      // 3. get the text from the response
      const text = await response.text();

      // 4. split the text by newline
      const lines = text.split("\n");

      // 5. map through all the lines and split each line by comma.
      const _data = lines.map((line) => line.split(","));
      console.log("DATA: ", _data);
      //   Handle received data
      if (this.state.selectedCategory !== null) {
        //   Validate columns
        for (
          var count = 1;
          count < (this.state.selectedCategory.attributes ?? []).length;
          count++
        ) {
          if (
            (
              (this.state.selectedCategory.attributes ?? [])[count - 1]?.name ??
              ""
            ).trim() !== (_data[0][count] ?? "").trim()
          ) {
            return this.setState({
              error:
                (this.state.selectedCategory.attributes ?? [])[count - 1].name +
                " field title is not visible in your table",
            });
          }
        }
        for (const item of _data) {
          // Loop adding values on the response
          if (item[0] !== undefined && item[0][0] !== undefined) {
            var itemRes = {
              serial_number: (item[0] ?? "").trim(),
            };
            // Keys and attributes

            for (var i = 1; i < item.length; i++) {
              itemRes = {
                ...itemRes,
                [(this.state.selectedCategory.attributes ?? [])[
                  i - 1
                ].name.trim()]: (item[i] ?? "").trim(),
              };
            }
            responseData.push(itemRes);
          }
        }
      }
      // 6. Store data
      this.setState({
        dataForValidation: responseData,
        uploadNewAssets: false,
      });
    } catch (error: any) {
      this.setState({ error: errorToText(error) });
      console.error(error);
    }
  };
  getCategories = () => {
    this.setState({ loading: true });
    console.log("Testing: ", this.props.batch_details);
    FC_GetAllCategories(
      (
        loading: boolean,
        res: {
          data: CategoryInterface[];
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ categories: res.data, loading: false, error: null });
          if (this.props.batch_details !== undefined) {
            const selected = res.data.find(
              (itm) =>
                itm.assets_categories_id.toString() ===
                  this.props.batch_details?.assets_categories_id?.toString() ||
                itm.assets_categories_id.toString() ===
                  this.props.batch_details?.selectedCategory?.assets_categories_id.toString()
            );
            if (selected !== undefined) {
              this.setState({
                selectedCategory: selected,
                openSelectSubCategory: false,
              });
              this.getSubcategories(selected.assets_categories_id.toString());
            }
          }
        }
        if (res?.type === "ERROR") {
          this.setState({ error: res.msg, loading: false, categories: [] });
        }
      }
    );
  };
  getSubcategories = (category_id: string) => {
    this.setState({ loadingSubcategories: true });
    FC_GetAllSubCategories(
      parseInt(category_id),
      (
        loading: boolean,
        res: {
          data: SubCategoryInterface[];
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loadingSubcategories: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            subcategories: res.data,
            error: null,
            loadingSubcategories: false,
            selectedSubCategory: null,
          });
          if (this.props.batch_details !== undefined) {
            const selected = res.data.find(
              (itm) =>
                itm.id.toString() ===
                  this.props.batch_details?.assets_sub_categories_id?.toString() ||
                itm.id.toString() ===
                  this.props.batch_details?.selectedSubCategory?.id?.toString()
            );
            if (selected !== undefined) {
              this.setState({ selectedSubCategory: selected });
              this.getBrands();
            }
          } else {
            this.setState({ openSelectSubCategory: true });
          }
        }
        if (res?.type === "ERROR") {
          this.setState({
            subcategories: [],
            loadingSubcategories: false,
            error: res.msg,
          });
        }
      }
    );
  };
  getBrands = () => {
    this.setState({ loading: true });
    FC_GetAllBrands(
      (
        loading: boolean,
        res: {
          data: BrandInterface[];
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ brands: res.data, loading: false, error: null });
          if (this.props.batch_details !== undefined) {
            const selected = res.data.find(
              (itm) =>
                itm.id.toString() ===
                  this.props.batch_details?.brand_id?.toString() ||
                itm.id.toString() ===
                  this.props.batch_details?.selectedBrand?.id?.toString()
            );
            if (selected !== undefined) {
              this.setState({ selectedBrand: selected });
            }
          }
        }
        if (res?.type === "ERROR") {
          this.setState({ error: res.msg, loading: false, brands: [] });
        }
      }
    );
  };

  getSuppliers = () => {
    this.setState({ loading: true });
    FC_GetAllSuppliers((loading, res) => {
      this.setState({ loading: loading });
      if (res?.type === "SUCCESS") {
        this.setState({ suppliers: res.data });
        if (
          this.props.supplier_id !== undefined ||
          this.props.donor_id !== undefined
        ) {
          const selected = res.data.find(
            (itm) =>
              itm.user_id?.toString() === this.props.supplier_id?.toString() ||
              itm.user_id?.toString() === this.props.donor_id?.toString()
          );
          if (selected !== undefined) {
            this.setState({ selectedSupplier: selected });
          }
        }
      }
    });
  };

  removeItemRowData = (category_id: string, serial_number: string) => {
    if (
      window.confirm(
        "Are you sure do you want to remove asset: " + serial_number + "?"
      ) === true
    ) {
      this.setState({
        uploadedData: this.state.uploadedData.map((item) => ({
          ...item,
          data:
            item.category.assets_categories_id.toString() !==
            category_id.toString()
              ? item.data
              : item.data.filter((itm) => itm.serial_number !== serial_number),
        })),
      });
    }
  };

  componentDidMount(): void {
    this.getCategories();
    this.getBrands();
    this.getSuppliers();
  }

  onSubmitAssets = () => {
    this.setState({ submitting: true });
    var data: CreateAssetsDataItemsInterface[] = [];
    for (const item of this.state.uploadedData) {
      const selectedData: CreateAssetsDataItemsInterface[] = item.data.map(
        (itm) => ({
          name: `${item.category.assets_categories_name} ${item.subcategory.name}`,
          serial_number: itm.serial_number,
          brand_id: item.selectedBrand.id.toString(),
          supplier_id: this.state.selectedSupplier?.id || "",
          assets_categories_id: item.category.assets_categories_id.toString(),
          assets_sub_categories_id: item.subcategory.id.toString(),
          specification:
            item.category.attributes === undefined
              ? []
              : item.category.attributes.map((attr) => ({
                  [attr.name]: itm[attr.name],
                })),
          batch_details_id:
            this.props.batch_details === undefined
              ? null
              : this.props.batch_details.id ?? null,
          asset_code: null,
          condition: AssetConditionEnum.GOOD,
          currency: this.state.currency,
          delivery_date: this.state.delivery_date,
          distribution_date: null,
          level:
            this.props.batch_details?.schools.length === 0
              ? null
              : (this.props.batch_details?.schools[0]
                  .level_name as assetLevelEnum),
          price: this.state.price,
          users: null,
          warrant_period: this.state.warranty_period,
          subcategory: item.category.assets_categories_id.toString(),
          short_description: "",
        })
      );
      data = [...data, ...selectedData];
    }
    console.log("data submitted: ", data);
    FC_CreateAssets(
      this.props.supplier_id === undefined ? false : true,
      this.props.donor_id === undefined ? false : true,
      {
        assets: data,
      },
      (
        loading: boolean,
        res: {
          type: "SUCCESS" | "ERROR";
          msg: string;
        } | null
      ) => {
        this.setState({ submitting: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            success: res.msg,
            error: "",
            submitting: false,
            uploadedData: [],
            uploadedAssets: null,
          });
          setTimeout(() => {
            this.props.onSuccess();
          }, 5000);
        }
        if (res?.type === "ERROR") {
          this.setState({ error: res.msg, success: "", submitting: false });
        }
      }
    );
  };

  render() {
    return (
      <Fragment>
        <div className="pt-2 animate__animated animate__fadeInRight animate__faster">
          <div className="bg-white rounded-xl w-full">
            <div className="flex flex-row items-center justify-between gap-2 border-b pb-3 px-3 pt-2">
              <div className="flex flex-row items-center gap-2">
                <BackButton
                  title="Back"
                  onClick={this.props.onGoBack}
                  className="bg-primary-50 hover:bg-primary-100 text-primary-800 text-sm rounded-lg"
                />
                <div>
                  <BsDatabaseAdd className="text-2xl text-primary-700" />
                </div>
                <div className="text-lg font-bold">Load Assets Stock</div>
              </div>
              {this.state.uploadedData.length > 0 && (
                <div className="flex flex-row items-center justify-end gap-2">
                  <div
                    onClick={() => this.setState({ uploadNewAssets: true })}
                    className="bg-accent-200 hover:bg-accent-400 text-accent-900 rounded-md cursor-pointer flex flex-row items-center justify-center gap-2 mt-2 px-4 py-2 pl-3 font-normal"
                  >
                    <div>
                      <FiUploadCloud className="text-xl" />
                    </div>
                    <span>Upload Other Assets</span>
                  </div>
                  <div
                    onClick={() => this.onSubmitAssets()}
                    className="bg-green-600 hover:bg-green-700 text-white rounded-md cursor-pointer flex flex-row items-center justify-center gap-2 mt-2 px-4 py-2 pl-3 font-bold"
                  >
                    <div>
                      <BsCheckCircle className="text-xl" />
                    </div>
                    <span>Submit Upload Assets</span>
                  </div>
                </div>
              )}
            </div>
            {this.state.error !== "" && this.state.error !== null && (
              <div className="p-4">
                <Alert
                  alertType={AlertType.DANGER}
                  title={"Error Occurred"}
                  description={this.state.error}
                  close={() => this.setState({ error: "", success: "" })}
                  timeOut={5000000}
                />
              </div>
            )}
            {this.state.success !== "" && (
              <div className="p-4">
                <Alert
                  alertType={AlertType.SUCCESS}
                  title={"Action Succeeded"}
                  description={this.state.success}
                  close={() => this.setState({ error: "", success: "" })}
                  timeOut={5000000}
                />
              </div>
            )}
            {this.state.submitting === false ? (
              <div className="grid grid-cols-12 bg-gray-50">
                <div className="col-span-12 md:col-span-12 p-3">
                  <div className="mb-3 font-bold text-lg flex flex-row items-center gap-2">
                    <div>
                      <BsTable className="text-xl text-gray-300" />
                    </div>
                    <span>Uploaded assets results</span>
                  </div>
                  {this.state.uploadedData.length === 0 ? (
                    <div className="rounded-lg bg-white">
                      <NoResultFound
                        title="No Assets Uploaded"
                        description="Please fill the form to upload new assets in the stock"
                        button={
                          <div
                            onClick={() =>
                              this.setState({ uploadNewAssets: true })
                            }
                            className="bg-primary-700 text-white rounded-md cursor-pointer hover:bg-primary-800 flex flex-row items-center justify-center gap-2 mt-2 px-4 py-2 pl-3 font-bold"
                          >
                            <div>
                              <FiUploadCloud className="text-xl" />
                            </div>
                            <span>Upload Assets</span>
                          </div>
                        }
                      />
                    </div>
                  ) : (
                    <div>
                      {this.state.uploadedData.map((categoryData, c) => (
                        <div
                          key={c + 1}
                          className="rounded-lg bg-white mb-3 p-3"
                        >
                          <div className="flex flex-row items-center justify-between gap-2 w-full mb-2">
                            <div className="font-bold flex flex-row items-center gap-3">
                              <div>
                                <MdImportantDevices className="text-xl text-primary-700" />
                              </div>
                              <span>
                                {categoryData.category.assets_categories_name}
                              </span>
                            </div>
                            <div className="text-xs font-bold bg-accent-200 text-accent-900 px-2 py-1 rounded-full border border-accent-600">
                              Total: {commaFy(categoryData.data.length)}
                            </div>
                          </div>
                          <div className="w-full overflow-x-auto">
                            <table className="min-w-full text-xs text-left bg-white border-r">
                              <thead className="">
                                <tr>
                                  <th className="p-2 border truncate w-1">#</th>
                                  <th className="p-2 border truncate w-1">
                                    Serial Number
                                  </th>
                                  <th className="p-2 border truncate w-1">
                                    Subcategory
                                  </th>
                                  <th className="p-2 border truncate w-1">
                                    Brand
                                  </th>
                                  {(categoryData.category.attributes ?? []).map(
                                    (attr, a) => (
                                      <th
                                        key={a + 1}
                                        className="p-2 border truncate w-1"
                                      >
                                        {attr.name}
                                      </th>
                                    )
                                  )}
                                  <th className="p-2 border truncate w-1"></th>
                                </tr>
                              </thead>
                              <tbody>
                                {categoryData.data.map((item, i) => (
                                  <tr key={i + 1}>
                                    <td className="p-2 border truncate">
                                      {i + 1}
                                    </td>
                                    <td className="p-2 border truncate">
                                      {item.serial_number}
                                    </td>
                                    <td className="p-2 border truncate">
                                      {categoryData.subcategory.name}
                                    </td>
                                    <td className="p-2 border truncate">
                                      {categoryData.selectedBrand.name}
                                    </td>
                                    {(
                                      categoryData.category.attributes ?? []
                                    ).map((attribute, attr) => (
                                      <td
                                        key={attr + 1}
                                        className="p-2 border truncate"
                                      >
                                        {item[attribute.name]}
                                      </td>
                                    ))}
                                    <td className="p-1 border w-1">
                                      <div
                                        onClick={() =>
                                          this.removeItemRowData(
                                            categoryData.category.assets_categories_id.toString(),
                                            item.serial_number
                                          )
                                        }
                                        className="border border-red-400 hover:border-white rounded-md p-2 text-sm cursor-pointer hover:bg-red-600 hover:text-white flex flex-row items-center justify-center gap-2 group"
                                      >
                                        <BsTrash3 className="text-base text-red-700 group-hover:text-white" />
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-4">
                <Loading />
              </div>
            )}
          </div>
        </div>

        {this.state.uploadNewAssets === true && (
          <Modal
            backDrop={true}
            theme={Themes.default}
            close={() => this.setState({ uploadedAssets: null })}
            backDropClose={true}
            widthSizeClass={ModalSize.large}
            displayClose={false}
            padding={{
              title: undefined,
              body: undefined,
              footer: undefined,
            }}
          >
            <div className="p-3" style={{ minHeight: "450px" }}>
              <div className="pb-3 mb-3 border-b">
                <div className="flex flex-row items-center gap-2 text-lg font-bold">
                  <BackButton
                    onClick={() => this.setState({ uploadNewAssets: false })}
                    title="Back"
                    className="bg-primary-50 hover:bg-primary-100 text-primary-800 text-sm font-normal rounded-md"
                  />
                  <div>Upload Assets in Excel format</div>
                </div>
              </div>
              <div className="col-span-12 p-2">
                <div className="mb-3 flex flex-col items-center justify-between gap-2">
                  <div className="relative w-full">
                    <div
                      onClick={() =>
                        this.props.batch_details === undefined &&
                        this.setState({
                          openSelectCategory: !this.state.openSelectCategory,
                          openSelectSubCategory: false,
                        })
                      }
                      className="flex flex-row items-center justify-between w-full border rounded-lg p-2 pl-3 cursor-pointer text-gray-400 hover:border-primary-400 hover:text-primary-800"
                    >
                      {this.state.selectedCategory === null ? (
                        <div className="text-sm font-bold">Choose category</div>
                      ) : (
                        <div className="flex flex-row items-center gap-2">
                          <div>
                            <BsCheckCircleFill className="text-xl text-green-500" />
                          </div>
                          <div className="font-bold text-sm text-black">
                            <span className="font-light text-gray-400">
                              Category -{" "}
                            </span>
                            {capitalizeFirstLetters(
                              this.state.selectedCategory.assets_categories_name
                            )}
                          </div>
                        </div>
                      )}
                      <div>
                        <MdKeyboardArrowDown className="text-xl" />
                      </div>
                    </div>
                    {this.state.openSelectCategory === true && (
                      <div className="absolute left-0 right-0 z-10 pt-1 animate__animated animate__fadeInUp animate__faster">
                        <SelectCustom
                          loading={this.state.loading}
                          id={"assets_categories_id"}
                          title={"assets_categories_name"}
                          close={() =>
                            this.setState({ openSelectCategory: false })
                          }
                          data={this.state.categories ?? []}
                          click={(data: {
                            assets_categories_id: string;
                            assets_categories_name: string;
                          }) => {
                            const selected = this.state.categories?.find(
                              (itm) =>
                                itm.assets_categories_id.toString() ===
                                data.assets_categories_id.toString()
                            );
                            if (selected !== undefined) {
                              this.setState({
                                openSelectCategory: false,
                                selectedCategory: selected,
                                error: null,
                                selectedSubCategory: null,
                              });
                              this.getSubcategories(data.assets_categories_id);
                            }
                          }}
                        />
                      </div>
                    )}
                  </div>
                  <div className="relative w-full">
                    <div
                      onClick={() =>
                        this.props.batch_details === undefined &&
                        this.setState({
                          openSelectSubCategory:
                            !this.state.openSelectSubCategory,
                          openSelectBrand: false,
                        })
                      }
                      className="flex flex-row items-center justify-between w-full border rounded-lg p-2 pl-3 cursor-pointer text-gray-400 hover:border-primary-400 hover:text-primary-800"
                    >
                      {this.state.loadingSubcategories === true ? (
                        <div>Loading, please wait...</div>
                      ) : this.state.selectedSubCategory === null ? (
                        <div className="text-sm font-bold">
                          Choose subcategory
                        </div>
                      ) : (
                        <div className="flex flex-row items-center gap-2">
                          <div>
                            <BsCheckCircleFill className="text-xl text-green-500" />
                          </div>
                          <div className="font-bold text-sm text-black">
                            <span className="font-light text-gray-400">
                              Subcategory -{" "}
                            </span>
                            {capitalizeFirstLetters(
                              this.state.selectedSubCategory.name
                            )}
                          </div>
                        </div>
                      )}
                      <div>
                        <MdKeyboardArrowDown className="text-xl" />
                      </div>
                    </div>
                    {this.state.openSelectSubCategory === true && (
                      <div className="absolute left-0 right-0 z-10 pt-1 animate__animated animate__fadeInUp animate__faster">
                        <SelectCustom
                          loading={this.state.loading}
                          id={"id"}
                          title={"name"}
                          close={() =>
                            this.setState({ openSelectSubCategory: false })
                          }
                          data={this.state.subcategories ?? []}
                          click={(data: { id: string; name: string }) => {
                            const selected = this.state.subcategories?.find(
                              (itm) => itm.id === data.id
                            );
                            if (selected !== undefined) {
                              this.setState({
                                openSelectSubCategory: false,
                                selectedSubCategory: selected,
                                error: null,
                              });
                            }
                          }}
                        />
                      </div>
                    )}
                  </div>
                  <div className="relative w-full">
                    <div
                      onClick={() =>
                        this.props.batch_details === undefined &&
                        this.setState({
                          openSelectBrand: !this.state.openSelectBrand,
                        })
                      }
                      className="flex flex-row items-center justify-between w-full border rounded-lg p-2 pl-3 cursor-pointer text-gray-400 hover:border-primary-400 hover:text-primary-800"
                    >
                      {this.state.selectedBrand === null ? (
                        <div className="text-sm font-bold">Choose brand</div>
                      ) : (
                        <div className="flex flex-row items-center gap-2">
                          <div>
                            <BsCheckCircleFill className="text-xl text-green-500" />
                          </div>
                          <div className="font-bold text-sm text-black">
                            <span className="font-light text-gray-400">
                              Brand -{" "}
                            </span>
                            {capitalizeFirstLetters(
                              this.state.selectedBrand.name
                            )}
                          </div>
                        </div>
                      )}
                      <div>
                        <MdKeyboardArrowDown className="text-xl" />
                      </div>
                    </div>
                    {this.state.openSelectBrand === true && (
                      <div className="absolute left-0 right-0 z-10 pt-1 animate__animated animate__fadeInUp animate__faster mb-6">
                        <SelectCustom
                          loading={this.state.loading}
                          id={"id"}
                          title={"name"}
                          close={() =>
                            this.setState({ openSelectBrand: false })
                          }
                          data={this.state.brands ?? []}
                          click={(data: { id: string; name: string }) => {
                            const selected = this.state.brands?.find(
                              (itm) => itm.id === data.id
                            );
                            if (selected !== undefined) {
                              this.setState({
                                openSelectBrand: false,
                                selectedBrand: selected,
                                error: null,
                              });
                            }
                          }}
                        />
                      </div>
                    )}
                  </div>
                  <div className="relative w-full">
                    <div
                      onClick={() =>
                        this.props.supplier_id === undefined &&
                        this.props.donor_id === undefined &&
                        this.setState({
                          openSelectSupplier: !this.state.openSelectSupplier,
                        })
                      }
                      className="flex flex-row items-center justify-between w-full border rounded-lg p-2 pl-3 cursor-pointer text-gray-400 hover:border-primary-400 hover:text-primary-800"
                    >
                      {this.state.selectedSupplier === null ? (
                        <div className="text-sm font-bold">Choose Supplier</div>
                      ) : (
                        <div className="flex flex-row items-center gap-2">
                          <div>
                            <BsCheckCircleFill className="text-xl text-green-500" />
                          </div>
                          <div className="font-bold text-sm text-black">
                            <span className="font-light text-gray-400">
                              {this.props.supplier_id !== undefined
                                ? "Supplier"
                                : this.props.donor_id !== undefined
                                ? "Donor"
                                : "Donor / Supplier"}{" "}
                              -{" "}
                            </span>
                            {capitalizeFirstLetters(
                              this.state.selectedSupplier.name
                            )}
                          </div>
                        </div>
                      )}
                      <div>
                        <MdKeyboardArrowDown className="text-xl" />
                      </div>
                    </div>
                    {this.state.openSelectSupplier === true && (
                      <div className="absolute left-0 right-0 z-10 pt-1 animate__animated animate__fadeInUp animate__faster mb-6">
                        <SelectCustom
                          loading={this.state.loading}
                          id={"id"}
                          title={"name"}
                          close={() =>
                            this.setState({ openSelectSupplier: false })
                          }
                          data={this.state.suppliers ?? []}
                          click={(data: { id: string; name: string }) => {
                            const selected = this.state.suppliers?.find(
                              (itm) => itm.id === data.id
                            );
                            if (selected !== undefined) {
                              this.setState({
                                openSelectSupplier: false,
                                selectedSupplier: selected,
                                error: null,
                              });
                            }
                          }}
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-row items-center gap-2 w-full rounded-lg bg-gray-50 p-3">
                    <Input
                      title={"Asset Unit Price"}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        this.setState({ price: e.target.value })
                      }
                      disabled={this.state.loading}
                      value={this.state.price}
                      error={""}
                      type={"text"}
                      className="bg-white border border-gray-200 rounded-lg"
                    />
                    <Input
                      title={"Currency (RWF, USD, etc)"}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        this.setState({ currency: e.target.value })
                      }
                      disabled={this.state.loading}
                      value={this.state.currency}
                      error={""}
                      type={"text"}
                      className="bg-white border border-gray-200 rounded-lg"
                    />
                  </div>
                  <div className="flex flex-row items-center gap-2 w-full rounded-lg bg-gray-50 p-3">
                    <Input
                      title={"Warranty Period (Years: 1, 2, 3, etc)"}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        this.setState({ warranty_period: e.target.value })
                      }
                      disabled={this.state.loading}
                      value={this.state.warranty_period}
                      error={""}
                      type={"text"}
                      className="bg-white border border-gray-200 rounded-lg"
                    />
                    <Input
                      title={"Delivery Date"}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        this.setState({ delivery_date: e.target.value })
                      }
                      disabled={this.state.loading}
                      value={this.state.delivery_date}
                      error={""}
                      type={"date"}
                      className="bg-white border border-gray-200 rounded-lg"
                    />
                  </div>
                </div>
                {this.state.selectedCategory !== null &&
                  this.state.selectedSubCategory !== null &&
                  this.state.selectedBrand !== null && (
                    <div className="bg-primary-50 rounded-md my-2 p-2">
                      <div className="font-bold mb-2">
                        Data validation table
                      </div>
                      <div className="w-full overflow-x-auto">
                        <table className="min-w-full text-xs text-left">
                          <thead></thead>
                          <tbody>
                            {(this.state.selectedCategory.attributes ?? []).map(
                              (item, i) => (
                                <tr key={i + 1}>
                                  <td className="border p-2 border-primary-400 truncate font-bold text-primary-800">
                                    {item.name}
                                  </td>
                                  <td className="border p-2 border-primary-400">
                                    <div className="flex flex-row items-center gap-1">
                                      {item.values?.map((val, v) => (
                                        <div
                                          className="bg-white rounded-full px-2 py-1 w-max border border-primary-300"
                                          key={v + 1}
                                        >
                                          {val}
                                        </div>
                                      ))}
                                    </div>
                                  </td>
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                {this.state.selectedCategory !== null &&
                  this.state.selectedSubCategory !== null &&
                  this.state.selectedBrand !== null &&
                  this.state.warranty_period !== "" &&
                  this.state.price !== "" &&
                  this.state.currency !== "" &&
                  this.state.delivery_date !== "" && (
                    <>
                      <div className="flex flex-row items-center justify-between gap-2 pl-2 pr-1">
                        <div className="text-sm">
                          Choose File (Only CSV Format)
                        </div>
                        {this.state.selectedSubCategory !== null &&
                          this.state.selectedBrand !== null &&
                          this.state.selectedCategory !== null && (
                            <DownloadCSV
                              fileData={[this.getDefaultTemplateObj()]}
                              fileName={`${this.state.selectedCategory.assets_categories_name} - ${this.state.selectedSubCategory.name} - ${this.state.selectedBrand.name} Upload Assets Template`}
                              btnName="Download Template"
                              className="bg-yellow-50 text-yellow-700 text-sm p-1 px-2 cursor-pointer rounded-md flex flex-row items-center justify-center gap-2 border border-yellow-300 hover:border-white hover:text-white hover:bg-yellow-700 animate__animated animate__bounceIn animate__faster"
                            />
                          )}
                      </div>
                      <div className="rounded-lg bg-white py-3 px-1">
                        <DragDropFile
                          className={
                            "p-4 py-5 rounded-md border-2 border-dashed text-center cursor-pointer bg-gray-100 border-gray-400 hover:bg-primary-50 hover:text-primary-900 hover:border-primary-700 animate__animated animate__fadeIn animate__slow"
                          }
                          allowedFileTypes={{}}
                          acceptedFiles={
                            this.state.uploadedAssets === null
                              ? []
                              : [this.state.uploadedAssets]
                          }
                          rejectedFiles={[]}
                          setAcceptedFiles={(
                            acceptedFiles: { file: File; preview: string }[]
                          ) => {
                            if (acceptedFiles.length > 0) {
                              const fileExtension =
                                acceptedFiles[0].file?.type.split("/")[1];
                              if (!allowedExtensions.includes(fileExtension)) {
                                this.setState({
                                  error: "Please upload CSV file format",
                                });
                                return;
                              }
                              this.handleUploadedData(acceptedFiles[0].file);
                              this.setState({
                                uploadedAssets: acceptedFiles[0],
                                error: null,
                              });
                            }
                          }}
                          setRejectedFiles={(
                            files: RejectedFileInterface[]
                          ) => {
                            //   --------check------
                          }}
                          disabled={this.state.loading}
                          multiple={false}
                          language={LanguageEnum.ENG}
                        />
                      </div>
                    </>
                  )}
                {this.state.error !== "" && this.state.error !== null && (
                  <div className="px-1 py-3">
                    <Alert
                      alertType={AlertType.DANGER}
                      title={this.state.error}
                      close={() => this.setState({ error: null })}
                      timeOut={5000000}
                    />
                  </div>
                )}
                {/* <div className="px-1 pb-2">
                  <div className="px-6 py-2 rounded-md text-sm bg-primary-700 hover:bg-primary-800 text-white cursor-pointer text-center font-semibold">
                    Upload Assets (Excel)
                  </div>
                </div> */}
              </div>
            </div>
          </Modal>
        )}
        {this.state.uploadedAssets !== null &&
          this.state.dataForValidation.length > 0 &&
          this.state.selectedCategory !== null &&
          this.state.selectedBrand !== null &&
          this.state.selectedSubCategory !== null && (
            <Modal
              backDrop={true}
              theme={Themes.default}
              close={() => this.setState({ uploadedAssets: null })}
              backDropClose={true}
              widthSizeClass={ModalSize.maxWidth}
              displayClose={false}
              padding={{
                title: undefined,
                body: undefined,
                footer: undefined,
              }}
            >
              <UploadResponseValidator
                uploadAgainData={() => {
                  this.setState({
                    uploadNewAssets: true,
                    uploadedAssets: null,
                    dataForValidation: [],
                  });
                }}
                dataForValidation={this.state.dataForValidation}
                selectedCategory={this.state.selectedCategory}
                cancelProcess={() => {
                  this.setState({
                    uploadedAssets: null,
                    dataForValidation: [],
                  });
                }}
                proceedProcess={(data: any[]) => {
                  const currentData = this.state.uploadedData.find(
                    (itm) =>
                      itm.category.assets_categories_id ===
                      this.state.selectedCategory?.assets_categories_id
                  );
                  if (
                    currentData !== undefined &&
                    this.state.selectedCategory !== null &&
                    this.state.selectedSubCategory !== null &&
                    this.state.selectedBrand !== null
                  ) {
                    const dataToUpload = {
                      ...currentData,
                      data: [
                        ...currentData.data.filter(
                          (itm) =>
                            data.find(
                              (serial) =>
                                itm.serial_number === serial.serial_number
                            ) === undefined
                        ),
                        ...data,
                      ],
                    };
                    this.setState({
                      uploadedData: [
                        dataToUpload,
                        ...this.state.uploadedData.filter(
                          (itm) =>
                            itm.category.assets_categories_id !==
                            currentData.category.assets_categories_id
                        ),
                      ],
                      uploadedAssets: null,
                      dataForValidation: [],
                      selectedBrand: null,
                      selectedCategory: null,
                      selectedSubCategory: null,
                    });
                  } else {
                    this.state.selectedCategory !== null &&
                      this.state.selectedSubCategory !== null &&
                      this.state.selectedBrand !== null &&
                      this.setState({
                        uploadedData: [
                          ...this.state.uploadedData,
                          {
                            category: this.state.selectedCategory,
                            subcategory: this.state.selectedSubCategory,
                            selectedBrand: this.state.selectedBrand,
                            data: data,
                          },
                        ],
                        uploadedAssets: null,
                        dataForValidation: [],
                        selectedBrand: null,
                        selectedCategory: null,
                        selectedSubCategory: null,
                      });
                  }
                }}
                selectedBrand={this.state.selectedBrand}
                selectedSubcategory={this.state.selectedSubCategory}
              />
            </Modal>
          )}
      </Fragment>
    );
  }
}

const mapStateToProps = ({
  auth,
  system,
}: StoreState): {
  auth: Auth;
  system: System;
} => {
  return {
    auth,
    system,
  };
};

export const UploadAssetStock = connect(mapStateToProps, {})(_UploadAssetStock);
