import React, { Component } from "react";
import {
  FC_ConfirmSupplierDonorAssets,
  SupplierAssetReceivedStatus,
} from "../../actions/suppliers.actions";
import {
  AssetInterface,
  FC_GetSupplierDonorPendingAssets,
} from "../../actions/assets.action";
import BackButton from "../../components/Fragments/BackButton";
import {
  DATE,
  capitalizeFirstLetters,
  commaFy,
  search,
} from "../../utils/functions";
import SearchInput from "../../components/Fragments/SearchInput";
import { NoResultFound } from "../../components/Fragments/NoResultFound";
import { IoCheckbox } from "react-icons/io5";
import { MdClose } from "react-icons/md";
import { ImCheckboxUnchecked } from "react-icons/im";
import Alert, { AlertType } from "../../components/Alert/Alert";
import Loading from "../../components/Loading/Loading";

interface AssetsReceivedNoteProps {
  total_pages: number;
  current_page: number;
  selectedStatus: SupplierAssetReceivedStatus;
  onBack: () => void;
  onSuccess: () => void;
  supplier_id: string;
}
interface AssetsReceivedNoteState {
  loading: boolean;
  searchData: string;
  receivedNote: string;
  error: string;
  asset_date: string;
  acceptedAssets: AssetInterface[];
  assets: AssetInterface[] | null;
  selectedStatus: SupplierAssetReceivedStatus;
  success: string;
}

export class AssetsReceivedNote extends Component<
  AssetsReceivedNoteProps,
  AssetsReceivedNoteState
