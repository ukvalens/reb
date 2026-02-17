import React, { Component } from "react";
import {
  AssignedTraineeInterface,
  CohortInterface,
  SSLReportInterface,
  UserRoleInterface,
} from "../../../actions";
import BackButton from "../../Fragments/BackButton";
import { CoPReportDetails } from "./CoPReportDetails";
import { DATE } from "../../../utils/functions";
import ExportToExcel from "../../GenerateReport/ExportToExcel";
import SelectCustom from "../../SelectCustom/SelectCustom";
import { RiArrowDropDownLine, RiArrowDropUpLine } from "react-icons/ri";
import { BsCheckCircle } from "react-icons/bs";

enum ReportType {
  BySchools = "BySchools",
  Consolidated = "Consolidated",
}

interface SSLReportsProps {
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
  reports: SSLReportInterface[];
  onBack: () => void;
  cohorts: CohortInterface[];
}
interface SSLReportsState {
  selectedSchool: {
    school_code: string;
    school_name: string;
    district_name: string;
    sector_name: string;
  } | null;
  loading: boolean;
  error: string;
  reportType: ReportType;
  openSelectCohort: boolean;
  selectCohort: CohortInterface | null;
}

export class SSLReports extends Component<SSLReportsProps, SSLReportsState> {
  constructor(props: SSLReportsProps) {
    super(props);
    this.state = {
      selectedSchool: null,
      loading: false,
      error: "",
      reportType: ReportType.BySchools,
      openSelectCohort: false,
      selectCohort: null,
    };
  }
  getSchools = () => {
    var response: {
      school_code: string;
      school_name: string;
      district_name: string;
      sector_name: string;
    }[] = [];
    for (const item of this.props.reports.filter(
      (itm) =>
        this.state.selectCohort === null ||
        itm.cohortsId.toString() === this.state.selectCohort.cohortId.toString()
    )) {
      if (
        response.find(
          (itm) => itm.school_code.toString() === item.school_code.toString()
        ) === undefined
      ) {
        response.push({
          school_code: item.school_code,
          school_name: item.school_name,
          district_name: item.district_name,
          sector_name: item.sector_name,
        });
      }
    }
    return response;
  };
  getSchoolReport = (school_code: string) => {
    const response = this.props.reports.find(
      (itm) => itm.school_code.toString() === school_code.toString()
    );
    return response ?? null;
  };
  getRoles = () => {
    this.setState({ loading: true });
    this.props.FC_GetRoles(
      (
        loading: boolean,
        res: {
          type: "SUCCESS" | "ERROR";
          msg: string;
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "ERROR") {
          this.setState({ error: res.msg });
        }
      }
    );
  };
  getRoleName = (role_id: string) => {
    if (this.props.roles === null) {
      return "";
    }
    const res = this.props.roles.find(
      (itm) => itm.role_id.toString() === role_id.toString()
    );
    if (res !== undefined) {
      return res.role;
    } else {
      return "";
    }
  };
  componentDidMount(): void {
    if (this.props.roles === null) {
      this.getRoles();
    }
  }
  render() {
    if (
      this.state.selectedSchool !== null &&
      this.getSchoolReport(this.state.selectedSchool.school_code) !== null
    ) {
      const selectedSchoolReport = this.getSchoolReport(
        this.state.selectedSchool.school_code
      )!;
      return (
        <CoPReportDetails
          selectedSchool={selectedSchoolReport}
          loading={this.state.loading}
          roles={this.props.roles}
          onBack={() => this.setState({ selectedSchool: null })}
        />
      );
    }
    const FilteredData = this.props.reports.filter(
      (itm) =>
        this.state.selectCohort === null ||
        itm.cohortsId.toString() === this.state.selectCohort.cohortId.toString()
    );
    return (
      <div
        className="h-full overflow-y-auto"
        style={{ height: "calc(100vh - 86px)" }}
      >
        <div className="p-3 border-b flex flex-row items-center justify-between gap-2 w-full">
          <div className="flex flex-row items-center gap-2">
            <BackButton
              title="Back"
              className="text-sm bg-accent-200 hover:bg-accent-400 text-accent-900 rounded-md"
              onClick={this.props.onBack}
            />
            <div className="font-bold">{"SSLs Reports"}</div>
          </div>
          <div className="flex flex-row items-center justify-end gap-0">
            <div className="relative mr-3">
              <div
                onClick={() =>
                  this.setState({
                    openSelectCohort: !this.state.openSelectCohort,
                  })
                }
                className={`w-80 hover:border-primary-700 hover:text-primary-800 rounded-md px-2 py-2 pr-1 ${
                  this.state.selectCohort === null ? "pl-3" : ""
                } cursor-pointer border flex flex-row items-center justify-between gap-2 text-sm`}
              >
                <div className="flex flex-row items-center gap-2">
                  {this.state.selectCohort !== null && (
                    <div>
                      <BsCheckCircle className="text-lg text-green-600" />
                    </div>
                  )}
                  {this.state.selectCohort === null ? (
                    <div className="">Choose cohort</div>
                  ) : (
                    <div className="">
                      Cohort:{" "}
                      <span className="font-bold">
                        {this.state.selectCohort.cohortName}
                      </span>
                    </div>
                  )}
                </div>
                <div className="text-2xl">
                  {this.state.openSelectCohort === true ? (
                    <RiArrowDropUpLine />
                  ) : (
                    <RiArrowDropDownLine />
                  )}
                </div>
              </div>
              {this.state.openSelectCohort === true && (
                <div className="absolute left-0 right-0 pt-1">
                  <SelectCustom
                    loading={false}
                    id={"cohortId"}
                    title={"cohortName"}
                    close={() => this.setState({ openSelectCohort: false })}
                    data={this.props.cohorts}
                    click={(data: CohortInterface) => {
                      const selected = this.props.cohorts.find(
                        (itm) =>
                          itm.cohortId.toString() === data.cohortId.toString()
                      );
                      if (selected !== undefined) {
                        this.setState({
                          selectCohort: selected,
                          openSelectCohort: false,
                        });
                      }
                    }}
                  />
                </div>
              )}
            </div>
            {[
              { key: ReportType.BySchools, value: "Schools" },
              { key: ReportType.Consolidated, value: "Consolidated report" },
            ].map((menu, m) => (
              <div
                onClick={() => this.setState({ reportType: menu.key })}
                key={m + 1}
                className={`px-7 py-2 text-sm border-b-2 cursor-pointer truncate ${
                  this.state.reportType === menu.key
                    ? "border-accent-800 font-bold"
                    : "hover:bg-accent-200 hover:text-accent-950 hover:border-accent-800"
                }`}
              >
                {menu.value}
              </div>
            ))}
            <div className="pl-2">
              <ExportToExcel
                fileData={FilteredData.map((item, i) => ({
                  "#": i + 1,
                  "School code": item.school_code,
                  "School name": item.school_name,
                  "District code": item.district_code,
                  "District name": item.district_name,
                  "Sector code": item.sector_code,
                  "Sector name": item.sector_name,
                  "Itariki igaragaza igihe inama y’ihuriro yabereyeho": DATE(
                    item.meeting_date,
                    "DD/MM/YYYY"
                  ),
                  "Amazina y’uwayoboye inama n’icyo akora": (
                    JSON.parse(
                      item.meeting_supervisor
                    ) as AssignedTraineeInterface
                  ).traineeName,
                  "Uwayoboye inama icyo akora": this.getRoleName(
                    item.meeting_supervisor_occupation
                  ),
                  "Ibyagenze neza mu nama y’ihuriro": (
                    JSON.parse(item.meeting_benefits) as string[]
                  )
                    .map((benefit) => benefit)
                    .join(","),
                  "Ibikeneye kunozwa cyangwa n’imbogamizi zagaragaye": (
                    JSON.parse(item.meeting_drawback) as string[]
                  )
                    .map((benefit) => benefit)
                    .join(","),
                  "Ingamba zifashishijwe mu gukemura imbogamizi": (
                    JSON.parse(item.meeting_strategy) as string[]
                  )
                    .map((benefit) => benefit)
                    .join(","),
                  "Ibindi: Ibibazo bitashoboye gukemuka biza gushyikirizwa umuyobozi w’ikigo k’ishuri":
                    (JSON.parse(item.drawback_to_submit_at_school) as string[])
                      .map((benefit) => benefit)
                      .join(","),
                  "Urutonde rw’abitabiriye inama y’ihuriro":
                    item.meeting_attendance
                      .map(
                        (attendance) =>
                          `${attendance.full_name} (${attendance.staff_code}) - ${attendance.phone_number}`
                      )
                      .join(","),
                  "Itariki y’inama y’ubutaha": DATE(
                    item.next_meeting_date,
                    "DD/MM/YYYY"
                  ),
                  "Umuyobozi w’inama y’ubutaha": (
                    JSON.parse(
                      item.next_meeting_superviser
                    ) as AssignedTraineeInterface
                  ).traineeName,
                }))}
                fileName={"CoP reports submitted"}
                className="hover:bg-green-600 hover:text-white flex flex-row items-center gap-2 rounded-md bg-white border border-green-500 text-green-600 px-3 py-1 pl-2"
              />
            </div>
          </div>
        </div>
        <div
          className="w-full h-full p-3 overflow-x-auto overflow-y-auto bg-gray-100"
          style={{ height: "calc(100vh - 151px)" }}
        >
          {this.state.reportType === ReportType.Consolidated ? (
            <table className="text-xs min-w-full text-left bg-white">
              <thead>
                <tr>
                  <th className="border p-2 text-center">#</th>
                  <th className="border p-2 truncate">School code</th>
                  <th className="border p-2 truncate">School name</th>
                  <th className="border p-2">District</th>
                  <th className="border p-2">Sector</th>
                  <th className="border p-2">
                    Itariki igaragaza igihe inama y’ihuriro yabereyeho
                  </th>
                  <th className="border p-2">
                    Amazina y’uwayoboye inama n’icyo akora
                  </th>
                  <th className="border p-2">Uwayoboye inama icyo akora</th>
                  <th className="border p-2">
                    Ibyagenze neza mu nama y’ihuriro
                  </th>
                  <th className="border p-2">
                    Ibikeneye kunozwa cyangwa n’imbogamizi zagaragaye
                  </th>
                  <th className="border p-2">
                    Ingamba zifashishijwe mu gukemura imbogamizi
                  </th>
                  <th className="border p-2">
                    Ibindi: Ibibazo bitashoboye gukemuka biza gushyikirizwa
                    umuyobozi w’ikigo k’ishuri
                  </th>
                  <th className="border p-2">
                    Urutonde rw’abitabiriye inama y’ihuriro
                  </th>
                  <th className="border p-2">Itariki y’inama y’ubutaha</th>
                  <th className="border p-2">Umuyobozi w’inama y’ubutaha</th>
                </tr>
              </thead>
              <tbody>
                {FilteredData.map((item, i) => (
                  <tr
                    key={i + 1}
                    onClick={() => this.setState({ selectedSchool: item })}
                    className="hover:text-accent-900 hover:bg-accent-200 cursor-pointer"
                  >
                    <td className="border p-2 text-center">{i + 1}</td>
                    <td className="border p-2">{item.school_code}</td>
                    <td className="border p-2 truncate">{item.school_name}</td>
                    <td className="border p-2">{item.district_name}</td>
                    <td className="border p-2">{item.sector_name}</td>
                    <td className="border p-2">
                      {DATE(item.meeting_date, "DD/MM/YYYY")}
                    </td>
                    <td className="border p-2 truncate">
                      {
                        (
                          JSON.parse(
                            item.meeting_supervisor
                          ) as AssignedTraineeInterface
                        ).traineeName
                      }
                    </td>
                    <td className="border p-2 truncate">
                      {this.getRoleName(item.meeting_supervisor_occupation)}
                    </td>
                    <td
                      className="border p-2"
                      style={{ width: "auto", minWidth: "400px" }}
                    >
                      {(JSON.parse(item.meeting_benefits) as string[])
                        .map((benefit) => benefit)
                        .join(",")}
                    </td>
                    <td
                      className="border p-2"
                      style={{ width: "auto", minWidth: "400px" }}
                    >
                      {(JSON.parse(item.meeting_drawback) as string[])
                        .map((benefit) => benefit)
                        .join(",")}
                    </td>
                    <td
                      className="border p-2"
                      style={{ width: "auto", minWidth: "400px" }}
                    >
                      {(JSON.parse(item.meeting_strategy) as string[])
                        .map((benefit) => benefit)
                        .join(",")}
                    </td>
                    <td
                      className="border p-2"
                      style={{ width: "auto", minWidth: "400px" }}
                    >
                      {(
                        JSON.parse(
                          item.drawback_to_submit_at_school
                        ) as string[]
                      )
                        .map((benefit) => benefit)
                        .join(",")}
                    </td>
                    <td
                      className="border p-2"
                      style={{ width: "auto", minWidth: "800px" }}
                    >
                      {item.meeting_attendance
                        .map(
                          (attendance) =>
                            `${attendance.full_name} (${attendance.staff_code})`
                        )
                        .join(",")}
                    </td>
                    <td className="border p-2 truncate">
                      {DATE(item.next_meeting_date, "DD/MM/YYYY")}
                    </td>
                    <td className="border p-2 truncate">
                      {
                        (
                          JSON.parse(
                            item.next_meeting_superviser
                          ) as AssignedTraineeInterface
                        ).traineeName
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="text-xs min-w-full text-left bg-white">
              <thead>
                <tr>
                  <th className="border p-2 text-center">#</th>
                  <th className="border p-2 truncate">School code</th>
                  <th className="border p-2 truncate">School name</th>
                  <th className="border p-2">District</th>
                  <th className="border p-2">Sector</th>
                </tr>
              </thead>
              <tbody>
                {this.getSchools().map((item, i) => (
                  <tr
                    key={i + 1}
                    onClick={() => this.setState({ selectedSchool: item })}
                    className="hover:text-accent-900 hover:bg-accent-200 cursor-pointer"
                  >
                    <td className="border p-2 text-center">{i + 1}</td>
                    <td className="border p-2">{item.school_code}</td>
                    <td className="border p-2 truncate">{item.school_name}</td>
                    <td className="border p-2">{item.district_name}</td>
                    <td className="border p-2">{item.sector_name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  }
}
