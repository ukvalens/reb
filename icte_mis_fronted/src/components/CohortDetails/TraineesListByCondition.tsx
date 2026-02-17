import React, { Component } from "react";
import {
  AssignTraineesDataInterface,
  Auth,
  CohortConditionData,
  CohortConditionsInterface,
  CohortInterface,
  FC_GetLocationsDetails,
  LocationAPI,
  TraineeInterface,
  TraineeStatus,
} from "../../actions";
import { TrainingInterface } from "../TrainingItem/TrainingItem";
import SearchInput from "../Fragments/SearchInput";
import BackButton from "../Fragments/BackButton";
import { ConditionElement } from "./CohortConditions";
import LoaderComponent from "../Loading/LoaderComponent";
import { NoResultFound } from "../Fragments/NoResultFound";
import { commaFy, search } from "../../utils/functions";
import { ImCheckboxChecked, ImCheckboxUnchecked } from "react-icons/im";
import { BsCheckSquareFill } from "react-icons/bs";
import Alert, { AlertType } from "../Alert/Alert";
import { TrainingStatus } from "../../containers/TrainingsList/TrainingsList";
import ExportToExcel from "../GenerateReport/ExportToExcel";

interface TraineesListProps {
  auth: Auth;
  training: TrainingInterface;
  cohort: CohortInterface;
  cohortCondition: CohortConditionsInterface;
  onGoBack: () => void;
  onReload: () => void;
  FC_SubmitTrainingCohortCondition: (
    condition_data: CohortConditionData,
    callback: (
      loading: boolean,
      res: {
        data: TraineeInterface[];
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
  FC_AssignTraineesToTrainingCohort: (
    cohort_id: string,
    data: AssignTraineesDataInterface,
    callback: (
      loading: boolean,
      res: {
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
}
interface TraineesListState {
  error: string;
  success: string;
  searchData: string;
  loading: boolean;
  trainees: TraineeInterface[] | null;
  selectedTrainees: TraineeInterface[];
  locations: LocationAPI | null;
}

export class TraineesListByCondition extends Component<
  TraineesListProps,
  TraineesListState
> {
  constructor(props: TraineesListProps) {
    super(props);
    this.state = {
      error: "",
      searchData: "",
      success: "",
      loading: false,
      trainees: null,
      selectedTrainees: [],
      locations: null,
    };
  }
  getParticipantsByStatus = (
    data: TraineeInterface[],
    status: TraineeStatus
  ) => {
    return data.filter((itm) => itm.status === status);
  };

  FilteredData = (): TraineeInterface[] => {
    if (this.state.trainees === null) {
      return [];
    }
    var response = this.state.trainees;
    return search(response, this.state.searchData) as TraineeInterface[];
  };

  GetTotalAssignedCandidates = () => {
    var total: number = 0;
    for (const item of this.props.cohort.cohorts_condition) {
      total += parseInt(item.providedTrainees);
    }
    return total;
  };

  condition_assigned_trainees = () =>
    parseInt(this.props.cohortCondition.providedTrainees) +
    this.state.selectedTrainees.length;

  SelectedAll = () => {
    var response: TraineeInterface[] = this.state.selectedTrainees;
    if (this.state.trainees !== null) {
      const data_checked = this.FilteredData().filter(
        (itm) =>
          this.state.selectedTrainees.find(
            (test) => test.user_id === itm.user_id
          ) === undefined
      );
      const limit =
        data_checked.length >
        parseInt(this.props.cohortCondition.capacity) -
          this.condition_assigned_trainees()
          ? parseInt(this.props.cohortCondition.capacity) -
            this.condition_assigned_trainees()
          : data_checked.length;
      var i = 0;
      while (i < limit) {
        const item = data_checked[i];
        if (
          response.find((itm) => itm.user_id === item.user_id) === undefined
        ) {
          response.push(item);
        }
        i += 1;
      }
      this.setState({ selectedTrainees: response });
    }
  };

  GetTraineesList = () => {
    this.setState({ loading: true });
    this.props.FC_SubmitTrainingCohortCondition(
      {
        approval_role_id: this.props.cohortCondition.approval_role_id,
        capacity: parseInt(this.props.cohortCondition.capacity),
        cohortId: this.props.cohortCondition.cohortId,
        combination_code: this.props.cohortCondition.combination_code ?? "",
        combination_name: this.props.cohortCondition.combination_name,
        comfirmed: 0,
        course_name: this.props.cohortCondition.course_name ?? "",
        district_code: this.props.cohortCondition.district_code ?? "",
        district_name: this.props.cohortCondition.district_name,
        grade_code: this.props.cohortCondition.grade_code ?? "",
        grade_name: this.props.cohortCondition.grade_name,
        provincecode: this.props.cohortCondition.provincecode ?? "",
        provincename: this.props.cohortCondition.provincename,
        school_code: this.props.cohortCondition.school_code ?? "",
        school_name: this.props.cohortCondition.school_name,
        sector_code: this.props.cohortCondition.sector_code ?? "",
        sector_name: this.props.cohortCondition.sector_name,
      },
      (
        loading: boolean,
        res: {
          data: TraineeInterface[];
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            success: res.msg,
            error: "",
            trainees: res.data,
            loading: false,
          });
        }
        if (res?.type === "ERROR") {
          this.setState({
            success: "",
            error: res.msg,
            trainees: null,
            loading: false,
          });
        }
      }
    );
  };

  AssignTraineesToTraining = () => {
    if (this.state.selectedTrainees.length === 0) {
      return this.setState({ error: "Please select users" });
    }
    this.setState({ loading: true });
    this.props.FC_AssignTraineesToTrainingCohort(
      this.props.cohort.cohortId,
      {
        teachers: this.state.selectedTrainees.map((itm) => ({
          cohortconditionId: this.props.cohortCondition.cohortconditionId,
          cohortId: this.props.cohort.cohortId,
          full_name: itm.full_name,
          school_code: itm.school_code,
          school_name: itm.school_name,
          traineePhone: itm.phone_numbers,
          trainingId: this.props.training.trainingId,
          user_id: itm.user_id,
        })),
      },
      (
        loading: boolean,
        res: {
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        res?.type === "ERROR" && this.setState({ success: "", error: res.msg });
        res?.type === "SUCCESS" &&
          this.setState({
            success: "Participant added successfully!",
            error: "",
            selectedTrainees: [],
          });
        if (res?.type === "SUCCESS") {
          setTimeout(() => {
            this.props.onReload();
          }, 1000);
        }
      }
    );
  };
  GetLocations = () => {
    this.setState({ loading: true });
    FC_GetLocationsDetails(
      (
        loading: boolean,
        res: {
          data: LocationAPI | null;
          type: "Error" | "Success";
          msg: string;
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "Success") {
          this.setState({ locations: res.data, loading: false });
        }
      }
    );
  };
  getDistrictByCode = (district_code: string) => {
    const data = this.state.locations?.districts.find(
      (itm) => itm.district_code === district_code
    );
    if (data !== undefined) {
      return data;
    }
    return null;
  };
  getSectorByCode = (sector_code: string) => {
    const data = this.state.locations?.sectors.find(
      (itm) => itm.sector_code === sector_code
    );
    if (data !== undefined) {
      return data;
    }
    return null;
  };

  componentDidMount(): void {
    this.GetLocations();
    this.GetTraineesList();
  }
  render() {
    return (
      <div>
        <div className="flex flex-row gap-3 w-full">
          <div>
            {this.state.loading === false && (
              <BackButton
                title="Back"
                className="bg-accent-200 hover:bg-accent-400 text-accent-900 text-sm"
                onClick={this.props.onGoBack}
              />
            )}
          </div>
          <div className="w-full">
            <div className="font-bold pb-2 mb-2 border-b">
              Condition Results
            </div>
            <div className="grid grid-cols-12 gap-2 w-full">
              <div className="col-span-3 border-r pr-2">
                <ConditionElement
                  italic={
                    this.props.cohortCondition.district_code === null
                      ? true
                      : false
                  }
                  title={"District"}
                  value={
                    this.props.cohortCondition.district_name === null
                      ? "All Districts"
                      : this.props.cohortCondition.district_name
                  }
                />
              </div>
              <div className="col-span-3 border-r pr-2">
                <ConditionElement
                  italic={
                    this.props.cohortCondition.district_code === null
                      ? true
                      : false
                  }
                  title={"Sector"}
                  value={
                    this.props.cohortCondition.sector_name === null
                      ? "All Sectors"
                      : this.props.cohortCondition.sector_name
                  }
                />
              </div>
              <div className="col-span-6">
                <ConditionElement
                  italic={
                    this.props.cohortCondition.district_code === null
                      ? true
                      : false
                  }
                  title={"School"}
                  value={
                    this.props.cohortCondition.school_name === null
                      ? "All Schools"
                      : this.props.cohortCondition.school_name
                  }
                />
              </div>
              <div className="col-span-3 border-r pr-2">
                <ConditionElement
                  italic={
                    this.props.cohortCondition.combination_code === null
                      ? true
                      : false
                  }
                  title={"Combination"}
                  value={
                    this.props.cohortCondition.combination_name === null
                      ? "All"
                      : this.props.cohortCondition.combination_name
                  }
                />
              </div>
              <div className="col-span-3 border-r pr-2">
                <ConditionElement
                  italic={
                    this.props.cohortCondition.grade_name === null
                      ? true
                      : false
                  }
                  title={"Grade"}
                  value={
                    this.props.cohortCondition.grade_name === null
                      ? "All"
                      : this.props.cohortCondition.grade_name
                  }
                />
              </div>
              <div className="col-span-6">
                <ConditionElement
                  italic={
                    this.props.cohortCondition.course_name === null
                      ? true
                      : false
                  }
                  title={"Course"}
                  value={
                    this.props.cohortCondition.course_name === null
                      ? "All"
                      : this.props.cohortCondition.course_name
                  }
                />
              </div>
            </div>
          </div>
        </div>
        {this.condition_assigned_trainees() ===
          parseInt(this.props.cohortCondition.capacity) &&
          this.state.selectedTrainees.length === 0 && (
            <div className="py-2">
              <Alert
                alertType={AlertType.WARNING}
                close={() => {}}
                title="Warning"
                description="Your limit has been reached"
              />
            </div>
          )}
        <div className="pt-4">
          <div className="flex flow-row items-center justify-between gap-2">
            <div className="w-full">
              <SearchInput
                searchData={this.state.searchData}
                onChange={(value: string) =>
                  this.setState({ searchData: value })
                }
              />
            </div>
            <div className="w-full flex flex-row items-center justify-end gap-2">
              <div className="bg-primary-50 text-primary-900 text-sm rounded-lg px-3 py-1 pr-1 flex items-center justify-center gap-3">
                <span>Capacity</span>
                <span className="p-1 rounded-md bg-white text-sm font-bold truncate">
                  {commaFy(this.condition_assigned_trainees())}{" "}
                  <span className="font-normal">of</span>{" "}
                  {commaFy(parseInt(this.props.cohortCondition.capacity))}
                </span>
              </div>
              {this.state.trainees !== null &&
                this.FilteredData().length > 0 && (
                  <div className="flex flex-row items-center justify-end gap-2">
                    {this.state.selectedTrainees.length <
                      this.FilteredData().length &&
                    this.condition_assigned_trainees() <
                      parseInt(this.props.cohortCondition.capacity) ? (
                      <div
                        onClick={() => this.SelectedAll()}
                        className="flex flex-row items-center justify-center gap-2 cursor-pointer group"
                      >
                        <span className="truncate text-xs font-bold">
                          Select all
                        </span>
                        <div>
                          <ImCheckboxUnchecked className="text-2xl text-gray-500 group-hover:text-accent-800" />
                        </div>
                      </div>
                    ) : (
                      <div
                        onClick={() => this.setState({ selectedTrainees: [] })}
                        className="flex flex-row items-center justify-center gap-2 cursor-pointer group"
                      >
                        <span className="truncate text-sm font-bold">
                          Reset all
                        </span>
                        <div>
                          <BsCheckSquareFill className="text-2xl text-primary-700 animate__animated animate__bounceIn" />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              {this.props.training.status === TrainingStatus.Pending ||
              this.props.training.status === TrainingStatus.Ongoing ? (
                <div
                  className={`${
                    this.state.selectedTrainees.length === 0
                      ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                      : "bg-green-600 hover:bg-green-700 cursor-pointer"
                  } px-5 py-2 text-white rounded-md w-max flex flex-row items-center justify-center gap-2 font-semibold`}
                  onClick={() => {
                    this.AssignTraineesToTraining();
                  }}
                >
                  <span>Assign</span>
                  {this.state.selectedTrainees.length > 0 && (
                    <div
                      className={`bg-white rounded-full px-2 py-0 text-green-600 animate__animated animate__bounceIn animate__faster`}
                    >
                      {commaFy(this.state.selectedTrainees.length)}
                    </div>
                  )}
                  <span>Trainees</span>
                </div>
              ) : (
                <div className="px-3 py-2 text-center text-sm text-red-700 font-light bg-red-50 cursor-not-allowed">
                  Wait for the approval
                </div>
              )}
              <ExportToExcel
                fileData={this.FilteredData()
                  .sort(function (a, b) {
                    if (a.school_name < b.school_name) {
                      return -1;
                    }
                    if (a.school_name > b.school_name) {
                      return 1;
                    }
                    return 0;
                  })
                  .map((item, i) => ({
                    No: i + 1,
                    "Staff Code": item.staff_code ?? item.teacher_code,
                    "Full Name": item.full_name,
                    NID: item.nid,
                    "Martial Status": item.marital_status,
                    Gender: item.sex,
                    "Date of Birth": item.dob,
                    "Phone Number": item.phone_numbers,
                    "District Code": this.getDistrictByCode(item.district_code)
                      ?.district_name,
                    "Sector Code": this.getSectorByCode(item.sector_code ?? "")
                      ?.sector_name,
                    "School Code": item.school_code,
                    "School Name": item.school_name,
                    "Combination Name": item.combination_name,
                    "Grade Name": item.grade_name,
                    Courses: item.course_name,
                  }))}
                fileName={"Assigned Trainees"}
                btnName="Download Excel"
                className="text-sm truncate flex flex-row items-center justify-center gap-2 bg-white text-green-600 border border-green-600 hover:border-white hover:bg-green-600 hover:text-white cursor-pointer px-4 py-2 pl-2 rounded-md"
              />
            </div>
          </div>
          {this.state.error !== "" && (
            <div className="py-2">
              <Alert
                alertType={AlertType.DANGER}
                title={this.state.error}
                close={() => this.setState({ error: "", success: "" })}
              />
            </div>
          )}
          {this.state.success !== "" && (
            <div className="py-2">
              <Alert
                alertType={AlertType.SUCCESS}
                title={this.state.success}
                close={() => this.setState({ error: "", success: "" })}
              />
            </div>
          )}
          <div className="w-full overflow-x-auto pt-2">
            {this.state.loading === true || this.state.trainees === null ? (
              <LoaderComponent />
            ) : this.state.trainees.length === 0 ? (
              <NoResultFound title="No Result Found!" />
            ) : this.FilteredData().length === 0 ? (
              <NoResultFound />
            ) : (
              <table className="w-full text-xs text-left">
                <thead>
                  <tr>
                    <th className="border p-2 text-center">#</th>
                    <th className="border p-2 text-center"></th>
                    <th className="border p-2 truncate">Staff Code</th>
                    <th className="border p-2 truncate">Full Names</th>
                    <th className="border p-2 truncate">NID</th>
                    <th className="border p-2 truncate">Gender</th>
                    <th className="border p-2 truncate">Martial Status</th>
                    <th className="border p-2 truncate">Date of Birth</th>
                    <th className="border p-2 truncate">Phone Number</th>
                    <th className="border p-2 truncate">District</th>
                    <th className="border p-2 truncate">Sector</th>
                    <th className="border p-2 truncate w-1">School Code</th>
                    <th className="border p-2 truncate">School Name</th>
                    <th className="border p-2 truncate">Subject</th>
                    <th className="border p-2 truncate">Grade</th>
                    <th className="border p-2 truncate">Combination</th>
                  </tr>
                </thead>
                <tbody>
                  {this.FilteredData()
                    .sort(function (a, b) {
                      if (a.school_name < b.school_name) {
                        return -1;
                      }
                      if (a.school_name > b.school_name) {
                        return 1;
                      }
                      return 0;
                    })
                    .map((item, i) => (
                      <tr
                        key={i + 1}
                        className="group hover:text-accent-900 hover:bg-accent-200 cursor-pointer"
                        onClick={() => {
                          const check_data = this.state.selectedTrainees.find(
                            (itm) => itm.user_id === item.user_id
                          );
                          if (
                            this.condition_assigned_trainees() <
                              parseInt(this.props.cohortCondition.capacity) ||
                            check_data !== undefined
                          ) {
                            if (check_data === undefined) {
                              this.setState({
                                selectedTrainees: [
                                  ...this.state.selectedTrainees,
                                  item,
                                ],
                              });
                            } else {
                              this.setState({
                                selectedTrainees:
                                  this.state.selectedTrainees.filter(
                                    (itm) => itm.user_id !== item.user_id
                                  ),
                              });
                            }
                          } else {
                            this.setState({
                              error: "You have reached the limit!",
                            });
                          }
                        }}
                      >
                        <td className="border p-2 text-center w-1">
                          {commaFy(i + 1)}
                        </td>
                        <td className="border p-1 text-center w-1">
                          {this.state.selectedTrainees.find(
                            (itm) => itm.user_id === item.user_id
                          ) === undefined ? (
                            <ImCheckboxUnchecked className="text-2xl text-gray-300 group-hover:text-accent-900" />
                          ) : (
                            <ImCheckboxChecked className="text-2xl text-green-600 group-hover:text-green-700 animate__animated animate__bounceIn animate__faster" />
                          )}
                        </td>
                        <td className="border p-2 w-1">
                          {item.staff_code ?? item.teacher_code}
                        </td>
                        <td className="border p-2 truncate">
                          {item.full_name}
                        </td>
                        <td className="border p-2 truncate">{item.nid}</td>
                        <td className="border p-2 truncate">{item.sex}</td>
                        <td className="border p-2 truncate">
                          {item.marital_status}
                        </td>
                        <td className="border p-2 truncate">{item.dob}</td>
                        <td className="border p-2 truncate">
                          {item.phone_numbers}
                        </td>
                        <td className="border p-2">
                          {
                            this.getDistrictByCode(item.district_code)
                              ?.district_name
                          }
                        </td>
                        <td className="border p-2">
                          {
                            this.getSectorByCode(item.sector_code ?? "")
                              ?.sector_name
                          }
                        </td>
                        <td className="border p-2">{item.school_code}</td>
                        <td className="border p-2 truncate w-1">
                          {item.school_name}
                        </td>
                        <td className="border p-2 truncate w-1">
                          {item.course_name}
                        </td>
                        <td className="border p-2 truncate w-1">
                          {item.grade_name}
                        </td>
                        <td className="border p-2 truncate w-1">
                          {item.combination_name}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    );
  }
}
