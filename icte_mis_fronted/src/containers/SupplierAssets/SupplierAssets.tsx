import React, { Component } from "react";
import { connect } from "react-redux";
import { StoreState } from "../../reducers";
import { Auth, System } from "../../actions";
import {
  DATE,
  DATE_DATA,
  getDateFromToday,
  search,
} from "../../utils/functions";
import {
  AssetInterface,
  FC_GetSupplierDonorAssetsList,
} from "../../actions/assets.action";
import { MdFormatListBulleted } from "react-icons/md";
import Input from "../../components/Fragments/Input";
import SearchInput from "../../components/Fragments/SearchInput";
import { Link } from "react-router-dom";
import LoaderComponent from "../../components/Loading/LoaderComponent";
import { NoResultFound } from "../../components/Fragments/NoResultFound";
import { SupplierAssetReceivedStatus } from "../../actions/suppliers.actions";
import Pagination from "../../components/Pagination/Pagination";

interface SupplierAssetsProps {
  auth: Auth;
  system: System;
}
interface SupplierAssetsState {
  loading: boolean;
  start_date: string;
  end_date: string;
  assets: AssetInterface[] | null;
  searchData: string;
  error: string;
  current_page: number;
  selectedStatus: SupplierAssetReceivedStatus;
  total_pages: number;
}

class _SupplierAssets extends Component<
  SupplierAssetsProps,
  SupplierAssetsState
