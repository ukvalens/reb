import React, { Component, Fragment } from "react";
import { StoreState } from "../../reducers";
import {
  Auth,
  BatchStatus,
  FC_GetSchoolBatches,
  SchoolBatchInterface,
  System,
} from "../../actions";
import { connect } from "react-redux";
import { IoMdTime } from "react-icons/io";
import SearchInput from "../../components/Fragments/SearchInput";
import LoaderComponent from "../../components/Loading/LoaderComponent";
import { NoResultFound } from "../../components/Fragments/NoResultFound";
import { capitalizeFirstLetters, commaFy, search } from "../../utils/functions";
import Modal, { ModalSize, Themes } from "../../components/Modal/Modal";
import SelectedBatchDetails from "./SelectedBatchDetails";

interface SchoolReceiveAssetsProps {
  auth: Auth;
  system: System;
}
interface SchoolReceiveAssetsState {
  loading: boolean;
  batches: SchoolBatchInterface[] | null;
  selectedBatch: SchoolBatchInterface | null;
  error: string;
  searchData: string;
}

class _SchoolReceiveAssets extends Component<
  SchoolReceiveAssetsProps,
  SchoolReceiveAssetsState
> {
  constructor(props: SchoolReceiveAssetsProps) {
    super(props);
    this.state = {
      loading: false,
      batches: null,
      error: "",
      searchData: "",
      selectedBatch: null,
    };
  }
  getAllBatches = () => {
    if (this.props.auth.user !== null && this.props.auth.user.school !== null) {
      this.setState({ loading: true });
      FC_GetSchoolBatches(
        this.props.auth.user.school.school_code,
        (
          loading: boolean,
          res: {
            data: SchoolBatchInterface[];
            msg: string;
            type: "SUCCESS" | "ERROR";
          } | null
        ) => {
          this.setState({ loading });
          if (res?.type === "SUCCESS") {
            this.setState({ batches: res.data, loading: false });
          } else {
            return this.setState({ loading: false });
          }
        }
      );
    }
  };

  componentDidMount(): void {
    this.getAllBatches();
  }
  filteredData = () =>
    this.state.batches === null
      ? []
      : (search(
          this.state.batches.map((item) => ({
            ...item,
            title: item.Batch_details.title,
            category: item.Batch_details.assets_categories_name,
            brand: item.Batch_details.brand_name,
            other_title: item.Batch.title,
          })),
          this.state.searchData
        ) as SchoolBatchInterface[]);
  render() {
    return (
      <Fragment>
        <div>
          <div className="bg-white rounded-b-lg p-2 mb-2">
            <div className="flex flex-row items-start justify-between gap-3 w-full pt-2">
              <div className="flex flex-row items-center gap-2 py-3 pl-2">
                <div>
                  <IoMdTime className="text-4xl text-primary-700" />
                </div>
                <div>
                  <div className="font-bold text-2xl uppercase -mb-1">
                    Assets Delivery Approval
                  </div>
                  <div className="text-sm text-gray-500">
                    Choose a distribution batch to approve engraved assets
                  </div>
                </div>
              </div>
              <div className="flex flex-row items-center justify-between w-1/2 gap-3"></div>
            </div>
            <div className="flex flex-row items-center gap-2">
              <SearchInput
                searchData={this.state.searchData}
                onChange={(value: string) =>
                  this.setState({ searchData: value })
                }
                className="bg-gray-100"
              />
            </div>
          </div>
          {/* TABLE DATA */}
          <div className="">
            {this.state.loading === true || this.state.batches === null ? (
              <LoaderComponent />
            ) : this.state.batches.length === 0 ? (
              <NoResultFound
                title="No Assets Found!"
                description="There no assets uploaded for selected dates range"
              />
            ) : this.filteredData().length === 0 ? (
              <NoResultFound />
            ) : (
              <div className="grid grid-cols-12 gap-3">
                {this.filteredData().map((item, i) => (
                  <div
                    className="col-span-12 md:col-span-6 lg:col-span-4 bg-white p-3 rounded-lg cursor-pointer border border-white hover:border-accent-800 group"
                    key={i + 1}
                    onClick={() =>
                      this.setState({
                        selectedBatch: item,
                      })
                    }
                  >
                    <div className="flex flex-row items-center justify-between gap-3">
                      <div className="font-bold pl-2 text-primary-700 group-hover:text-primary-700">
                        {capitalizeFirstLetters(item.Batch_details.title)}
                      </div>
                      <div
                        className={`${
                          item.Batch.batch_status === BatchStatus.completed
                            ? "bg-green-100 text-green-600"
                            : item.Batch.batch_status === BatchStatus.approved
                            ? "bg-primary-50 text-primary-800"
                            : "bg-gray-100 text-black"
                        }  text-xs w-max px-2 py-1 rounded-full`}
                      >
                        {item.Batch.batch_status}
                      </div>
                    </div>
                    <div className="flex flex-row items-center justify-between gap-3 w-full p-2 pb-0">
                      <div>
                        <div className="font-bold text-sm">
                          {capitalizeFirstLetters(
                            item.Batch_details.assets_categories_name
                          )}
                        </div>
                        <div className="font-normal text-sm">
                          {capitalizeFirstLetters(
                            item.Batch_details.brand_name
                          )}
                        </div>
                      </div>
                      <div>
                        <div className="text-gray-400 text-xs font-light">
                          Assets
                        </div>
                        <div className="font-bold text-xl">
                          {commaFy(
                            Number(item.Batch_details.assets_number_limit)
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        {this.state.selectedBatch !== null && (
          <Modal
            backDrop={true}
            theme={Themes.default}
            close={() => this.setState({ selectedBatch: null })}
            backDropClose={true}
            widthSizeClass={ModalSize.extraExtraLarge}
            displayClose={false}
            padding={{
              title: undefined,
              body: undefined,
              footer: undefined,
            }}
          >
            {this.props.auth.user !== null &&
              this.props.auth.user.school !== null && (
                <SelectedBatchDetails
                  school_code={this.props.auth.user.school.school_code}
                  selectedBatch={this.state.selectedBatch}
                  onBack={() => this.setState({ selectedBatch: null })}
                />
              )}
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

export const SchoolReceiveAssets = connect(
  mapStateToProps,
  {}
)(_SchoolReceiveAssets);
