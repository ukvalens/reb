import React, { Component } from "react";
import { BatchInterface, BatchStatus, FC_GetAllBatches } from "../../actions";
import { commaFy } from "../../utils/functions";
import { MdAdd } from "react-icons/md";
// import REB_ICON from "../../assets/REB_Logo.png";

interface BatchesProps {
  openBatchCreationMode: () => void;
  setCurrentBatch: (batch: BatchInterface) => void;
  donorBatch: boolean;
}

interface BatchesState {
  loading: boolean;
  selectedStatus: string;
  allBatches: BatchInterface[];
}

export interface loadingProps {
  Loading: boolean;
}

export interface BatchStatuses {
  Caption: string;
  Key: BatchStatus;
}

export class Batches extends Component<BatchesProps, BatchesState> {
  constructor(props: BatchesProps) {
    super(props);
    this.state = {
      loading: true,
      selectedStatus: "ALL",
      allBatches: [],
    };
  }

  batchStatus() {
    return [
      {
        Caption: "All",
        Key: "ALL",
      },
      {
        Caption: "Draft",
        Key: "DRAFT",
      },
      {
        Caption: "Approved",
        Key: "APPROVED",
      },
      {
        Caption: "Rejected",
        Key: "REJECT",
      },
      {
        Caption: "Distributed",
        Key: "DISTRIBUTED",
      },
    ];
  }

  getAllBatches = () => {
    FC_GetAllBatches((loading, res) => {
      this.setState({ loading });
      if (res?.type === "SUCCESS") {
        this.setState({ allBatches: res.data, loading: false });
      } else {
        return this.setState({ loading: false });
      }
    });
  };

  componentDidMount(): void {
    if (this.state.allBatches.length === 0) {
      this.getAllBatches();
    }
  }

  getTotalCategories = (batch_id: string) => {
    const categories: { category_id: string; category_name: string }[] = [];
    const selectedBatch = (this.state.allBatches ?? []).find(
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
    const selectedBatch = (this.state.allBatches ?? []).find(
      (itm) => itm.id === batch_id
    );
    if (selectedBatch !== undefined) {
      for (const item of selectedBatch.batch_details) {
        totalAssets += parseInt((item.assets_number_limit ?? "").toString());
      }
    }
    return totalAssets;
  };

  render() {
    return (
      <div className="flex flex-col w-full h-full rounded-md overflow-y-auto animate__animated animate__faster pt-4">
        <div className="grid grid-cols-3 gap-4 rounded-lg h-max">
          {this.state.allBatches.length > 0 &&
            this.state.allBatches.map((batch, index) => (
              <div
                key={index}
                onClick={() => this.props.setCurrentBatch(batch)}
                className="animate__animated animate__bounceIn animate__faster flex flex-col gap-2 rounded-lg bg-white p-2 w-full cursor-pointer hover:bg-primary-50"
              >
                <span className="flex flex-row items-start justify-between">
                  <h3 className="text-primary-800 text-lg font-bold w-full truncate">
                    {batch.title}
                  </h3>
                  <div
                    className={`${
                      batch.batch_status === BatchStatus.completed
                        ? "bg-green-100 text-green-600"
                        : batch.batch_status === BatchStatus.approved
                        ? "bg-primary-50 text-primary-800"
                        : "bg-gray-100 text-black"
                    }  text-xs w-max px-4 py-2 rounded-full`}
                  >
                    {batch.batch_status}
                  </div>
                </span>

                <div className="flex flex-row items-center justify-between gap-3 w-full p-2 mb-2">
                  <div>
                    <div className="text-gray-400 text-xs font-light">
                      Categories
                    </div>
                    <div className="font-bold text-xl">
                      {commaFy(this.getTotalCategories(batch.id).length)}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-400 text-xs font-light">
                      Assets
                    </div>
                    <div className="font-bold text-xl">
                      {commaFy(this.getTotalAssets(batch.id))}
                    </div>
                  </div>
                </div>
                <div className="text-xs z-30 pl-2 text-gray-500 mb-1">
                  Distributed{" "}
                  <b className="text-black">
                    {commaFy(batch.total_distributed)}
                  </b>{" "}
                  of <b className="text-black">{commaFy(batch.total_limit)}</b>
                </div>
                <div className="bg-blue-100 w-full h-6 rounded-xl overflow-hidden relative">
                  {batch.total_distributed > 0 && (
                    <div
                      className="h-full bg-primary-700 text-right text-white text-xs flex items-center justify-end px-2"
                      style={{
                        width: `${
                          batch.total_limit === 0
                            ? 0
                            : (batch.total_distributed * 100) /
                              batch.total_limit
                        }%`,
                      }}
                    >
                      <div className="absolute left-1">
                        {batch.total_limit === 0
                          ? 0
                          : (
                              (batch.total_distributed * 100) /
                              batch.total_limit
                            ).toFixed(2)}
                        %
                      </div>
                    </div>
                  )}
                  {batch.total_distributed === 0 && (
                    <div className="text-xs px-2 h-full flex items-center justify-center w-max">
                      {0}%
                    </div>
                  )}
                </div>
              </div>
            ))}
        </div>
        <div
          title="Create a new training"
          onClick={() => this.props.openBatchCreationMode()}
          className="fixed bottom-8 right-8 h-16 w-16 flex items-center justify-center rounded-full bg-primary-800 text-white cursor-pointer hover:bg-primary-900 shadow-lg animate__animated animate__bounceIn"
        >
          <MdAdd className="text-4xl" />
        </div>
      </div>
    );
  }
}
