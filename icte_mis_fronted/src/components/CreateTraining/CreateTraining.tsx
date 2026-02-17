import React, { Component } from "react";
import { StoreState } from "../../reducers";
import {
  Auth,
  CreateTrainingDataInterface,
  FC_CreateTraining,
  FC_GetAllTrainingCategories,
  FC_GetAllTrainingProviders,
  System,
  TrainingCategory,
  TrainingStore,
} from "../../actions";
import { connect } from "react-redux";
import { TrainingOfferModeInterface } from "../TrainingItem/TrainingItem";
import BackButton from "../Fragments/BackButton";
import Input from "../Fragments/Input";
import Textarea from "../Fragments/Textarea";
import Select from "../Fragments/Select";
import { MdAdd } from "react-icons/md";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { BsArrowLeft, BsCheckCircleFill } from "react-icons/bs";
import Alert, { AlertType } from "../Alert/Alert";
import SearchInput from "../Fragments/SearchInput";
import LoaderComponent from "../Loading/LoaderComponent";
import { ImRadioUnchecked } from "react-icons/im";
import { CreateTrainingCategory } from "../CreateTrainingCategory/CreateTrainingCategory";

interface CreateTrainingProps {
  auth: Auth;
  system: System;
  training: TrainingStore;
  FC_CreateTraining: (
    data: CreateTrainingDataInterface,
    callback: (
      loading: boolean,
      res: {
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
  onGoBack: () => void;
  onCreatedTraining: () => void;
  FC_GetAllTrainingProviders: (
    callback: (
      loading: boolean,
      res: {
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
  FC_GetAllTrainingCategories: (
    callback: (
      loading: boolean,
      res: {
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
}

interface CreateTrainingState {
  trainingName: string;
  trainingDescription: string;
  trainingProviderId: string;
  startDate: string;
  endDate: string;
  offerMode: TrainingOfferModeInterface;
  loading: boolean;
  success: string;
  error: {
    target:
      | "main"
      | "trainingName"
      | "trainingDescription"
      | "trainingProviderId"
      | "startDate"
      | "endDate";
    msg: string;
  } | null;
  loadingData: boolean;
  openSelectTrainingCategory: boolean;
  selectedTrainingCategory: TrainingCategory | null;
  createTrainingCategory: boolean;
}

class _CreateTraining extends Component<
  CreateTrainingProps,
  CreateTrainingState
> {
  constructor(props: CreateTrainingProps) {
    super(props);
    this.state = {
      offerMode: TrainingOfferModeInterface.Offline,
      trainingName: "",
      trainingDescription: "",
      trainingProviderId:
        this.props.auth.user !== null &&
        this.props.auth.user.trainingProvider !== undefined &&
        this.props.auth.user.trainingProvider !== null
          ? this.props.auth.user.trainingProvider.trainingProviderId
          : "",
      startDate: "",
      endDate: "",
      success: "",
      error: null,
      loading: false,
      loadingData: false,
      openSelectTrainingCategory: true,
      selectedTrainingCategory: null,
      createTrainingCategory: false,
    };
  }
  GetTrainingProviders = () => {
    if (this.props.training.trainingProviders === null) {
      this.setState({ loadingData: true });
      this.props.FC_GetAllTrainingProviders(
        (
          loading: boolean,
          res: { msg: string; type: "SUCCESS" | "ERROR" } | null
        ) => {
          this.setState({ loadingData: loading });
        }
      );
    }
  };
  GetTrainingCategories = () => {
    this.setState({ loadingData: true });
    this.props.FC_GetAllTrainingCategories(
      (
        loading: boolean,
        res: { msg: string; type: "SUCCESS" | "ERROR" } | null
      ) => {
        this.setState({ loadingData: loading });
      }
    );
  };
  onSubmitTraining = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Validation
    if (this.state.selectedTrainingCategory === null) {
      return this.setState({
        error: {
          target: "main",
          msg: "Please select training category",
        },
      });
    }
    if (this.state.trainingName === "") {
      return this.setState({
        error: {
          target: "trainingName",
          msg: "Please fill training title",
        },
      });
    }
    if (this.state.trainingDescription === "") {
      return this.setState({
        error: {
          target: "trainingDescription",
          msg: "Please fill training description",
        },
      });
    }
    if (this.state.startDate === "") {
      return this.setState({
        error: {
          target: "startDate",
          msg: "Please fill training starting date",
        },
      });
    }
    if (this.state.endDate === "") {
      return this.setState({
        error: {
          target: "endDate",
          msg: "Please fill training end date",
        },
      });
    }
    // if (GetDaysFromTwoDates(this.state.endDate, this.state.startDate) < 0) {
    //   return this.setState({
    //     error: {
    //       target: "endDate",
    //       msg: "Please end date should be greater than start date",
    //     },
    //   });
    // }
    if (this.state.trainingProviderId === "") {
      return this.setState({
        error: {
          target: "trainingProviderId",
          msg: "Please select training provider",
        },
      });
    }

    this.props.FC_CreateTraining(
      {
        endDate: this.state.endDate,
        offerMode: this.state.offerMode,
        startDate: this.state.startDate,
        trainingDescription: this.state.trainingDescription,
        trainingName: this.state.trainingName,
        trainingProviderId: this.state.trainingProviderId,
        training_type_id: this.state.selectedTrainingCategory.training_type_id,
      },
      (
        loading: boolean,
        res: { msg: string; type: "SUCCESS" | "ERROR" } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            success: "Training created successfully",
            error: null,
          });
          this.props.onCreatedTraining();
        }
        if (res?.type === "ERROR") {
          this.setState({ error: { target: "main", msg: res.msg } });
        }
      }
    );
  };
  componentDidMount(): void {
    this.GetTrainingProviders();
    if (this.props.training.trainingCategories === null) {
      this.GetTrainingCategories();
    }
  }
  render() {
    if (this.state.createTrainingCategory === true) {
      return (
        <CreateTrainingCategory
          onGoBack={() => this.setState({ createTrainingCategory: false })}
          onCreated={() => {
            this.GetTrainingCategories();
            this.setState({ createTrainingCategory: false });
          }}
        />
      );
    }

    const today = new Date();
    const year = today.getFullYear();
    const lowestDate = `${year - 1}-01-01`;
    const heighestDate = `${year + 3}-12-31`;

    return (
      <div className="">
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
              <div className="text-lg font-bold">Create a new training</div>
            </div>
          </div>
          <div className="pt-1">
            <form onSubmit={this.onSubmitTraining} className="px-4 py-4">
              <div className="grid grid-cols-12 gap-3">
                <div className="col-span-12 relative">
                  <span className="text-sm">Training category</span>
                  <div
                    onClick={() =>
                      this.setState({
                        openSelectTrainingCategory:
                          !this.state.openSelectTrainingCategory,
                      })
                    }
                    className="flex flex-row items-center justify-between cursor-pointer border-2 border-accent-800 hover:border-primary-700 rounded-md px-3 py-2"
                  >
                    {this.state.selectedTrainingCategory === null ? (
                      <span className="text-accent-900">
                        Choose training category
                      </span>
                    ) : (
                      <div className="font-bold flex flex-row items-center gap-2">
                        <div>
                          <BsCheckCircleFill className="text-2xl text-green-600 animate__animated animate__bounceIn" />
                        </div>
                        <span>
                          {
                            this.state.selectedTrainingCategory
                              .training_type_name
                          }
                        </span>
                      </div>
                    )}
                  </div>
                  {this.state.openSelectTrainingCategory === true && (
                    <div
                      className="animate__animated animate__fadeInUp animate__faster absolute left-0 right-0 top-0 bg-white rounded-md p-4 border shadow-xl z-20"
                      style={{ height: "420px" }}
                    >
                      <div className="flex flex-row items-center justify-between gap-2 w-full">
                        <div className="flex flex-row items-center gap-2">
                          <BackButton
                            title="Back"
                            className="bg-accent-200 text-sm hover:bg-accent-400 text-accent-900"
                            onClick={() =>
                              this.setState({
                                openSelectTrainingCategory: false,
                              })
                            }
                          />
                          <div>
                            <div className="font-bold text-lg">
                              Choose a Training Category
                            </div>
                          </div>
                        </div>
                        <div
                          onClick={() =>
                            this.setState({ createTrainingCategory: true })
                          }
                          className="px-4 py-2 text-sm hover:bg-primary-800 hover:text-white rounded-md text-primary-900 cursor-pointer border border-primary-700 hover:border-white flex flex-row items-center justify-center gap-2 pl-2"
                        >
                          <div>
                            <MdAdd className="text-xl" />
                          </div>
                          <span>Add New</span>
                        </div>
                      </div>
                      <div className="py-2">
                        <SearchInput
                          searchData={""}
                          onChange={(value: string) => {}}
                        />
                      </div>
                      <div
                        className="h-full overflow-y-auto px-3 text-sm"
                        style={{ height: "300px" }}
                      >
                        {this.props.training.trainingCategories === null ? (
                          <LoaderComponent />
                        ) : (
                          this.props.training.trainingCategories.map(
                            (item, i) => (
                              <div
                                key={i + 1}
                                onClick={() =>
                                  this.setState({
                                    selectedTrainingCategory:
                                      this.state.selectedTrainingCategory
                                        ?.training_type_id ===
                                      item.training_type_id
                                        ? null
                                        : item,
                                    openSelectTrainingCategory: false,
                                  })
                                }
                                className="flex flex-row items-center gap-2 cursor-pointer group mb-2"
                              >
                                <div>
                                  {this.state.selectedTrainingCategory
                                    ?.training_type_id ===
                                  item.training_type_id ? (
                                    <BsCheckCircleFill className="text-2xl text-green-600 animate__animated animate__bounceIn" />
                                  ) : (
                                    <ImRadioUnchecked className="text-2xl text-gray-400 group-hover:text-accent-800" />
                                  )}
                                </div>
                                <div
                                  className={
                                    this.state.selectedTrainingCategory
                                      ?.training_type_id ===
                                    item.training_type_id
                                      ? "font-bold"
                                      : "text-gray-500 group-hover:text-accent-900"
                                  }
                                >
                                  {item.training_type_name}
                                </div>
                              </div>
                            )
                          )
                        )}
                      </div>
                    </div>
                  )}
                </div>
                <div className="col-span-12">
                  <Input
                    title={"Training title"}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      this.setState({
                        trainingName: e.target.value,
                        error: null,
                      })
                    }
                    disabled={this.state.loading}
                    value={this.state.trainingName}
                    error={
                      this.state.error?.target === "trainingName"
                        ? this.state.error.msg
                        : ""
                    }
                    type={"text"}
                    onCloseError={() => this.setState({ error: null })}
                    className="font-bold bg-gray-100"
                  />
                </div>
                <div className="col-span-12">
                  <Textarea
                    title={"Training description"}
                    onChange={(e) =>
                      this.setState({
                        trainingDescription: e.target.value,
                        error: null,
                      })
                    }
                    disabled={this.state.loading}
                    value={this.state.trainingDescription}
                    error={
                      this.state.error?.target === "trainingDescription"
                        ? this.state.error.msg
                        : ""
                    }
                    onCloseError={() => this.setState({ error: null })}
                    className="font-bold bg-gray-100"
                  />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <Input
                    title={"Training start date"}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      this.setState({
                        startDate: e.target.value,
                        error: null,
                      })
                    }
                    disabled={this.state.loading}
                    value={this.state.startDate}
                    min={lowestDate}
                    max={this.state.endDate || heighestDate}
                    error={
                      this.state.error?.target === "startDate"
                        ? this.state.error.msg
                        : ""
                    }
                    type={"date"}
                    onCloseError={() => this.setState({ error: null })}
                    className="font-bold bg-gray-100"
                  />
                </div>
                <div className="col-span-12 md:col-span-6">
                  <Input
                    title={"Training end date"}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      this.setState({
                        endDate: e.target.value,
                        error: null,
                      })
                    }
                    disabled={this.state.loading}
                    value={this.state.endDate}
                    min={this.state.startDate || lowestDate}
                    max={heighestDate}
                    error={
                      this.state.error?.target === "endDate"
                        ? this.state.error.msg
                        : ""
                    }
                    type={"date"}
                    onCloseError={() => this.setState({ error: null })}
                    className="font-bold bg-gray-100"
                  />
                </div>
                <div className="col-span-12">
                  <Select
                    title={"Training provider"}
                    onChange={(e) =>
                      this.setState({
                        trainingProviderId:
                          this.props.auth.user !== null &&
                          this.props.auth.user.trainingProvider !== undefined &&
                          this.props.auth.user.trainingProvider !== null
                            ? this.props.auth.user.trainingProvider
                                .trainingProviderId
                            : e.target.value,
                        error: null,
                      })
                    }
                    disabled={
                      this.props.auth.user !== null &&
                      this.props.auth.user.trainingProvider !== undefined &&
                      this.props.auth.user.trainingProvider !== null
                        ? true
                        : this.state.loading
                    }
                    value={this.state.trainingProviderId}
                    error={
                      this.state.error?.target === "trainingProviderId"
                        ? this.state.error.msg
                        : ""
                    }
                    data={
                      this.props.training.trainingProviders === null
                        ? []
                        : this.props.training.trainingProviders.map((item) => ({
                            caption: item.trainingProviderName,
                            value: item.trainingProviderId,
                          }))
                    }
                    onCloseError={() => this.setState({ error: null })}
                    className={`font-bold ${
                      this.props.auth.user !== null &&
                      this.props.auth.user.trainingProvider !== undefined &&
                      this.props.auth.user.trainingProvider !== null
                        ? "bg-primary-50 text-primary-800 border-primary-400 z-10"
                        : "bg-gray-100"
                    } w-full`}
                  />
                </div>
                <div className="col-span-12">
                  <Select
                    title={"Training type"}
                    onChange={(e) =>
                      this.setState({
                        offerMode: e.target
                          .value as unknown as TrainingOfferModeInterface,
                        error: null,
                      })
                    }
                    disabled={this.state.loading}
                    value={this.state.offerMode as unknown as string}
                    error={""}
                    data={[
                      {
                        value:
                          TrainingOfferModeInterface.Offline as unknown as string,
                        caption: "Physical training",
                      },
                      {
                        value:
                          TrainingOfferModeInterface.Online as unknown as string,
                        caption: "Online/Remote training",
                      },
                      {
                        value:
                          TrainingOfferModeInterface.Hybrid as unknown as string,
                        caption: "Hybrid (Physical and Online) training",
                      },
                    ]}
                    onCloseError={() => this.setState({ error: null })}
                    className="font-bold bg-gray-100"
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
                {this.state.error?.target === "main" && (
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
                  {this.state.selectedTrainingCategory !== null && (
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
                        <div>Add training</div>
                      ) : (
                        <div className="animate__animated animate__fadeIn animate__infinite animate__fast">
                          Saving training...
                        </div>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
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

export const CreateTraining = connect(mapStateToProps, {
  FC_CreateTraining,
  FC_GetAllTrainingProviders,
  FC_GetAllTrainingCategories,
})(_CreateTraining);
