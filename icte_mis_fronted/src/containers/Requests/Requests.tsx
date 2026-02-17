import React, { Component, Fragment } from "react";
import {
  AssetRequestInterface,
  AttributesInterface,
  BatchStatus,
  BrandInterface,
  CategoryInterface,
  FC_AssSchoolToVisitList,
  FC_AssetsRequest,
  FC_GetAllCategories,
  SchoolsInterface,
  SubCategoryInterface,
} from "../../actions";
import { AssetsRequest } from "../Requests/AssetsRequest";
import { CiSquareQuestion } from "react-icons/ci";
import Modal, { ModalSize, Themes } from "../../components/Modal/Modal";
import AddSchoolToVisitList from "./AddSchoolToVisitList";
import { commaFy } from "../../utils/functions";

export enum RequestStatus {
  WAITING = "Waiting",
  PENDING = "Pending",
  APPROVED = "Approved",
}

interface RequestsProps {}

interface RequestsState {
  loading: boolean;
  tab: string;
  error: string;
  success: string;
  searchData: string;
  requests: AssetRequestInterface[];
  selectedCategoryId: CategoryInterface | null;
  categories: CategoryInterface[] | null;
  onAddToVisitList: AssetRequestInterface | null;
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

export class RequestsDashboard extends Component<RequestsProps, RequestsState> {
  constructor(props: RequestsProps) {
    super(props);
    this.state = {
      loading: false,
      tab: "REQUESTS",
      error: "",
      success: "",
      searchData: "",
      requests: [],
      selectedCategoryId: null,
      categories: null,
      onAddToVisitList: null,
    };
  }

  GetAllAssetsRequest = () => {
    this.setState({ loading: true });
    FC_AssetsRequest(
      (
        loading: boolean,
        res: {
          type: "SUCCESS" | "ERROR";
          msg: string;
          data: AssetRequestInterface[];
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ requests: res.data, error: "", success: "" });
        }
        if (res?.type === "ERROR") {
          this.setState({ requests: [], error: res.msg, success: "" });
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

  onAddSchoolToVisitList = (data: {
    assets_request_id: string;
    visit_time: string;
  }) => {
    this.setState({ loading: true });
    FC_AssSchoolToVisitList(
      data,
      (
        loading: boolean,
        res: {
          type: "SUCCESS" | "ERROR";
          msg: string;
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            success: res.msg,
            error: "",
            loading: true,
          });
          setTimeout(() => {
            this.setState({ loading: false, onAddToVisitList: null });
          }, 4000);
        }
        if (res?.type === "ERROR") {
          this.setState({ error: res.msg, loading: false, success: "" });
        }
      }
    );
  };

  componentDidMount(): void {
    this.getCategories();
    this.GetAllAssetsRequest();
  }

  menu() {
    return [
      {
        caption: "Dashboard",
        key: "DASHBOARD",
      },
      {
        caption: "Asset Requests",
        key: "REQUESTS",
      },
    ];
  }

  render() {
    return (
      <Fragment>
        <div className="h-full w-full pt-2 flex flex-col overflow-hidden">
          <div className="flex flex-col bg-white pb-2">
            <div className="flex flex-row justify-between w-full items-start gap-2 p-4 pb-1 align-middle rounded-md">
              <span className="flex gap-3 justify-between items-center h-18">
                <CiSquareQuestion size={36} className="text-primary-700" />
                <h2 className="text-xl font-bold">Asset Requests</h2>
              </span>
              <div className="flex flex-row items-center justify-end gap-4">
                <div className="px-4">
                  <div className="text-xs text-gray-500">Total Requests</div>
                  <div className="text-2xl font-bold text-gray-500">
                    {commaFy(this.state.requests.length)}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-row justify-between w-full items-start gap-1 p-0 align-middle rounded-md pl-3">
              <ul className="flex gap-2 items-center text-base font-normal p-1.5 pl-1">
                {this.menu().map((list, index) => (
                  <li
                    key={index}
                    onClick={() => this.setState({ tab: list.key })}
                    className={`px-4 text-center items-center flex border-white py-1 text-sm font-medium rounded-r-full rounded-l-full ${
                      this.state.tab === list.key
                        ? "bg-accent-200 font-semibold text-accent-900"
                        : "hover:bg-accent-400 hover:font-bold font-light rounded-lg cursor-pointer"
                    }`}
                  >
                    {list.caption}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {this.state.tab === "REQUESTS" && (
            <AssetsRequest
              requests={this.state.requests}
              categories={this.state.categories}
              selectedCategoryId={this.state.selectedCategoryId}
              onAddToVisitList={(item: AssetRequestInterface) =>
                this.setState({
                  onAddToVisitList: item,
                  error: "",
                  success: "",
                })
              }
            />
          )}
        </div>
        {this.state.onAddToVisitList !== null && (
          <Modal
            backDrop={true}
            theme={Themes.default}
            close={() => this.setState({ onAddToVisitList: null })}
            backDropClose={true}
            widthSizeClass={ModalSize.medium}
            displayClose={false}
            padding={{
              title: undefined,
              body: undefined,
              footer: undefined,
            }}
          >
            <AddSchoolToVisitList
              assetRequestDetails={this.state.onAddToVisitList}
              onBack={() => this.setState({ onAddToVisitList: null })}
              onSubmitData={(date: string) =>
                this.state.onAddToVisitList !== null &&
                this.onAddSchoolToVisitList({
                  assets_request_id:
                    this.state.onAddToVisitList.assets_request_id,
                  visit_time: date,
                })
              }
              error={this.state.error}
              success={this.state.success}
              loading={this.state.loading}
            />
          </Modal>
        )}
      </Fragment>
    );
  }
}
