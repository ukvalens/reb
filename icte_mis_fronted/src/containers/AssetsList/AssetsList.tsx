import React, { Component, Fragment } from "react";
import { connect } from "react-redux";
import { StoreState } from "../../reducers";
import {
  Auth,
  CategoryInterface,
  FC_GetAllCategories,
  System,
} from "../../actions";
import { BsDatabaseAdd, BsFillDatabaseFill } from "react-icons/bs";
import { AssetInterface, FC_GetAssetsList } from "../../actions/assets.action";
import Loading from "../../components/Loading/Loading";
import { capitalizeFirstLetters, commaFy, search } from "../../utils/functions";
import { NoResultFound } from "../../components/Fragments/NoResultFound";
import Alert, { AlertType } from "../../components/Alert/Alert";
import { UploadAssetStock } from "../../components/UploadAssetStock/UploadAssetStock";
import LoaderComponent from "../../components/Loading/LoaderComponent";
import { TbTableShortcut } from "react-icons/tb";
import PaginatedTable from "../../components/PaginatedTable/PaginatedTable";

export const getKeyValue = (
  specifications: any,
  categories: CategoryInterface
): { key: string; value: string }[] => {
  let dataItem: { key: string; value: string }[] = [];

  for (const category of categories.attributes ?? []) {
    let specificationItem;

    // Check if specifications is an object and not an array
    if (!Array.isArray(specifications) && typeof specifications === "object") {
      specificationItem =
        specifications[category.name] !== undefined
          ? specifications
          : undefined;
    } else {
      specificationItem = specifications.find(
        (itm: any) => itm[category.name] !== undefined
      );
    }

    if (specificationItem !== undefined) {
      dataItem.push({
        key: category.name,
        value: specificationItem[category.name],
      });
    }
  }

  return dataItem;
};

interface AssetsListProps {}
interface AssetsListState {
  loading: boolean;
  tab: "DASHBOARD" | "LIST" | "REQUESTS" | "BATCH";
  stock_assets: AssetInterface[] | null;
  error: string;
  success: string;
  searchData: string;
  uploadStock: boolean;
  selectedCategoryId: CategoryInterface | null;
  categories: CategoryInterface[] | null;
  total_pages: string;
  current_page: string;
  total_assets: string;
  limit: string;
}

