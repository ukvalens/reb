import React, { Component, Fragment } from "react";
import SearchInput from "../Fragments/SearchInput";
import ExportToExcel from "../GenerateReport/ExportToExcel";
import {
  CohortInterface,
  FC_DownloadCohortTrainingCertificates,
  FC_DownloadIndividualTrainingCertificates,
  ProgressReportInterface,
} from "../../actions";
import { search } from "../../utils/functions";
import BackButton from "../Fragments/BackButton";
import { BsDownload } from "react-icons/bs";
import { IoIosCheckmarkCircleOutline } from "react-icons/io";
import Loading from "../Loading/Loading";
import Alert, { AlertType } from "../Alert/Alert";
import { GeneralReportTypeEnum } from "./ElearningReport";

interface TotalAverageMarksProps {
  data: ProgressReportInterface[];
  cohorts: CohortInterface[];
}
interface TotalAverageMarksState {
  searchValue: string;
  selectedUserReport: ProgressReportInterface | null;
  onBulkDownload: boolean;
  loading: boolean;
  downloadUrl: string;
  success: string;
  error: string;
}

export class TotalAverageMarks extends Component<
  TotalAverageMarksProps,
  TotalAverageMarksState
> {
  constructor(props: TotalAverageMarksProps) {
    super(props);
    this.state = {
      searchValue: "",
      selectedUserReport: null,
      onBulkDownload: false,
      loading: false,
      downloadUrl: "",
      success: "",
      error: "",
    };
  }
  FilteredData = () =>
    search(
      this.props.data,
      this.state.searchValue
    ) as ProgressReportInterface[];
  getUsersList = () => {
    var response: ProgressReportInterface[] = [];
    for (const item of this.FilteredData()) {
      if (
        response.find((itm) => itm.staff_code === item.staff_code) === undefined
      ) {
        response.push(item);
      }
    }
    return response;
  };
  getTotalAverage = (staff_code: string) => {
    var response: {
      courseNavigation: number;
      endOfChapter: number;
      CoPMarks: number;
      classroomApplication: number;
      selfAssesment: number;
      endOfModule: number;
      endOfCourse: number;
      reflectionNotes: number;
    } = {
      courseNavigation: 0,
      endOfChapter: 0,
      CoPMarks: 0,
      classroomApplication: 0,
      selfAssesment: 0,
      endOfModule: 0,
      endOfCourse: 0,
      reflectionNotes: 0,
    };
    const FilteredTemp = this.props.data.filter(
      (itm) => itm.staff_code === staff_code
    );
    console.log({ FilteredTemp: FilteredTemp });
    for (const item of FilteredTemp) {
      response = {
        courseNavigation:
          response.courseNavigation + parseFloat(item.courseNavigation),
        endOfChapter: response.endOfChapter + parseFloat(item.endOfChapter),
        CoPMarks: response.CoPMarks + parseFloat(item.copMarks),
        classroomApplication:
          response.classroomApplication + parseFloat(item.classroomApplication),
        selfAssesment: response.selfAssesment + parseFloat(item.selfAssesment),
        endOfModule: response.endOfModule + parseFloat(item.endOfModule),
        endOfCourse: response.endOfCourse + parseFloat(item.endOfCourse),
        reflectionNotes:
          response.reflectionNotes + parseFloat(item.reflectionNotes),
      };
    }
    return {
      courseNavigation: response.courseNavigation / FilteredTemp.length,
      endOfChapter: response.endOfChapter / FilteredTemp.length,
      CoPMarks: response.CoPMarks / FilteredTemp.length,
      classroomApplication: response.classroomApplication / FilteredTemp.length,
      selfAssesment: response.selfAssesment / FilteredTemp.length,
      endOfModule:
        response.endOfModule / FilteredTemp.length / this.getModules().length,
      endOfCourse:
        this.props.data.length > 0
          ? parseFloat(this.props.data[0].endOfCourse)
          : 0,
      reflectionNotes: response.reflectionNotes / FilteredTemp.length,
    };
  };
  getUserSummary = (staff_code: string): number => {
    const selected = this.props.data.filter(
      (itm) => itm.staff_code === staff_code
    );
    var totalTeacherPractice: number = 0;
    for (const item of selected) {
      totalTeacherPractice += this.getTeacherPractice(item);
    }
    if (selected.length === 0) {
      return 0;
    }
    return parseFloat(
      (
        (totalTeacherPractice / selected.length +
          this.getTotalAverage(staff_code).courseNavigation +
          this.getTotalAverage(staff_code).endOfChapter +
          this.getTotalAverage(staff_code).endOfCourse +
          this.getTotalAverage(staff_code).endOfModule +
          this.getTotalAverage(staff_code).selfAssesment) /
        6
      ).toFixed(0)
    );
  };
  getUserReport = (staff_code: string) =>
    this.props.data.filter((itm) => itm.staff_code === staff_code);
  getItemAverage = (data: ProgressReportInterface) =>
    (
      (parseFloat(data.courseNavigation) +
        parseFloat(data.endOfChapter) +
        parseFloat(data.endOfCourse) +
        parseFloat(data.endOfModule) +
        parseFloat(data.selfAssesment) +
        this.getTeacherPractice(data)) /
      6
    ).toFixed(1);
  getAverageUserReport = (staff_code: string) => {
    var total = 0;
    for (const item of this.getUserReport(staff_code)) {
      total += parseFloat(this.getItemAverage(item));
    }
    return (total / this.getUserReport(staff_code).length).toFixed(0);
  };
  DownloadCertificates = (cohortId: string) => {
    this.setState({ loading: true, downloadUrl: "", success: "", error: "" });
    FC_DownloadCohortTrainingCertificates(
      cohortId,
      (
        loading: boolean,
        res: {
          type: "success" | "error";
          msg: string;
          downloadUrl: string;
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "success") {
          this.setState({ success: res.msg, downloadUrl: res.downloadUrl });
          setTimeout(() => {
            this.setState({ loading: false, onBulkDownload: false });
          }, 500);
        }
        if (res?.type === "error") {
          this.setState({ error: res.msg });
        }
      }
    );
  };
  DownloadUserCertificates = (staff_code: string, cohortId: string) => {
    this.setState({ loading: true, downloadUrl: "", success: "", error: "" });
    FC_DownloadIndividualTrainingCertificates(
      staff_code,
      cohortId,
      (
        loading: boolean,
        res: {
          type: "success" | "error";
          msg: string;
          downloadUrl: string;
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "success") {
          this.setState({ success: res.msg, downloadUrl: res.downloadUrl });
          setTimeout(() => {
            this.setState({ loading: false, onBulkDownload: false });
          }, 500);
        }
        if (res?.type === "error") {
          this.setState({ error: res.msg });
        }
      }
    );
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

  getTotalTeacherPractice = () => {
    var total: number = 0;
    for (const item of this.props.data) {
      total += this.getTeacherPractice(item);
    }
    return (total / this.props.data.length).toFixed(1);
  };
  getModules = () => {
    var moduleIds: string[] = [];
    for (const item of this.props.data) {
      if (moduleIds.find((itm) => item.moduleId === itm) === undefined) {
        moduleIds = [...moduleIds, item.moduleId];
      }
    }
    return moduleIds;
  };
  getTotal = (type: GeneralReportTypeEnum) => {
    var total: number = 0;
    for (const item of this.props.data) {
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

  render() {
    return (
      <Fragment>
        <div className="p-1 bg-white rounded-md">
          <div className="">
            <div className="font-bold text-lg mb-2 px-3 pt-2">Tabular Data</div>
            <div className="flex flex-row items-center justify-between w-full gap-2 mb-3 px-1">
              <SearchInput
                searchData={this.state.searchValue}
                onChange={(value: string) =>
                  this.setState({ searchValue: value })
                }
              />
              <div className="relative">
                <div
                  onClick={() =>
                    this.setState({
                      onBulkDownload: !this.state.onBulkDownload,
                    })
                  }
                  className="px-4 py-2 text-center w-44 rounded-md bg-primary-700 hover:bg-primary-800 text-white cursor-pointer text-sm"
                >
                  Bulk Certificates
                </div>
                {this.state.onBulkDownload === true && (
                  <div
                    className="absolute pt-1 right-0 z-10 shadow-xl animate__animated animate__fadeInUp animate__faster"
                    style={{ minWidth: "500px" }}
                  >
                    <div className="bg-white rounded-md p-3">
                      <div className="mb-1 -mt-1 flex flex-row items-center gap-2">
                        <BackButton
                          title={"Back"}
                          className="text-sm bg-accent-200 text-accent-900 rounded-md"
                          onClick={() =>
                            this.setState({ onBulkDownload: false })
                          }
                        />
                        <div className="font-bold text-base">Choose cohort</div>
                      </div>
                      <div className="rounded-md overflow-hidden border border-gray-100">
                        {this.state.success !== "" && (
                          <div className="py-2">
                            <Alert
                              alertType={AlertType.SUCCESS}
                              title={this.state.success}
                              close={() =>
                                this.setState({ success: "", error: "" })
                              }
                            />
                          </div>
                        )}
                        {this.state.error !== "" && (
                          <div className="py-2">
                            <Alert
                              alertType={AlertType.DANGER}
                              title={this.state.error}
                              close={() =>
                                this.setState({ success: "", error: "" })
                              }
                            />
                          </div>
                        )}
                        {this.state.loading === true ? (
                          <div className="pt-3">
                            <Loading />
                          </div>
                        ) : (
                          this.props.cohorts.map((item, i) => (
                            <div
                              key={i + 1}
                              className={`p-3 py-2 w-full text-xs cursor-pointer bg-white text-black hover:bg-accent-200 hover:text-accent-900 ${
                                this.props.cohorts[0].cohortId === item.cohortId
                                  ? ""
                                  : "border-t"
                              } border-gray-100 flex flex-row items-center justify-between gap-2 group`}
                              onClick={() =>
                                this.DownloadCertificates(item.cohortId)
                              }
                            >
                              <div className="flex flex-row items-center gap-2">
                                <div>
                                  <IoIosCheckmarkCircleOutline className="text-lg text-gray-400 group-hover:text-black" />
                                </div>
                                <div>{item.cohortName}</div>
                              </div>
                              <div>
                                <BsDownload className="text-lg text-accent-900 group-hover:text-black" />
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <ExportToExcel
                fileData={this.getUsersList().map((item, i) => ({
                  "#": i + 1,
                  "Staff Code": item.staff_code,
                  "Full Name": item.traineeName,
                  Gender: item.gender,
                  Age: item.age,
                  "School Code": item.school_code,
                  "School Name": item.school_name,
                  District: item.district_name,
                  Sector: item.sector_name,
                  "Course Navigation(%)": `${this.getTotalAverage(
                    item.staff_code
                  ).courseNavigation.toFixed(1)}`,
                  "End of Chapter(%)": `${this.getTotalAverage(
                    item.staff_code
                  ).endOfChapter.toFixed(1)}`,
                  "CoP(%)": `${this.getTotalAverage(
                    item.staff_code
                  ).CoPMarks.toFixed(1)}`,
                  "Classroom Application(%)": `${this.getTotalAverage(
                    item.staff_code
                  ).classroomApplication.toFixed(1)}`,
                  "End of Module(%)": `${this.getTotalAverage(
                    item.staff_code
                  ).endOfModule.toFixed(1)}`,
                  "Self Assessment(%)": `${this.getTotalAverage(
                    item.staff_code
                  ).selfAssesment.toFixed(1)}`,
                  "Reflection Notes(%)": `${this.getTotalAverage(
                    item.staff_code
                  ).reflectionNotes.toFixed(1)}`,
                  "Average Marks(%)": `${this.getUserSummary(item.staff_code)}`,
                }))}
                fileName={`Average marks report details`}
                btnName="Download Report"
              />
            </div>
          </div>
          <div className="w-full overflow-x-auto">
            <table className="min-w-full w-auto text-xs text-left">
              <thead>
                <tr>
                  <th className="p-2 border text-center">#</th>
                  <th className="p-2 border">Staff Code</th>
                  <th className="p-2 border">Full Name</th>
                  <th className="p-2 border">Gender</th>
                  <th className="p-2 border">Age</th>
                  <th className="p-2 border truncate">School Code</th>
                  <th className="p-2 border truncate">School Name</th>
                  <th className="p-2 border">District</th>
                  <th className="p-2 border">Sector</th>
                  <th className="p-2 border truncate">Average Marks(%)</th>
                  <th className="p-2 border truncate">End of Course</th>
                  <th className="p-2 border">End of Module</th>
                  <th className="p-2 border">End of Chapter</th>
                  <th className="p-2 border truncate">Course Navigation</th>
                  <th className="p-2 border truncate">Self Assessment</th>
                  <th className="p-2 border truncate">CoP Marks</th>
                  <th className="p-2 border truncate">Classroom Application</th>
                  <th className="p-2 border truncate">Reflection Notes</th>
                </tr>
              </thead>
              <tbody>
                {this.getUsersList().map((item, i) => (
                  <tr
                    key={i + 1}
                    className="group cursor-pointer hover:text-accent-900 hover:bg-accent-200 relative"
                    onClick={() =>
                      this.setState({
                        selectedUserReport:
                          this.state.selectedUserReport?.staff_code ===
                          item.staff_code
                            ? null
                            : item,
                      })
                    }
                  >
                    <td className="p-2 border text-center">{i + 1}</td>
                    <td className="p-2 border truncate">{item.staff_code}</td>
                    <td className="p-2 border truncate">{item.traineeName}</td>
                    <td className="p-2 border truncate">{item.gender}</td>
                    <td className="p-2 border truncate">{item.age}</td>
                    <td className="p-2 border truncate">{item.school_code}</td>
                    <td className="p-2 border truncate">{item.school_name}</td>
                    <td className="p-2 border">{item.district_name}</td>
                    <td className="p-2 border">{item.sector_name}</td>
                    <td
                      className={`p-2 border ${
                        this.getUserSummary(item.staff_code) <= 0
                          ? "text-red-600 bg-red-50 group-hover:bg-red-600 group-hover:text-white"
                          : this.getUserSummary(item.staff_code) < 50
                          ? "text-accent-900"
                          : "text-primary-800 group-hover:bg-primary-800 group-hover:text-white"
                      }`}
                    >
                      {this.getUserSummary(item.staff_code)}%
                    </td>
                    <td className="p-2 border">
                      {parseFloat(
                        this.getTotalAverage(item.staff_code)
                          .endOfCourse as unknown as string
                      ).toFixed(1)}
                    </td>
                    <td className="p-2 border">
                      {this.getTotalAverage(
                        item.staff_code
                      ).endOfModule.toFixed(1)}
                    </td>
                    <td className="p-2 border">
                      {this.getTotalAverage(
                        item.staff_code
                      ).endOfChapter.toFixed(1)}
                    </td>
                    <td className="p-2 border">
                      {this.getTotalAverage(
                        item.staff_code
                      ).courseNavigation.toFixed(1)}
                    </td>
                    <td className="p-2 border">
                      {this.getTotalAverage(
                        item.staff_code
                      ).selfAssesment.toFixed(1)}
                    </td>
                    <td className="p-2 border">
                      {this.getTotalAverage(item.staff_code).CoPMarks.toFixed(
                        1
                      )}
                    </td>
                    <td className="p-2 border">
                      {this.getTotalAverage(
                        item.staff_code
                      ).classroomApplication.toFixed(1)}
                    </td>
                    <td className="p-2 border">
                      {this.getTotalAverage(
                        item.staff_code
                      ).reflectionNotes.toFixed(1)}
                    </td>
                    <>
                      {this.state.selectedUserReport !== null &&
                        this.state.selectedUserReport.staff_code ===
                          item.staff_code && (
                          <div className="bg-white rounded-md absolute top-2 left-2 z-10 p-3 shadow-xl text-black">
                            <div className="">
                              <div className="flex flex-row items-center gap-2 mb-2">
                                <BackButton
                                  title="Back"
                                  className="bg-accent-200 text-accent-900 hover:bg-accent-400 text-sm"
                                  onClick={() =>
                                    this.setState({
                                      selectedUserReport: null,
                                      error: "",
                                      success: "",
                                    })
                                  }
                                />
                                <div className="font-light text-lg">
                                  SELECTED:{" "}
                                  <span className="font-bold">
                                    {this.state.selectedUserReport.traineeName}
                                  </span>
                                </div>
                              </div>
                              <div
                                style={{ maxWidth: "800px", overflowX: "auto" }}
                              >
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
                                      <th className="border p-2">
                                        End of Course
                                      </th>
                                      <th className="border p-2">
                                        End of Module
                                      </th>
                                      <th className="border p-2">
                                        End of Chapter
                                      </th>
                                      <th className="border p-2">
                                        Course Navigation
                                      </th>
                                      <th className="border p-2">
                                        Self Assessment
                                      </th>
                                      <th className="border p-2">
                                        Teacher Practice
                                      </th>
                                      <th className="border p-2">Average(%)</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {this.getUserReport(
                                      this.state.selectedUserReport.staff_code
                                    ).map((item, i) => (
                                      <tr key={(i = 1)}>
                                        <td className="border p-2">{i + 1}</td>
                                        <td className=" p-2 truncate text-primary-800">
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
                                      <td
                                        colSpan={4}
                                        className="border p-2"
                                      ></td>
                                      <td className="border p-2">
                                        {this.getUserReport(
                                          this.state.selectedUserReport
                                            .staff_code
                                        ).length > 0 &&
                                          this.getUserReport(
                                            this.state.selectedUserReport
                                              .staff_code
                                          )[0].endOfCourse}
                                      </td>
                                      <td className="border p-2">
                                        {" "}
                                        {(
                                          this.getTotal(
                                            GeneralReportTypeEnum.endOfModule
                                          ) /
                                          this.getUserReport(
                                            this.state.selectedUserReport
                                              .staff_code
                                          ).length /
                                          this.getModules().length
                                        ).toFixed(1)}
                                      </td>
                                      <td className="border p-2">
                                        {(
                                          this.getTotal(
                                            GeneralReportTypeEnum.endOfChapter
                                          ) /
                                          this.getUserReport(
                                            this.state.selectedUserReport
                                              .staff_code
                                          ).length
                                        ).toFixed(1)}
                                      </td>
                                      <td className="border p-2">
                                        {(
                                          this.getTotal(
                                            GeneralReportTypeEnum.courseNavigation
                                          ) /
                                          this.getUserReport(
                                            this.state.selectedUserReport
                                              .staff_code
                                          ).length
                                        ).toFixed(1)}
                                      </td>
                                      <td className="border p-2">
                                        {(
                                          this.getTotal(
                                            GeneralReportTypeEnum.selfAssesment
                                          ) /
                                          this.getUserReport(
                                            this.state.selectedUserReport
                                              .staff_code
                                          ).length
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
                                        {this.getAverageUserReport(
                                          this.state.selectedUserReport
                                            .staff_code
                                        )}
                                        %
                                      </td>
                                    </tr>
                                  </tbody>
                                </table>
                                {this.state.success !== "" && (
                                  <div className="py-2">
                                    <Alert
                                      alertType={AlertType.SUCCESS}
                                      title={this.state.success}
                                      close={() =>
                                        this.setState({
                                          success: "",
                                          error: "",
                                        })
                                      }
                                    />
                                  </div>
                                )}
                                {this.state.error !== "" && (
                                  <div className="py-2">
                                    <Alert
                                      alertType={AlertType.DANGER}
                                      title={this.state.error}
                                      close={() =>
                                        this.setState({
                                          success: "",
                                          error: "",
                                        })
                                      }
                                    />
                                  </div>
                                )}
                                {this.state.loading === true ? (
                                  <div className="pt-3">
                                    {" "}
                                    <Loading />
                                  </div>
                                ) : (
                                  <div className="flex flex-row items-center justify-end pt-2">
                                    {this.state.selectedUserReport !== null &&
                                    parseFloat(
                                      this.getAverageUserReport(
                                        this.state.selectedUserReport.staff_code
                                      )
                                    ) >= 70 ? (
                                      <div
                                        onClick={() =>
                                          this.DownloadUserCertificates(
                                            item.staff_code,
                                            item.cohortId
                                          )
                                        }
                                        className="px-4 py-2 text-sm bg-green-600 text-white cursor-pointer w-max rounded-md"
                                      >
                                        Generate Certificate
                                      </div>
                                    ) : (
                                      <div
                                        className="px-4 py-2 text-sm bg-gray-400 text-white cursor-not-allowed w-max rounded-md"
                                        title="Certificate is available for 70% and above average marks"
                                      >
                                        Certificate is not available for marks
                                        below 70%
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                    </>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Fragment>
    );
  }
}
