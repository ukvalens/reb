import React, { Component, Fragment } from "react";
import {
  SupplierAssetReceivedStatus,
  SupplierInterface,
} from "../../actions/suppliers.actions";
import BackButton from "../../components/Fragments/BackButton";
import {
  DATE,
  DATE_DATA,
  capitalizeFirstLetters,
  commaFy,
  getDateFromToday,
  search,
} from "../../utils/functions";
import {
  AssetInterface,
  FC_GetSupplierDonorAssetsList,
} from "../../actions/assets.action";
import Input from "../../components/Fragments/Input";
import LoaderComponent from "../../components/Loading/LoaderComponent";
import SearchInput from "../../components/Fragments/SearchInput";
import { NoResultFound } from "../../components/Fragments/NoResultFound";
import Pagination from "../../components/Pagination/Pagination";
import Modal, { ModalSize, Themes } from "../../components/Modal/Modal";
import { AssetsReceivedNote } from "./AssetsReceivedNote";
import { DownloadReceivedNote } from "./DownloadReceivedNote";

interface AssetsApprovalProps {
  supplierDonor: SupplierInterface;
  onBack: () => void;
  onSuccess: () => void;
}
interface AssetsApprovalState {
  loading: boolean;
  start_date: string;
  end_date: string;
  assets: AssetInterface[] | null;
  searchData: string;
  error: string;
  total_pages: number;
  current_page: number;
  selectedStatus: SupplierAssetReceivedStatus;
  onAddReceivedNote: boolean;
  onDownloadReceivedNote: boolean;
}

export class AssetsApproval extends Component<
  AssetsApprovalProps,
  AssetsApprovalState
