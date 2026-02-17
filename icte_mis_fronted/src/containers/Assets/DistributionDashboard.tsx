import React, { Component } from "react";
import {
  AttributesInterface,
  Auth,
  BatchInterface,
  BatchStatus,
  BrandInterface,
  CategoryInterface,
  FC_CreateBatch,
  SchoolsInterface,
  SubCategoryInterface,
  System,
} from "../../actions";
import { FaSquareShareNodes } from "react-icons/fa6";
import { Batches } from "./Batches";
// import { AssetsRequest } from "../Requests/AssetsRequest";
import { CreateDistribution } from "./CreateDistribution";
import Modal, { ModalSize, Themes } from "../../components/Modal/Modal";
import BackButton from "../../components/Fragments/BackButton";
import { StoreState } from "../../reducers";
import { connect } from "react-redux";
import {
  FC_GetAllSchoolAssetCount,
  SchoolAssetCountInterface,
} from "../../actions/assets.action";
import LoaderComponent from "../../components/Loading/LoaderComponent";

export enum RequestStatus {
  WAITING = "Waiting",
  PENDING = "Pending",
  APPROVED = "Approved",
}

interface DistributionProps {
  auth: Auth;
  system: System;
}

interface DistibutionState {
  loading: boolean;
  tab: string;
  batchCreationMode: boolean;
  defineBatchMode: boolean;
  newBatchName: string;
  currentBatch: BatchInterface | null;
  selectProvider: boolean;
  selectedProvider: string | null;
  allSchoolAssetCount: SchoolAssetCountInterface[] | null;
}

export interface BatchDefinitionInterface {
  batch_id: string;
  definition_id: string;
  id?: string;
  selectedCategory: CategoryInterface | null;
  selectedSubCategory: SubCategoryInterface | null;
  selectedBrand: BrandInterface | null;
  selectedAttributes: AttributesInterface[];
  schools: SchoolsInterface[];
  distributionLimit: number;
  bookedAssets: number;
  assets_categories_id?: string;
  assets_categories_name?: string;
  assets_number_limit?: number;
  assets_sub_categories_id?: string;
  assets_sub_categories_name?: string;
  brand_id?: string;
  brand_name?: string;
  specification?: any;
}

export interface loadingProps {
  Loading: boolean;
}

export interface BatchStatuses {
  Caption: string;
  Key: BatchStatus;
}

class _DistributionDashboard extends Component<
  DistributionProps,
  DistibutionState
