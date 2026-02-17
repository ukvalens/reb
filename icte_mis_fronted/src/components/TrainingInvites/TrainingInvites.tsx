import React, { Component } from "react";
import { BiMessageAltDetail } from "react-icons/bi";
import { IoIosArrowForward } from "react-icons/io";
import BackButton from "../Fragments/BackButton";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import {
  CohortInterface,
  FC_CreateTrainingCohortInvitation,
  FC_GetTrainingCohortInvitations,
  InvitationType,
  TrainingInvitationInterface,
} from "../../actions";
import { TrainingInterface } from "../TrainingItem/TrainingItem";
import { TrainingStatus } from "../../containers/TrainingsList/TrainingsList";
import LoaderComponent from "../Loading/LoaderComponent";
import Input from "../Fragments/Input";
import Alert, { AlertType } from "../Alert/Alert";
import { BsFillCheckCircleFill } from "react-icons/bs";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

interface TrainingInvitesProps {
  training: TrainingInterface;
  selectedCohort?: CohortInterface;
  onGoBack: () => void;
}
interface TrainingInvitesState {
  selectedInvitationType: InvitationType | null;
  invitation_message: string;
  loading: boolean;
  invites: TrainingInvitationInterface[] | null;
  error: string;
  success: string;
  title: string;
  saving: boolean;
}

export class TrainingInvites extends Component<
  TrainingInvitesProps,
  TrainingInvitesState
