import React, { Component } from "react";
import { connect } from "react-redux";
import { StoreState } from "../../reducers";
import {
  Auth,
  CohortInterface,
  FC_GetTrainingCohortInvitationDocuments,
  System,
} from "../../actions";
import { TrainingInterface } from "../../components/TrainingItem/TrainingItem";
import LoaderComponent from "../../components/Loading/LoaderComponent";
import BackButton from "../../components/Fragments/BackButton";
import Alert, { AlertType } from "../../components/Alert/Alert";
import { ImFilePdf } from "react-icons/im";
import PdfViewer from "../../components/PdfViewer/PdfViewer";
import { AiOutlineCloudDownload } from "react-icons/ai";

interface TrainingInvitationsProps {
  auth: Auth;
  system: System;
  training: TrainingInterface;
  selectedCohort: CohortInterface;
  onGoBack: () => void;
}
interface TrainingInvitationsState {
  loading: boolean;
  success: string;
  error: string;
  downloadUrl: string;
}

class _TrainingInvitations extends Component<
  TrainingInvitationsProps,
  TrainingInvitationsState
> {
  constructor(props: TrainingInvitationsProps) {
    super(props);
    this.state = {
      loading: false,
      success: "",
      error: "",
      downloadUrl: "",
    };
  }
  DownloadFunction = () => {
    this.setState({ loading: true, downloadUrl: "", success: "", error: "" });
    FC_GetTrainingCohortInvitationDocuments(
      this.props.selectedCohort.cohortId,
      (
        loading: boolean,
        res: {
          type: "success" | "error";
          msg: string;
          downloadUrl: string;
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "success") {
          this.setState({ success: res.msg, downloadUrl: res.downloadUrl });
          setTimeout(() => {
            this.setState({ loading: false });
          }, 500);
        }
        if (res?.type === "error") {
          this.setState({ error: res.msg });
        }
      }
    );
  };
  componentDidMount(): void {}
  render() {
    return (
      <div className="p-3 rounded-b-lg bg-white animate__animated animate__fadeInUp animate__faster">
        <div className="flex flex-row items-center justify-between gap-3">
          <div className="pb-4 flex flex-row items-center gap-2">
            <BackButton
              title="Back"
              className="bg-primary-50 hover:bg-primary-700 text-primary-900 hover:text-white rounded-lg"
              onClick={this.props.onGoBack}
            />
            <div>
              <div className="text-lg font-bold">Participants Invitations</div>
              <div className="text-xs text-gray-500">
                List of invitations to be sent to the target participants
              </div>
            </div>
          </div>
          {this.state.downloadUrl !== "" && this.state.loading === false && (
            <div
              onClick={() => this.DownloadFunction()}
              className="flex flex-row items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white rounded-md px-4 py-2 pl-3 cursor-pointer"
            >
              <div>
                <AiOutlineCloudDownload className="text-2xl" />
              </div>
              <span>Re-Download Again</span>
            </div>
          )}
        </div>
        {this.state.success !== "" && (
          <div className="py-2">
            <Alert
              alertType={AlertType.SUCCESS}
              title={"Download Done Successfully"}
              description={this.state.success}
              close={() => this.setState({ success: "", error: "" })}
            />
          </div>
        )}
        {this.state.error !== "" && (
          <div className="py-2">
            <Alert
              alertType={AlertType.DANGER}
              title={"Failed to download"}
              description={this.state.error}
              close={() => this.setState({ success: "", error: "" })}
            />
          </div>
        )}
        {this.state.loading === false && this.state.downloadUrl === "" && (
          <div className="flex flex-col items-center justify-center w-full py-12 bg-primary-50 rounded-xl text-center">
            <div className="mb-4">
              <ImFilePdf className="text-7xl text-primary-700" />
            </div>
            <div className="font-bold text-2xl mb-1">Invitation letters</div>
            <div className="text-sm font-light mb-4">
              Click the following button to download PDF format of invitations
            </div>
            <div
              onClick={() => this.DownloadFunction()}
              className="flex flex-row items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white rounded-md px-4 py-2 pl-3 cursor-pointer"
            >
              <div>
                <AiOutlineCloudDownload className="text-2xl" />
              </div>
              <span>Download invitation letters</span>
            </div>
          </div>
        )}
        {this.state.downloadUrl !== "" && this.state.loading === false && (
          <div className="w-full h-full">
            <PdfViewer
              file_url={this.state.downloadUrl}
              class_name={"w-full min-h-screen"}
              frame_title={"Invitation letters"}
              setLoadingFile={(state: boolean) =>
                this.setState({ loading: state })
              }
            />
          </div>
        )}
        {this.state.loading === true ? <LoaderComponent /> : <div></div>}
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

export const TrainingInvitations = connect(
  mapStateToProps,
  {}
)(_TrainingInvitations);