> {
  constructor(props: AssetsApprovalProps) {
    super(props);
    this.state = {
      loading: false,
      start_date: getDateFromToday(7).toUTCString(),
      end_date: new Date().toUTCString(),
      assets: null,
      searchData: "",
      error: "",
      current_page: 1,
      total_pages: 0,
      selectedStatus: SupplierAssetReceivedStatus.PENDING,
      onAddReceivedNote: false,
      onDownloadReceivedNote: false,
    };
  }
  onGetAllAssetsList = (
    start_date: string,
    end_date: string,
    current_page: number,
    selectedStatus: SupplierAssetReceivedStatus
  ) => {
    this.setState({
      loading: true,
      assets: null,
      selectedStatus: selectedStatus,
      onAddReceivedNote: false,
    });
    FC_GetSupplierDonorAssetsList(
      current_page,
      {
        supplier_id: this.props.supplierDonor.id,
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
            assets: res.data.assets.filter(
              (itm) => itm.confirm_status === selectedStatus
            ),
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
      <Fragment>
        <div className="bg-white rounded-lg animate__animated animate__fadeInRight animate__faster">
          <div className="flex flex-row items-start justify-between gap-2 w-full p-2 mb-2 pt-3 pl-3">
            <div className="flex flex-row gap-2">
              <div>
                <BackButton
                  className="text-sm bg-gray-50 hover:bg-gray-100 text-black rounded-md"
                  title="Back"
                  onClick={this.props.onBack}
                />
              </div>
              <div>
                <div className="font-bold text-xl">
                  {capitalizeFirstLetters(this.props.supplierDonor.name)}{" "}
                  <span className="rounded-full px-3 py-1 bg-primary-50 text-primary-900 text-xs font-normal">
                    {capitalizeFirstLetters(
                      this.state.selectedStatus.toLowerCase()
                    )}
                  </span>
                </div>
                <div className="text-xs">
                  View list of assets for selected{" "}
                  {this.props.supplierDonor.type.toLowerCase()} and status
                </div>
                <div className="flex flex-row items-center gap-1 mt-3">
                  {[
                    {
                      title: "Pending",
                      key: SupplierAssetReceivedStatus.PENDING,
                    },
                    {
                      title: "Approved",
                      key: SupplierAssetReceivedStatus.APPROVED,
                    },
                    {
                      title: "Rejected",
                      key: SupplierAssetReceivedStatus.REJECTED,
                    },
                  ].map((item, i) => (
                    <div
                      key={i + 1}
                      className={`px-6 py-2 rounded-full text-sm ${
                        this.state.selectedStatus === item.key
                          ? "bg-accent-200 text-accent-900 animate__animated animate__bounceIn animate__faster"
                          : "bg-gray-50 cursor-pointer hover:bg-accent-400 hover:text-accent-900"
                      }`}
                      onClick={() =>
                        this.state.loading === false &&
                        this.onGetAllAssetsList(
                          DATE_DATA(this.state.start_date, "YYYY-MM-DD"),
                          DATE_DATA(this.state.end_date, "YYYY-MM-DD"),
                          this.state.current_page,
                          item.key
                        )
                      }
                    >
                      {item.title}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex flex-row items-center justify-between gap-3">
              <Input
                title={"Start date"}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  this.setState({ start_date: e.target.value });
                  this.onGetAllAssetsList(
                    DATE_DATA(e.target.value, "YYYY-MM-DD"),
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
                    DATE_DATA(e.target.value, "YYYY-MM-DD"),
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
              {this.state.selectedStatus ===
                SupplierAssetReceivedStatus.PENDING &&
                this.state.assets !== null &&
                this.state.assets.length > 0 && (
                  <div
                    onClick={() =>
                      this.state.loading === false &&
                      this.setState({ onAddReceivedNote: true })
                    }
                    className="pt-2"
                  >
                    <div className="bg-green-500 font-normal truncate text-white hover:bg-green-600 px-5 py-2 rounded-lg cursor-pointer text-base text-center animate__animated animate__bounceIn animate__faster">
                      Received Note
                    </div>
                  </div>
                )}
              {this.state.selectedStatus ===
                SupplierAssetReceivedStatus.APPROVED && (
                <div className="pt-2">
                  <div
                    onClick={() =>
                      this.state.loading === false &&
                      this.setState({ onDownloadReceivedNote: true })
                    }
                    className="bg-primary-700 font-normal truncate text-white hover:bg-primary-800 px-5 py-2 rounded-lg cursor-pointer text-base text-center animate__animated animate__bounceIn animate__faster"
                  >
                    Download Received Note
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="rounded-lg p-3 bg-white">
            <div className="flex flex-row items-center gap-2 mb-3">
              <SearchInput
                searchData={this.state.searchData}
                onChange={(value: string) =>
                  this.setState({ searchData: value })
                }
                className="bg-gray-100"
              />
              {this.state.assets !== null && (
                <div>
                  <div>
                    <div className="text-xs truncate">Total Results</div>
                  </div>
                  <div className="font-bold">
                    {commaFy(this.state.assets.length)}
                  </div>
                </div>
              )}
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
              <div
                className="w-full overflow-x-auto"
                style={{ height: "calc(100vh - 310px)", overflowY: "auto" }}
              >
                <table className="min-w-full text-xs text-left">
                  <thead>
                    <tr>
                      <th className="border border-gray-200 p-2 w-1 text-center">
                        #
                      </th>
                      <th className="border border-gray-200 p-2 truncate">
                        Status
                      </th>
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
                      <th className="border border-gray-200 p-2 truncate w-1">
                        Condition
                      </th>
                      <th className="border border-gray-200 p-2 truncate">
                        User Group
                      </th>
                      <th className="border border-gray-200 p-2 truncate">
                        Delivery date
                      </th>
                      <th className="border border-gray-200 p-2 truncate w-1">
                        Price
                      </th>
                      <th className="border border-gray-200 p-2 truncate">
                        Date In
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {this.filteredData().map((item, i) => (
                      <tr className="cursor-pointer hover:text-accent-900">
                        <td className="border border-gray-200 p-2 w-1 text-center">
                          {i + 1}
                        </td>
                        <td className="border border-gray-200 p-1 truncate w-1">
                          {item.confirm_status ===
                          SupplierAssetReceivedStatus.PENDING ? (
                            <div className="w-max px-3 py-1 bg-accent-200 text-accent-900 rounded-full">
                              Pending
                            </div>
                          ) : item.confirm_status ===
                            SupplierAssetReceivedStatus.APPROVED ? (
                            <div className="w-max px-3 py-1 bg-green-50 text-green-700 rounded-full">
                              Approved
                            </div>
                          ) : (
                            <div className="w-max px-3 py-1 bg-red-50 text-red-600 rounded-full">
                              Rejected
                            </div>
                          )}
                        </td>
                        <td className="border border-gray-200 p-2 truncate">
                          {item.serial_number}
                        </td>
                        <td className="border border-gray-200 p-2 truncate">
                          {capitalizeFirstLetters(item.assets_categories_name)}
                        </td>
                        <td className="border border-gray-200 p-2 truncate">
                          {capitalizeFirstLetters(
                            item.assets_sub_categories_name
                          )}
                        </td>
                        <td className="border border-gray-200 p-2 truncate">
                          {capitalizeFirstLetters(
                            item.brand_name.toLowerCase()
                          )}
                        </td>
                        <td className="border border-gray-200 p-2 truncate">
                          {capitalizeFirstLetters(item.condition.toLowerCase())}
                        </td>
                        <td className="border border-gray-200 p-2 truncate">
                          {capitalizeFirstLetters(item.users ?? "")}
                        </td>
                        <td className="border border-gray-200 p-2 truncate">
                          {DATE(item.delivery_date, "DD/MM/YYYY")}
                        </td>
                        <td className="border border-gray-200 p-2 truncate">
                          {item.currency}
                          {item.price}
                        </td>
                        <td className="border border-gray-200 p-2 truncate w-1">
                          {new Date(item.create_at).toLocaleString()}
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
        {this.state.onAddReceivedNote === true && (
          <Modal
            backDrop={true}
            theme={Themes.default}
            close={() => this.setState({ onAddReceivedNote: false })}
            backDropClose={true}
            widthSizeClass={ModalSize.extraExtraLarge}
            displayClose={false}
            padding={{
              title: undefined,
              body: undefined,
              footer: undefined,
            }}
          >
            <AssetsReceivedNote
              total_pages={this.state.total_pages}
              current_page={this.state.current_page}
              selectedStatus={this.state.selectedStatus}
              onBack={() => this.setState({ onAddReceivedNote: false })}
              onSuccess={() => {
                this.onGetAllAssetsList(
                  DATE_DATA(this.state.start_date, "YYYY-MM-DD"),
                  DATE_DATA(this.state.end_date, "YYYY-MM-DD"),
                  this.state.current_page,
                  this.state.selectedStatus
                );
                this.setState({ onDownloadReceivedNote: true });
              }}
              supplier_id={this.props.supplierDonor.id}
            />
          </Modal>
        )}
        {this.state.onDownloadReceivedNote === true && (
          <Modal
            backDrop={true}
            theme={Themes.default}
            close={() => this.setState({ onDownloadReceivedNote: false })}
            backDropClose={true}
            widthSizeClass={ModalSize.large}
            displayClose={false}
            padding={{
              title: undefined,
              body: undefined,
              footer: undefined,
            }}
          >
            <DownloadReceivedNote
              supplier_name={this.props.supplierDonor.name}
              onBack={() => this.setState({ onDownloadReceivedNote: false })}
              onSuccess={() => this.setState({ onDownloadReceivedNote: false })}
            />
          </Modal>
        )}
      </Fragment>
    );
  }
}