> {
  constructor(props: TrainingInvitesProps) {
    super(props);
    this.state = {
      selectedInvitationType: null,
      invitation_message: "",
      loading: false,
      invites: null,
      error: "",
      success: "",
      title: "",
      saving: false,
    };
  }
  getSelectedInvite = (
    type: InvitationType
  ): TrainingInvitationInterface | null => {
    if (this.state.invites === null || this.state.invites.length === 0) {
      return null;
    }
    const res = this.state.invites.find((itm) => itm.letter_type === type);
    return res === undefined ? null : res;
  };
  onGetTrainingInvites = () => {
    this.setState({ loading: true });
    this.props.selectedCohort !== undefined &&
      FC_GetTrainingCohortInvitations(
        this.props.selectedCohort.cohortId,
        (
          loading: boolean,
          res: {
            data: TrainingInvitationInterface[];
            type: "SUCCESS" | "ERROR";
            msg: string;
          } | null
        ) => {
          this.setState({ loading: loading });
          if (res?.type === "SUCCESS") {
            this.setState({ invites: res.data, error: "", loading: false });
          }
          if (res?.type === "ERROR") {
            this.setState({ error: res.msg, invites: [], loading: false });
          }
        }
      );
  };
  onCreateInvite = (type: InvitationType) => {
    if (this.state.title === "") {
      return this.setState({ error: "Please fill the title" });
    }
    if (this.state.invitation_message === "") {
      return this.setState({ error: "Please fill the description details" });
    }
    this.props.selectedCohort !== undefined &&
      this.setState({ loading: true, saving: true });
    this.props.selectedCohort !== undefined &&
      FC_CreateTrainingCohortInvitation(
        {
          body: this.state.invitation_message,
          letter_type:
            type === InvitationType.DISTRICTS
              ? "DDE"
              : type === InvitationType.SCHOOL_LEADERS
              ? "Head Teacher"
              : "Class Teacher",
          title: this.state.title,
          trainingId: this.props.training.trainingId,
          cohort_id: this.props.selectedCohort.cohortId,
        },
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
              loading: false,
              selectedInvitationType: null,
              invitation_message: "",
              title: "",
            });
            setTimeout(() => {
              this.onGetTrainingInvites();
              this.setState({ saving: false, success: "", error: "" });
            }, 1000);
          }
          if (res?.type === "ERROR") {
            this.setState({
              error: res.msg,
              success: "",
              loading: false,
              saving: false,
            });
          }
        }
      );
  };
  componentDidMount(): void {
    this.onGetTrainingInvites();
  }
  render() {
    const InvitationTypes: {
      key: InvitationType;
      caption: string;
    }[] = [
      {
        key: InvitationType.DISTRICTS,
        caption: "Districts",
      },
      // {
      //   key: InvitationType.SECTORS,
      //   caption: "Sectors",
      // },
      {
        key: InvitationType.SCHOOL_LEADERS,
        caption: "School Leaders",
      },
      {
        key: InvitationType.TEACHERS,
        caption: "Teachers",
      },
    ];
    return (
      <div className="p-3 rounded-b-lg bg-gray-100 animate__animated animate__fadeInUp animate__faster">
        <div className="pb-4 flex flex-row items-center gap-2">
          <BackButton
            title="Back"
            className="bg-white hover:bg-primary-700 text-primary-900 hover:text-white rounded-lg"
            onClick={this.props.onGoBack}
          />
          <div>
            <div className="text-lg font-bold">Participants Invitations</div>
            <div className="text-xs text-gray-500">
              List of invitations to be sent to the target participants
            </div>
          </div>
        </div>
        {this.state.invites === null ? (
          <LoaderComponent />
        ) : (
          InvitationTypes.map((item, i) => (
            <div
              key={i + 1}
              className={`w-full rounded-lg ${
                this.state.selectedInvitationType === item.key
                  ? "border-primary-700"
                  : "border-white hover:border-accent-800"
              } bg-white cursor-pointer border mb-2 relative`}
            >
              <div
                onClick={() => {
                  this.setState({ selectedInvitationType: item.key });
                  if (this.getSelectedInvite(item.key) !== null) {
                    this.setState({
                      invitation_message: this.getSelectedInvite(item.key)!
                        .body,
                      title: this.getSelectedInvite(item.key)!.title,
                      selectedInvitationType: this.getSelectedInvite(item.key)!
                        .letter_type,
                    });
                  }
                }}
                className="w-full flex flex-row items-center justify-between gap-3 px-3 py-2"
              >
                <div className="flex flex-row items-center gap-2">
                  <div>
                    <IoIosArrowForward
                      className={`text-xl ${
                        this.state.selectedInvitationType === item.key
                          ? "rotate-90 text-black"
                          : "text-accent-800"
                      } transform transition`}
                    />
                  </div>
                  <div className="text-sm">{item.caption}</div>
                </div>
                {this.getSelectedInvite(item.key) === null ? (
                  <div
                    className={`flex flex-row items-center justify-end gap-2 ${
                      this.state.selectedInvitationType === item.key
                        ? "text-primary-700"
                        : "text-black"
                    } `}
                  >
                    <div>
                      <BiMessageAltDetail className="text-2xl text-yellow-600" />
                    </div>
                    {this.state.saving === true ? (
                      <div>
                        <AiOutlineLoading3Quarters className="text-xl text-yellow-500 animate-spin" />
                      </div>
                    ) : (
                      <div className="text-sm">
                        {this.state.selectedInvitationType === item.key ? (
                          <span className="text-black">Invitation</span>
                        ) : (
                          "Click to invite"
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-row items-center justify-end gap-3">
                    <div>
                      <BsFillCheckCircleFill className="text-xl text-green-500 animate__animated animate__bounceIn animate__fast" />
                    </div>
                    <div>Sent</div>
                  </div>
                )}
              </div>
              {this.state.selectedInvitationType === item.key && (
                <div className="absolute right-0 left-0 top-11 bg-gray-600 text-white rounded-lg p-2 z-20 shadow-2xl cursor-default animate__animated animate__fadeInUp animate__faster">
                  <div className="flex flex-row items-center justify-between gap-3">
                    <div className="flex flex-row items-center gap-2">
                      <BackButton
                        title="Back"
                        className="bg-gray-500 hover:bg-gray-600 text-white rounded-lg"
                        onClick={() =>
                          this.setState({
                            selectedInvitationType: null,
                            title: "",
                            invitation_message: "",
                          })
                        }
                      />
                      <div>
                        <div className="text-normal font-bold">
                          {item.caption} invitations
                        </div>
                        <div className="text-gray-200 font-light text-xs">
                          Fill the following form of the invitation
                        </div>
                      </div>
                    </div>
                    <div>
                      {this.props.training.status === TrainingStatus.Pending &&
                        this.getSelectedInvite(item.key) === null && (
                          <div className="pt-3 flex flex-row items-center justify-end">
                            <div
                              onClick={() => {
                                this.state.loading === false &&
                                  this.onCreateInvite(item.key);
                              }}
                              className="px-5 py-2 bg-primary-700 hover:bg-primary-800 text-white cursor-pointer rounded-lg"
                            >
                              {this.state.loading === true
                                ? "Saving changes.."
                                : "Send Invite"}
                            </div>
                          </div>
                        )}
                    </div>
                  </div>
                  {this.getSelectedInvite(item.key) !== null && (
                    <div className="py-2">
                      <Alert
                        alertType={AlertType.SUCCESS}
                        title={"Invitation already sent"}
                        close={() => {}}
                      />
                    </div>
                  )}
                  {this.state.saving === true ? (
                    <div className="pt-2">
                      <LoaderComponent />
                    </div>
                  ) : (
                    <div className="rounded-lg mt-2 w-full">
                      <div className="mb-2">
                        <Input
                          title={"Title"}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            this.setState({ title: e.target.value, error: "" })
                          }
                          disabled={this.state.loading}
                          value={this.state.title}
                          error={
                            this.state.error !== "" && this.state.title === ""
                              ? this.state.error
                              : ""
                          }
                          type={"text"}
                          className="text-black font-bold"
                        />
                      </div>
                      <div className="text-center text-6xl text-black pt-3">
                        <div className="text-sm text-white text-left">
                          Description
                        </div>
                        <ReactQuill
                          theme="snow"
                          value={this.state.invitation_message}
                          onChange={(value: string) =>
                            this.setState({ invitation_message: value })
                          }
                          className="w-full bg-white rounded-lg overflow-hidden"
                          style={{ minHeight: "350px" }}
                          placeholder="Invitation message here"
                        />
                      </div>
                      {this.state.error !== "" && (
                        <div className="py-2">
                          <Alert
                            alertType={AlertType.DANGER}
                            title={"Failed"}
                            description={this.state.error}
                            close={() => {
                              this.setState({ error: "", success: "" });
                            }}
                          />
                        </div>
                      )}
                      {this.state.success !== "" && (
                        <div className="py-2">
                          <Alert
                            alertType={AlertType.SUCCESS}
                            title={"Succeeded"}
                            description={this.state.success}
                            close={() => {
                              this.setState({ error: "", success: "" });
                            }}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    );
  }
}
