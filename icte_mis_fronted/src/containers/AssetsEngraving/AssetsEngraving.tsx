import React, { Component, Fragment } from "react";
import { connect } from "react-redux";
import { StoreState } from "../../reducers";
import {
  Auth,
  BatchInterface,
  BatchStatus,
  FC_GetAllBatches,
  System,
} from "../../actions";
import { IoPricetagsOutline } from "react-icons/io5";
import { BatchDetails } from "./BatchDetails";
import LoaderComponent from "../../components/Loading/LoaderComponent";
import { commaFy } from "../../utils/functions";
import { BsDatabaseAdd } from "react-icons/bs";
import { UploadAssetStock } from "../../components/UploadAssetStock/UploadAssetStock";
import { NoResultFound } from "../../components/Fragments/NoResultFound";

// REQUIREMENTS
// 1. UPLOAD SCHOOL LIST BATCHES IN THE DATABASE
// 2. ROUTE: GET BATCHES LIST
// 3. ROUTE: GET SCHOOL BATCH ASSIGNED ASSETS LIST
// 4. ROUTE: UPLOAD SCHOOL ASSETS RESPECT TO SELECTED SCHOOL BATCH

interface AssetsEngravingProps {
  auth: Auth;
  system: System;
}
interface AssetsEngravingState {
  loading: boolean;
  selectedBatch: BatchInterface | null;
  batches: BatchInterface[] | null;
  onUploadAssets: boolean;
  selectedDistributionData: File | null;
  error: string;
}

// batch_id: ""
// total_limit: 0
// total_assigned: 0

class _AssetsEngraving extends Component<
  AssetsEngravingProps,
  AssetsEngravingState
