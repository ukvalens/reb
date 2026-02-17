import React, { Component, Fragment } from "react";
import { RouteComponentProps } from "react-router-dom";
import {
  FC_GetReportDetailsForQRCode,
  ProgressReportInterface,
} from "../../actions";
import LoaderComponent from "../../components/Loading/LoaderComponent";
import { NoResultFound } from "../../components/Fragments/NoResultFound";
import { MdClose, MdVerified } from "react-icons/md";
import { GeneralReportTypeEnum } from "../../components/ElearningReport/ElearningReport";

interface RouteParams {
  staff_code: string;
  cohort_id: string;
}

interface TraineeCertificateVerificationProps
  extends RouteComponentProps<RouteParams> {}

interface TraineeCertificateVerificationState {
  loading: boolean;
  details: ProgressReportInterface[] | null;
  error: string;
}

export class TraineeCertificateVerification extends Component<
  TraineeCertificateVerificationProps,
  TraineeCertificateVerificationState
> {
  constructor(props: TraineeCertificateVerificationProps) {
    super(props);
    this.state = {
      loading: false,
      details: null,
      error: "",
    };
  }
  loadReport = () => {
    const { match } = this.props;
    const { staff_code, cohort_id } = match.params;
    this.setState({ loading: true });
    FC_GetReportDetailsForQRCode(
      staff_code,
      cohort_id,
      (
        loading: boolean,
        res: {
          msg: string;
          type: "SUCCESS" | "ERROR";
          data: ProgressReportInterface[];
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ details: res.data, loading: false, error: "" });
        }
        if (res?.type === "ERROR") {
          this.setState({ error: res.msg, details: [], loading: false });
        }
      }
    );
  };
  getItemAverage = (data: ProgressReportInterface) =>
    (
      (parseFloat(data.courseNavigation) +
        parseFloat(data.endOfChapter) +
        parseFloat(data.selfAssesment) +
        parseFloat(data.endOfModule) +
        parseFloat(data.endOfCourse) +
        this.getTeacherPractice(data)) /
      6
    ).toFixed(1);
  getAverageUserReport = () => {
    var total = 0;
    for (const item of this.state.details ?? []) {
      total += parseFloat(this.getItemAverage(item));
    }
    return (total / (this.state.details ?? []).length).toFixed(0);
  };
  getTeacherPractice = (data: ProgressReportInterface) =>
    parseFloat(
      (
        (parseFloat(data.copMarks) +
          parseFloat(data.classroomApplication) +
          parseFloat(data.reflectionNotes)) /
        3
      ).toFixed(1)
    );
  getTotal = (type: GeneralReportTypeEnum) => {
    var total: number = 0;
    for (const item of this.state.details ?? []) {
      switch (type) {
        case GeneralReportTypeEnum.courseNavigation:
          total += parseFloat(item.courseNavigation);
          break;
        case GeneralReportTypeEnum.copMarks:
          total += parseFloat(item.copMarks);
          break;
        case GeneralReportTypeEnum.selfAssesment:
          total += parseFloat(item.selfAssesment);
          break;
        case GeneralReportTypeEnum.classroomApplication:
          total += parseFloat(item.classroomApplication);
          break;
        case GeneralReportTypeEnum.reflectionNotes:
          total += parseFloat(item.reflectionNotes);
          break;
        case GeneralReportTypeEnum.endOfChapter:
          total += parseFloat(item.endOfChapter);
          break;
        case GeneralReportTypeEnum.endOfModule:
          total += parseFloat(item.endOfModule);
          break;
        default:
          total += parseFloat(item.endOfCourse);
      }
    }
    return total;
  };

  getTotalTeacherPractice = () => {
    var total: number = 0;
    for (const item of this.state.details ?? []) {
      total += this.getTeacherPractice(item);
    }
    return (total / (this.state.details ?? []).length).toFixed(1);
  };
  getModules = () => {
    var moduleIds: string[] = [];
    for (const item of this.state.details ?? []) {
      if (moduleIds.find((itm) => item.moduleId === itm) === undefined) {
        moduleIds = [...moduleIds, item.moduleId];
      }
    }
    return moduleIds;
  };
  componentDidMount(): void {
    this.loadReport();
  }
  render() {
    return (
      <Fragment>
        <div className="bg-white pb-10 rounded-b-xl rounded-t-none">
          <div
            className={`pt-20 px-2 md:pt-24 container mx-auto md:px-10 ${
              this.state.details !== null && this.state.details.length > 0
                ? "watermark"
                : ""
            }`}
          >
            <div className="border rounded-lg md:p-3">
              <div className="flex flex-col items-center justify-center">
                <div className="font-bold text-3xl md:text-4xl text-center mt-6 mb-3 uppercase">
                  Transcript
                </div>
                <div className="mb-3 block md:hidden">
                  <MdVerified className="text-7xl text-green-500 animate__animated animate__bounceIn animate__faster" />
                </div>
              </div>
              <div className="w-full">
                {this.state.loading === true || this.state.details === null ? (
                  <LoaderComponent />
                ) : this.state.details.length === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-2 w-full">
                    <div>
                      <MdClose className="text-7xl text-yellow-600" />
                    </div>
                    <NoResultFound
                      title="Certificate not verified"
                      description="Please contact the admin because certificate is not verified"
                      className="w-full bg-gray-100"
                    />
                  </div>
                ) : (
                  <div>
                    <div className="bg-white rounded-md p-3 shadow-xl-custom text-black">
                      <div className="flex flex-row items-center justify-between gap-3">
                        <div className="mb-5">
                          {this.state.details.length > 0 && (
                            <>
                              <div className="font-light text-sm mb-2 flex flex-row items-center gap-2">
                                <span>Full Name: </span>
                                <span className="font-bold">
                                  {this.state.details[0].traineeName}
                                </span>
                              </div>
                              <div className="font-light text-sm mb-2 flex flex-row items-center gap-2">
                                <span>Gender: </span>
                                <span className="font-bold">
                                  {this.state.details[0].gender}
                                </span>
                              </div>
                              <div className="font-light text-sm mb-2 flex flex-row items-center gap-2">
                                <span>Phone Number: </span>
                                <span className="font-bold">
                                  {this.state.details[0].traineePhone}
                                </span>
                              </div>
                              <div className="text-sm font-light italic">
                                Average Marks
                              </div>
                              <div className="text-4xl font-bold">
                                {this.getAverageUserReport()}%
                              </div>
                            </>
                          )}
                        </div>
                        <div className="mb-3 hidden md:block">
                          <MdVerified className="text-7xl text-green-500  animate__animated animate__bounceIn animate__faster" />
                        </div>
                      </div>
                      <div className="w-full">
                        <div className="font-bold mb-2">DETAILS</div>
                        <div className="grid grid-cols-12 gap-3 lg:hidden">
                          <div className="col-span-12 text-sm font-bold">
                            Units & Modules
                          </div>
                          {this.state.details.map((item, i) => (
                            <div
                              key={i + 1}
                              className="col-span-12 md:col-span-6 lg:col-span-4 rounded-lg p-3 border"
                            >
                              <div className="flex flex-row items-center justify-between gap-3 w-full mb-4">
                                <div>
                                  <div className="font-bold">
                                    {item.chapterName}
                                  </div>
                                  <div className="text-xs text-primary-800">
                                    {item.moduleName}
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="text-xs">Average Marks</div>
                                  <div className="font-bold">
                                    {this.getItemAverage(item)}
                                  </div>
                                </div>
                              </div>
                              <div className="text-xs">
                                <div className="flex flex-row items-center justify-between gap-2 mb-1">
                                  <span className="font-light">
                                    Course Navigation
                                  </span>
                                  <span className="font-semibold">
                                    {item.courseNavigation}
                                  </span>
                                </div>
                                <div className="flex flex-row items-center justify-between gap-2 mb-1">
                                  <span className="font-light">
                                    End of Chapter
                                  </span>
                                  <span className="font-semibold">
                                    {item.endOfChapter}
                                  </span>
                                </div>
                                <div className="flex flex-row items-center justify-between gap-2 mb-1">
                                  <span className="font-light">
                                    Self Assessment
                                  </span>
                                  <span className="font-semibold">
                                    {item.selfAssesment}
                                  </span>
                                </div>
                                <div className="flex flex-row items-center justify-between gap-2 mb-1">
                                  <span className="font-light">
                                    Teacher Practice
                                  </span>
                                  <span className="font-semibold">
                                    {this.getTeacherPractice(item)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="hidden lg:block w-full overflow-x-auto">
                          <table
                            className="min-w-full text-xs text-left"
                            style={{ zIndex: 9 }}
                          >
                            <thead>
                              <tr>
                                <th className="border p-2">#</th>
                                <th className="border p-2">Course</th>
                                <th className="border p-2">Module</th>
                                <th className="border p-2">Chapter</th>
                                <th className="border p-2">End of Course</th>
                                <th className="border p-2">End of Module</th>
                                <th className="border p-2">End of Chapter</th>
                                <th className="border p-2">
                                  Course Navigation
                                </th>
                                <th className="border p-2">Self Assessment</th>
                                <th className="border p-2">Teacher Practice</th>
                                <th className="border p-2">Average(%)</th>
                              </tr>
                            </thead>
                            <tbody>
                              {this.state.details.map((item, i) => (
                                <tr key={(i = 1)}>
                                  <td className="border p-2">{i + 1}</td>
                                  <td
                                    // rowSpan={(this.state.details ?? []).length}
                                    className=" p-2 truncate text-primary-800"
                                  >
                                    {"TUNOZE GUSOMA"}
                                  </td>
                                  <td className="border p-2 truncate">
                                    {item.moduleName}
                                  </td>
                                  <td className="border p-2 truncate">
                                    {item.chapterName}
                                  </td>
                                  <td className="border p-2">
                                    {item.endOfCourse}
                                  </td>
                                  <td className="border p-2">
                                    {item.endOfModule}
                                  </td>
                                  <td className="border p-2">
                                    {item.endOfChapter}
                                  </td>
                                  <td className="border p-2">
                                    {item.courseNavigation}
                                  </td>
                                  <td className="border p-2">
                                    {item.selfAssesment}
                                  </td>
                                  <td className="border p-2">
                                    {this.getTeacherPractice(item)}
                                  </td>
                                  <td className="border p-2">
                                    {this.getItemAverage(item)}
                                  </td>
                                </tr>
                              ))}
                              <tr className="font-bold">
                                <td colSpan={4} className="border p-2"></td>
                                <td className="border p-2">
                                  {this.state.details !== null &&
                                    this.state.details.length > 0 &&
                                    this.state.details[0].endOfCourse}
                                </td>
                                <td className="border p-2">
                                  {" "}
                                  {(
                                    this.getTotal(
                                      GeneralReportTypeEnum.endOfModule
                                    ) /
                                    (this.state.details ?? []).length /
                                    this.getModules().length
                                  ).toFixed(1)}
                                </td>
                                <td className="border p-2">
                                  {(
                                    this.getTotal(
                                      GeneralReportTypeEnum.endOfChapter
                                    ) / (this.state.details ?? []).length
                                  ).toFixed(1)}
                                </td>
                                <td className="border p-2">
                                  {(
                                    this.getTotal(
                                      GeneralReportTypeEnum.courseNavigation
                                    ) / (this.state.details ?? []).length
                                  ).toFixed(1)}
                                </td>
                                <td className="border p-2">
                                  {(
                                    this.getTotal(
                                      GeneralReportTypeEnum.selfAssesment
                                    ) / (this.state.details ?? []).length
                                  ).toFixed(1)}
                                </td>
                                <td className="border p-2">
                                  {this.getTotalTeacherPractice()}
                                </td>
                                <td className="border p-2"></td>
                              </tr>
                              <tr className="text-primary-800">
                                <td
                                  colSpan={10}
                                  className="border p-2 font-bold text-right text-sm"
                                >
                                  General Average Marks (End of Course)
                                </td>
                                <td className="border p-2 font-bold text-sm">
                                  {this.getAverageUserReport()}%
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                        <div className="pt-36 text-sm text-red-600">
                          This transcript is verified by the authority in
                          capacity, it should only be presented via scanning a
                          QrCode on the certificate.
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              {this.state.details !== null && this.state.details.length > 0 && (
                <div className="text-xs flex justify-end gap-2">
                  <span>Transcript Number</span>
                  <span className="font-bold">
                    {this.state.details[0].cohortId}
                    {this.state.details[0].staff_code}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </Fragment>
    );
  }
}
