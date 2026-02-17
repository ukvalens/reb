import React, { Component, Fragment } from "react";
import {
  AssignedTraineeInterface,
  Auth,
  CoPReportDetailsInterface,
  CoPReportInterface,
  CohortInterface,
  FC_GetCOPReportsTemplates,
  FC_GetCoPReportsSubmittedBySSLs,
  SSLReportInterface,
  UserRoleInterface,
} from "../../actions";
import {
  MdAdd,
  MdKeyboardArrowDown,
  MdKeyboardArrowUp,
  MdOutlineKeyboardArrowLeft,
} from "react-icons/md";
import { NoResultFound } from "../Fragments/NoResultFound";
import Loading from "../Loading/Loading";
import { DATE } from "../../utils/functions";
import { IoDocumentTextOutline } from "react-icons/io5";
import Modal, { ModalSize, Themes } from "../Modal/Modal";
import { CreateCoPReportGroup } from "./CoPReportFroms/CreateCoPReportGroup";
import { CreateCoPReportDetails } from "./CoPReportFroms/CreateCoPReportDetails";
import { SSLReports } from "./CoPReportFroms/SSLReports";
import { TrainingInterface } from "../TrainingItem/TrainingItem";
import { ImRadioChecked } from "react-icons/im";

interface COPReportingSettingsProps {
  allowSubmitReport: boolean;
  training: TrainingInterface;
  onBack: () => void;
  auth: Auth;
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
  cohorts: CohortInterface[];
}
interface COPReportingSettingsState {
  loading: boolean;
  CoPReports: CoPReportInterface[] | null;
  error: string;
  success: string;
  selectedCoP: CoPReportInterface | null;
  loadingTrainees: boolean;
  trainees: AssignedTraineeInterface[] | null;
  onAddCoP: boolean;
  onAddCoPReportDetails: CoPReportInterface | null;
  sslReports: SSLReportInterface[] | null;
}

export class COPReportingSettings extends Component<
  COPReportingSettingsProps,
  COPReportingSettingsState
