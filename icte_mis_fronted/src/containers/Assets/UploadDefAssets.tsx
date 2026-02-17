import React, { Component } from "react";
import {
  Auth,
  BatchInterface,
  BrandInterface,
  FC_GenerateEngravingReport,
} from "../../actions";
import { BsDatabaseAdd } from "react-icons/bs";
import { MdErrorOutline } from "react-icons/md";
import { BatchDefinitionInterface } from "./DistributionDashboard";
import { SchoolDistributionInterface } from "./CreateDistribution";
import { commaFy } from "../../utils/functions";
import { UploadAssetStock } from "../../components/UploadAssetStock/UploadAssetStock";
import { NoResultFound } from "../../components/Fragments/NoResultFound";
import Loading from "../../components/Loading/Loading";
import { AssetInterface } from "../../actions/assets.action";
import SearchInput from "../../components/Fragments/SearchInput";

export enum RequestStatus {
  WAITING = "Waiting",
  PENDING = "Pending",
  APPROVED = "Approved",
}

interface UploadDefAssetProps {
  selectedDefinition: BatchDefinitionInterface | null;
  setSelectedDefinition: (selected: BatchDefinitionInterface) => void;
  batchDefinitions: BatchDefinitionInterface[];
  schoolDistribution: SchoolDistributionInterface[];
  setCreateDistribution: () => void;
  setCurrent: (step: number) => void;
  onUploadNewAssets: () => void;
  auth: Auth;
  brands: BrandInterface[];
}

export interface BatchAssetsInterface {
  id: string;
  title: string;
  status: string;
  batch_status: string;
  batch_details: BatchDetails[];
}

export interface BatchDetails extends BatchDefinitionInterface {
  id: string;
  assets_distributed: AssetInterface[];
}

interface UploadDefAssets {
  loading: boolean;
  tab: string;
  batchCreationMode: boolean;
  defineBatchMode: boolean;
  newBatchName: string;
  currentBatch: BatchInterface | null;
  selectProvider: boolean;
  selectedProvider: string | null;
  onUploadAssets: boolean;
  loadingSchools: boolean;
  batch_assets: BatchAssetsInterface | null;
  searchData: string;
}

export class UploadDefinitionAssets extends Component<
  UploadDefAssetProps,
  UploadDefAssets