> {
  constructor(props: SupplierAssetsProps) {
    super(props);
    this.state = {
      loading: false,
      start_date: getDateFromToday(7).toUTCString(),
      end_date: new Date().toUTCString(),
      assets: null,
      searchData: "",
      error: "",
      current_page: 1,
      selectedStatus: SupplierAssetReceivedStatus.PENDING,
      total_pages: 0,
    };
  }
  onGetAllAssetsList = (
    start_date: string,
    end_date: string,
    current_page: number,
    selectedStatus: SupplierAssetReceivedStatus
  ) => {
    if (
      this.props.auth.user !== null &&
      this.props.auth.user.supplierDonorInformation !== undefined &&
      this.props.auth.user.supplierDonorInformation !== null
    ) {
      this.setState({ loading: true });
      FC_GetSupplierDonorAssetsList(
        current_page,
        {
          supplier_id: this.props.auth.user.supplierDonorInformation.id,
          start_date,
          end_date,
          page: current_page,
          status: selectedStatus,
        },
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
            } | null;
          } | null
        ) => {
          this.setState({ loading: loading });
          if (res?.type === "SUCCESS" && res.data !== null) {
            this.setState({
              assets: res.data.assets,
              error: "",
              current_page: parseInt(res.data.current_page),
              total_pages: parseInt(res.data.total_pages),
            });
          }
          if (res?.type === "ERROR") {
            this.setState({ assets: [], error: res.msg });
          }
        }
      );
    }
  };
  filteredData = () => {
    if (this.state.assets === null) {
      return [];
    }
    return search(this.state.assets, this.state.searchData) as AssetInterface[];
  };
  componentDidMount(): void {
    this.onGetAllAssetsList(
      DATE_DATA(this.state.start_date, "YYYY-MM-DD"),
      DATE_DATA(this.state.end_date, "YYYY-MM-DD"),
      this.state.current_page,
      this.state.selectedStatus
    );
  }
  render() {
    return (
      <div>
        <div className="flex flex-row items-start justify-between gap-3 w-full pt-2">
          <div className="flex flex-row items-center gap-2 py-3 pl-2">
            <div>
              <MdFormatListBulleted className="text-4xl text-primary-700" />
            </div>
            <div>
              <div className="font-bold text-2xl uppercase -mb-1">
                My Assets
              </div>
              <div className="text-sm text-gray-500">
                View your uploaded assets list
              </div>
            </div>
          </div>
          <div className="flex flex-row items-center justify-between w-1/2 gap-3">
            <Input
              title={"Start date"}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                this.setState({ start_date: e.target.value });
                this.onGetAllAssetsList(
                  e.target.value,
                  DATE_DATA(this.state.end_date, "YYYY-MM-DD"),
                  this.state.current_page,
                  this.state.selectedStatus
                );
              }}
              disabled={this.state.loading}
              value={DATE_DATA(this.state.start_date, "YYYY-MM-DD")}
              error={""}
              type={"date"}
              className="bg-white focus:outline-none focus:border-black font-bold text-sm mb-3 w-fill"
              onCloseError={() => this.setState({ error: "" })}
            />
            <Input
              title={"End date"}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                this.setState({ end_date: e.target.value });
                this.onGetAllAssetsList(
                  DATE_DATA(this.state.start_date, "YYYY-MM-DD"),
                  e.target.value,
                  this.state.current_page,
                  this.state.selectedStatus
                );
              }}
              disabled={this.state.loading}
              value={DATE_DATA(this.state.end_date, "YYYY-MM-DD")}
              error={""}
              type={"date"}
              className="bg-white focus:outline-none focus:border-black font-bold text-sm mb-3 w-fill"
              onCloseError={() => this.setState({ error: "" })}
            />
          </div>
        </div>
        {/* TABLE DATA */}
        <div className="rounded-lg p-3 bg-white">
          <div className="flex flex-row items-center gap-2 mb-3">
            <SearchInput
              searchData={this.state.searchData}
              onChange={(value: string) => this.setState({ searchData: value })}
              className="bg-gray-100"
            />
            <Link
              to="/upload-supplier-assets"
              className="bg-primary-700 hover:bg-primary-800 text-white py-2 rounded-lg w-52 text-center text-sm cursor-pointer"
            >
              Upload Assets
            </Link>
          </div>
          {this.state.loading === true || this.state.assets === null ? (
            <LoaderComponent />
          ) : this.state.assets.length === 0 ? (
            <NoResultFound
              title="No Assets Found!"
              description="There no assets uploaded for selected dates range"
            />
          ) : this.filteredData().length === 0 ? (
            <NoResultFound />
          ) : (
            <div className="w-full overflow-x-auto">
              <table className="min-w-full text-xs text-left">
                <thead>
                  <tr>
                    <th className="border border-gray-200 p-2 w-1">#</th>
                    <th className="border border-gray-200 p-2 truncate">
                      Serial Number
                    </th>
                    <th className="border border-gray-200 p-2 truncate">
                      Category
                    </th>
                    <th className="border border-gray-200 p-2 truncate">
                      Subcategory
                    </th>
                    <th className="border border-gray-200 p-2 truncate">
                      Brand
                    </th>
                    <th className="border border-gray-200 p-2 truncate">
                      Condition
                    </th>
                    <th className="border border-gray-200 p-2 truncate">
                      User Group
                    </th>
                    <th className="border border-gray-200 p-2 truncate">
                      Delivery date
                    </th>
                    <th className="border border-gray-200 p-2 truncate">
                      Price
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {this.filteredData().map((item, i) => (
                    <tr className="cursor-pointer hover:text-accent-900">
                      <td className="border border-gray-200 p-2 w-1">
                        {i + 1}
                      </td>
                      <td className="border border-gray-200 p-2 truncate">
                        {item.serial_number}
                      </td>
                      <td className="border border-gray-200 p-2 truncate">
                        {item.assets_categories_name}
                      </td>
                      <td className="border border-gray-200 p-2 truncate">
                        {item.assets_sub_categories_name}
                      </td>
                      <td className="border border-gray-200 p-2 truncate">
                        {item.brand_name}
                      </td>
                      <td className="border border-gray-200 p-2 truncate">
                        {item.condition}
                      </td>
                      <td className="border border-gray-200 p-2 truncate">
                        {item.users}
                      </td>
                      <td className="border border-gray-200 p-2 truncate">
                        {DATE(item.delivery_date, "DD/MM/YYYY")}
                      </td>
                      <td className="border border-gray-200 p-2 truncate">
                        {item.currency}
                        {item.price}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {this.state.total_pages > 1 && this.state.loading === false && (
            <Pagination
              total_pages={Number(this.state.total_pages)}
              current_page={Number(this.state.current_page)}
              onPageChange={(page: number) => {
                this.setState({ current_page: page });
                this.onGetAllAssetsList(
                  DATE_DATA(this.state.start_date, "YYYY-MM-DD"),
                  DATE_DATA(this.state.end_date, "YYYY-MM-DD"),
                  page,
                  this.state.selectedStatus
                );
              }}
            />
          )}
        </div>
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

export const SupplierAssets = connect(mapStateToProps, {})(_SupplierAssets);
