import React, { Component } from "react";
import { DATE, commaFy } from "../../utils/functions";
import { TrainingInterface } from "../../components/TrainingItem/TrainingItem";
import BackButton from "../../components/Fragments/BackButton";
import { GetTrainingStatusComponent } from "../TrainingsList/TrainingsList";
import {
  AssignedTraineeInterface,
  Auth,
  CohortInterface,
  FC_CheckSchoolFocalTeacher,
  System,
  UserRoleInterface,
} from "../../actions";
import SelectCustom from "../../components/SelectCustom/SelectCustom";
import LoaderComponent from "../../components/Loading/LoaderComponent";
import { IoIosArrowDown } from "react-icons/io";
import { BsCheckCircleFill } from "react-icons/bs";
import { CohortDetails } from "../../components/CohortDetails/CohortDetails";
import { ListAssignedTrainees } from "../../components/CohortDetails/ListAssignedTrainees";
import { HiArrowCircleRight } from "react-icons/hi";
import { TrainingInvitations } from "./TrainingInvitations";
import { UserAccessList, isAccessAuthorized } from "../../config/userAccess";
import Alert, { AlertType } from "../../components/Alert/Alert";
import { COPReporting } from "../../components/CohortDetails/COPReporting";
import { RegisterTraineeUser } from "../../components/RegisterTraineeUser/RegisterTraineeUser";
import { SCHOOL_LEVEL_ROLES } from "../../components/RegisterUserAccountPage/RegisterUserAccountPage";
import { IoReaderOutline } from "react-icons/io5";
enum TabsEnum {
  "SHORTLISTED",
  "TRAINEES",
  "INVITATIONS",
  "COP_REPORTING",
}
const mainAccess = [
  { key: TabsEnum.SHORTLISTED, caption: "Conditions" },
  { key: TabsEnum.TRAINEES, caption: "Trainees" },
  { key: TabsEnum.INVITATIONS, caption: "Invitations" },
  { key: TabsEnum.COP_REPORTING, caption: "CoP Report" },
];
interface TrainingParticipantsProps {
  selectedTraining: TrainingInterface;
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
  onReload: () => void;
  auth: Auth;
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
  FC_GetAllPositions: (callback: (loading: boolean) => void) => void;
  system: System;
  roles: UserRoleInterface[] | null;
  FC_GetRoles: (
    callback: (
      loading: boolean,
      res: {
        type: "SUCCESS" | "ERROR";
        msg: string;
      } | null
    ) => void
  ) => void;
}
interface TrainingParticipantsState {
  tab: TabsEnum | null;
  searchData: string;
  error: string;
  success: string;
  openSelectCohort: boolean;
  selectedCohort: CohortInterface | null;
  loading: boolean;
  cohorts: CohortInterface[] | null;
  isFocalTeacher: boolean;
  addNewUser: boolean;
  customRole: UserAccessList[];
}

export class TrainingParticipants extends Component<
  TrainingParticipantsProps,
  TrainingParticipantsState