class _AssetsList extends Component<AssetsListProps, AssetsListState> {
  constructor(props: AssetsListProps) {
    super(props);
    this.state = {
      loading: false,
      tab: "LIST",
      stock_assets: null,
      error: "",
      success: "",
      searchData: "",
      uploadStock: false,
      selectedCategoryId: null,
      categories: null,
      current_page: "1",
      total_assets: "0",
      total_pages: "0",
      limit: "50",
    };
  }
  onGetAllStockAssets = (current_page: string) => {
    console.log({ current_page: current_page });
    this.setState({ loading: true });
    FC_GetAssetsList(
      current_page,
      this.state.limit,
      (
        loading: boolean,
        res: {
          type: "SUCCESS" | "ERROR";
          msg: string;
          data: {
            total_pages: string;
            current_page: string;
            total_assets: string;
            assets: AssetInterface[];
          };
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            stock_assets: res.data.assets,
            current_page: current_page,
            total_pages: res.data.total_pages,
            total_assets: res.data.total_assets,
            error: "",
            success: "",
          });
        }
        if (res?.type === "ERROR") {
          this.setState({ stock_assets: [], error: res.msg, success: "" });
        }
      }
    );
  };
  getCategories = () => {
    this.setState({ loading: true });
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
          this.setState({ categories: res.data, loading: false, error: "" });
          if (res.data.length > 0) {
            this.setState({
              selectedCategoryId: res.data[0],
            });
          }
        }
        if (res?.type === "ERROR") {
          this.setState({ error: res.msg, loading: false, categories: [] });
        }
      }
    );
  };
  filteredData = () => {
    if (this.state.stock_assets === null) {
      return [];
    }
    return search(
      this.state.stock_assets.filter(
        (itm) =>
          this.state.selectedCategoryId === null ||
          this.state.selectedCategoryId.assets_categories_id.toString() ===
            itm.assets_categories_id.toString()
      ),
      this.state.searchData
    ) as AssetInterface[];
  };
  componentDidMount(): void {
    this.getCategories();
    this.onGetAllStockAssets(this.state.current_page);
  }
  getAssetCategories = (): CategoryInterface[] => {
    if (this.state.stock_assets === null || this.state.categories === null) {
      return [];
    }
    var categories: { id: string; name: string }[] = [];
    for (const item of this.state.stock_assets) {
      if (
        categories.find((itm) => itm.id === item.assets_categories_id) ===
        undefined
      ) {
        categories = [
          ...categories,
          { id: item.assets_categories_id, name: item.assets_categories_name },
        ];
      }
    }
    return this.state.categories.filter(
      (itm) =>
        categories.find(
          (test) => test.id.toString() === itm.assets_categories_id.toString()
        ) !== undefined
    );
  };
  getCategoryCount = (category_id: string) => {
    if (this.state.stock_assets === null) {
      return 0;
    }

    return this.state.stock_assets.filter(
      (itm) => itm.assets_categories_id.toString() === category_id.toString()
    ).length;
  };

  getDataToDownload = (): any[] => {
    if (this.state.selectedCategoryId === null) {
      return [];
    }
    var updatedTempData: any[] = [];
    for (const item of this.getDataFilteredPagination()) {
      var tempData = {
        "Serial Number": item.serial_number,
        Category: item.assets_categories_name,
        "Sub Category": item.assets_sub_categories_name,
        Brand: item.brand_name,
      };
      for (const keyValues of getKeyValue(
        item.specification,
        this.state.selectedCategoryId
      )) {
        tempData = {
          ...tempData,
          [keyValues.key]: keyValues.value,
        };
      }
      updatedTempData = [...updatedTempData, tempData];
    }
    return updatedTempData;
  };
  getDataFilteredPagination = () => {
    const filteredData = this.filteredData();
    const { selectedCategoryId } = this.state;
    const response = filteredData.map((item, i) => {
      const newItem: any = {
        ...item,
        i: i + 1,
        assets_sub_categories_name: capitalizeFirstLetters(
          item.assets_sub_categories_name
        ),
        brand_name: capitalizeFirstLetters(item.brand_name),
      };

      if (selectedCategoryId !== null) {
        const attributes = getKeyValue(item.specification, selectedCategoryId);
        attributes.forEach((attribute: any) => {
          newItem[attribute.key] = attribute.value;
        });
      }

      return newItem;
    });

    return response;
  };

  render() {
    if (this.state.uploadStock === true) {
      return (
        <UploadAssetStock
          onGoBack={() => this.setState({ uploadStock: false })}
          onSuccess={() => {
            this.setState({ uploadStock: false });
            this.onGetAllStockAssets(this.state.current_page);
          }}
        />
      );
    }
    return (
      <Fragment>
        <div className="">
          <div className="bg-white p-3 pb-0 rounded-md flex flex-row items-center justify-between w-full gap-2">
            <div>
              <div className="flex flex-row items-center gap-2 mb-4">
                <div>
                  <BsFillDatabaseFill className="text-3xl text-primary-700" />
                </div>
                <div className="text-xl font-bold">Assets Management</div>
              </div>
              <div className="flex flex-row items-center gap-0 text-sm md:pl-3">
                {/* <div
                  onClick={() => this.setState({ tab: "DASHBOARD" })}
                  className={`px-8 border-b-2 border-white pb-2 ${
                    this.state.tab === "DASHBOARD"
                      ? "border-primary-700 font-bold"
                      : "hover:border-primary-800 hover:text-primary-900 font-light cursor-pointer"
                  }`}
                >
                  Dashboard
                </div> */}
                <div
                  onClick={() => this.setState({ tab: "LIST" })}
                  className={`px-8 border-b-2 border-white pb-2 ${
                    this.state.tab === "LIST"
                      ? "border-primary-700 font-bold"
                      : "hover:border-primary-800 hover:text-primary-900 font-light cursor-pointer"
                  }`}
                >
                  Asset List
                </div>
                {/* <div
                  onClick={() => this.setState({ tab: "REQUESTS" })}
                  className={`px-8 border-b-2 border-white pb-2 ${
                    this.state.tab === "REQUESTS"
                      ? "border-primary-700 font-bold"
                      : "hover:border-primary-800 hover:text-primary-900 font-light cursor-pointer"
                  }`}
                >
                  Asset Requests
                </div>
                <div
                  onClick={() => this.setState({ tab: "BATCH" })}
                  className={`px-8 border-b-2 border-white pb-2 ${
                    this.state.tab === "BATCH"
                      ? "border-primary-700 font-bold"
                      : "hover:border-primary-800 hover:text-primary-900 font-light cursor-pointer"
                  }`}
                >
                  Distribution Batch
                </div> */}
              </div>
            </div>
            <div className="flex flex-row items-center justify-end gap-4">
              {this.state.uploadStock === false && (
                <div
                  onClick={() => this.setState({ uploadStock: true })}
                  className="bg-primary-700 hover:bg-primary-800 text-white flex flex-row items-center justify-center gap-2 rounded-lg  cursor-pointer px-6 pl-3 py-2 animate__animated animate__bounceIn animate__faster"
                >
                  <BsDatabaseAdd className="text-xl" />
                  <span>Load New Stock</span>
                </div>
              )}
              <div className="border-r pr-4">
                <div className="text-xs text-gray-500">Current Page</div>
                <div className="text-2xl font-bold text-gray-500">
                  {commaFy(parseInt(this.state.current_page))}
                </div>
              </div>
              <div className="border-r pr-4">
                <div className="text-xs text-gray-500">
                  Page {commaFy(parseInt(this.state.current_page))} Assets
                </div>
                <div className="text-2xl font-bold text-gray-500">
                  {" "}
                  {this.state.stock_assets === null
                    ? "..."
                    : commaFy(this.state.stock_assets.length)}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500">
                  Total Stock -{" "}
                  {this.state.selectedCategoryId?.assets_categories_name}
                </div>
                <div className="text-2xl font-bold text-primary-800">
                  {commaFy(parseInt(this.state.total_assets))}
                </div>
              </div>
            </div>
          </div>
          {this.state.categories === null ? (
            <div className="">
              <LoaderComponent />
            </div>
          ) : (
            <div className="grid grid-cols-12 gap-2">
              <div className="col-span-12 md:col-span-3  mt-2 bg-white rounded-md p-3 w-full">
                <div className="font-bold border-b pb-3 mb-3">Categories</div>
                <div className="grid grid-cols-12 gap-2">
                  {this.getAssetCategories().map((item, i) => (
                    <div
                      key={i + 1}
                      className={`col-span-12 md:col-span-12 lg:col-span-6 flex flex-col items-center justify-center text-center gap-1 text-xs cursor-pointer ${
                        this.state.selectedCategoryId?.assets_categories_id.toString() ===
                        item.assets_categories_id.toString()
                          ? "bg-accent-200 text-accent-900 rounded-lg animate__animated animate__bounceIn animate__faster"
                          : "hover:bg-accent-200 hover:text-accent-900 rounded-md bg-gray-100"
                      } p-2 pb-3 rounded-none hover:rounded-full pl-3`}
                      onClick={() =>
                        this.setState({ selectedCategoryId: item })
                      }
                    >
                      <div className="font-normal">
                        {capitalizeFirstLetters(item.assets_categories_name)}
                      </div>
                      <div
                        className={`${
                          this.state.selectedCategoryId?.assets_categories_id.toString() ===
                          item.assets_categories_id.toString()
                            ? "bg-white text-accent-900"
                            : "bg-white"
                        } px-4 py-1 rounded-full text-sm font-bold`}
                      >
                        {commaFy(
                          this.getCategoryCount(
                            item.assets_categories_id.toString()
                          )
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="col-span-12 md:col-span-9 mt-2 bg-white rounded-md p-3 pb-1 pr-1 pt-2 w-full">
                {this.state.tab === "LIST" && (
                  <div className="mb-2">
                    <div className="flex flex-row gap-2 items-center font-bold text-base text-black mb-3">
                      <div>
                        <TbTableShortcut className="text-xl text-primary-700" />
                      </div>
                      <div>
                        {this.state.selectedCategoryId?.assets_categories_name}{" "}
                        list
                      </div>
                    </div>
                  </div>
                )}
                {this.state.error !== "" && (
                  <Alert
                    alertType={AlertType.DANGER}
                    title={this.state.error}
                    close={() => this.setState({ error: "", success: "" })}
                    className="mb-2"
                  />
                )}
                {this.state.success !== "" && (
                  <Alert
                    alertType={AlertType.SUCCESS}
                    title={this.state.success}
                    close={() => this.setState({ error: "", success: "" })}
                    className="mb-2"
                  />
                )}
                {this.state.tab === "LIST" && (
                  <div>
                    {this.state.stock_assets === null ||
                    this.state.loading === true ? (
                      <Loading />
                    ) : this.state.stock_assets.length === 0 ? (
                      <NoResultFound
                        title="No stock available"
                        description="In the stock, there are no assets available"
                      />
                    ) : this.filteredData().length === 0 ? (
                      <NoResultFound />
                    ) : (
                      <div className="w-full overflow-x-auto overflow-y-auto pb-1">
                        <PaginatedTable
                          theadData={[
                            "#",
                            "Serial Number",
                            "Subcategory",
                            "Brand",
                            ...(this.state.selectedCategoryId === null
                              ? []
                              : this.state.selectedCategoryId.attributes ?? []
                            ).map((item) => item.name),
                          ]}
                          keys={[
                            "i",
                            "serial_number",
                            "assets_sub_categories_name",
                            "brand_name",
                            ...(this.state.selectedCategoryId === null
                              ? []
                              : this.state.selectedCategoryId.attributes ?? []
                            ).map((item) => item.name),
                          ]}
                          data={this.getDataFilteredPagination()}
                          onSelected={(item: any) => {}}
                          style={{ height: "calc(100vh - 299px)" }}
                          dataToDownload={this.getDataToDownload()}
                          downloadDataTitle={`${this.state.selectedCategoryId?.assets_categories_name} Assets List`}
                          rowsPerPage={parseInt(this.state.limit)}
                          currentPage={parseInt(this.state.current_page)}
                          onSetSelectedPage={(page: number) => {
                            this.onGetAllStockAssets(page.toString());
                          }}
                          total_pages={parseInt(this.state.total_pages)}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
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

export const AssetsList = connect(mapStateToProps, {})(_AssetsList);
