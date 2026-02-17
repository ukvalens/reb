import React, { Component, Fragment } from "react";
import { connect } from "react-redux";
import { StoreState } from "../../reducers";
import {
  AssignedTraineeInterface,
  Auth,
  CohortConditionsInterface,
  CohortInterface,
  FC_GetAllTrainingCohorts,
  FC_GetCohortConditions,
  FC_GetRoles,
  FC_GetTrainingParticipantsByCohortId,
  FC_UpdateTrainingStatus,
  System,
} from "../../actions";
import { TrainingInterface } from "../TrainingItem/TrainingItem";
import BackButton from "../Fragments/BackButton";
import { Overview } from "./Overview";
import Modal, { ModalSize, Themes } from "../Modal/Modal";
import { AddCohort } from "./AddCohort";
import {
  TrainingStatus,
  getAvailableStatus,
} from "../../containers/TrainingsList/TrainingsList";
import { GetCohortCounts } from "../../utils/functions";
import { UserAccessList, isAccessAuthorized } from "../../config/userAccess";
import { EngOverview } from "./EngOverview";

interface TrainingDetailsProps {
  auth: Auth;
  system: System;
  training: TrainingInterface;
  UpdateTrainingStatus: (id: string, newStatus: TrainingStatus) => void;
  onGoBack: () => void;
  FC_GetAllTrainingCohorts: (
    trainingId: string,
    callback: (
      loading: boolean,
      res: {
        data: CohortInterface[];
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
  FC_GetCohortConditions: (
    cohort_id: string,
    callback: (
      loading: boolean,
      res: {
        data: CohortConditionsInterface[];
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
  onGetTotalTrainees: (trainingId: string, count: number) => void;
  FC_GetRoles: (
    callback: (
      loading: boolean,
      res: {
        type: "SUCCESS" | "ERROR";
        msg: string;
      } | null
    ) => void
  ) => void;
  FC_GetTrainingParticipantsByCohortId: (
    cohort_id: string,
    callback: (
      loading: boolean,
      res: {
        data: AssignedTraineeInterface[];
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
}

enum TabsEnum {
  OVERVIEW = "OVERVIEW",
  COHORTS = "COHORTS",
  "CENTERS&TRAINERS" = "CENTERS&TRAINERS",
  TRAINEES = "TRAINEES",
}

interface TrainingDetailsState {
  tab: TabsEnum;
  addCohort: boolean;
  cohorts: CohortInterface[] | null;
  loadCohorts: boolean;
  error: string;
  success: string;
  loadStatus: boolean;
  currentStatus: TrainingStatus;
  availableOptions: TrainingStatus[];
}

export class _TrainingDetails extends Component<
  TrainingDetailsProps,
  TrainingDetailsState
> {
  constructor(props: TrainingDetailsProps) {
    super(props);
    this.state = {
      tab: TabsEnum.OVERVIEW,
      addCohort: false,
      cohorts: null,
      loadCohorts: false,
      error: "",
      success: "",
      loadStatus: false,
      currentStatus: this.props.training.status,
      availableOptions: getAvailableStatus(this.props.training.status),
    };
  }
  GetCohorts = (
    callBack: (status: boolean, cohorts: CohortInterface[]) => void
  ) => {
    callBack(false, []);
    this.setState({ loadCohorts: true, cohorts: null });
    this.props.FC_GetAllTrainingCohorts(
      this.props.training.trainingId,
      (
        loading: boolean,
        res: {
          data: CohortInterface[];
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loadCohorts: loading });
        if (res?.type === "SUCCESS") {
          callBack(true, res.data);
          this.setState({ cohorts: res.data, error: "", success: "" });
        }
      }
    );
  };

  GetAllTrainingCohorts = (
    callback: (loading: boolean, cohorts: CohortInterface[]) => void
  ) => {
    this.setState({ loadCohorts: true });
    callback(true, []);
    this.GetCohorts((status: boolean, cohorts: CohortInterface[]) => {
      status === true && callback(false, cohorts);
    });
  };

  componentDidMount(): void {
    this.state.cohorts === null && this.GetCohorts((status: boolean) => {});
  }

  checkAccess = () => {};

  FC_selectOption = (newStatus: TrainingStatus) => {
    FC_UpdateTrainingStatus(
      this.props.training.trainingId,
      newStatus,
      (loading, res) => {
        this.setState({ loadStatus: loading });
        if (res?.type === "SUCCESS") {
          this.props.UpdateTrainingStatus(
            this.props.training.trainingId,
            newStatus
          );
          this.setState({
            availableOptions: getAvailableStatus(newStatus),
            currentStatus: newStatus,
          });
        } else {
          console.log(res?.msg);
        }
      }
    );
  };

  render() {
    return (
      <Fragment>
        <div className="pt-3 h-full">
          <div className="bg-white rounded-lg animate__animated animate__fadeInLeft animate__faster h-full overflow-auto">
            <div className="p-2 border-b flex flex-row items-center gap-3">
              <BackButton
                title="Back"
                className="bg-gray-100 hover:bg-accent-200 hover:text-accent-900 rounded-md h-max"
                onClick={this.props.onGoBack}
              />
              <div>
                <div className="text-lg font-bold">
                  {this.props.training.trainingName}
                </div>
              </div>
              {(isAccessAuthorized(
                this.props.auth,
                UserAccessList.REB_VALIDATE_TRAINING
              ) === false
                ? this.state.availableOptions.filter(
                    (itm) => itm !== TrainingStatus.Pending
                  )
                : this.state.availableOptions
              ).length > 0 &&
                isAccessAuthorized(
                  this.props.auth,
                  UserAccessList.CHANGE_TRAINING_STATUS
                ) === true && (
                  <div className="absolute right-0 gap-2 flex justify-end p-2 rounded-md align-middle">
                    <span className="rounded-full text-sm flex flex-row w-max items-center py-1 justify-center gap-2 text-accent-950 cursor-pointer">
                      Change Status
                    </span>
                    <select
                      value={
                        this.state.loadStatus
                          ? "loading..."
                          : this.state.currentStatus
                      }
                      onChange={(e) =>
                        this.FC_selectOption(e.target.value as TrainingStatus)
                      }
                      className="text-sm border-2 border-accent-800 rounded-md px-4 py-2 font-bold"
                    >
                      <option value={this.state.currentStatus} disabled>
                        {this.state.currentStatus}
                      </option>
                      {(isAccessAuthorized(
                        this.props.auth,
                        UserAccessList.REB_VALIDATE_TRAINING
                      ) === false
                        ? this.state.availableOptions.filter(
                            (itm) => itm !== TrainingStatus.Pending
                          )
                        : this.state.availableOptions
                      ).map((option, o) => (
                        <option key={o + 1} value={option}>
                          {option === TrainingStatus.Pending
                            ? "Approve"
                            : option}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
            </div>

            {this.props.training.trainingId == "16" && (
              <EngOverview
                auth={this.props.auth}
                training={this.props.training}
                currentStatus={this.state.currentStatus}
                UpdateTrainingStatus={this.props.UpdateTrainingStatus}
                GetAllTrainingCohorts={this.GetAllTrainingCohorts}
                cohorts={this.state.cohorts}
                loadCohorts={this.state.loadCohorts}
                onAddCohort={(addCohort: boolean) =>
                  this.setState({ addCohort: addCohort })
                }
                onReload={() =>
                  this.GetCohorts(
                    (status: boolean, cohorts: CohortInterface[]) => {
                      if (cohorts.length > 0) {
                        var total = 0;
                        for (const item of cohorts) {
                          total += GetCohortCounts(item).providedTrainees;
                        }
                        status === true &&
                          this.props.onGetTotalTrainees(
                            this.props.training.trainingId,
                            total
                          );
                      }
                    }
                  )
                }
                FC_GetRoles={this.props.FC_GetRoles}
                system={this.props.system}
                FC_GetTrainingParticipantsByCohortId={
                  this.props.FC_GetTrainingParticipantsByCohortId
                }
              />
            )}

            {this.state.tab === TabsEnum.OVERVIEW &&
              this.props.training.trainingId != "16" && (
                <Overview
                  auth={this.props.auth}
                  training={this.props.training}
                  currentStatus={this.state.currentStatus}
                  UpdateTrainingStatus={this.props.UpdateTrainingStatus}
                  GetAllTrainingCohorts={this.GetAllTrainingCohorts}
                  cohorts={this.state.cohorts}
                  loadCohorts={this.state.loadCohorts}
                  onAddCohort={(addCohort: boolean) =>
                    this.setState({ addCohort: addCohort })
                  }
                  onReload={() =>
                    this.GetCohorts(
                      (status: boolean, cohorts: CohortInterface[]) => {
                        if (cohorts.length > 0) {
                          var total = 0;
                          for (const item of cohorts) {
                            total += GetCohortCounts(item).providedTrainees;
                          }
                          status === true &&
                            this.props.onGetTotalTrainees(
                              this.props.training.trainingId,
                              total
                            );
                        }
                      }
                    )
                  }
                  FC_GetRoles={this.props.FC_GetRoles}
                  system={this.props.system}
                  FC_GetTrainingParticipantsByCohortId={
                    this.props.FC_GetTrainingParticipantsByCohortId
                  }
                />
              )}
          </div>
        </div>
        {this.state.addCohort === true && (
          <Modal
            backDrop={true}
            theme={Themes.default}
            close={() => this.setState({ addCohort: false })}
            backDropClose={true}
            widthSizeClass={ModalSize.medium}
            displayClose={true}
            padding={{
              title: true,
              body: true,
              footer: undefined,
            }}
            title="Add new cohort"
          >
            <AddCohort
              onGoBack={() => this.setState({ addCohort: false })}
              selectedTraining={this.props.training}
              onCreated={() => {
                setTimeout(() => {
                  this.setState({ addCohort: false });
                }, 1000);
                this.GetCohorts(
                  (status: boolean, cohorts: CohortInterface[]) => {
                    if (cohorts.length > 0) {
                      var total = 0;
                      for (const item of cohorts) {
                        total += GetCohortCounts(item).providedTrainees;
                      }
                      status === true &&
                        this.props.onGetTotalTrainees(
                          this.props.training.trainingId,
                          total
                        );
                    }
                  }
                );
              }}
            />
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

export const TrainingDetails = connect(mapStateToProps, {
  FC_GetAllTrainingCohorts,
  FC_GetCohortConditions,
  FC_GetRoles,
  FC_GetTrainingParticipantsByCohortId,
})(_TrainingDetails);
