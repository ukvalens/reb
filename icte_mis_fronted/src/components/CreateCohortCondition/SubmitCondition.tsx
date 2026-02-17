import React, { Component } from "react";
import BackButton from "../Fragments/BackButton";
import {
  CohortConditionData,
  CohortInterface,
  System,
  TraineeInterface,
  UserRoleInterface,
} from "../../actions";
import Input from "../Fragments/Input";
import { commaFy } from "../../utils/functions";
import { MdOutlineSave } from "react-icons/md";
import Alert, { AlertType } from "../Alert/Alert";
import LoaderComponent from "../Loading/LoaderComponent";

interface SubmitConditionProps {
  system: System;
  result_capacity: number; //Result
  submittedCohortCondition: CohortConditionData;
  cohort: CohortInterface;
  onCancel: () => void;
  FC_GetRoles: (
    callback: (
      loading: boolean,
      res: {
        type: "SUCCESS" | "ERROR";
        msg: string;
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
  onSubmitted: () => void;
}
interface SubmitConditionState {
  loading: boolean;
  confirmed_limit: string;
  openSelectRole: boolean;
  error: { target: "main" | "confirmed_limit"; msg: string } | null;
  selectedRole: UserRoleInterface | null;
  loadingSaving: boolean;
  success: string;
}

export class SubmitCondition extends Component<
  SubmitConditionProps,
  SubmitConditionState
> {
  constructor(props: SubmitConditionProps) {
    super(props);
    this.state = {
      loading: false,
      confirmed_limit: this.props.result_capacity.toString(),
      openSelectRole: false,
      error: null,
      selectedRole: {
        access: [],
        role: "",
        role_id: this.props.submittedCohortCondition.approval_role_id,
      },
      loadingSaving: false,
      success: "",
    };
  }
  GetRoles = () => {
    if (this.props.system.roles === null) {
      this.setState({ loading: true });
      this.props.FC_GetRoles(
        (
          loading: boolean,
          res: { type: "SUCCESS" | "ERROR"; msg: string } | null
        ) =>
          this.setState({
            loading: loading,
            error:
              res?.type === "ERROR" ? { target: "main", msg: res.msg } : null,
          })
      );
    }
  };
  SubmitCohortCondition = () => {
    if (this.state.confirmed_limit === "") {
      return this.setState({
        error: { target: "confirmed_limit", msg: "Please type trainees limit" },
      });
    }

    if (isNaN(parseInt(this.state.confirmed_limit))) {
      return this.setState({
        error: { target: "confirmed_limit", msg: "This should be numeric" },
      });
    }

    if (parseInt(this.state.confirmed_limit) > this.props.result_capacity) {
      return this.setState({
        error: {
          target: "confirmed_limit",
          msg:
            "Should not be greater than " + commaFy(this.props.result_capacity),
        },
      });
    }

    if (this.state.selectedRole === null) {
      return this.setState({
        error: { target: "main", msg: "Please choose role" },
      });
    }
    this.setState({ loadingSaving: true });
    this.props.FC_SubmitTrainingCohortCondition(
      {
        approval_role_id: this.state.selectedRole.role_id,
        capacity: parseInt(this.state.confirmed_limit),
        cohortId: this.props.cohort.cohortId,
        combination_code: this.props.submittedCohortCondition.combination_code,
        comfirmed: 1,
        course_name: this.props.submittedCohortCondition.course_name,
        district_code: this.props.submittedCohortCondition.district_code,
        grade_code: this.props.submittedCohortCondition.grade_code,
        provincecode: this.props.submittedCohortCondition.provincecode,
        school_code: this.props.submittedCohortCondition.school_code,
        sector_code: this.props.submittedCohortCondition.sector_code,
        combination_name: this.props.submittedCohortCondition.combination_name,
        district_name: this.props.submittedCohortCondition.district_name,
        grade_name: this.props.submittedCohortCondition.grade_name,
        provincename: this.props.submittedCohortCondition.provincename,
        school_name: this.props.submittedCohortCondition.school_name,
        sector_name: this.props.submittedCohortCondition.sector_name,
      },
      (
        loading: boolean,
        res: {
          data: TraineeInterface[];
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loadingSaving: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            loadingSaving: true,
            success: "Condition Submitted Successfully",
            error: null,
          });
          setTimeout(() => {
            this.props.onSubmitted();
          }, 500);
        }
        if (res?.type === "ERROR") {
          this.setState({
            loadingSaving: false,
            error: { target: "main", msg: res.msg },
            success: "",
          });
        }
      }
    );
  };
  componentDidMount(): void {
    this.GetRoles();
  }
  render() {
    return (
      <div className="bg-primary-50 rounded-lg p-4 h-full animate__animated animate__fadeInUp animate__faster">
        {this.state.loadingSaving === true ? (
          <div className="p-3">
            <LoaderComponent />
          </div>
        ) : (
          <>
            <div className="flex flex-row items-center gap-2">
              <BackButton
                title="Cancel"
                className="bg-white text-black border border-accent-800 hover:text-accent-900 rounded-md text-sm"
                onClick={this.props.onCancel}
              />
              <div>
                <div className="text-base font-bold">Submit Condition</div>
                <div className="text-xs text-gray-500">
                  This condition will be used to select training candidate
                </div>
              </div>
            </div>
            <div className="pt-8">
              <div className="rounded-md bg-white px-3 py-2 w-full mb-4">
                <div className="text-xs">Trainees capacity</div>
                <div className="font-bold text-2xl">
                  {commaFy(this.props.result_capacity)}
                </div>
              </div>
              <div className="w-full">
                <Input
                  title={"Confirm trainees number"}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    this.setState({
                      confirmed_limit: e.target.value,
                      error: null,
                      success: "",
                    })
                  }
                  disabled={this.state.loading}
                  value={this.state.confirmed_limit}
                  error={
                    this.state.error?.target === "confirmed_limit"
                      ? this.state.error.msg
                      : ""
                  }
                  type={"text"}
                  className="w-full bg-white border-primary-700 font-bold rounded-md text-primary-900"
                />
              </div>
            </div>
            {/* <div className="pt-3">
              <div className="text-sm">Who will select trainees?</div>
              <div
                onClick={() => this.setState({ openSelectRole: true })}
                className="bg-white border border-accent-900 px-3 py-2 cursor-pointer rounded-md"
              >
                <div className="flex flex-row items-center justify-between w-full gap-2">
                  {this.state.selectedRole === null ? (
                    <div className="font-bold text-sm">Choose Role</div>
                  ) : (
                    <div className="text-sm text-accent-900">
                      {this.state.selectedRole.role}
                    </div>
                  )}
                  <div>
                    <IoIosArrowDown className="text-xl" />
                  </div>
                </div>
              </div>
              {this.state.openSelectRole === true && (
                <div className="relative">
                  <div className="absolute left-0 right-0 animate__animated animate__fadeInUp animate__faster pt-2">
                    <SelectCustom
                      loading={this.state.loading}
                      id={"role_id"}
                      title={"role"}
                      close={() => this.setState({ openSelectRole: false })}
                      data={
                        this.props.system.roles === null
                          ? []
                          : this.props.system.roles
                      }
                      click={(data: UserRoleInterface) => {
                        this.setState({
                          selectedRole: data,
                          openSelectRole: false,
                        });
                      }}
                    />
                  </div>
                </div>
              )}
            </div> */}
          </>
        )}
        <div className="pt-4">
          {this.state.error?.target === "main" && (
            <div className="pb-4">
              <Alert
                alertType={AlertType.DANGER}
                title={""}
                description={this.state.error.msg}
                close={() => this.setState({ error: null, success: "" })}
              />
            </div>
          )}
          {this.state.success !== "" && (
            <div className="pb-4">
              <Alert
                alertType={AlertType.SUCCESS}
                title={"Action Done"}
                description={this.state.success}
                close={() => this.setState({ error: null, success: "" })}
              />
            </div>
          )}
          {this.state.loadingSaving === false && (
            <div
              onClick={() => this.SubmitCohortCondition()}
              className="w-max bg-green-600 hover:bg-green-700 text-white text-sm px-4 py-2 rounded-md cursor-pointer flex flex-row items-center justify-center gap-2"
            >
              <div>
                <MdOutlineSave className="text-lg" />
              </div>
              <span className="truncate">Save Condition</span>
            </div>
          )}
        </div>
      </div>
    );
  }
}
