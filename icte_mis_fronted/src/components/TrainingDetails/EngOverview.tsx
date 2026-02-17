import React, { Component } from "react";
import { BsFillPersonFill } from "react-icons/bs";
import { DATE, shortString } from "../../utils/functions";
import {
  TrainingInterface,
  TrainingOfferModeInterface,
} from "../TrainingItem/TrainingItem";
import { BiCalendar } from "react-icons/bi";
import { TrainingStatus } from "../../containers/TrainingsList/TrainingsList";
import {
  AssignedTraineeInterface,
  Auth,
  CohortInterface,
  System,
} from "../../actions";
import LoaderComponent from "../Loading/LoaderComponent";
import { CohortDetails } from "../CohortDetails/CohortDetails";
import { TrainingInvites } from "../TrainingInvites/TrainingInvites";
import { ElearningReport } from "../ElearningReport/ElearningReport";
import { TraineesCommunication } from "../TraineesCommunication/TraineesCommunication";
import TrainingFlow from "../TraineesCommunication/TrainingFlow";
import { MdAdd } from "react-icons/md";

enum TabsEnum {
  DASHBOARD = "DASHBOARD",
  GENERAL_REPORTS = "GENERAL_REPORTS",
  COP_REPORTS = "COP_REPORTS",
  COMMUNICATION = "COMMUNICATION",
}

interface EngOverviewProps {
  auth: Auth;
  training: TrainingInterface;
  currentStatus: TrainingStatus;
  system: System;
  UpdateTrainingStatus: (id: string, newStatus: TrainingStatus) => void;
  GetAllTrainingCohorts: (
    callBack: (loading: boolean, cohorts: CohortInterface[]) => void
  ) => void;
  cohorts: CohortInterface[] | null;
  loadCohorts: boolean;
  onAddCohort: (addCohort: boolean) => void;
  onReload: () => void;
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
interface EngOverviewState {
  selectedCohort: CohortInterface | null;
  loading: boolean;
  error: string;
  reload: boolean;
  hideCohortsSection: boolean;
  showInvites: boolean;
  selectedCohortHover: CohortInterface | null;
  selectedMenu: TabsEnum;
}

export class EngOverview extends Component<EngOverviewProps, EngOverviewState> {
  constructor(props: EngOverviewProps) {
    super(props);
    this.state = {
      selectedCohort: null,
      loading: false,
      error: "",
      reload: false,
      hideCohortsSection: false,
      showInvites: false,
      selectedCohortHover: null,
      selectedMenu: TabsEnum.DASHBOARD,
    };
  }
  LoadAgain = () => {
    this.setState({ loading: true });
    this.props.GetAllTrainingCohorts(
      (loading: boolean, cohorts: CohortInterface[]) => {
        this.setState({ loading: loading });
        if (loading === false) {
          const selectedCohort = cohorts.find(
            (itm) => itm.cohortId === this.state.selectedCohort?.cohortId
          );
          this.setState({
            selectedCohort:
              selectedCohort === undefined
                ? this.state.selectedCohort
                : selectedCohort,
            loading: false,
            hideCohortsSection: false,
          });
          this.props.onReload();
        }
      }
    );
  };
  render() {
    const smallerNav = true;
    return (
      <div className="py-2 animate__animated animate__fadeIn animate__fast">
        <div className="grid grid-cols-12 gap-3">
          <div
            className={`col-span-12 md:col-span-12 flex flex-col items-stretch justify-between w-full md:pl-10 lg:pl-6 animate__animated animate__zoomIn animate__faster"
            }`}
          >
            {this.state.showInvites === true ? (
              <TrainingInvites
                training={this.props.training}
                onGoBack={() => this.setState({ showInvites: false })}
              />
            ) : this.state.selectedCohort === null ? (
              <div className="grid grid-cols-12 w-full pr-2 pl-2 md:pl-0 gap-3 animate__animated animate__fadeIn">
                <div className="col-span-12 md:col-span-12 lg:col-span-12 w-full">
                  <div className="flex flex-row items-center justify-between w-full">
                    <div className="text-sm mt-5 px-3 flex flex-row items-center gap-2">
                      <div>
                        <div className="h-10 w-10 rounded-full flex items-center justify-center bg-gray-100">
                          <BsFillPersonFill className="text-2xl text-gray-400" />
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">
                          Training provider
                        </div>
                        <div className="font-bold text-sm">
                          {this.props.training.trainingProviderName}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-row items-center gap-4 pt-4 px-3">
                      <div className="flex flex-row items-center gap-2">
                        <div>
                          <BiCalendar className="text-2xl text-gray-300" />
                        </div>
                        <div>
                          <div className="text-xs text-gray-500">
                            Start date
                          </div>
                          <div className="text-sm font-bold">
                            {DATE(this.props.training.startDate, "DD/MM/YYYY")}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-row items-center gap-2">
                        <div>
                          <BiCalendar className="text-2xl text-gray-300" />
                        </div>
                        <div>
                          <div className="text-xs text-gray-500">
                            Closing date
                          </div>
                          <div className="text-sm font-bold">
                            {DATE(this.props.training.endDate, "DD/MM/YYYY")}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : this.state.reload === true ? (
              <LoaderComponent />
            ) : (
              <CohortDetails
                training={this.props.training}
                cohort={this.state.selectedCohort}
                onSelectCohort={(cohort: CohortInterface | null) =>
                  this.setState({ selectedCohort: cohort })
                }
                onGoBack={() =>
                  this.setState({
                    selectedCohort: null,
                    hideCohortsSection: false,
                  })
                }
                GetTrainingCohorts={() => {
                  // Load again
                  this.LoadAgain();
                }}
                onReload={() => {
                  this.LoadAgain();
                  // this.props.onReload();
                }}
                onHideSideNav={(status) =>
                  this.setState({ hideCohortsSection: status })
                }
                backIsHidden={this.state.hideCohortsSection}
              />
            )}
            {this.state.selectedCohort === null && (
              <>
                <div className="flex flex-row items-center gap-0 border-b text-sm mt-5">
                  {[
                    {
                      key: TabsEnum.DASHBOARD,
                      description: "Dashboard",
                    },
                  ].map((menu, m) => (
                    <div
                      key={m + 1}
                      className={`px-7 py-3 border-b-2 ${
                        menu.key === this.state.selectedMenu
                          ? "border-primary-700 font-bold"
                          : "border-white cursor-pointer hover:text-primary-800 hover:border-primary-300"
                      }`}
                      onClick={() =>
                        this.state.loading === false &&
                        this.setState({ selectedMenu: menu.key })
                      }
                    >
                      {menu.description}
                    </div>
                  ))}
                </div>

                {this.state.selectedMenu === TabsEnum.DASHBOARD && (
                  <TrainingFlow />
                )}

                {this.state.selectedMenu === TabsEnum.GENERAL_REPORTS && (
                  <ElearningReport
                    training={this.props.training}
                    cohorts={this.props.cohorts ?? []}
                  />
                )}

                {this.state.selectedMenu === TabsEnum.COMMUNICATION && (
                  <TraineesCommunication
                    cohorts={this.props.cohorts ?? []}
                    FC_GetTrainingParticipantsByCohortId={
                      this.props.FC_GetTrainingParticipantsByCohortId
                    }
                  />
                )}
              </>
            )}
          </div>
        </div>
        
      </div>
    );
  }
}