> {
  constructor(props: COPReportingSettingsProps) {
    super(props);
    this.state = {
      loading: false,
      CoPReports: null,
      success: "",
      error: "",
      selectedCoP: null,
      loadingTrainees: false,
      trainees: null,
      onAddCoP: false,
      onAddCoPReportDetails: null,
      sslReports: null,
    };
  }
  getCOPReports = () => {
    FC_GetCOPReportsTemplates(
      this.props.training.trainingId,
      (
        loading: boolean,
        res: {
          msg: string;
          type: "SUCCESS" | "ERROR";
          data: CoPReportInterface[];
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            CoPReports: res.data,
            error: "",
            success: "",
            loading: false,
          });
        }
        if (res?.type === "ERROR") {
          this.setState({
            CoPReports: [],
            error: res.msg,
            loading: false,
            success: "",
          });
        }
      }
    );
  };

  getCoPReportsSubmittedBySSLs = (
    cop_report_details: CoPReportDetailsInterface
  ) => {
    this.setState({ loading: true });
    FC_GetCoPReportsSubmittedBySSLs(
      cop_report_details.cop_report_details_id,
      (
        loading: boolean,
        res: {
          msg: string;
          type: "SUCCESS" | "ERROR";
          data: SSLReportInterface[];
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "ERROR") {
          this.setState({
            error: res.msg,
            loading: false,
            success: "",
            sslReports: [],
          });
        }
        if (res?.type === "SUCCESS") {
          this.setState({
            sslReports: res.data,
            success: "",
            error: "",
            loading: false,
          });
        }
      }
    );
  };

  componentDidMount(): void {
    if (this.state.CoPReports === null) {
      this.getCOPReports();
    }
  }
  render() {
    if (this.state.loadingTrainees === true) {
      return (
        <div className="h-full pt-6 bg-white">
          <div className="font-light animate__animated animate__fadeIn animate__infinite pl-5">
            Loading training participants...
          </div>
          <Loading />
        </div>
      );
    }
    if (this.state.onAddCoP === true) {
      return (
        <div className="mt-2 rounded-md bg-primary-50 p-3">
          <div>
            <div className="font-bold text-sm mb-8 flex flex-row items-center gap-2 text-primary-800">
              <div
                className="text-sm bg-white rounded-md font-normal text-black border border-accent-800 hover:bg-accent-200 hover:border-white px-3 py-2 h-9 cursor-pointer flex flex-row items-center hover:text-accent-900 gap-0 pl-2"
                onClick={() => this.setState({ onAddCoP: false })}
              >
                <div>
                  <MdOutlineKeyboardArrowLeft className="text-xl" />
                </div>
                <span>Back</span>
              </div>
              <span className="uppercase text-black">Create CoP group</span>
            </div>
            <CreateCoPReportGroup
              training={this.props.training}
              onSuccess={() => {
                this.setState({ onAddCoP: false });
                this.getCOPReports();
              }}
            />
          </div>
        </div>
      );
    }
    if (this.state.onAddCoPReportDetails !== null) {
      return (
        <div className="mt-2 rounded-md bg-primary-50 p-3">
          <div>
            <div className="font-bold text-sm mb-10 flex flex-row items-center gap-2 text-primary-800">
              <div
                className="text-sm bg-white rounded-md font-normal text-black border border-accent-800 hover:bg-accent-200 hover:border-white px-3 py-2 h-9 cursor-pointer flex flex-row items-center hover:text-accent-900 gap-0 pl-2"
                onClick={() => this.setState({ onAddCoPReportDetails: null })}
              >
                <div>
                  <MdOutlineKeyboardArrowLeft className="text-xl" />
                </div>
                <span>Back</span>
              </div>
              <span className="uppercase text-black">
                Create CoP report details
              </span>
            </div>
            <CreateCoPReportDetails
              cop_report={this.state.onAddCoPReportDetails}
              onSuccess={() => {
                this.setState({ onAddCoPReportDetails: null });
                this.getCOPReports();
              }}
              cohorts={this.props.cohorts}
            />
          </div>
        </div>
      );
    }
    return (
      <Fragment>
        <div className="mt-2 h-full">
          {this.state.CoPReports === null || this.state.loading === true ? (
            <Loading />
          ) : this.state.CoPReports.length === 0 ? (
            <NoResultFound
              title="No CoP Reports"
              description="There are no reports requested yet, please wait for CPD manager"
              button={
                <div
                  onClick={() => this.setState({ onAddCoP: true })}
                  className="bg-white rounded-md px-3 py-2 text-sm flex flex-row items-center gap-2 mt-2 border border-primary-700 hover:bg-primary-800 hover:border-white cursor-pointer hover:text-white font-normal group"
                >
                  <div>
                    <MdAdd className="text-lg text-primary-700 group-hover:text-white" />
                  </div>
                  <div>Add report</div>
                </div>
              }
            />
          ) : (
            <div>
              {this.state.CoPReports.map((item, i) => (
                <div key={i + 1} className="bg-gray-100 rounded-md p-2 mb-2">
                  <div
                    onClick={() =>
                      this.setState({
                        selectedCoP:
                          this.state.selectedCoP?.cop_report_id ===
                          item.cop_report_id
                            ? null
                            : item,
                      })
                    }
                    className="flex flex-row items-center justify-between w-full cursor-pointer h-full hover:text-primary-800 group"
                  >
                    <div className="font-semibold text-sm pl-1 flex flex-row items-center gap-2">
                      <div>
                        <ImRadioChecked className="text-gray-300 group-hover:text-black" />
                      </div>
                      <span>{item.cop_report_title}</span>
                    </div>
                    <div>
                      <div className="h-8 w-8 rounded-full bg-white hover:bg-primary-700 hover:text-white flex items-center justify-center">
                        {this.state.selectedCoP?.cop_report_id ===
                        item.cop_report_id ? (
                          <MdKeyboardArrowUp className="text-lg" />
                        ) : (
                          <MdKeyboardArrowDown className="text-lg" />
                        )}
                      </div>
                    </div>
                  </div>
                  {item.cop_reports_details.length === 0 &&
                  this.state.selectedCoP?.cop_report_id ===
                    item.cop_report_id ? (
                    <>
                      {/* <NoResultFound
                        title=""
                        description="No CoP Report details available"
                        button={
                          <div
                            onClick={() =>
                              this.setState({ onAddCoPReportDetails: item })
                            }
                            className="bg-white rounded-md px-3 py-2 text-sm flex flex-row items-center gap-2 mt-4 mb-2 border border-white hover:bg-primary-50 hover:border-primary-700 cursor-pointer text-primary-800 font-light w-max"
                          >
                            <div>
                              <MdAdd className="text-lg text-primary-700" />
                            </div>
                            <div>Add Item</div>
                          </div>
                        }
                      /> */}
                      <div
                        onClick={() =>
                          this.setState({ onAddCoPReportDetails: item })
                        }
                        className="bg-white rounded-md px-3 py-2 text-sm flex flex-row items-center gap-2 mt-2 w-full border border-white hover:bg-primary-50 hover:border-primary-700 cursor-pointer text-primary-800 font-light"
                      >
                        <div>
                          <MdAdd className="text-lg text-primary-700" />
                        </div>
                        <div>Add subtitle</div>
                      </div>
                    </>
                  ) : (
                    this.state.selectedCoP?.cop_report_id ===
                      item.cop_report_id && (
                      <div className="p-3 pb-0 text-sm">
                        {item.cop_reports_details.map((details, d) => (
                          <div
                            key={d + 1}
                            className={`mb-2 rounded-md p-2 bg-white cursor-pointer border border-white hover:border-primary-700 flex flex-row items-center justify-between gap-2 w-full group`}
                            onClick={() => {
                              this.getCoPReportsSubmittedBySSLs(details);
                            }}
                          >
                            <div className="flex flex-row items-center gap-2">
                              <div>
                                <div className="bg-primary-50 group-hover:bg-primary-700 rounded-md h-8 w-8 flex items-center justify-center">
                                  <IoDocumentTextOutline className="text-xl text-primary-700 group-hover:text-white" />
                                </div>
                              </div>
                              <div>{details.cop_report_details_title}</div>
                            </div>
                            <div className="flex flex-row items-center justify-end gap-2">
                              <div className="text-xs">
                                <div className="font-light text-gray-500">
                                  Start date
                                </div>
                                <div className="font-semibold">
                                  {DATE(details.start_date)}
                                </div>
                              </div>
                              <div className="text-xs border-l pl-6 ml-3">
                                <div className="font-light text-gray-500">
                                  End date
                                </div>
                                <div className="font-semibold">
                                  {DATE(details.end_date)}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                        <div
                          onClick={() =>
                            this.setState({ onAddCoPReportDetails: item })
                          }
                          className="bg-white rounded-md px-3 py-2 mb-3 text-sm flex flex-row items-center gap-2 mt-2 w-full border border-white hover:bg-primary-50 hover:border-primary-700 cursor-pointer text-primary-800 font-light"
                        >
                          <div>
                            <MdAdd className="text-lg text-primary-700" />
                          </div>
                          <div>Add subtitle</div>
                        </div>
                      </div>
                    )
                  )}
                </div>
              ))}
              <div
                onClick={() => this.setState({ onAddCoP: true })}
                className="bg-accent-200 rounded-md px-3 py-2 text-sm flex flex-row items-center gap-2 text-accent-900 mt-2 hover:bg-primary-800 hover:border-white cursor-pointer hover:text-white font-normal group"
              >
                <div>
                  <MdAdd className="text-xl text-accent-900 group-hover:text-white" />
                </div>
                <div>Add report group</div>
              </div>
            </div>
          )}
        </div>

        {this.state.sslReports !== null && this.state.sslReports.length > 0 && (
          <Modal
            backDrop={false}
            theme={Themes.default}
            close={() => this.setState({ onAddCoPReportDetails: null })}
            backDropClose={true}
            widthSizeClass={ModalSize.maxWidth}
            displayClose={false}
            padding={{
              title: false,
              body: false,
              footer: undefined,
            }}
          >
            <SSLReports
              roles={this.props.roles}
              FC_GetRoles={this.props.FC_GetRoles}
              reports={this.state.sslReports}
              onBack={() => this.setState({ sslReports: null })}
              cohorts={this.props.cohorts}
            />
          </Modal>
        )}
      </Fragment>
    );
  }
}
