import React, { Component } from "react";
import Input from "../../Fragments/Input";
import { FC_CreateCopReportGroup } from "../../../actions";
import { MdAdd } from "react-icons/md";
import Alert, { AlertType } from "../../Alert/Alert";
import { TrainingInterface } from "../../TrainingItem/TrainingItem";

interface CreateCoPReportGroupProps {
  training: TrainingInterface;
  onSuccess: () => void;
}
interface CreateCoPReportGroupState {
  cop_report_title: string;
  error: { target: "main" | "cop_report_title"; msg: string } | null;
  success: string;
  loading: boolean;
}

export class CreateCoPReportGroup extends Component<
  CreateCoPReportGroupProps,
  CreateCoPReportGroupState
> {
  constructor(props: CreateCoPReportGroupProps) {
    super(props);
    this.state = {
      cop_report_title: "",
      error: null,
      success: "",
      loading: false,
    };
  }
  onSubmitData = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (this.state.cop_report_title === "") {
      return this.setState({
        error: {
          target: "cop_report_title",
          msg: "Please this field is required",
        },
      });
    }
    this.setState({ loading: true });
    FC_CreateCopReportGroup(
      {
        trainingId: this.props.training.trainingId,
        cop_report_title: this.state.cop_report_title,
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
          this.setState({ loading: true, error: null });
          setTimeout(() => {
            this.props.onSuccess();
          }, 2000);
        }
        if (res?.type === "ERROR") {
          this.setState({
            error: { target: "main", msg: res.msg },
            success: "",
            loading: false,
          });
        }
      }
    );
  };
  render() {
    return (
      <div className="-mt-5">
        <form onSubmit={this.onSubmitData}>
          <Input
            title={"CoP report title"}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              this.setState({ cop_report_title: e.target.value })
            }
            disabled={this.state.loading}
            value={this.state.cop_report_title}
            error={
              this.state.error?.target === "cop_report_title"
                ? this.state.error.msg
                : ""
            }
            type={"text"}
            className="bg-white focus:outline-none focus:border-black font-bold text-sm mb-3"
            onCloseError={() => this.setState({ error: null })}
          />
          {this.state.error?.target === "main" && (
            <div className="py-2">
              <Alert
                alertType={AlertType.DANGER}
                title={this.state.error.msg}
                close={() => this.setState({ error: null, success: "" })}
              />
            </div>
          )}
          {this.state.success !== "" && (
            <div className="py-2">
              <Alert
                alertType={AlertType.SUCCESS}
                title={this.state.success}
                close={() => this.setState({ error: null, success: "" })}
              />
            </div>
          )}
          <div className="pt-3">
            <button
              type="submit"
              className="flex flex-row items-center justify-center px-3 py-2 rounded-md bg-primary-700 hover:bg-primary-800 text-white gap-2 text-sm"
              disabled={this.state.loading}
            >
              {this.state.loading === true ? (
                <div></div>
              ) : (
                <div>
                  <MdAdd className="text-xl" />
                </div>
              )}
              <div>
                {this.state.loading === false ? (
                  "Create report group"
                ) : (
                  <span className="animate__animated animate__fadeIn animate__infinite">
                    Saving changes...
                  </span>
                )}
              </div>
            </button>
          </div>
        </form>
      </div>
    );
  }
}