> {
  constructor(props: TrainingParticipantsProps) {
    super(props);
    this.state = {
      tab: null,
      searchData: "",
      error: "",
      success: "",
      openSelectCohort: false,
      selectedCohort: null,
      loading: false,
      cohorts: null,
      isFocalTeacher: false,
      customRole: [],
      addNewUser: false,
    };
  }
  GetTrainingCohorts = () => {
    this.setState({ loading: true });
    this.props.FC_GetAllTrainingCohorts(
      this.props.selectedTraining.trainingId,
      (
        loading: boolean,
        res: {
          data: CohortInterface[];
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          const returnedData = res.data.filter(
            (itm) => itm.cohorts_condition.length > 0
          );
          this.setState({
            cohorts: returnedData,
            loading: false,
            selectedCohort: returnedData.length > 0 ? returnedData[0] : null,
          });
          if (
            this.props.auth.user?.role !== undefined &&
            this.props.auth.user.role.role_id.toString() !== "2"
          ) {
            returnedData.length > 0 &&
              this.checkForFocalTeacher(returnedData[0].cohortId);
          }
        }
        this.setState({
          error: res?.type === "ERROR" ? res.msg : "",
          loading: false,
        });
      }
    );
  };
  checkForFocalTeacher = (cohort_id: string) => {
    this.setState({ loading: true });
    const user = this.props.auth.user;
    user !== null &&
      user.school !== null &&
      FC_CheckSchoolFocalTeacher(
        {
          cohort_id: cohort_id,
          school_code: user.school.school_code,
          staff_code: user.user_info.staff_code,
        },
        (
          loading: boolean,
          res: {
            type: "SUCCESS" | "ERROR";
            msg: string;
            data: { custom_role: UserAccessList }[];
          } | null
        ) => {
          this.setState({ loading: loading });
          if (res?.type === "SUCCESS") {
            if (res.data.length > 0) {
              const customRole = res.data[0].custom_role.split(",");
              this.setState({
                customRole: customRole as unknown as UserAccessList[],
              });
              // -----------
              const selectedStatus =
                customRole.length === 0
                  ? false
                  : customRole.find(
                      (itm) => itm === UserAccessList.FOCAL_TEACHER
                    ) === undefined
                  ? false
                  : true;
              this.setState({
                loading: false,
                isFocalTeacher: selectedStatus,
                tab:
                  selectedStatus === true
                    ? TabsEnum.TRAINEES
                    : TabsEnum.INVITATIONS,
              });
              selectedStatus === true &&
                this.setState({
                  success: "",
                });
              if (
                this.state.customRole.length > 0 &&
                this.state.customRole.find(
                  (itm) => itm === UserAccessList.SSL
                ) !== undefined
              ) {
                this.setState({ tab: TabsEnum.COP_REPORTING });
              }
              if (
                this.state.customRole.length > 0 &&
                this.state.customRole.find(
                  (itm) => itm === UserAccessList.FOCAL_TEACHER
                ) !== undefined
              ) {
                this.setState({ tab: TabsEnum.TRAINEES });
              }
            } else {
              if (
                SCHOOL_LEVEL_ROLES.find(
                  (itm) =>
                    itm.toString() ===
                    this.props.auth.user?.role?.role_id.toString()
                ) !== undefined
              ) {
                this.setState({ tab: TabsEnum.INVITATIONS });
              }
            }
          }
          if (res?.type === "ERROR") {
            this.setState({ isFocalTeacher: false, loading: false });
          }
        }
      );
  };
  componentDidMount(): void {
    this.GetTrainingCohorts();
    if (
      this.props.auth.user?.role !== undefined &&
      this.props.auth.user.role.role_id.toString() === "2"
    ) {
      this.setState({ tab: TabsEnum.TRAINEES });
    } else {
      this.state.selectedCohort !== null &&
        this.checkForFocalTeacher(this.state.selectedCohort.cohortId);
    }
  }
  getTotalTrainees = () => {
    var response: { capacity: number; provided: number } = {
      capacity: 0,
      provided: 0,
    };
    if (this.state.cohorts !== null && this.state.cohorts.length > 0) {
      for (const item of this.state.cohorts) {
        for (const condition of item.cohorts_condition) {
          response = {
            capacity: response.capacity + parseInt(condition.capacity),
            provided: response.provided + parseInt(condition.providedTrainees),
          };
        }
        // This to be removed
        response = {
          capacity: response.capacity,
          provided: response.provided,
        };
      }
    }
    return response;
  };

  render() {
    var tabs: { key: TabsEnum; caption: string }[] = [];
    if (
      this.props.auth.user?.role !== undefined &&
      this.props.auth.user.role.role_id.toString() === "2"
    ) {
      // Headteacher
      tabs = [
        { key: TabsEnum.TRAINEES, caption: "Trainees" },
        { key: TabsEnum.INVITATIONS, caption: "Invitation" },
      ];
    } else {
      // Focal Teacher
      if (this.state.isFocalTeacher === true) {
        tabs.push({ key: TabsEnum.TRAINEES, caption: "Trainees" });
      } else {
        // SSL
        if (
          this.state.customRole.length > 0 &&
          this.state.customRole.find((itm) => itm === UserAccessList.SSL) !==
            undefined
        ) {
          tabs.push({ key: TabsEnum.COP_REPORTING, caption: "CoP Report" });
        } else {
          // Roles for non-school level
          if (this.props.auth.user?.role !== undefined) {
            if (
              SCHOOL_LEVEL_ROLES.find(
                (itm) =>
                  itm.toString() ===
                  this.props.auth.user?.role?.role_id.toString()
              ) !== undefined
            ) {
              tabs.push({ key: TabsEnum.INVITATIONS, caption: "Invitation" });
            } else {
              tabs = mainAccess;
            }
          } else {
            tabs.push({ key: TabsEnum.INVITATIONS, caption: "Invitation" });
          }
        }
      }
    }

    if (this.state.addNewUser === true && this.state.selectedCohort !== null) {
      return (
        <div>
          <RegisterTraineeUser
            cohort={this.state.selectedCohort}
            onBack={() => this.setState({ addNewUser: false })}
            onSuccess={() => {
              this.setState({ addNewUser: false });
              // Function to reload data details here.........
            }}
          />
        </div>
      );
    }
    return (
      <div>
        <div className="p-4">
          <div className="flex flex-row items-center justify-between gap-3 mb-3">
            <div className="flex flex-row items-center gap-2 mb-3">
              <BackButton
                title="Back"
                onClick={this.props.onGoBack}
                className="bg-accent-200 hover:bg-accent-400 rounded-md text-accent-900"
              />
              <div className="w-40 md:w-96">
                <div className="text-xl font-bold">
                  {this.props.selectedTraining.trainingName}
                </div>
                <div className="text-xs truncate">
                  {this.props.selectedTraining.trainingDescription}
                </div>
              </div>
            </div>
            <div>
              <div className="text-xs font-bold pl-2 pb-1">Training Status</div>
              {GetTrainingStatusComponent(this.props.selectedTraining.status)}
            </div>
          </div>
          {this.state.loading === true || this.state.cohorts === null ? (
            <LoaderComponent />
          ) : (
            <div>
              <div className="flex flex-row items-center justify-between w-full">
                <div className="border-b flex flex-row items-center gap-0 w-full">
                  {tabs.map((tab, t) => (
                    <div
                      key={t + 1}
                      className={`px-5 py-3 text-sm w-max cursor-pointer flex flex-row items-center ${
                        this.state.tab === tab.key
                          ? "font-bold border-b-2 border-yellow-500"
                          : "px-5 py-3 text-sm w-max cursor-pointer hover:text-accent-900"
                      }`}
                      onClick={() => this.setState({ tab: tab.key })}
                    >
                      <span className="mr-1">{tab.caption}</span>{" "}
                      {tab.key === TabsEnum.TRAINEES &&
                        SCHOOL_LEVEL_ROLES.find(
                          (itm) =>
                            itm.toString() ===
                            this.props.auth.user?.role?.role_id.toString()
                        ) !== undefined && (
                          <div>
                            {this.state.isFocalTeacher === true ? (
                              <span></span>
                            ) : (
                              <span className="bg-white border border-primary-700 text-black text-xs p-1 px-2 rounded-full font-bold">
                                {commaFy(this.getTotalTrainees().provided)} of{" "}
                                {this.getTotalTrainees().capacity}
                              </span>
                            )}
                          </div>
                        )}
                      {this.state.isFocalTeacher === true &&
                        tab.key === TabsEnum.TRAINEES && (
                          <div className="bg-primary-50 text-primary-900 text-xs p-1 px-2 pl-1 rounded-full font-normal flex flex-row items-center justify-center gap-1">
                            <div>
                              <BsCheckCircleFill className="text-lg text-primary-700" />
                            </div>
                            <span>You are a Focal Teacher</span>
                          </div>
                        )}
                    </div>
                  ))}
                </div>
                <div className="w-full">
                  <div
                    onClick={() =>
                      this.setState({
                        openSelectCohort: !this.state.openSelectCohort,
                      })
                    }
                    className={`flex flex-row items-center justify-between gap-5 w-full ${
                      this.state.selectedCohort === null
                        ? "hover:bg-accent-200 hover:text-accent-900 border border-primary-400 hover:border-accent-600 "
                        : "bg-primary-50 hover:bg-primary-100"
                    } pr-2 rounded-md py-2 text-sm -mb-1 cursor-pointer group`}
                  >
                    {this.state.selectedCohort === null ? (
                      <div className="italic text-gray-500 group-hover:text-accent-900 pl-4">
                        Selected cohort
                      </div>
                    ) : (
                      <div className="flex flow-row items-center gap-2 pl-2">
                        <div>
                          <IoReaderOutline className="text-2xl text-primary-800 animate__animated animate__bounceIn animate__faster" />
                        </div>
                        <div className="text-black font-normal text-sm">
                          {this.state.selectedCohort.cohortName}
                        </div>
                      </div>
                    )}
                    <div className="flex flex-row items-center justify-end gap-2">
                      {this.state.selectedCohort !== null && (
                        <>
                          <div className="bg-white text-primary-800 rounded-md px-3 text-sm">
                            {DATE(
                              this.state.selectedCohort.cohortStart,
                              "DD/MM/YYYY"
                            )}
                          </div>
                          <div>
                            <HiArrowCircleRight className="text-2xl text-primary-700" />
                          </div>
                          <div className="bg-white text-primary-800 rounded-md px-3 text-sm">
                            {DATE(
                              this.state.selectedCohort.cohortEnd,
                              "DD/MM/YYYY"
                            )}
                          </div>
                        </>
                      )}
                      <div>
                        <IoIosArrowDown className="text-lg" />
                      </div>
                    </div>
                  </div>
                  {this.state.openSelectCohort === true &&
                    this.state.cohorts !== null && (
                      <div className="relative w-full pt-3 z-20">
                        <div className="absolute left-0 right-0 animate__animated animate__fadeInUp animate__faster">
                          <SelectCustom
                            loading={this.state.loading}
                            id={"cohortId"}
                            title={"cohortName"}
                            close={() =>
                              this.setState({ openSelectCohort: false })
                            }
                            data={this.state.cohorts}
                            click={(data: {
                              cohortId: string;
                              cohortName: string;
                            }) => {
                              const temp = this.state.cohorts?.find(
                                (itm) => itm.cohortId === data.cohortId
                              );
                              if (temp !== undefined) {
                                this.setState({
                                  openSelectCohort: false,
                                });
                                this.checkForFocalTeacher(temp.cohortId);
                                setTimeout(() => {
                                  this.setState({
                                    selectedCohort: temp,
                                  });
                                }, 50);
                              }
                            }}
                          />
                        </div>
                      </div>
                    )}
                </div>
              </div>
            </div>
          )}
          {this.state.success !== "" && (
            <div className="py-3">
              <Alert
                alertType={AlertType.INFO}
                title={this.state.success}
                close={() => this.setState({ success: "", error: "" })}
              />
            </div>
          )}
          {this.state.error !== "" && (
            <div className="py-3">
              <Alert
                alertType={AlertType.DANGER}
                title={this.state.error}
                close={() => this.setState({ success: "", error: "" })}
              />
            </div>
          )}
          {/* Participants list */}
          {this.state.selectedCohort === null &&
            this.state.cohorts !== null &&
            this.state.cohorts.length > 0 &&
            this.state.loading === false && (
              <div className="m-3 p-6 py-12 text-center flex flex-col items-center justify-center bg-gray-100">
                <div></div>
                <div className="text-3xl font-bold">Please choose cohort</div>
                <div className="text-base font-light text-gray-500">
                  Click to the following button to select cohort
                </div>
                {this.state.openSelectCohort === false && (
                  <div
                    onClick={() => this.setState({ openSelectCohort: true })}
                    className="bg-primary-800 text-white px-4 py-2 rounded-md cursor-pointer hover:bg-primary-900 mt-4"
                  >
                    Choose cohort
                  </div>
                )}
              </div>
            )}
          {this.state.selectedCohort !== null &&
            this.state.tab === TabsEnum.SHORTLISTED &&
            this.state.loading === false && (
              <div className="pt-3">
                <CohortDetails
                  training={this.props.selectedTraining}
                  cohort={this.state.selectedCohort}
                  onSelectCohort={(cohort: CohortInterface | null) => {}}
                  onGoBack={() => {
                    this.setState({
                      selectedCohort: null,
                      openSelectCohort: true,
                    });
                  }}
                  GetTrainingCohorts={(cohort_id: string) => {}}
                  onReload={this.props.onReload}
                  onHideSideNav={(status: boolean) => {}}
                  backIsHidden={false}
                  isComponent={true}
                />
              </div>
            )}
          {this.state.selectedCohort !== null &&
            this.state.tab === TabsEnum.TRAINEES &&
            this.state.loading === false && (
              <div className="pt-3">
                <ListAssignedTrainees
                  auth={this.props.auth}
                  training={this.props.selectedTraining}
                  cohort={this.state.selectedCohort}
                  onGoBack={() => this.setState({ tab: TabsEnum.SHORTLISTED })}
                  onReload={() => {}}
                  FC_GetTrainingParticipantsByCohortId={
                    this.props.FC_GetTrainingParticipantsByCohortId
                  }
                  hideTab={true}
                  allowResetPassword={this.state.isFocalTeacher}
                  onAddNewUser={() => this.setState({ addNewUser: true })}
                  FC_GetAllPositions={this.props.FC_GetAllPositions}
                  system={this.props.system}
                />
              </div>
            )}
          {this.state.tab === TabsEnum.INVITATIONS &&
            this.state.selectedCohort !== null &&
            this.state.loading === false && (
              <div className="pt-3">
                <TrainingInvitations
                  training={this.props.selectedTraining}
                  onGoBack={() => {
                    if (this.props.auth.user?.role?.role_id === "1") {
                      this.props.onGoBack();
                    } else {
                      this.setState({ tab: TabsEnum.TRAINEES });
                    }
                  }}
                  selectedCohort={this.state.selectedCohort}
                />
              </div>
            )}
          {this.state.tab === TabsEnum.COP_REPORTING &&
            this.state.selectedCohort !== null &&
            this.state.loading === false && (
              <COPReporting
                cohort={this.state.selectedCohort}
                onBack={() => this.setState({ tab: TabsEnum.INVITATIONS })}
                allowSubmitReport={isAccessAuthorized(
                  this.props.auth,
                  UserAccessList.CREATE_COP_REPORT
                )}
                FC_GetTrainingParticipantsByCohortId={
                  this.props.FC_GetTrainingParticipantsByCohortId
                }
                auth={this.props.auth}
                FC_GetRoles={this.props.FC_GetRoles}
                roles={this.props.roles}
              />
            )}
        </div>
      </div>
    );
  }
}
