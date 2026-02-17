import React, { Component } from "react";
import { connect } from "react-redux";
import { StoreState } from "../../reducers";
import {
  Auth,
  CreateTrainingCohortDataInterface,
  FC_CreateTrainingCohort,
  System,
} from "../../actions";
import { TrainingInterface } from "../TrainingItem/TrainingItem";
import Input from "../Fragments/Input";
import { BsArrowLeft } from "react-icons/bs";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { MdAdd } from "react-icons/md";
import Alert, { AlertType } from "../Alert/Alert";

interface AddCohortProps {
  selectedTraining: TrainingInterface;
  onGoBack: () => void;
  onCreated: () => void;
  FC_CreateTrainingCohort: (
    data: {
      data: CreateTrainingCohortDataInterface;
      trainingId: string;
    },
    callback: (
      loading: boolean,
      res: {
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
}
interface AddCohortState {
  loading: boolean;
  cohortName: string;
  cohortStart: string;
  cohortEnd: string;
  error: {
    target: "main" | "cohortStart" | "cohortEnd" | "cohortName";
    msg: string;
  } | null;
  success: string;
}

class _AddCohort extends Component<AddCohortProps, AddCohortState> {
  constructor(props: AddCohortProps) {
    super(props);
    this.state = {
      loading: false,
      cohortStart: "",
      cohortEnd: "",
      cohortName: "",
      error: null,
      success: "",
    };
  }
  CreateTraining = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (this.state.cohortName === "") {
      return this.setState({
        error: { target: "cohortName", msg: "Please fill cohort name" },
      });
    }
    if (this.state.cohortStart === "") {
      return this.setState({
        error: { target: "cohortStart", msg: "Please fill starting date" },
      });
    }
    if (this.state.cohortEnd === "") {
      return this.setState({
        error: { target: "cohortEnd", msg: "Please fill closing date" },
      });
    }
    this.setState({ loading: true });
    this.props.FC_CreateTrainingCohort(
      {
        data: {
          cohortName: this.state.cohortName,
          cohortStart: this.state.cohortStart,
          cohortEnd: this.state.cohortEnd,
        },
        trainingId: this.props.selectedTraining.trainingId,
      },
      (
        loading: boolean,
        res: { msg: string; type: "SUCCESS" | "ERROR" } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            success: "Cohort created successfully!",
            error: null,
          });
          this.props.onCreated();
        }
        if (res?.type === "ERROR") {
          this.setState({ error: { target: "main", msg: res.msg } });
        }
      }
    );
  };
  render() {
    return (
      <div>
        <form
          onSubmit={this.CreateTraining}
          className="grid grid-cols-12 gap-3"
        >
          <div className="col-span-12">
            <Input
              title={"Cohort name"}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                this.setState({ cohortName: e.target.value, error: null })
              }
              disabled={this.state.loading}
              value={this.state.cohortName}
              error={
                this.state.error?.target === "cohortName"
                  ? this.state.error.msg
                  : ""
              }
              type={"text"}
              className="bg-gray-100 font-bold"
            />
          </div>
          <div className="col-span-12 md:col-span-6">
            <Input
              title={"Start date"}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                this.setState({ cohortStart: e.target.value, error: null })
              }
              disabled={this.state.loading}
              value={this.state.cohortStart}
              min={this.props.selectedTraining.startDate}
              max={this.state.cohortEnd || this.props.selectedTraining.endDate}
              error={
                this.state.error?.target === "cohortStart"
                  ? this.state.error.msg
                  : ""
              }
              type={"date"}
              className="bg-gray-100 font-bold"
            />
          </div>
          <div className="col-span-12 md:col-span-6">
            <Input
              title={"End date"}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                this.setState({ cohortEnd: e.target.value, error: null })
              }
              disabled={this.state.loading}
              value={this.state.cohortEnd}
              min={this.state.cohortStart || this.props.selectedTraining.startDate}
              max={this.props.selectedTraining.endDate}
              error={
                this.state.error?.target === "cohortEnd"
                  ? this.state.error.msg
                  : ""
              }
              type={"date"}
              className="bg-gray-100 font-bold"
            />
          </div>
          {this.state.success !== "" && (
            <div className="col-span-12">
              <Alert
                title={this.state.success}
                alertType={AlertType.SUCCESS}
                close={() => this.setState({ success: "", error: null })}
              />
            </div>
          )}
          {this.state.error !== null && (
            <div className="col-span-12">
              <Alert
                title={this.state.error.msg}
                alertType={AlertType.DANGER}
                close={() => this.setState({ success: "", error: null })}
              />
            </div>
          )}
          <div className="col-span-12 flex flex-row items-center justify-end gap-2 pt-4">
            <div
              onClick={() =>
                this.state.loading === false && this.props.onGoBack()
              }
              className="bg-gray-100 hover:bg-gray-200 rounded-md px-6 py-2 w-max cursor-pointer text-sm font-bold flex flex-row items-center justify-center gap-2"
            >
              <div>
                <BsArrowLeft className="text-2xl" />
              </div>
              <span>Cancel</span>
            </div>
            <button
              type="submit"
              className="bg-green-600 hover:bg-green-700 font-bold text-white cursor-pointer rounded-md flex items-center justify-center px-8 py-2 pl-3"
            >
              <div>
                {this.state.loading === true ? (
                  <AiOutlineLoading3Quarters className="text-xl animate-spin" />
                ) : (
                  <MdAdd className="text-xl" />
                )}
              </div>
              {this.state.loading === false ? (
                <div>Add cohort</div>
              ) : (
                <div className="animate__animated animate__fadeIn animate__infinite animate__fast">
                  Saving cohort...
                </div>
              )}
            </button>
          </div>
        </form>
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

export const AddCohort = connect(mapStateToProps, { FC_CreateTrainingCohort })(
  _AddCohort
);
