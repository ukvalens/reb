import React, { Component } from "react";
import Modal, { ModalSize, Themes } from "../../components/Modal/Modal";
import BackButton from "../../components/Fragments/BackButton";
import {
  ACTION_TYPE,
  AssetRequestDetailsResponse,
  AssetRequestInterface,
  AssetsRequestDetails,
  Auth,
  Checklist,
  FC_ConfirmAssetRequest,
  FC_GetVisitReport,
  VisitReportInterface,
} from "../../actions";
import { GoChecklist } from "react-icons/go";
import { BsCheck2Circle } from "react-icons/bs";
import { DATE } from "../../utils/functions";
import { ImCheckboxChecked, ImCheckboxUnchecked } from "react-icons/im";
import LoaderComponent from "../../components/Loading/LoaderComponent";
import Alert, { AlertType } from "../../components/Alert/Alert";
import Input from "../../components/Fragments/Input";
import { UserAccessList, isAccessAuthorized } from "../../config/userAccess";
import { NoResultFound } from "../../components/Fragments/NoResultFound";

export enum RequestStatus {
  WAITING = "Waiting",
  PENDING = "Pending",
  APPROVED = "Approved",
}

interface ViewDetailsProps {
  auth: Auth;
  isRequestDetails: boolean;
  selectedVisit: AssetRequestInterface;
  setOpenRequest: () => void;
  onRequestVisit: () => void;
}

interface ViewDetailsState {
  reason: string;
  loading: boolean;
  selectedDistrict: { district_code: string; district_name: string } | null;
  openSelectDistrict: boolean;
  selectedSector: { sector_code: string; sector_name: string } | null;
  openSelectSector: boolean;
  selectedSchool: { school_code: string; school_name: string } | null;
  selected_visit: AssetRequestDetailsResponse | null;
  site_visits: AssetRequestDetailsResponse[];
  openRequest: boolean;
  addVisitReport: boolean;
  checklist: Checklist;
  error: string;
  success: string;
  isReturned: boolean;
}

export class ViewDetails extends Component<ViewDetailsProps, ViewDetailsState> {
  constructor(props: ViewDetailsProps) {
    super(props);
    this.state = {
      reason: "",
      loading: true,
      selectedDistrict: null,
      openSelectDistrict: false,
      selectedSector: null,
      openSelectSector: false,
      selectedSchool: null,
      selected_visit: null,
      site_visits: [],
      openRequest: false,
      addVisitReport: false,
      checklist: this.props.selectedVisit.checklist,
      error: "",
      success: "",
      isReturned: false,
    };
  }

  loadSchoolVisitsReport = () => {
    FC_GetVisitReport(
      (
        loading: boolean,
        res: {
          type: "SUCCESS" | "ERROR";
          msg: string;
          data: VisitReportInterface[];
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          const siteVisits =
            res.data.find(
              (itm) =>
                itm.assets_request_id ===
                this.props.selectedVisit.assets_request_id
            )?.assets_request_details || [];

          this.setState({
            site_visits: siteVisits.sort(
              (a, b) =>
                new Date(b.created_at).getTime() -
                new Date(a.created_at).getTime()
            ),
            selected_visit: siteVisits.length === 0 ? null : siteVisits[0],
          });
        }
        if (res?.type === "ERROR") {
          this.setState({ loading: false });
        }
      }
    );
  };

  componentDidMount() {
    this.loadSchoolVisitsReport();
  }

  handleCheck = (key: string, value: boolean) => {
    this.setState({
      checklist: { ...this.state.checklist, [key]: value },
    });
  };

  handleSubmit = (action_done: ACTION_TYPE, return_date: string | null) => {
    if (!this.state.checklist) return;

    const data: AssetsRequestDetails = {
      assets_request_details_id:
        this.props.selectedVisit.assets_request_details_id,
      assets_request_id: this.props.selectedVisit.assets_request_id,
      action_done: action_done,
      approved_checklist: this.state.checklist,
      reason: this.state.reason,
      return_time: return_date,
    };
    this.setState({ loading: true });
    FC_ConfirmAssetRequest(data, (loading, res) => {
      this.setState({ loading });
      if (res?.type === "SUCCESS") {
        this.setState({
          // addVisitReport: false,
          // openRequest: false,
          error: "",
          success: "Report submitted successfully!",
          loading: false,
        });
        setTimeout(() => {
          this.props.setOpenRequest();
        }, 3000);
      }
      if (res?.type === "ERROR") {
        this.setState({ error: res.msg, success: "", loading: false });
      }
    });
  };

