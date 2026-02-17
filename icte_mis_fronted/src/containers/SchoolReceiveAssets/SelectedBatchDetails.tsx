import React, { Component } from "react";
import { SchoolBatchInterface } from "../../actions";
import BackButton from "../../components/Fragments/BackButton";
import {
  AssetInterface,
  FC_GetSchoolBatchDistributedAssets,
} from "../../actions/assets.action";
import Loading from "../../components/Loading/Loading";
import { NoResultFound } from "../../components/Fragments/NoResultFound";

interface SelectedBatchDetailsProps {
  school_code: string;
  selectedBatch: SchoolBatchInterface;
  onBack: () => void;
}
interface SelectedBatchDetailsState {
  loading: boolean;
  assetsList: AssetInterface[] | null;
  error: string;
}

export class SelectedBatchDetails extends Component<
  SelectedBatchDetailsProps,
  SelectedBatchDetailsState
> {
  constructor(props: SelectedBatchDetailsProps) {
    super(props);
    this.state = {
      loading: false,
      assetsList: null,
      error: "",
    };
  }
  getSchoolAssetsListByStatus = (status: "NOT RECEIVED" | "RECEIVED") => {
    FC_GetSchoolBatchDistributedAssets(
      this.props.selectedBatch.Batch.id,
      {
        school_code: this.props.school_code,
        status: status,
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
          this.setState({ loading: false, assetsList: res.data });
        }
        if (res?.type === "ERROR") {
          this.setState({ loading: false, error: res.msg, assetsList: [] });
        }
      }
    );
  };
  componentDidMount(): void {
    this.getSchoolAssetsListByStatus("NOT RECEIVED");
  }
  render() {
    return (
      <div>
        <div className="flex flex-row items-center gap-2 p-2 pl-3 mb-2 border-b border-gray-200">
          <div>
            <BackButton
              title={"Back"}
              className="bg-accent-200 hover:bg-accent-400 text-accent-900 text-sm rounded-lg"
              onClick={this.props.onBack}
            />
          </div>
          <div>
            <div className="text-sm -mb-1 text-gray-400">Selected Batch</div>
            <div className="font-bold text-xl">
              {this.props.selectedBatch.Batch_details.title}
            </div>
          </div>
        </div>
        <div className="flex flex-row items-center justify-center gap-2 mb-3">
          <div
            className={`rounded-full px-6 py-2 text-sm bg-gray-50 hover:bg-accent-200 hover:text-accent-900 cursor-pointer`}
          >
            Pending
          </div>
          <div
            className={`rounded-full px-6 py-2 text-sm bg-gray-50 hover:bg-accent-200 hover:text-accent-900 cursor-pointer`}
          >
            Received
          </div>
        </div>
        {this.state.loading === true || this.state.assetsList === null ? (
          <div>
            <Loading />
          </div>
        ) : this.state.assetsList.length === 0 ? (
          <div>
            <NoResultFound />
          </div>
        ) : (
          <div></div>
        )}
      </div>
    );
  }
}

export default SelectedBatchDetails;