> {
  constructor(props: UploadDefAssetProps) {
    super(props);
    this.state = {
      loading: true,
      tab: "DASHBOARD",
      batchCreationMode: false,
      defineBatchMode: false,
      newBatchName: new Date().toDateString(),
      currentBatch: null,
      selectProvider: false,
      selectedProvider: null,
      onUploadAssets: false,
      loadingSchools: false,
      batch_assets: null,
      searchData: "",
    };
  }

  GetAssets = async () => {
    if (!this.props.selectedDefinition) return;

    FC_GenerateEngravingReport(
      this.props.selectedDefinition?.batch_id,
      async (
        loading: boolean,
        res: {
          data: BatchAssetsInterface | null;
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loadingSchools: loading });
        if (res?.type === "SUCCESS" && res.data) {
          this.setState({ loadingSchools: false, batch_assets: res.data });
          this.filteredData();
        }
        if (res?.type === "ERROR") {
          console.log(res.data);
          this.setState({ loadingSchools: false });
        }
      }
    );
  };

  filteredData = () => {
    if (this.state.batch_assets == null) return [];

    const query = this.state.searchData.trim().toLowerCase();

    const data = this.state.batch_assets.batch_details
      .filter((def) => def.id === this.props.selectedDefinition?.definition_id)
      .flatMap((def) => def.assets_distributed || [])
      .filter(
        (item) =>
          query === "" ||
          Object.values(item).some((value) =>
            String(value).toLowerCase().includes(query)
          )
      );

    return data;
  };

  getBrandName = (id: string): string => {
    return this.props.brands?.find((brand) => brand.id === id)?.name || "";
  };

  componentDidMount(): void {
    this.GetAssets();
  }

  render() {
    if (!this.props.selectedDefinition) {
      return (
        <div className="w-full h-full p-12 gap-6 flex flex-row items-center justify-center animate__animated animate__fadeInRight animate__faster">
          <div className="bg-white h-80 gap-4 flex flex-col w-full rounded-lg items-center justify-center text-center p-4">
            <MdErrorOutline size={60} className="text-accent-950" />
            <span className="font-bold text-xl">Please select definitionn</span>
            <span
              onClick={() => {
                this.props.setCurrent(1);
              }}
              className="text-base bg-accent-950 text-white flex flex-row items-center justify-center hover:bg-accent-950 px-8 py-2 rounded-xl"
            >
              Select definition
            </span>
          </div>
        </div>
      );
    }
    return (
      <div className="grid grid-cols-12 gap-2 w-full">
        <div className="col-span-12 md:col-span-3  mt-2 bg-white rounded-md p-3 w-full">
          <div className="font-bold border-b pb-3 mb-3">Definitions</div>
          {this.props.batchDefinitions.map((item, i) => (
            <div
              key={i + 1}
              className={`flex flex-row items-center justify-between gap-2 mb-2 h-min  text-base cursor-pointer ${
                item === this.props.selectedDefinition
                  ? "font-semibold border bg-accent-500"
                  : " text-black font-mediume animate__animated animate__bounceIn animate__faster hover:bg-accent-200 hover:text-accent-900  bg-gray-100"
              } p-2 rounded-md hover:rounded-full pl-3`}
              onClick={() => this.props.setSelectedDefinition(item)}
            >
              <div className="flex flex-col items-start gap-1 p-2">
                <span>{item.selectedCategory?.assets_categories_name}</span>
                <span>{item.selectedSubCategory?.name}</span>
                <span>{item.selectedBrand?.name}</span>
              </div>
              <div
                className={`${"bg-white text-black border border-accent-800"} px-2 rounded-full`}
              >
                {commaFy(item.distributionLimit || 0)}
              </div>
            </div>
          ))}
        </div>
        <div className="col-span-12 md:col-span-9 mt-2 bg-white rounded-md p-3 pt-2 w-full">
          {this.state.onUploadAssets === false &&
          this.props.selectedDefinition !== null ? (
            <div className="w-full overflow-x-auto">
              <div className="" style={{ minHeight: "calc(100vh - 400px)" }}>
                {this.state.batch_assets === null ? (
                  <Loading />
                ) : this.filteredData()?.length === 0 &&
                  this.state.searchData === "" ? (
                  <NoResultFound
                    title="No uploaded assets"
                    description="No uploaded assets, Click to upload assets"
                    button={
                      <div
                        onClick={() => this.setState({ onUploadAssets: true })}
                        className="bg-primary-700 mt-2 hover:bg-primary-800 truncate text-white flex flex-row items-center justify-center gap-2 rounded-lg text-center w-52 cursor-pointer px-6 pl-3 py-2 animate__animated animate__bounceIn animate__faster"
                      >
                        <BsDatabaseAdd className="text-xl" />
                        <span>Load Assets Stock</span>
                      </div>
                    }
                  />
                ) : this.filteredData()?.length === 0 &&
                  this.state.searchData !== "" ? (
                  <div className="w-full flex flex-col">
                    <div className="w-full flex gap-4 mb-2">
                      <SearchInput
                        searchData={this.state.searchData}
                        onChange={(value: string) => {
                          this.setState({ searchData: value });
                        }}
                      />
                      <div
                        onClick={() => this.setState({ onUploadAssets: true })}
                        className="bg-primary-700 hover:bg-primary-800 truncate text-white flex flex-row items-center justify-center gap-2 rounded-lg text-center w-52 cursor-pointer px-6 pl-3 py-2 animate__animated animate__bounceIn animate__faster"
                      >
                        <BsDatabaseAdd className="text-xl" />
                        <span>Load Assets Stock</span>
                      </div>
                    </div>
                    <NoResultFound />
                  </div>
                ) : (
                  <div className="w-full flex flex-col">
                    <div className="w-full flex gap-4 mb-2">
                      <SearchInput
                        searchData={this.state.searchData}
                        onChange={(value: string) => {
                          this.setState({ searchData: value });
                        }}
                      />
                      <div
                        onClick={() => this.setState({ onUploadAssets: true })}
                        className="bg-primary-700 hover:bg-primary-800 truncate text-white flex flex-row items-center justify-center gap-2 rounded-lg text-center w-52 cursor-pointer px-6 pl-3 py-2 animate__animated animate__bounceIn animate__faster"
                      >
                        <BsDatabaseAdd className="text-xl" />
                        <span>Load Assets Stock</span>
                      </div>
                    </div>
                    <div
                      className="w-full overflow-y-auto"
                      style={{ height: "calc(100vh - 280px)" }}
                    >
                      <table className="min-w-full text-xs text-left ">
                        <thead>
                          <tr>
                            <th className="p-2 border truncate">#</th>
                            <th className="p-2 border truncate">Serial N</th>
                            <th className="p-2 border truncate">Tag</th>
                            <th className="p-2 border truncate">Category</th>
                            <th className="p-2 border truncate">Name</th>
                            <th className="p-2 border truncate">Brand</th>
                            <th className="p-2 border truncate">Condition</th>
                          </tr>
                        </thead>
                        {this.filteredData()?.map((item, index) => (
                          <tbody>
                            <tr
                              key={index + 1}
                              className=" hover:bg-accent-200 cursor-pointer"
                            >
                              <td className="p-2 border truncate">
                                {index + 1}
                              </td>
                              <td className="p-2 border truncate">
                                {item.serial_number}
                              </td>
                              <td className="p-2 border truncate">
                                {item.assets_tag}
                              </td>
                              <td className="p-2 border truncate">
                                {item.assets_categories_name}
                              </td>
                              <td className="p-2 border truncate">
                                {item.name}
                              </td>
                              <td className="p-2 border truncate">
                                {this.getBrandName(item.brand_id)}
                              </td>
                              <td className="p-2 border truncate">
                                {item.condition || "N/A"}
                              </td>
                            </tr>
                          </tbody>
                        ))}
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            this.props.auth.user !== null && (
              <div className="col-span-12 md:col-span-9">
                <UploadAssetStock
                  onGoBack={() => this.setState({ onUploadAssets: false })}
                  onSuccess={() => {
                    this.setState({ onUploadAssets: false });
                    this.GetAssets();
                  }}
                  batch_details={this.props.selectedDefinition}
                  donor_id={this.props.auth.user.user_info.user_id}
                />
              </div>
            )
          )}
        </div>
      </div>
    );
  }
}
