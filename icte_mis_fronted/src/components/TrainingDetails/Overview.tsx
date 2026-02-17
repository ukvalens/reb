import React, { Component } from "react";
import { BsCalendar3, BsFillPersonFill } from "react-icons/bs";
import {
  DATE,
  GetCohortCounts,
  commaFy,
  shortString,
} from "../../utils/functions";
import { UserAccessList, isAccessAuthorized } from "../../config/userAccess";
import {
  TrainingInterface,
  TrainingOfferModeInterface,
} from "../TrainingItem/TrainingItem";
import { IoMdList } from "react-icons/io";
import { NoResultFound } from "../Fragments/NoResultFound";
import { MdAdd } from "react-icons/md";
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
import { COPReportingSettings } from "../CohortDetails/COPReportingSettings";
import { ElearningReport } from "../ElearningReport/ElearningReport";
import { TraineesCommunication } from "../TraineesCommunication/TraineesCommunication";

enum TabsEnum {
  DASHBOARD = "DASHBOARD",
  GENERAL_REPORTS = "GENERAL_REPORTS",
  COP_REPORTS = "COP_REPORTS",
  COMMUNICATION = "COMMUNICATION",
}

interface OverviewProps {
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
interface OverviewState {
  selectedCohort: CohortInterface | null;
  loading: boolean;
  error: string;
  reload: boolean;
  hideCohortsSection: boolean;
  showInvites: boolean;
  selectedCohortHover: CohortInterface | null;
  selectedMenu: TabsEnum;
}

export class Overview extends Component<OverviewProps, OverviewState> {
  constructor(props: OverviewProps) {
    super(props);
    this.state = {
      selectedCohort: null,
      loading: false,
      error: "",
      reload: false,
      hideCohortsSection: false,
      showInvites: false,
      selectedCohortHover: null,
      selectedMenu: TabsEnum.GENERAL_REPORTS,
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
    const smallerNav =
      this.state.selectedCohort === null &&
      this.state.selectedMenu === TabsEnum.DASHBOARD
        ? false
        : true;
    return (
      <div className="px-3 py-2 animate__animated animate__fadeIn animate__fast">
        <div className="grid grid-cols-12 gap-3">
          {this.state.hideCohortsSection === false && (
            <div
              className={`${
                smallerNav === false ? "col-span-4" : "w-max md:px-5"
              } border-r`}
            >
              <div className="px-0 pt-2">
                <div className="flex flex-row items-center gap-3">
                  {smallerNav === false && (
                    <div>
                      <IoMdList className="text-2xl text-gray-400" />
                    </div>
                  )}
                  {smallerNav === true && (
                    <span className="text-sm">Cohorts</span>
                  )}
                  {smallerNav === false && (
                    <div>
                      <div className="text-base font-bold">
                        Training Cohorts{" "}
                        <span className="bg-accent-200 text-accent-900 border border-accent-500 px-1 rounded-md text-sm font-bold">
                          {this.props.cohorts === null
                            ? 0
                            : this.props.cohorts.length}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                {/* ------------ */}
                <div className="pt-3 pr-2">
                  {this.props.loadCohorts === true ||
                  this.props.cohorts === null ? (
                    smallerNav === false && <LoaderComponent />
                  ) : (
                    <div
                      className={`${
                        smallerNav === false
                          ? "grid grid-cols-12 gap-3"
                          : "flex flex-col gap-3"
                      }`}
                    >
                      {this.props.cohorts.length === 0 ? (
                        <div className="col-span-12 pr-2">
                          <NoResultFound
                            title="No cohorts found"
                            description="Click the following button to create new cohort"
                            button={
                              <div
                                onClick={() => this.props.onAddCohort(true)}
                                className={`bg-primary-700 text-white px-5 py-2 rounded-md cursor-pointer hover:bg-primary-800 text-sm font-bold w-full mt-2 flex flex-row items-center justify-center gap-2`}
                              >
                                <div>
                                  <MdAdd className="text-2xl" />
                                </div>
                                {smallerNav === false && (
                                  <div className="font-light">
                                    Create cohort
                                  </div>
                                )}
                              </div>
                            }
                          />
                        </div>
                      ) : (
                        this.props.cohorts.map((item, i) => (
                          <div
                            key={i + 1}
                            className="relative col-span-12 group"
                          >
                            <div
                              onMouseOver={() =>
                                this.setState({ selectedCohortHover: item })
                              }
                              onMouseLeave={() =>
                                this.setState({ selectedCohortHover: null })
                              }
                              key={i + 1}
                              className={`col-span-12 ${
                                this.state.selectedCohort?.cohortId ===
                                item.cohortId
                                  ? "bg-accent-200 border-yellow-500"
                                  : "hover:border-accent-800 bg-gray-100 hover:bg-accent-200 border-gray-300"
                              } ${smallerNav === false ? "w-full" : "w-max"} ${
                                this.state.selectedCohort?.cohortId ===
                                  item.cohortId && smallerNav === false
                                  ? "animate__animated animate__fadeIn animate__faster"
                                  : ""
                              } rounded-lg p-3 cursor-pointer group overflow-x-visible`}
                              onClick={() => {
                                this.setState({ reload: true });
                                this.setState({
                                  selectedCohort: item,
                                  showInvites: false,
                                });

                                setTimeout(() => {
                                  this.setState({ reload: false });
                                }, 50);
                              }}
                              id={`cohort-${item.cohortId}`}
                            >
                              <div
                                className={`flex flex-row gap-2 items-center ${
                                  smallerNav === false ? "mb-1" : ""
                                }`}
                              >
                                <div>
                                  <BsCalendar3
                                    className={`text-3xl ${
                                      this.state.selectedCohort?.cohortId ===
                                      item.cohortId
                                        ? "text-accent-800"
                                        : "text-gray-300 group-hover:text-accent-800"
                                    } `}
                                  />
                                </div>
                                {smallerNav === false && (
                                  <div>
                                    <div className="flex flex-row items-center">
                                      <div className="font-bold text-sm">
                                        {item.cohortName}
                                      </div>
                                    </div>
                                    <div className={`text-xs text-gray-500`}>
                                      From {DATE(item.cohortStart)} to{" "}
                                      {DATE(item.cohortEnd)}
                                    </div>
                                  </div>
                                )}
                              </div>
                              {smallerNav === false && (
                                <div className="pt-2 flex flex-row items-center gap-2">
                                  <div
                                    className={`w-full h-3 rounded-full overflow-hidden ${
                                      this.state.selectedCohort?.cohortId ===
                                      item.cohortId
                                        ? "bg-white"
                                        : "bg-gray-200 group-hover:bg-white"
                                    }`}
                                  >
                                    <div
                                      className={`${
                                        this.state.selectedCohort?.cohortId ===
                                        item.cohortId
                                          ? "bg-accent-600"
                                          : "bg-gray-300 group-hover:bg-accent-500"
                                      } h-3 rounded-full`}
                                      style={{
                                        width: `${
                                          GetCohortCounts(item)
                                            .providedTrainees >
                                          GetCohortCounts(item).totalLimit
                                            ? 100
                                            : GetCohortCounts(item)
                                                .totalLimit === 0
                                            ? 0
                                            : (GetCohortCounts(item)
                                                .providedTrainees *
                                                100) /
                                              GetCohortCounts(item).totalLimit
                                        }%`,
                                      }}
                                    ></div>
                                  </div>
                                  <div>
                                    <div className="text-xs font-bold truncate">
                                      {commaFy(
                                        GetCohortCounts(item).providedTrainees
                                      )}{" "}
                                      of{" "}
                                      {commaFy(
                                        GetCohortCounts(item).totalLimit
                                      )}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                            {smallerNav === true &&
                              this.state.selectedCohortHover === item && (
                                <div
                                  className="absolute overflow-hidden left-14 top-0 bottom-0 w-max rounded-md bg-transparent group-hover:bg-primary-800 text-transparent group-hover:text-white z-50 group-hover:shadow-xl p-2 pr-5 pb-3 animate__animated animate__fadeIn"
                                  style={{ zIndex: 99999999 }}
                                  onMouseOver={() =>
                                    this.setState({ selectedCohortHover: null })
                                  }
                                >
                                  <div className="flex flex-row items-center justify-between gap-6">
                                    <div className="font-bold">
                                      {item.cohortName}
                                    </div>
                                    <div className="text-xs flex flex-row items-center gap-1 justify-end font-bold text-transparent group-hover:text-yellow-400">
                                      <span>
                                        {commaFy(
                                          GetCohortCounts(item).providedTrainees
                                        )}
                                      </span>
                                      <span>of</span>
                                      <span>
                                        {commaFy(
                                          GetCohortCounts(item).totalLimit
                                        )}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="text-xs flex flex-row items-center gap-2">
                                    <span className="font-light">From</span>
                                    <span className="font-bold">
                                      {DATE(item.cohortStart)}
                                    </span>
                                    <span className="font-light">To</span>
                                    <span className="font-bold">
                                      {DATE(item.cohortEnd)}
                                    </span>
                                  </div>
                                </div>
                              )}
                          </div>
                        ))
                      )}
                      {this.props.cohorts.length > 0 &&
                        this.props.training.status !==
                          TrainingStatus.Rejected &&
                        isAccessAuthorized(
                          this.props.auth,
                          UserAccessList.EDIT_TRAINING
                        ) === true && (
                          <div
                            onClick={() => this.props.onAddCohort(true)}
                            className={`col-span-12 flex flex-row items-center gap-2 text-center justify-center ${
                              smallerNav === false ? "w-full pl-2" : "w-14"
                            } bg-primary-700 text-white rounded-md px-3 py-2 cursor-pointer hover:bg-primary-800 hover:text-white`}
                            title="Create New Cohort"
                          >
                            <div>
                              <MdAdd className="text-2xl" />
                            </div>
                            {smallerNav === false && (
                              <div className="font-light">Create cohort</div>
                            )}
                          </div>
                        )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          <div
            className={`col-span-12 ${
              this.state.hideCohortsSection === false
                ? smallerNav === false
                  ? "md:col-span-8"
                  : "md:col-span-11 flex flex-col items-stretch justify-between w-full md:pl-10 lg:pl-6"
                : "md:col-span-12 animate__animated animate__zoomIn animate__faster"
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
                  <div className="flex flex-row items-center justify-between gap-2 w-full">
                    <div className="text-sm mt-3 px-3">
                      <div className="text-xs text-gray-500">Training Type</div>
                      <div className="font-bold text-sm">
                        {this.props.training.offerMode ===
                        TrainingOfferModeInterface.Hybrid
                          ? "Physical & Online"
                          : this.props.training.offerMode}
                      </div>
                    </div>
                    {/* ---- */}
                  </div>
                  <div className="text-sm mt-3 px-3">
                    <div
                      title={this.props.training.trainingDescription}
                      className="text-sm"
                    >
                      {shortString(
                        this.props.training.trainingDescription,
                        210
                      )}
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
                    {
                      key: TabsEnum.GENERAL_REPORTS,
                      description: "General reports",
                    },
                    {
                      key: TabsEnum.COP_REPORTS,
                      description: "CoP reports",
                    },
                    {
                      key: TabsEnum.COMMUNICATION,
                      description: "Communication",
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

                {this.state.selectedMenu === TabsEnum.COP_REPORTS &&
                  isAccessAuthorized(
                    this.props.auth,
                    UserAccessList.EDIT_TRAINING
                  ) && (
                    <COPReportingSettings
                      roles={this.props.system.roles}
                      training={this.props.training}
                      onBack={() =>
                        this.setState({
                          selectedMenu: TabsEnum.GENERAL_REPORTS,
                        })
                      }
                      allowSubmitReport={isAccessAuthorized(
                        this.props.auth,
                        UserAccessList.CREATE_COP_REPORT
                      )}
                      auth={this.props.auth}
                      FC_GetRoles={this.props.FC_GetRoles}
                      cohorts={this.props.cohorts ?? []}
                    />
                  )}

                {this.state.selectedMenu === TabsEnum.DASHBOARD && (
                  <div className="text-3xl text-gray-400 mt-5 text-center w-full p-4 rounded-md h-96 bg-gray-100"></div>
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
