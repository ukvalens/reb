import React, { Component } from "react";
import Input from "../../Fragments/Input";
import {
  CoPReportInterface,
  CohortInterface,
  FC_CreateCopReportDetails,
} from "../../../actions";
import { MdAdd } from "react-icons/md";
import Alert, { AlertType } from "../../Alert/Alert";
import Select from "../../Fragments/Select";

interface CreateCoPReportDetailsProps {
  cop_report: CoPReportInterface;
  onSuccess: () => void;
  cohorts: CohortInterface[];
}
interface CreateCoPReportDetailsState {
  cop_report_title: string;
  start_date: string;
  end_date: string;
  error: {
    target:
      | "main"
      | "cop_report_title"
      | "start_date"
      | "end_date"
      | "cohortId";
    msg: string;
  } | null;
  success: string;
  loading: boolean;
  selectedCohort: CohortInterface | null;
}

export class CreateCoPReportDetails extends Component<
  CreateCoPReportDetailsProps,
  CreateCoPReportDetailsState
> {
  constructor(props: CreateCoPReportDetailsProps) {
    super(props);
    this.state = {
      cop_report_title: "",
      start_date: "",
      end_date: "",
      error: null,
      success: "",
      loading: false,
      selectedCohort: null,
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
    if (this.state.selectedCohort === null) {
      return this.setState({
        error: {
          target: "cohortId",
          msg: "Please select cohort",
        },
      });
    }
    if (this.state.start_date === "") {
      return this.setState({
        error: {
          target: "start_date",
          msg: "Please this field is required",
        },
      });
    }
    if (this.state.end_date === "") {
      return this.setState({
        error: {
          target: "end_date",
          msg: "Please this field is required",
        },
      });
    }
    this.setState({ loading: true });
    this.state.selectedCohort !== null &&
      FC_CreateCopReportDetails(
        {
          cop_report_details_title: this.state.cop_report_title,
          cop_report_id: this.props.cop_report.cop_report_id,
          end_date: this.state.end_date,
          start_date: this.state.start_date,
          cohortId: this.state.selectedCohort.cohortId,
          trainingId: this.state.selectedCohort.trainingId,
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
      <div className="-mt-7">
        {console.log("selected test'l ", this.props.cop_report)}
        <div className="text-xs text-primary-800 mb-4">
          {this.props.cop_report.cop_report_title}
        </div>
        <form onSubmit={this.onSubmitData}>
          <div className="flex flex-row items-center justify-between gap-3"></div>
          <Input
            title={"CoP report details title"}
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
          <Select
            title={"Choose cohort"}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
              const selected = this.props.cohorts.find(
                (itm) => itm.cohortId.toString() === e.target.value
              );
              this.setState({
                selectedCohort: selected ?? null,
              });
            }}
            disabled={this.state.loading}
            value={
              this.state.selectedCohort === null
                ? ""
                : this.state.selectedCohort.cohortId
            }
            error={
              this.state.error?.target === "cohortId"
                ? this.state.error.msg
                : ""
            }
            data={this.props.cohorts.map((item) => ({
              caption: item.cohortName,
              value: item.cohortId,
            }))}
            className="bg-white text-black focus:outline-none focus:border-black font-bold text-sm mb-3"
            onCloseError={() => this.setState({ error: null })}
          />
          <div className="flex flex-row items-center justify-between w-full gap-3">
            <Input
              title={"Start date"}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                this.setState({ start_date: e.target.value })
              }
              disabled={this.state.loading}
              value={this.state.start_date}
              error={
                this.state.error?.target === "start_date"
                  ? this.state.error.msg
                  : ""
              }
              type={"date"}
              className="bg-white focus:outline-none focus:border-black font-bold text-sm mb-3 w-fill"
              onCloseError={() => this.setState({ error: null })}
            />
            <Input
              title={"End date"}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                this.setState({ end_date: e.target.value })
              }
              disabled={this.state.loading}
              value={this.state.end_date}
              error={
                this.state.error?.target === "end_date"
                  ? this.state.error.msg
                  : ""
              }
              type={"date"}
              className="bg-white focus:outline-none focus:border-black font-bold text-sm mb-3 w-fill"
              onCloseError={() => this.setState({ error: null })}
            />
          </div>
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