> {
  constructor(props: DistributionProps) {
    super(props);
    this.state = {
      loading: false,
      tab: "DISTRIBUTION",
      batchCreationMode: false,
      defineBatchMode: false,
      newBatchName: new Date().toDateString(),
      currentBatch: null,
      selectProvider: false,
      selectedProvider: null,
      allSchoolAssetCount: null,
    };
  }

  createNewBatch = () => {
    if (this.state.currentBatch !== null) return;
    FC_CreateBatch(this.state.newBatchName, (loading, res) => {
      this.setState({ loading });
      if (res?.type === "SUCCESS") {
        this.setState({
          currentBatch: res.data,
          defineBatchMode: false,
          batchCreationMode: true,
        });
      } else {
        this.setState({ batchCreationMode: false });
      }
      return;
    });
  };

  getSchoolAssetsCount = () => {
    FC_GetAllSchoolAssetCount((loading, res) => {
      this.setState({ loading });
      if (res?.type === "SUCCESS") {
        this.setState({ allSchoolAssetCount: res.data });
      } else {
        return;
      }
    });
  };

  componentDidMount(): void {
    if (this.state.allSchoolAssetCount == null) {
      this.getSchoolAssetsCount();
    }
  }

  menu() {
    return [
      {
        caption: "Dashboard",
        key: "DASHBOARD",
      },
      {
        caption: "Distribution",
        key: "DISTRIBUTION",
      },
    ];
  }

  render() {
    return (
      <div className="h-full w-full pt-2 flex flex-col overflow-hidden">
        <div className="flex flex-col bg-white">
          <div className="flex flex-row justify-between w-full h-18 items-start gap-2 p-4 pb-1 align-middle rounded-md">
            <span className="flex gap-3 justify-between items-center h-18">
              <FaSquareShareNodes size={40} className="text-primary-700" />
              <h2 className="text-xl font-bold">Asset Distribution</h2>
            </span>
            <div className="flex flex-row items-center justify-end gap-4">
              <div className="border-r pr-4">
                <div className="text-xs text-gray-500">Total Distributed</div>
                <div className="text-2xl font-bold text-gray-500">0</div>
              </div>
              <div className="border-r pr-4">
                <div className="text-xs text-gray-500">Removed in Stock</div>
                <div className="text-2xl font-bold text-yellow-600">0</div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Total Stock</div>
                <div className="text-2xl font-bold text-primary-800">47</div>
              </div>
            </div>
          </div>

          <div className="flex flex-row justify-between w-full items-start gap-1 p-0 align-middle rounded-md">
            <ul className="flex gap-2 items-center text-base font-normal p-1.5 pl-1">
              {this.menu().map((list, index) => (
                <li
                  key={index}
                  onClick={() => this.setState({ tab: list.key })}
                  className={`px-4 text-center items-center flex border-white py-1 text-sm font-medium rounded-r-full rounded-l-full ${
                    this.state.tab === list.key
                      ? "bg-accent-400 font-semibold"
                      : "hover:bg-accent-400 hover:font-bold font-light rounded-lg cursor-pointer"
                  }`}
                >
                  {list.caption}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {this.state.loading ? (
          <LoaderComponent />
        ) : (
          this.state.tab === "DISTRIBUTION" && (
            <Batches
              openBatchCreationMode={() =>
                this.setState({ defineBatchMode: true })
              }
              setCurrentBatch={(batch: BatchInterface) => {
                this.setState({ currentBatch: batch });
                this.setState({ batchCreationMode: true });
              }}
              donorBatch={false}
            />
          )
        )}
        {this.state.batchCreationMode && this.state.currentBatch && (
          <CreateDistribution
            closeBatchCreationMode={() =>
              this.setState({ batchCreationMode: false })
            }
            currentBatch={this.state.currentBatch}
            isDonor={false}
            allSchoolAssetCount={this.state.allSchoolAssetCount}
            auth={this.props.auth}
            onSuccess={() => {
              this.setState({ currentBatch: null, loading: true });
              setTimeout(() => {
                this.setState({ loading: false });
              }, 100);
            }}
          />
        )}
        {this.state.defineBatchMode && !this.state.currentBatch && (
          <Modal
            backDrop={true}
            theme={Themes.default}
            close={() => this.setState({ defineBatchMode: false })}
            backDropClose={true}
            widthSizeClass={ModalSize.large}
            displayClose={false}
            padding={{
              title: undefined,
              body: undefined,
              footer: undefined,
            }}
          >
            <div className="flex flex-col gap-0 ">
              <div className="border-b border-gray-300 flex flex-row items-center p-4 gap-2 text-lg font-bold">
                <BackButton
                  onClick={() => this.setState({ defineBatchMode: false })}
                  title="Back"
                  className="bg-primary-50 hover:bg-primary-100 text-primary-800 text-sm font-normal rounded-md"
                />
                <div>Create Batch distribution</div>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  this.createNewBatch();
                }}
                className="flex gap-3 w-full flex-col text-right items-start p-3 bg-gray-50"
              >
                <label>Enter Batch name:</label>
                <input
                  placeholder="Enter batch name..."
                  value={this.state.newBatchName}
                  onChange={(e) =>
                    this.setState({ newBatchName: e.target.value })
                  }
                  className="w-full h-10 p-3 border border-blue-300 rounded-lg shadow-sm bg-white font-bold"
                />

                <button
                  type="submit"
                  className="bg-primary-700 w-full text-white px-6 py-2  rounded-lg self-center justify-self-center"
                >
                  Confirm & continue
                </button>
              </form>
            </div>
          </Modal>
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

export const DistributionDashboard = connect(
  mapStateToProps,
  {}
)(_DistributionDashboard);
