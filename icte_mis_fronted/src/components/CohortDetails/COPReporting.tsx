import React, { Component } from "react";
import {
  AssignedTraineeInterface,
  Auth,
  CoPReportDetailsInterface,
  CoPReportInterface,
  CohortInterface,
  FC_GetCOPReportsBySSL,
  FC_GetCOPReportsTemplates,
  SSLCoPReportInterface,
  SSLReportInterface,
  SubmittedReportDataInterface,
  UserRoleInterface,
} from "../../actions";
import { MdKeyboardArrowDown } from "react-icons/md";
import { NoResultFound } from "../Fragments/NoResultFound";
import { CreateCOPReport } from "../CreateCOPReport/CreateCOPReport";
import Loading from "../Loading/Loading";
import { DATE } from "../../utils/functions";
import { IoDocumentTextSharp } from "react-icons/io5";
import { BsCheckCircleFill } from "react-icons/bs";
import { IoIosAddCircle } from "react-icons/io";
import { CoPReportDetails } from "./CoPReportFroms/CoPReportDetails";

interface COPReportingProps {
  allowSubmitReport: boolean;
  cohort: CohortInterface;
  onBack: () => void;
  FC_GetTrainingParticipantsByCohortId: (
    cohort_id: string,
    callback: (
      loading: boolean,
      res: {
        data: AssignedTraineeInterface[];
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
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
}
interface COPReportingState {
  createCOPReport: CoPReportDetailsInterface | null;
  loading: boolean;
  CoPReports: CoPReportInterface[] | null;
  error: string;
  success: string;
  selectedCoP: CoPReportInterface | null;
  loadingTrainees: boolean;
  trainees: AssignedTraineeInterface[] | null;
  sslReports: SSLCoPReportInterface[] | null;
  selectedSubmittedData: SubmittedReportDataInterface[] | null;
}

export class COPReporting extends Component<
  COPReportingProps,
  COPReportingState
> {
  constructor(props: COPReportingProps) {
    super(props);
    this.state = {
      createCOPReport: null,
      loading: false,
      CoPReports: null,
      success: "",
      error: "",
      selectedCoP: null,
      loadingTrainees: false,
      trainees: null,
      sslReports: null,
      selectedSubmittedData: null,
    };
  }
  getCOPReports = () => {
    FC_GetCOPReportsTemplates(
      this.props.cohort.cohortId,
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
  getAssignedTrainees = (
    cop_report_details: CoPReportDetailsInterface | null
  ) => {
    if (this.state.trainees === null) {
      this.setState({ loadingTrainees: true });
      this.props.FC_GetTrainingParticipantsByCohortId(
        this.props.cohort.cohortId,
        (
          loading: boolean,
          res: {
            data: AssignedTraineeInterface[];
            msg: string;
            type: "SUCCESS" | "ERROR";
          } | null
        ) => {
          this.setState({ loadingTrainees: loading });
          if (res?.type === "SUCCESS") {
            this.setState({
              loadingTrainees: false,
              error: "",
              success: "",
              createCOPReport: cop_report_details,
              trainees: res.data,
            });
          }
          if (res?.type === "ERROR") {
            this.setState({
              loadingTrainees: false,
              error: res.msg,
              success: "",
              trainees: [],
            });
          }
        }
      );
    } else {
      this.setState({ createCOPReport: cop_report_details });
    }
  };
  getMyReportsSubmitted = () => {
    this.setState({ loadingTrainees: true });
    FC_GetCOPReportsBySSL(
      this.props.cohort.cohortId,
      (
        loading: boolean,
        res: {
          msg: string;
          type: "SUCCESS" | "ERROR";
          data: SSLCoPReportInterface[];
        } | null
      ) => {
        this.setState({ loadingTrainees: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            sslReports: res.data,
            loadingTrainees: false,
            error: "",
          });
        }
        if (res?.type === "ERROR") {
          this.setState({
            error: res.msg,
            sslReports: [],
            loadingTrainees: false,
          });
        }
      }
    );
  };
  CheckIfReportAvailable = (
    data: CoPReportDetailsInterface
  ): SubmittedReportDataInterface[] | null => {
    if (this.state.sslReports === null || this.state.sslReports.length === 0) {
      return null;
    }
    for (const item of this.state.sslReports) {
      if (item.cop_report_id.toString() === data.cop_report_id.toString()) {
        for (const itemData of item.cop_reports_details) {
          if (
            itemData.cop_report_details_id.toString() ===
              data.cop_report_details_id.toString() &&
            itemData.reports.filter(
              (itm) =>
                itm.created_by === this.props.auth.user?.user_info.user_id
            ).length > 0
          ) {
            return itemData.reports;
          }
        }
      }
    }
    return null;
  };
  componentDidMount(): void {
    if (this.state.CoPReports === null) {
      this.getCOPReports();
    }
    if (this.state.sslReports === null) {
      this.getMyReportsSubmitted();
    }
    if (this.props.roles === null) {
      this.props.FC_GetRoles(
        (
          loading: boolean,
          res: {
            type: "SUCCESS" | "ERROR";
            msg: string;
          } | null
        ) => this.setState({ loading: loading })
      );
    }
  }
  render() {
    if (this.state.createCOPReport !== null && this.state.trainees !== null) {
      return (
        <CreateCOPReport
          onBack={() => this.setState({ createCOPReport: null })}
          onSuccess={(data: any[]) => {
            this.setState({ createCOPReport: null });
            this.getMyReportsSubmitted();
          }}
          CoP_details={this.state.createCOPReport}
          trainees={this.state.trainees}
          auth={this.props.auth}
        />
      );
    }
    if (this.state.loadingTrainees === true || this.state.sslReports === null) {
      return (
        <div className="h-full pt-6 bg-white">
          <div className="font-light animate__animated animate__fadeIn animate__infinite pl-5">
            Loading training participants...
          </div>
          <Loading />
        </div>
      );
    }
    if (
      this.state.selectedSubmittedData !== null &&
      this.state.selectedSubmittedData.length > 0
    ) {
      const selectedSchoolData: SSLReportInterface = {
        cop_report_details_id:
          this.state.selectedSubmittedData[0].cop_report_details_id,
        course: this.state.selectedSubmittedData[0].course,
        course_summary: this.state.selectedSubmittedData[0].course_summary,
        created_at: this.state.selectedSubmittedData[0].created_at,
        created_by: this.state.selectedSubmittedData[0].created_by,
        district_code: this.state.selectedSubmittedData[0].district_code,
        district_name: this.state.selectedSubmittedData[0].district_name,
        drawback_to_submit_at_school:
          this.state.selectedSubmittedData[0].drawback_to_submit_at_school,
        meeting_attendance: JSON.parse(
          this.state.selectedSubmittedData[0].meeting_attendance
        ),
        meeting_benefits: this.state.selectedSubmittedData[0].meeting_benefits,
        meeting_date: this.state.selectedSubmittedData[0].meeting_date,
        meeting_drawback: this.state.selectedSubmittedData[0].meeting_drawback,
        meeting_strategy: this.state.selectedSubmittedData[0].meeting_strategy,
        meeting_supervisor:
          this.state.selectedSubmittedData[0].meeting_supervisor,
        meeting_supervisor_occupation:
          this.state.selectedSubmittedData[0].meeting_supervisor_occupation,
        next_meeting_date:
          this.state.selectedSubmittedData[0].next_meeting_date,
        next_meeting_superviser:
          this.state.selectedSubmittedData[0].next_meeting_superviser,
        report_id: this.state.selectedSubmittedData[0].report_id,
        school_code: this.state.selectedSubmittedData[0].school_code,
        school_name: this.state.selectedSubmittedData[0].school_name,
        sector_code: this.state.selectedSubmittedData[0].sector_code,
        sector_name: this.state.selectedSubmittedData[0].sector_name,
        cohortsId: this.state.selectedSubmittedData[0].cohortsId,
      };
      return (
        <div>
          <CoPReportDetails
            selectedSchool={selectedSchoolData}
            loading={this.state.loading}
            roles={this.props.roles}
            onBack={() => this.setState({ selectedSubmittedData: null })}
          />
        </div>
      );
    }
    return (
      <div className="pt-3 h-full">
        <div className="flex flex-row items-center justify-between w-full mb-4">
          <div className="flex flex-row items-center gap-2">
            {/* <BackButton
              title="Back to details"
              className="bg-accent-200 text-accent-950 text-sm font-normal rounded-md"
              onClick={this.props.onBack}
            /> */}
            <div className="text-sm font-bold text-primary-800">
              List of CoP reports requested
            </div>
          </div>
        </div>
        {this.state.CoPReports === null || this.state.loading === true ? (
          <Loading />
        ) : this.state.CoPReports.length === 0 ? (
          <NoResultFound
            title="No CoP Report Requested"
            description="There are no reports requested yet, please wait for CPD manager"
          />
        ) : (
          <div>
            {this.state.CoPReports.map((item, i) => (
              <div key={i + 1} className="bg-gray-100 rounded-md p-3 mb-2">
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
                  className="flex flex-row items-center justify-between w-full cursor-pointer"
                >
                  <div className="font-bold text-sm">
                    {item.cop_report_title}
                  </div>
                  <div>
                    <div className="h-8 w-8 rounded-full bg-white hover:bg-primary-700 hover:text-white flex items-center justify-center">
                      <MdKeyboardArrowDown className="text-lg" />
                    </div>
                  </div>
                </div>
                {item.cop_reports_details.length === 0 &&
                this.state.selectedCoP?.cop_report_id === item.cop_report_id ? (
                  <NoResultFound
                    title="No Details found"
                    description="No CoP Report details available"
                  />
                ) : (
                  this.state.selectedCoP?.cop_report_id ===
                    item.cop_report_id && (
                    <div className="p-3 pb-0 text-sm">
                      {item.cop_reports_details.map((details, d) => (
                        <div
                          key={d + 1}
                          className={`mb-2 rounded-md p-2 bg-white cursor-pointer border ${
                            this.CheckIfReportAvailable(details) !== null
                              ? "border-white"
                              : "border-accent-800"
                          } hover:border-primary-700 flex flex-row items-center justify-between gap-2 w-full group`}
                          onClick={() => {
                            if (this.CheckIfReportAvailable(details) === null) {
                              this.getAssignedTrainees(details);
                            } else {
                              this.setState({
                                selectedSubmittedData:
                                  this.CheckIfReportAvailable(details),
                              });
                            }
                          }}
                        >
                          <div className="flex flex-row items-center gap-2">
                            <div>
                              <div className="bg-primary-50 group-hover:bg-primary-700 rounded-md h-8 w-8 flex items-center justify-center">
                                <IoDocumentTextSharp className="text-xl text-primary-700 group-hover:text-white" />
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
                            {this.CheckIfReportAvailable(details) !== null ? (
                              <div className="ml-3">
                                <BsCheckCircleFill className="text-2xl text-green-600" />
                              </div>
                            ) : (
                              <div className="ml-3" title="Click to add report">
                                <IoIosAddCircle className="text-3xl text-accent-800" />
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }
}
