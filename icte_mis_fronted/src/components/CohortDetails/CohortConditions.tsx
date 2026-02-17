import React, { Component } from "react";
import { connect } from "react-redux";
import { StoreState } from "../../reducers";
import {
  AssignTraineesDataInterface,
  Auth,
  CohortConditionData,
  CohortConditionsInterface,
  CohortInterface,
  FC_AssignTraineesToTrainingCohort,
  FC_GetRoles,
  FC_GetSchoolHierarchy,
  FC_GetSchoolsByCondition,
  FC_SubmitTrainingCohortCondition,
  GetSchoolConditionData,
  SchoolInterface,
  System,
  TraineeInterface,
} from "../../actions";
import { NoResultFound } from "../Fragments/NoResultFound";
import { FaChalkboardTeacher } from "react-icons/fa";
import LoaderComponent from "../Loading/LoaderComponent";
import { commaFy } from "../../utils/functions";
import { TrainingInterface } from "../TrainingItem/TrainingItem";
import { TrainingStatus } from "../../containers/TrainingsList/TrainingsList";
import { UserAccessList, isAccessAuthorized } from "../../config/userAccess";
import { CreateCohortCondition } from "../CreateCohortCondition/CreateCohortCondition";
import { BsCheck, BsShieldCheck } from "react-icons/bs";
import { TraineesListByCondition } from "./TraineesListByCondition";

export const ConditionElement = (props: {
  title: string;
  value: string;
  italic: boolean;
}): JSX.Element => {
  return (
    <div className="flex flex-row items-center justify-between gap-3 text-sm">
      <div className="flex flex-row items-center gap-2">
        <div>
          <BsCheck className="text-lg text-primary-800" />
        </div>
        <span className="font-light">{props.title}</span>
      </div>
      {props.italic === true ? (
        <span className="italic text-gray-400">{props.value}</span>
      ) : (
        <div className="text-primary-900">{props.value}</div>
      )}
    </div>
  );
};