  render() {
    return (
      <Modal
        backDrop={true}
        theme={Themes.default}
        close={() => this.props.setOpenRequest()}
        backDropClose={true}
        widthSizeClass={ModalSize.extraExtraLarge}
        displayClose={false}
        padding={{
          title: undefined,
          body: undefined,
          footer: undefined,
        }}
      >
        <div className="flex flex-col gap-4 w-full">
          <div className="flex flex-col justify-between items-start gap-2 text-lg w-full border-b-0 p-4 pb-2">
            <div className="flex items-center gap-2 w-full border-b border-gray-200 pb-3">
              <BackButton
                onClick={() => this.props.setOpenRequest()}
                title="Back"
                className="bg-primary-50 hover:bg-primary-100 text-primary-800 text-sm font-normal rounded-md"
              />
              <div className="text-2xl font-bold">
                {this.props.isRequestDetails === true
                  ? "Assets Request"
                  : "Visit Reports"}{" "}
                Details
              </div>
            </div>
            <div className="flex gap-2">
              <div className="text-left text-sm font-normal">
                <h3 className="text-base font-bold uppercase mb-1 text-primary-800">
                  School: {this.props.selectedVisit.school_name}
                </h3>
                <p>
                  <span className="text-sm font-light text-gray-400">
                    School code:{" "}
                  </span>
                  {this.props.selectedVisit.school_code}
                </p>
                <p>
                  <span className="text-sm font-light text-gray-400">
                    Request date:{" "}
                  </span>
                  {DATE(this.props.selectedVisit.create_at)}
                </p>
              </div>
            </div>
          </div>
          <>
            <div className="w-full flex gap-2 bg-gray-100 p-4 h-full">
              <div
                className={`bg-gray-100 rounded-md h-full ${
                  this.state.selected_visit === null &&
                  this.state.addVisitReport === false
                    ? "w-full"
                    : "w-1/3"
                } flex flex-col`}
              >
                <div className="bg-white rounded-md p-3 gap-3 w-full">
                  <div className="font-bold border-b pb-3 mb-3">
                    Visit Reports
                  </div>
                  {this.state.site_visits.length === 0 ? (
                    <div>
                      <NoResultFound
                        title="No visits Available"
                        description="There are no visits requests found!"
                      />
                    </div>
                  ) : (
                    this.state.site_visits.map((visit, i) => (
                      <div
                        key={i + 1}
                        className={`flex flex-row items-center justify-between gap-2 text-xs cursor-pointer ${
                          this.state.selected_visit
                            ?.assets_request_details_id ===
                          visit.assets_request_details_id
                            ? visit.action_done === ACTION_TYPE.APPROVED
                              ? "bg-green-500 text-white"
                              : "bg-accent-200 text-accent-900"
                            : `rounded-md ${
                                visit.action_done === ACTION_TYPE.APPROVED
                                  ? "bg-green-50 text-green-600 hover:bg-green-500 hover:text-white"
                                  : "bg-gray-100 hover:bg-accent-200 hover:text-accent-900"
                              } `
                        } animate__animated animate__bounceIn animate__faster p-3 rounded-md hover:rounded-full pl-3 mb-2`}
                        onClick={() => {
                          this.setState({
                            selected_visit: visit,
                            addVisitReport: false,
                          });
                        }}
                      >
                        <div>{DATE(visit.visited_date, "DD/MM/YYYY")}</div>
                        <div
                          className={`${
                            this.state.selected_visit
                              ?.assets_request_details_id ===
                            visit.assets_request_details_id
                              ? "bg-white text-black"
                              : visit.action_done === ACTION_TYPE.APPROVED
                              ? "bg-green-500 text-white"
                              : "bg-white"
                          } px-2 rounded-full`}
                        >
                          {visit.action_done === ACTION_TYPE.RETURNED &&
                          visit.return_time !== null
                            ? `RETURN ON ${DATE(
                                visit.return_time,
                                "DD/MM/YYYY"
                              )}`
                            : visit.action_done}
                        </div>
                      </div>
                    ))
                  )}
                  {this.state.site_visits &&
                  this.props.isRequestDetails === false
                    ? isAccessAuthorized(
                        this.props.auth,
                        UserAccessList.ADD_VISIT_REPORT
                      ) === true && (
                        //   !this.state.site_visits.some(
                        //     (visit) => visit.action_done === ACTION_TYPE.APPROVED
                        //   ) &&
                        <button
                          type="button"
                          onClick={() =>
                            this.setState({ addVisitReport: true })
                          }
                          className="mt-2 bg-white border border-accent-800 hover:bg-primary-800 hover:text-white hover:border-white rounded-md px-5 py-2 w-max text-black cursor-pointer truncate"
                        >
                          Add the visit report
                        </button>
                      )
                    : this.state.site_visits.find(
                        (itm) =>
                          itm.action_done === ACTION_TYPE.APPROVED ||
                          itm.action_done === ACTION_TYPE.REJECTED
                      ) === undefined &&
                      isAccessAuthorized(
                        this.props.auth,
                        UserAccessList.SUBMIT_VISIT_REQUEST
                      ) === true && (
                        <button
                          type="button"
                          onClick={() => this.props.onRequestVisit()}
                          className="mt-2 bg-white border border-accent-800 hover:bg-primary-800 hover:text-white hover:border-white rounded-md px-5 py-2 w-max text-black cursor-pointer truncate"
                        >
                          Request for a visit
                        </button>
                      )}
                </div>
              </div>
              <div
                className={`bg-gray-100 rounded-md h-auto ${
                  this.state.selected_visit === null &&
                  this.state.addVisitReport === false
                    ? "hidden"
                    : "w-2/3"
                } flex flex-col gap-2 overflow-hidden`}
              >
                {this.state.loading === true ? (
                  <div className="-mt-2 bg-gray-50 rounded-lg p-3">
                    <LoaderComponent />
                  </div>
                ) : this.state.addVisitReport &&
                  !this.props.isRequestDetails ? (
                  <>
                    <div className="col-span-12 md:col-span-3  bg-white rounded-md p-2 gap-3 w-full h-full animate__animated animate__fadeInRight animate__faster">
                      <div className="font-bold border-b flex justify-between gap-2 items-center">
                        <div className="flex gap-2 items-center">
                          <GoChecklist className="text-3xl m-2 text-primary-800" />
                          <p>Add Visit Report</p>
                        </div>
                      </div>

                      <ul className="grid grid-cols-2 mt-2">
                        {this.state.checklist &&
                          Object.entries(this.state.checklist).map(
                            ([key, value]) => {
                              const text = key
                                .replace(/_/g, " ")
                                .replace("school has", "The school has");
                              return (
                                <li
                                  key={key}
                                  onClick={() => {
                                    this.handleCheck(key, !value);
                                  }}
                                  className="flex flex-row items-center gap-2 py-1 px-2 border-b pb-1 text-sm border-gray-100 bg-white cursor-pointer"
                                >
                                  {value ? (
                                    <ImCheckboxChecked
                                      size={20}
                                      className="animate__animated animate__bounceIn animate__faster font-thin cursor-pointer text-green-500"
                                    />
                                  ) : (
                                    <ImCheckboxUnchecked
                                      size={20}
                                      className="font-thin cursor-pointer"
                                    />
                                  )}
                                  {text.charAt(0).toUpperCase() + text.slice(1)}
                                  .
                                </li>
                              );
                            }
                          )}
                      </ul>
                      <div className="text-left text-sm text-black pt-3 w-full h-36 overflow-hidden">
                        <label className="text-gray-400 font-semibold">
                          Visit Comment:{" "}
                        </label>
                        <textarea
                          value={this.state.reason}
                          onChange={(e) =>
                            this.setState({ reason: e.target.value })
                          }
                          className="border w-full rounded-md p-2 h-28"
                        ></textarea>
                      </div>
                      {this.state.error !== "" && (
                        <div className="pt-2">
                          <Alert
                            alertType={AlertType.DANGER}
                            title={this.state.error}
                            close={() =>
                              this.setState({ error: "", success: "" })
                            }
                            timeOut={8000}
                          />
                        </div>
                      )}
                      {this.state.success !== "" && (
                        <div className="pt-2">
                          <Alert
                            alertType={AlertType.SUCCESS}
                            title={this.state.success}
                            close={() =>
                              this.setState({ error: "", success: "" })
                            }
                            timeOut={8000}
                          />
                        </div>
                      )}
                      {this.state.success === "" &&
                        this.state.isReturned === false && (
                          <div className="flex flex-row items-center gap-2 mt-2 h-max  animate__animated animate__fadeInRight animate__faster">
                            <button
                              type="button"
                              onClick={() =>
                                this.setState({ isReturned: true })
                              }
                              className="w-max bg-white border border-gray-400 hover:bg-primary-800 hover:text-white hover:border-white rounded-lg px-6 py-2 text-black cursor-pointer truncate"
                            >
                              Return
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                this.handleSubmit(ACTION_TYPE.APPROVED, null)
                              }
                              className="w-max bg-green-500 hover:bg-green-600 text-white hover:border-white rounded-lg px-6 py-2 cursor-pointer truncate"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                this.handleSubmit(ACTION_TYPE.REJECTED, null)
                              }
                              className="w-max bg-red-50 text-red-600 hover:bg-accent-800 hover:text-white hover:border-white rounded-lg px-6 py-2 cursor-pointer truncate"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      {this.state.isReturned === true && (
                        <div className="flex flex-row items-end gap-4 bg-blue-50 rounded-lg p-3 mt-2">
                          <div>
                            <BackButton
                              title="Cancel"
                              className="bg-accent-200 text-accent-900 rounded-lg text-sm"
                              onClick={() =>
                                this.setState({ isReturned: false })
                              }
                            />
                          </div>
                          <div className="w-full">
                            <div className="font-bold mb-1">
                              Set visiting return date
                            </div>
                            <Input
                              title={""}
                              onChange={(
                                e: React.ChangeEvent<HTMLInputElement>
                              ) =>
                                window.confirm(
                                  "Are you sure do you want to set visit date: " +
                                    DATE(e.target.value, "DD/MM/YYYY") +
                                    "?"
                                ) === true &&
                                this.handleSubmit(
                                  ACTION_TYPE.RETURNED,
                                  e.target.value
                                )
                              }
                              disabled={false}
                              value={""}
                              error={""}
                              type={"date"}
                              className="w-full"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  this.state.selected_visit !== null && (
                    <div className="col-span-12 md:col-span-3  bg-white rounded-md p-2 gap-3 w-full h-full animate__animated animate__fadeInRight animate__faster">
                      <div className="font-bold border-b pb-3 mb-3 flex justify-between gap-2 items-center">
                        <div className="flex gap-2 items-center">
                          <GoChecklist className="text-3xl m-2 text-primary-800" />
                          <p>
                            Visit report{" "}
                            {DATE(
                              this.state.selected_visit.visited_date,
                              "DD/MM/YYYY"
                            )}
                          </p>
                        </div>
                        {this.state.selected_visit?.action_done ===
                        ACTION_TYPE.APPROVED ? (
                          <span className="text-xs text-green-500 p-2 bg-green-50 rounded-lg flex flex-row gap-2 items-center">
                            <BsCheck2Circle size={12} />
                            Approved
                          </span>
                        ) : (
                          <span className="text-xs p-2 bg-accent-500 rounded-md">
                            {this.state.selected_visit?.action_done}
                          </span>
                        )}
                      </div>

                      <div className="flex gap-4 flex-col text-left text-sm font-normal p-2">
                        <div className="">
                          <p>
                            <span className="text-sm font-thin">
                              Visit Date:{" "}
                            </span>
                            {DATE(
                              this.state.selected_visit.visited_date,
                              "DD/MM/YYYY"
                            )}
                          </p>
                          {this.state.selected_visit?.return_time && (
                            <p>
                              <span className="text-sm font-thin">
                                closing_date:{" "}
                              </span>
                              {this.state.selected_visit?.return_time}
                            </p>
                          )}
                        </div>
                        <div>
                          <div className="text-xs text-gray-400 mb-1">
                            Reason / Description
                          </div>
                          {this.state.selected_visit?.reason ? (
                            <div className="flex-wrap text-justify">
                              {this.state.selected_visit?.reason}
                            </div>
                          ) : (
                            <div className="px-4 py-2 text-sm bg-gray-50 text-gray-400 mt-1 rounded-lg">
                              Not Found!
                            </div>
                          )}
                        </div>
                        {this.state.selected_visit?.return_time && (
                          <div>
                            <div className="text-xs text-gray-400 mb-1">
                              Return date
                            </div>
                            <div className="flex-wrap text-justify w-max bg-accent-200 text-accent-900 rounded-full px-4 py-1">
                              Date:{" "}
                              {DATE(
                                this.state.selected_visit.return_time,
                                "DD/MM/YYYY"
                              )}
                            </div>
                          </div>
                        )}
                        <ul className="grid grid-cols-2 mt-2">
                          {this.state.selected_visit?.approved_checklist &&
                            Object.entries(
                              this.state.selected_visit?.approved_checklist
                            ).map(([key, value]) => {
                              const text = key
                                .replace(/_/g, " ")
                                .replace("school has", "The school has");
                              return (
                                <li
                                  key={key}
                                  onClick={() => {
                                    this.handleCheck(key, !value);
                                  }}
                                  className="flex flex-row items-center gap-2 py-1 px-2 border-b pb-1 text-sm border-gray-100 bg-white cursor-pointer"
                                >
                                  {value ? (
                                    <ImCheckboxChecked className="animate__animated animate__bounceIn animate__faster font-thin cursor-pointer text-green-500 text-xl" />
                                  ) : (
                                    <ImCheckboxUnchecked className="font-thin cursor-pointer text-xl" />
                                  )}
                                  {text.charAt(0).toUpperCase() + text.slice(1)}
                                  .
                                </li>
                              );
                            })}
                        </ul>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          </>
        </div>
      </Modal>
    );
  }
}
