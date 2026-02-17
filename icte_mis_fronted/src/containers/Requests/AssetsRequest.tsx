import React, { Component } from "react";
import { connect } from "react-redux";
import { StoreState } from "../../reducers";
import { ACTION_TYPE, Auth, CategoryInterface, System } from "../../actions";
import { capitalizeFirstLetters, search } from "../../utils/functions";
import { NoResultFound } from "../../components/Fragments/NoResultFound";
import { TbTableShortcut } from "react-icons/tb";
import { AssetRequestInterface } from "../../actions";
import SearchInput from "../../components/Fragments/SearchInput";
import { IoIosAddCircleOutline } from "react-icons/io";
import { AddAssetRequest } from "./AddRequest";
import { Link } from "react-router-dom";
import { ViewDetails } from "./VisitDetails";
import { BsCheckCircle } from "react-icons/bs";
import { UserAccessList, isAccessAuthorized } from "../../config/userAccess";

interface AssetRequestProps {
  auth: Auth;
  system: System;
  requests: AssetRequestInterface[];
  categories: CategoryInterface[] | null;
  selectedCategoryId: CategoryInterface | null;
  onAddToVisitList: (item: AssetRequestInterface) => void;
}
interface AssetRequestState {
  loading: boolean;
  error: string;
  success: string;
  searchData: string;
  openRequest: boolean;
  openAddRequest: boolean;
  selectedRequest: AssetRequestInterface | null;
}

class AssetRequest extends Component<AssetRequestProps, AssetRequestState> {
  constructor(props: AssetRequestProps) {
    super(props);
    this.state = {
      loading: false,
      error: "",
      success: "",
      searchData: "",
      openAddRequest: false,
      openRequest: false,
      selectedRequest: null,
    };
  }

  filteredData = () => {
    if (this.props.requests === null) {
      return [];
    }
    return search(
      this.props.requests.filter(
        (itm) =>
          this.props.selectedCategoryId === null ||
          this.props.selectedCategoryId.assets_categories_id.toString() ===
            itm.category_id.toString()
      ),
      this.state.searchData
    ) as AssetRequestInterface[];
  };

  // getAssetCategories = (): CategoryInterface[] => {
  //   if (this.state.requests === null || this.state.categories === null) {
  //     return [];
  //   }
  //   var categories: { id: string; name: string }[] = [];
  //   for (const item of this.state.requests) {
  //     if (categories.find((itm) => itm.id === item.category_id) === undefined) {
  //       categories = [
  //         ...categories,
  //         { id: item.category_id, name: item.assets_categories_name },
  //       ];
  //     }
  //   }
  //   return this.state.categories.filter(
  //     (itm) =>
  //       categories.find(
  //         (test) => test.id.toString() === itm.assets_categories_id.toString()
  //       ) !== undefined
  //   );
  // };
  getCategoryCount = (category_id: string) => {
    if (this.props.requests === null) {
      return 0;
    }

    return this.props.requests.filter(
      (itm) => itm.category_id.toString() === category_id.toString()
    ).length;
  };

  // getDataToDownload = (): any[] => {
  //   if (this.state.selectedCategoryId === null) {
  //     return [];
  //   }
  //   var updatedTempData: any[] = [];
  //   for (const item of this.getDataFilteredPagination()) {
  //     var tempData = {
  //       "Serial Number": item.serial_number,
  //       Category: item.assets_categories_name,
  //       "Sub Category": item.assets_sub_categories_name,
  //       Brand: item.brand_name,
  //     };
  //     for (const keyValues of getKeyValue(
  //       this.state.selectedCategoryId
  //     )) {
  //       tempData = {
  //         ...tempData,
  //         [keyValues.key]: keyValues.value,
  //       };
  //     }
  //     updatedTempData = [...updatedTempData, tempData];
  //   }
  //   return updatedTempData;
  // };
  getDataFilteredPagination = () => {
    const filteredData = this.filteredData();
    const response = filteredData.map((item, i) => {
      const newItem: any = {
        ...item,
        i: i + 1,
        assets_sub_categories_name: capitalizeFirstLetters(
          item.assets_sub_categories_name
        ),
      };

      // if (selectedCategoryId !== null) {
      //   const attributes = getKeyValue(item.specification, selectedCategoryId);
      //   attributes.forEach((attribute: any) => {
      //     newItem[attribute.key] = attribute.value;
      //   });
      // }

      return newItem;
    });

    return response;
  };

  handleViewClick = (item: AssetRequestInterface) => {
    this.setState({
      openRequest: true,
      selectedRequest: item,
    });
  };