interface CohortConditionsProps {
  system: System;
  auth: Auth;
  training: TrainingInterface;
  cohort: CohortInterface;
  onGoBack: () => void;
  GetTrainingCohorts: () => void;
  onHideSideNav: (status: boolean) => void;
  FC_GetSchoolHierarchy: (callback: (loading: boolean) => void) => void;
  FC_GetSchoolsByCondition: (
    condition: GetSchoolConditionData,
    callback: (
      loading: boolean,
      res: {
        data: SchoolInterface[];
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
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
  FC_GetRoles: (
    callback: (
      loading: boolean,
      res: {
        type: "SUCCESS" | "ERROR";
        msg: string;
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
  onReload: () => void;
}
interface CohortConditionsState {
  addTrainees: boolean;
  loading: boolean;
  error: string;
  selectedCondition: CohortConditionsInterface | null;
}

class _CohortConditions extends Component<
  CohortConditionsProps,
  CohortConditionsState
> {
  constructor(props: CohortConditionsProps) {
    super(props);
    this.state = {
      addTrainees: false,
      loading: false,
      error: "",
      selectedCondition: null,
    };
  }

  getTotalAvailableTrainees = () => {
    var response: number = 0;
    for (const item of this.props.cohort.cohorts_condition) {
      response += parseInt(item.capacity);
    }
    return response;
  };
  getTotalRequestedTrainees = () => {
    var response: number = 0;
    for (const item of this.props.cohort.cohorts_condition) {
      response += parseInt(item.capacity);
    }
    return response;
  };
  componentDidMount(): void {}

  render() {
    if (this.state.selectedCondition !== null) {
      return (
        <div>
          <TraineesListByCondition
            auth={this.props.auth}
            training={this.props.training}
            cohort={this.props.cohort}
            cohortCondition={this.state.selectedCondition}
            onGoBack={() => {
              this.setState({ selectedCondition: null });
              this.props.onHideSideNav(false);
            }}
            onReload={() => {
              this.setState({ selectedCondition: null });
              this.props.onHideSideNav(false);
              this.props.onReload();
            }}
            FC_SubmitTrainingCohortCondition={
              this.props.FC_SubmitTrainingCohortCondition
            }
            FC_AssignTraineesToTrainingCohort={
              this.props.FC_AssignTraineesToTrainingCohort
            }
          />
        </div>
      );
    }
    return (
      <div className="pt-3 px-2">
        {this.state.loading === true &&
          this.props.cohort.cohorts_condition === null && <LoaderComponent />}
        <div className="flex flex-row items-center justify-between gap-2">
          {this.state.addTrainees === false && (
            <div className="pt-2">
              <div className="flex flex-row items-center gap-2">
                <div className="font-bold text-sm">
                  List of cohort conditions
                </div>
                <div className="px-2 rounded-md bg-primary-50 text-primary-800 text-xs font-normal">
                  <span className="text-xs">Total: </span>{" "}
                  {commaFy(this.props.cohort.cohorts_condition.length)}
                </div>
              </div>
              {/* <div className="text-xs text-gray-500">
                List of conditions to be considered during selection
              </div> */}
            </div>
          )}

          {this.props.cohort.cohorts_condition.length === 0 ||
          this.state.loading === true ? (
            <div></div>
          ) : (
            this.props.cohort.cohorts_condition.length > 0 &&
            this.state.addTrainees === false &&
            this.props.training.status !== TrainingStatus.Rejected &&
            isAccessAuthorized(
              this.props.auth,
              UserAccessList.EDIT_TRAINING
            ) === true && (
              <div>
                <div
                  onClick={() => {
                    this.setState({ addTrainees: true });
                    this.props.onHideSideNav(true);
                  }}
                  className="bg-primary-700 text-white px-3 py-2 rounded-md font-bold text-sm cursor-pointer hover:bg-primary-800 flex flex-row items-center justify-center gap-2"
                >
                  <div>
                    <FaChalkboardTeacher className="text-xl" />
                  </div>
                  <span>Add condition</span>
                </div>
              </div>
            )
          )}
        </div>
        {this.state.addTrainees === false ? (
          <div className="pt-4">
            {this.props.cohort.cohorts_condition === null ? (
              <LoaderComponent />
            ) : this.props.cohort.cohorts_condition.length === 0 ? (
              <NoResultFound
                title="No conditions available"
                description="Click the following button to assign conditions to the cohort"
                button={
                  <div
                    onClick={() => {
                      this.setState({ addTrainees: true });
                      this.props.onHideSideNav(true);
                    }}
                    className="bg-primary-700 text-white px-3 py-2 rounded-md font-bold text-sm cursor-pointer hover:bg-primary-800 mt-4 flex flex-row items-center justify-center gap-2"
                  >
                    <div>
                      <FaChalkboardTeacher className="text-xl" />
                    </div>
                    <span>Add training condition</span>
                  </div>
                }
              />
            ) : (
              <div>
                {this.props.cohort.cohorts_condition.map((item, i) => (
                  <div
                    key={i + 1}
                    className={`mb-2 rounded-xl p-3 bg-primary-50 hover:bg-primary-100 w-full cursor-pointer`}
                    onClick={() => {
                      this.setState({ selectedCondition: item });
                      this.props.onHideSideNav(true);
                    }}
                    title="Click to view condition results"
                  >
                    <div className="flex flex-row items-center gap-2 h-full w-full">
                      <div
                        className={`bg-white h-full flex flex-col items-center justify-center gap-2 text-center p-6 px-4 rounded-lg`}
                        style={{ minWidth: "200px" }}
                      >
                        <div>
                          <BsShieldCheck className="text-5xl text-primary-700" />
                        </div>
                        <div>
                          <div className="text-xs font-light">Capacity</div>
                          <div className="font-bold text-xl flex items-center justify-center gap-1">
                            <span
                              className={`${
                                parseInt(item.providedTrainees) <
                                parseInt(item.capacity)
                                  ? "text-accent-800"
                                  : ""
                              }`}
                            >
                              {commaFy(parseInt(item.providedTrainees))}
                            </span>{" "}
                            <span className="font-light text-base">of</span>
                            <span>{commaFy(parseInt(item.capacity))}</span>
                          </div>
                        </div>
                      </div>
                      <div className="w-full pl-4">
                        <div className="font-bold mb-1 text-sm flex flex-row items-center gap-2">
                          <div className="flex items-center justify-center h-7 w-7 rounded-full bg-white text-primary-900">
                            {i + 1}
                          </div>
                          <div>Condition Details</div>
                        </div>
                        <div className="pl-2">
                          <ConditionElement
                            title={"District"}
                            value={item.district_name ?? "All districts"}
                            italic={item.district_code === null ? true : false}
                          />
                          <ConditionElement
                            title={"Sector"}
                            value={item.sector_name ?? "All sectors"}
                            italic={item.sector_code === null ? true : false}
                          />
                          <ConditionElement
                            title={"School"}
                            value={item.school_name ?? "All schools"}
                            italic={item.school_code === null ? true : false}
                          />
                          <ConditionElement
                            title={"Combination"}
                            value={item.combination_name ?? "All combinations"}
                            italic={
                              item.combination_code === null ? true : false
                            }
                          />
                          <ConditionElement
                            title={"Grade & Level"}
                            value={item.grade_name ?? "All grades"}
                            italic={item.grade_code === null ? true : false}
                          />
                          <ConditionElement
                            title={"Subject"}
                            value={item.course_name ?? "All subjects"}
                            italic={item.course_name === null ? true : false}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="pt-0">
            {/* <AssignTrainees
              onGoBack={() => this.setState({ addTrainees: false })}
              cohort={this.props.cohort}
              onSubmitted={() => {
                this.setState({ addTrainees: false });
                this.props.GetTrainingCohorts();
              }}
            /> */}
            <CreateCohortCondition
              system={this.props.system}
              selectedCohort={this.props.cohort}
              onSubmitted={() => {
                this.setState({ addTrainees: false });
                this.props.GetTrainingCohorts();
                this.props.onHideSideNav(false);
              }}
              onGoBack={() => {
                this.setState({ addTrainees: false });
                this.props.onHideSideNav(false);
              }}
              FC_GetSchoolHierarchy={this.props.FC_GetSchoolHierarchy}
              FC_GetSchoolsByCondition={this.props.FC_GetSchoolsByCondition}
              FC_SubmitTrainingCohortCondition={
                this.props.FC_SubmitTrainingCohortCondition
              }
              FC_GetRoles={this.props.FC_GetRoles}
            />
          </div>
        )}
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

export const CohortConditions = connect(mapStateToProps, {
  FC_GetSchoolHierarchy,
  FC_GetSchoolsByCondition,
  FC_SubmitTrainingCohortCondition,
  FC_GetRoles,
  FC_AssignTraineesToTrainingCohort,
})(_CohortConditions);
