import React, { Component } from "react";
import { connect } from "react-redux";
import { StoreState } from "../../reducers";
import {
  Auth,
  FC_CreateTrainingCategory,
  System,
  TrainingStore,
} from "../../actions";
import BackButton from "../Fragments/BackButton";
import Input from "../Fragments/Input";
import Textarea from "../Fragments/Textarea";
import Alert, { AlertType } from "../Alert/Alert";
import LoaderComponent from "../Loading/LoaderComponent";

interface CreateTrainingCategoryProps {
  auth: Auth;
  system: System;
  training: TrainingStore;
  onGoBack: () => void;
  onCreated: () => void;
}

interface CreateCohortConditionState {
  loading: boolean;
  success: string;
  error: {
    target: "main" | "training_type_name" | "description";
    msg: string;
  } | null;
  training_type_name: string;
  description: string;
}

class _CreateTrainingCategory extends Component<
  CreateTrainingCategoryProps,
  CreateCohortConditionState
> {
  constructor(props: CreateTrainingCategoryProps) {
    super(props);
    this.state = {
      loading: false,
      error: null,
      success: "",
      description: "",
      training_type_name: "",
    };
  }
  CreateTrainingCategory = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Validation

    if (this.state.training_type_name === "") {
      return this.setState({
        error: {
          target: "training_type_name",
          msg: "Please add training category name",
        },
      });
    }
    if (this.state.description === "") {
      return this.setState({
        error: {
          target: "description",
          msg: "Please add training description",
        },
      });
    }

    // Submission of data
    this.setState({ loading: true });
    FC_CreateTrainingCategory(
      {
        description: this.state.description,
        training_type_name: this.state.training_type_name,
      },
      (
        loading: boolean,
        res: {
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ success: res.msg, error: null, loading: true });
          setTimeout(() => {
            this.props.onCreated();
          }, 500);
        }
        if (res?.type === "ERROR") {
          this.setState({
            success: "",
            error: { target: "main", msg: res.msg },
            loading: false,
          });
        }
      }
    );
  };
  render() {
    return (
      <div className="px-4">
        <div className="bg-white rounded-lg animate__animated animate__fadeIn animate__faster">
          <div className="p-2 border-b flex flex-row items-center gap-3">
            <BackButton
              title="Back"
              className="bg-gray-100 hover:bg-accent-200 hover:text-accent-900 rounded-md h-max"
              onClick={() =>
                this.state.loading === false && this.props.onGoBack()
              }
            />
            <div>
              <div className="text-lg font-bold">Create training category</div>
              <div className="text-sm text-gray-500">
                New category of training is registered through this form
              </div>
            </div>
          </div>
          <form onSubmit={this.CreateTrainingCategory} className="pt-6">
            <div className="mb-2">
              <Input
                title={"Training category name"}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  this.setState({
                    training_type_name: e.target.value,
                    error: null,
                  })
                }
                disabled={this.state.loading}
                value={this.state.training_type_name}
                error={
                  this.state.error?.target === "training_type_name"
                    ? this.state.error.msg
                    : ""
                }
                type={"text"}
                className="border-0 border-white font-bold bg-gray-100"
              />
            </div>
            <div className="mb-2">
              <Textarea
                title={"Description"}
                onChange={(e) =>
                  this.setState({
                    description: e.target.value,
                    error: null,
                  })
                }
                disabled={this.state.loading}
                value={this.state.description}
                error={
                  this.state.error?.target === "description"
                    ? this.state.error.msg
                    : ""
                }
                className="border-0 border-white font-bold bg-gray-100"
              />
            </div>
            {this.state.loading === true && (
              <div className="py-2">
                <LoaderComponent />
              </div>
            )}
            {this.state.error?.target === "main" && (
              <div className="py-2">
                <Alert
                  alertType={AlertType.DANGER}
                  title={""}
                  description={this.state.error.msg}
                  close={() => this.setState({ error: null, success: "" })}
                />
              </div>
            )}
            {this.state.success && (
              <div className="py-2">
                <Alert
                  alertType={AlertType.SUCCESS}
                  title={""}
                  description={this.state.success}
                  close={() => this.setState({ error: null, success: "" })}
                />
              </div>
            )}
            {this.state.loading === false && (
              <div className="py-2 flex flex-row items-center justify-end gap-2">
                <div
                  onClick={this.props.onGoBack}
                  className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-md cursor-pointer"
                >
                  Cancel
                </div>
                <button
                  type="submit"
                  className="bg-primary-800 text-white hover:bg-primary-900 px-4 py-2 rounded-md"
                >
                  Add category
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    );
  }
}

const mapStateToProps = ({
  auth,
  system,
  training,
}: StoreState): {
  auth: Auth;
  system: System;
  training: TrainingStore;
} => {
  return {
    auth,
    system,
    training,
  };
};

export const CreateTrainingCategory = connect(
  mapStateToProps,
  {}
)(_CreateTrainingCategory);