  render() {
    return (
      <div className="">
        <div className=" mt-2 bg-white rounded-md p-3 pt-2 w-full">
          <div className="flex flex-col gap-2">
            <div className="flex flex-row gap-2 items-center font-bold text-base text-black ">
              <div>
                <TbTableShortcut className="text-xl text-primary-700" />
              </div>
              <div>
                {this.props.selectedCategoryId !== null &&
                  capitalizeFirstLetters(
                    this.props.selectedCategoryId.assets_categories_name
                  )}{" "}
                Request list
              </div>
            </div>
            <div className="flex flow-row items-center justify-between w-full gap-3">
              <div className="w-full">
                <SearchInput
                  searchData={this.state.searchData}
                  onChange={(value: string) => {
                    this.setState({ searchData: value });
                  }}
                />
              </div>
              {isAccessAuthorized(
                this.props.auth,
                UserAccessList.CREATE_ASSET_REQUEST
              ) === true && (
                <Link
                  to="/create-asset-request"
                  className="truncate bg-primary-700 px-6 py-2 hover:bg-primary-800 text-white flex flex-row items-center justify-center gap-2 rounded-lg  cursor-pointer animate__animated animate__bounceIn animate__faster"
                >
                  <div className="text-xl">
                    <IoIosAddCircleOutline />
                  </div>
                  <span className="text-xs">Request for Assets</span>
                </Link>
              )}
            </div>
            <div className="w-full overflow-x-auto">
              {this.filteredData().length === 0 ? (
                <NoResultFound
                  title="No Request Found"
                  description={`No waiting or pending request found for ${this.props.selectedCategoryId?.assets_categories_name}`}
                />
              ) : (
                <div className="flex flex-col gap-2">
                  <table className="min-w-full text-xs text-left">
                    <thead>
                      <tr>
                        <th className="p-2 border truncate text-center">#</th>
                        <th className="p-2 border truncate">Date</th>
                        <th className="p-2 border truncate">School Name</th>
                        <th className="p-2 border truncate">Category</th>
                        <th className="p-2 border truncate">Sub Category</th>
                        <th className="p-2 border truncate">Qty</th>
                        <th className="p-2 border truncate">Status</th>
                        <th className="p-2 border truncate">Action</th>
                      </tr>
                    </thead>
                    {this.filteredData().map((item, index) => (
                      <tbody key={index + 1}>
                        {this.state.loading ? (
                          <tr>
                            <td colSpan={8}>Loading...</td>
                          </tr>
                        ) : (
                          <tr key={index + 1}>
                            <td className="p-2 border truncate text-center">
                              {index + 1}
                            </td>
                            <td className="p-2 border truncate">
                              {new Date(item.create_at).toLocaleString()}
                            </td>
                            <td className="p-2 border truncate">
                              {item.school_name}
                            </td>
                            <td className="p-2 border truncate">
                              {capitalizeFirstLetters(
                                item.assets_categories_name
                              )}
                            </td>
                            <td className="p-2 border truncate">
                              {capitalizeFirstLetters(
                                item.assets_sub_categories_name
                              )}
                            </td>
                            <td className="p-2 border truncate">
                              {item.assets_number}
                            </td>
                            <td className="p-1 border truncate w-1">
                              {item.assets_request_status ===
                              ACTION_TYPE.APPROVED ? (
                                <div className="text-xs text-green-600 uppercase p-1 bg-green-50 rounded-full flex flex-row gap-2 items-center w-28 text-center">
                                  <div>
                                    <BsCheckCircle className="text-lg text-green-400" />
                                  </div>
                                  Approved
                                </div>
                              ) : item.assets_request_status ===
                                ACTION_TYPE.REJECTED ? (
                                <div className="text-xs p-1 bg-red-50 text-red-600 rounded-full w-28 text-center">
                                  {"REJECTED"}
                                </div>
                              ) : (
                                <div className="text-xs p-1 bg-accent-200 rounded-full w-28 text-center">
                                  {item.assets_request_status}
                                </div>
                              )}
                            </td>
                            <td className="p-1 border truncate w-1">
                              <div className="flex flex-row items-center gap-2">
                                <button
                                  type="button"
                                  className="bg-white border border-accent-800 hover:bg-primary-700 hover:text-white hover:border-primary-700 rounded-md px-6 py-2 w-max text-black cursor-pointer"
                                  onClick={() => this.handleViewClick(item)}
                                >
                                  View
                                </button>
                                {isAccessAuthorized(
                                  this.props.auth,
                                  UserAccessList.SUBMIT_VISIT_REQUEST
                                ) === true &&
                                  item.assets_request_status !==
                                    ACTION_TYPE.APPROVED &&
                                  item.assets_request_status !==
                                    ACTION_TYPE.REJECTED &&
                                    item.assets_request_status !==
                                    ACTION_TYPE.SERVED && (
                                    <button
                                      type="button"
                                      className="bg-white border border-accent-800 hover:bg-primary-700 hover:text-white hover:border-primary-700 rounded-md px-4 py-2 w-max text-black cursor-pointer truncate"
                                      onClick={() =>
                                        this.props.onAddToVisitList(item)
                                      }
                                    >
                                      Request for a Visit
                                    </button>
                                  )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    ))}
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
        {this.state.openRequest && this.state.selectedRequest && (
          <ViewDetails
            isRequestDetails={true}
            selectedVisit={this.state.selectedRequest}
            setOpenRequest={() => this.setState({ openRequest: false })}
            onRequestVisit={() => {
              this.state.selectedRequest !== null &&
                this.props.onAddToVisitList(this.state.selectedRequest);
              this.setState({ openRequest: false });
            }}
            auth={this.props.auth}
          />
          // <ViewAssetsRequest
          //   setOpenRequest={() => this.setState({ openRequest: false })}
          //   selectedRequest={this.state.selectedRequest}
          // />
        )}
        {this.state.openAddRequest && (
          <AddAssetRequest
            setOpenAddRequest={() => this.setState({ openAddRequest: false })}
            categories={this.props.categories}
          />
        )}
      </div>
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

export const AssetsRequest = connect(mapStateToProps, {})(AssetRequest);