> {
  constructor(props: AssetsReceivedNoteProps) {
    super(props);
    this.state = {
      loading: false,
      searchData: "",
      receivedNote: "",
      asset_date: new Date().toUTCString(),
      error: "",
      acceptedAssets: [],
      assets: null,
      selectedStatus: this.props.selectedStatus,
      success: "",
    };
  }
  filteredData = () => {
    return search(this.state.assets, this.state.searchData) as AssetInterface[];
  };
  addRemoveAllAssets = () => {
    if (
      this.state.assets !== null &&
      this.state.acceptedAssets.length > 0 &&
      this.state.acceptedAssets.length === this.state.assets.length
    ) {
      this.setState({ acceptedAssets: [] });
    } else {
      this.setState({ acceptedAssets: this.state.assets ?? [] });
    }
  };
  onSelectItem = (assetItem: AssetInterface) => {
    if (
      this.state.acceptedAssets.find(
        (itm) => itm.supplied_assets_id === assetItem.supplied_assets_id
      ) === undefined
    ) {
      this.setState({
        acceptedAssets: [...this.state.acceptedAssets, assetItem],
      });
    } else {
      this.setState({
        acceptedAssets: this.state.acceptedAssets.filter(
          (itm) => itm.supplied_assets_id !== assetItem.supplied_assets_id
        ),
      });
    }
  };
  getAssetsList = () => {
    this.setState({ loading: true, assets: null });
    FC_GetSupplierDonorPendingAssets(
      {
        supplier_id: this.props.supplier_id,
        date: this.state.asset_date,
      },
      (
        loading: boolean,
        res: {
          type: "SUCCESS" | "ERROR";
          msg: string;
          data: AssetInterface[];
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            assets: res.data,
            acceptedAssets: res.data, // Set it by defaults
            loading: false,
            error: "",
            success: "",
          });
        }
        if (res?.type === "ERROR") {
          this.setState({
            assets: [],
            loading: false,
            error: res.msg,
            success: "",
          });
        }
      }
    );
  };
  onSubmitAssets = (selectedStatus: SupplierAssetReceivedStatus) => {
    this.setState({ loading: true });
    FC_ConfirmSupplierDonorAssets(
      {
        supplied_assets_ids: this.state.acceptedAssets.map(
          (item) => item.supplied_assets_id
        ),
        confirm_status: selectedStatus,
      },
      (
        loading: boolean,
        res: {
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            success: "Assets status submitted successfully!",
            error: "",
            loading: true,
          });
          setTimeout(() => {
            this.props.onSuccess();
          }, 2000);
        }
      }
    );
  };
  componentDidMount(): void {
    this.getAssetsList();
  }
  render() {
    return (
      <div>
        <div className="flex flex-row items-center justify-between gap-4">
          <div className="flex flex-row gap-2 p-3 mb-1">
            <div>
              <BackButton
                className="text-sm bg-gray-50 hover:bg-gray-100 text-black rounded-md"
                title="Back"
                onClick={this.props.onBack}
              />
            </div>
            <div>
              <div className="font-bold text-2xl">Generate a Received Note</div>
              <div className="text-xs">
                Fill the following form and make sure you have selected all
                received assets
              </div>
            </div>
          </div>
          {/* <div className="rounded-lg p-3 bg-white w-full md:w-1/3">
            <Input
              title={""}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                this.setState({ asset_date: e.target.value });
              }}
              disabled={this.state.loading}
              value={DATE_DATA(this.state.asset_date, "YYYY-MM-DD")}
              error={""}
              type={"date"}
              className="focus:outline-none border-green-100 focus:border-green-200 font-bold text-sm bg-green-50 text-green-600"
              onCloseError={() => this.setState({ error: "" })}
            />
          </div> */}
        </div>
        <div className="flex flex-row items-center gap-2 mb-3 px-3 w-full">
          {this.state.assets !== null && (
            <div
              className="flex flex-row items-center gap-2 cursor-pointer"
              onClick={() =>
                this.state.loading === false && this.addRemoveAllAssets()
              }
            >
              <div>
                {this.state.acceptedAssets.length ===
                this.state.assets.length ? (
                  <IoCheckbox className="text-3xl text-green-500 hover:text-accent-800" />
                ) : (
                  <ImCheckboxUnchecked className="text-2xl text-gray-600" />
                )}
              </div>
              <div>
                <div className="text-sm truncate">
                  {this.state.acceptedAssets.length ===
                  this.state.assets.length ? (
                    "Accepted All"
                  ) : (
                    <span>
                      {commaFy(this.state.acceptedAssets.length)} of{" "}
                      {commaFy(this.state.assets.length)} Assets
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
          <div className="w-full">
            <SearchInput
              searchData={this.state.searchData}
              onChange={(value: string) => this.setState({ searchData: value })}
              className="bg-gray-100"
            />
          </div>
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
        {this.state.success !== "" && (
          <div className="p-2">
            <Alert
              alertType={AlertType.SUCCESS}
              title={this.state.success}
              close={() => this.setState({ error: "", success: "" })}
              timeOut={10000}
            />
          </div>
        )}
        {this.state.error !== "" && (
          <div className="p-2">
            <Alert
              alertType={AlertType.DANGER}
              title={this.state.error}
              close={() => this.setState({ error: "", success: "" })}
              timeOut={10000}
            />
          </div>
        )}
        {
          <div
            className="w-full overflow-x-auto px-1 pl-2 bg-gray-50 pb-2"
            style={{ height: "calc(100vh - 280px)", overflowY: "auto" }}
          >
            {this.state.loading === true || this.state.assets === null ? (
              <Loading />
            ) : this.state.assets.length === 0 ? (
              <NoResultFound
                title="No Assets Found!"
                description={`There no assets uploaded for selected date ${DATE(
                  this.state.asset_date,
                  "DD/MM/YYYY"
                )}`}
              />
            ) : this.filteredData().length === 0 ? (
              <NoResultFound />
            ) : (
              <table className="min-w-full text-xs text-left bg-white">
                <thead>
                  <tr>
                    <th className="border border-gray-200 p-2 w-1 text-center">
                      #
                    </th>
                    <th className="border border-gray-200 p-2 truncate">
                      Received?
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
                    <tr
                      className={`${
                        this.state.acceptedAssets.find(
                          (itm) =>
                            itm.supplied_assets_id === item.supplied_assets_id
                        ) === undefined
                          ? "bg-red-50 text-red-700"
                          : "cursor-pointer hover:text-accent-900"
                      } animate__animated animate__fadeIn `}
                    >
                      <td className="border border-gray-200 p-2 w-1 text-center">
                        {i + 1}
                      </td>
                      <td className="border border-gray-200 p-1 truncate w-1">
                        {this.state.acceptedAssets.find(
                          (itm) =>
                            itm.supplied_assets_id === item.supplied_assets_id
                        ) !== undefined ? (
                          <div
                            onClick={() =>
                              this.state.loading === false &&
                              this.onSelectItem(item)
                            }
                            className="flex flex-row items-center gap-1"
                          >
                            <div className="cursor-pointer">
                              <IoCheckbox className="text-3xl text-green-500 hover:text-accent-800" />
                            </div>
                            <div>Accepted</div>
                          </div>
                        ) : (
                          <div className="flex flex-row items-center gap-2">
                            <div
                              onClick={() => this.onSelectItem(item)}
                              className="p-1 text-red-500 rounded-md bg-white cursor-pointer hover:bg-green-500 hover:text-white"
                            >
                              <MdClose className="text-xl" />
                            </div>
                            <div>Rejected</div>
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
                        {capitalizeFirstLetters(item.brand_name.toLowerCase())}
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
            )}
          </div>
        }
        <div className="p-3">
          {/* <div className="text-sm font-bold">Received Note Here</div>
          <Textarea
            title={""}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              this.setState({ receivedNote: e.target.value })
            }
            disabled={this.state.loading}
            value={this.state.receivedNote}
            error={""}
          /> */}
          {this.state.assets !== null && (
            <div className="">
              <div className="pt-2">
                <div
                  onClick={() =>
                    this.state.loading === false &&
                    this.state.acceptedAssets.length > 0 &&
                    this.onSubmitAssets(SupplierAssetReceivedStatus.APPROVED)
                  }
                  className={`${
                    this.state.acceptedAssets.length > 0
                      ? "bg-green-500 text-white hover:bg-green-600 cursor-pointer"
                      : "bg-gray-100 text-gray-400 cursor-not-allowed"
                  } flex items-center gap-2 justify-center font-normal truncate px-5 py-2 rounded-lg text-base text-center animate__animated animate__bounceIn animate__faster`}
                >
                  Click to Submit{" "}
                  <span className="px-2 rounded-full bg-white text-green-500">
                    {commaFy(this.state.acceptedAssets.length)}{" "}
                    <span className="text-xs">of</span>{" "}
                    {commaFy(this.state.assets.length)}
                  </span>{" "}
                  Received Assets
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
}