> {
  constructor(props: AssetsEngravingProps) {
    super(props);
    this.state = {
      loading: false,
      selectedBatch: null,
      batches: null,
      onUploadAssets: false,
      selectedDistributionData: null,
      error: "",
    };
  }
  loadAllBatches = () => {
    this.setState({ loading: true });
    FC_GetAllBatches(
      (
        loading: boolean,
        res: {
          data: BatchInterface[];
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            batches: res.data,
            loading: false,
            error: "",
          });
        }
        if (res?.type === "ERROR") {
          this.setState({
            batches: [],
            loading: false,
            error: res !== null ? res.msg : "",
          });
        }
      }
    );
  };

  getTotalCategories = (batch_id: string) => {
    const categories: { category_id: string; category_name: string }[] = [];
    const selectedBatch = (this.state.batches ?? []).find(
      (itm) => itm.id === batch_id
    );
    if (selectedBatch !== undefined) {
      for (const item of selectedBatch.batch_details) {
        if (
          categories.find(
            (itm) => itm.category_id === item.assets_categories_id
          ) === undefined
        ) {
          categories.push({
            category_id: item.assets_categories_id ?? "",
            category_name: item.assets_categories_name ?? "",
          });
        }
      }
    }
    return categories;
  };

  getTotalAssets = (batch_id: string) => {
    var totalAssets: number = 0;
    const selectedBatch = (this.state.batches ?? []).find(
      (itm) => itm.id === batch_id
    );
    if (selectedBatch !== undefined) {
      for (const item of selectedBatch.batch_details) {
        totalAssets += parseInt((item.assets_number_limit ?? "").toString());
      }
    }
    return totalAssets;
  };

  componentDidMount(): void {
    this.loadAllBatches();
  }

  render() {
    if (this.state.selectedBatch !== null) {
      return (
        <BatchDetails
          selectedBatch={this.state.selectedBatch}
          getTotalAssets={this.getTotalAssets}
          onBack={() => this.setState({ selectedBatch: null })}
        />
      );
    }
    if (this.state.onUploadAssets === true) {
      return (
        <UploadAssetStock
          onGoBack={() => this.setState({ onUploadAssets: false })}
          onSuccess={() => this.setState({ onUploadAssets: false })}
        />
      );
    }
    return (
      <Fragment>
        <div className="bg-white rounded-b-lg p-3 pl-4 mb-3">
          <div className="flex flex-row items-center justify-between gap-3 w-full">
            <div className="flex flex-row items-center gap-3">
              <div>
                <IoPricetagsOutline className="text-3xl text-primary-700" />
              </div>
              <div>
                <div className="font-bold text-xl">Engraving Batches</div>
                <div className="text-xs text-gray-500">
                  {this.state.error === ""
                    ? "List of assets engraving batches respect to status"
                    : this.state.error}
                </div>
              </div>
            </div>
            <div className="flex flex-row items-center justify-end gap-4">
              <div>
                <div className="text-xs">Total Batches</div>
                <div className="text-2xl font-bold">
                  {this.state.batches?.length}
                </div>
              </div>
              <div
                onClick={() => this.setState({ onUploadAssets: true })}
                className="w-max bg-primary-700 hover:bg-primary-800 text-white flex flex-row items-center justify-center gap-2 rounded-md  cursor-pointer px-6 pl-3 py-2 animate__animated animate__bounceIn animate__faster"
              >
                <BsDatabaseAdd className="text-xl" />
                <span>Upload Assets</span>
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-12 gap-3 animate__animated animate__fadeInUp animate__faster">
          {this.state.batches === null || this.state.loading === true ? (
            <div className="col-span-12">
              <LoaderComponent />
            </div>
          ) : this.state.batches.length === 0 ? (
            <div className="col-span-12 animate__animated animate__fadeInUp animate__faster">
              <NoResultFound
                title="No Batches Found!"
                description="No assets batches found, please wait for it to be added"
              />
            </div>
          ) : (
            this.state.batches.map((item, i) => (
              <div
                className="col-span-12 md:col-span-6 lg:col-span-4 bg-white p-3 rounded-lg cursor-pointer border border-white hover:border-accent-800 group"
                key={i + 1}
                onClick={() =>
                  this.setState({
                    selectedBatch: item,
                  })
                }
              >
                <div className="flex flex-row items-center justify-between gap-3 mb-3">
                  <div className="font-bold pl-2 group-hover:text-primary-700">
                    {item.title}
                  </div>
                  <div
                    className={`${
                      item.batch_status === BatchStatus.completed
                        ? "bg-green-100 text-green-600"
                        : item.batch_status === BatchStatus.approved
                        ? "bg-primary-50 text-primary-800"
                        : "bg-gray-100 text-black"
                    }  text-xs w-max px-2 py-1 rounded-full`}
                  >
                    {item.batch_status}
                  </div>
                </div>
                <div className="flex flex-row items-center justify-between gap-3 w-full p-2 mb-3">
                  <div>
                    <div className="text-gray-400 text-xs font-light">
                      Categories
                    </div>
                    <div className="font-bold text-xl">
                      {commaFy(this.getTotalCategories(item.id).length)}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-400 text-xs font-light">
                      Assets
                    </div>
                    <div className="font-bold text-xl">
                      {commaFy(this.getTotalAssets(item.id))}
                    </div>
                  </div>
                </div>
                <div className="text-xs z-30 pl-2 text-gray-500 mb-1">
                  Distributed{" "}
                  <b className="text-black">
                    {commaFy(item.total_distributed)}
                  </b>{" "}
                  of <b className="text-black">{commaFy(item.total_limit)}</b>
                </div>
                <div className="bg-blue-100 w-full h-6 rounded-xl overflow-hidden relative">
                  {item.total_distributed > 0 && (
                    <div
                      className="h-full bg-primary-700 text-right text-white text-xs flex items-center justify-end px-2"
                      style={{
                        width: `${
                          item.total_limit === 0
                            ? 0
                            : (item.total_distributed * 100) / item.total_limit
                        }%`,
                      }}
                    >
                      <div className="absolute left-1">
                        {item.total_limit === 0
                          ? 0
                          : (
                              (item.total_distributed * 100) /
                              item.total_limit
                            ).toFixed(2)}
                        %
                      </div>
                    </div>
                  )}
                  {item.total_distributed === 0 && (
                    <div className="text-xs px-2 h-full flex items-center justify-center w-max">
                      {0}%
                    </div>
                  )}
                </div>
              </div>
            ))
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

export const AssetsEngraving = connect(mapStateToProps, {})(_AssetsEngraving);
