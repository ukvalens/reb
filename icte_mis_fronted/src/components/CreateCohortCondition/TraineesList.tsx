import React, { Component } from "react";
import {
  CombinationItemInterface,
  GradeItemInterface,
  SchoolInterface,
  TraineeInterface,
} from "../../actions";
import { RiDraftLine, RiSearchLine } from "react-icons/ri";
import { IoReloadSharp } from "react-icons/io5";
import { commaFy } from "../../utils/functions";
import SearchInput from "../Fragments/SearchInput";
import { MdOutlineSave } from "react-icons/md";

enum TabsEnum {
  List = "List",
  Summary = "Summary",
}

interface TraineesListProps {
  trainees: TraineeInterface[];
  onReset: () => void;
  onSaveResult: () => void;
}
interface TraineesListState {
  searchData: string;
  tab: TabsEnum;
}

export class TraineesList extends Component<
  TraineesListProps,
  TraineesListState
> {
  constructor(props: TraineesListProps) {
    super(props);
    this.state = {
      searchData: "",
      tab: TabsEnum.Summary,
    };
  }
  getSchoolsList = (): SchoolInterface[] => {
    var response: SchoolInterface[] = [];
    for (const item of this.props.trainees) {
      if (
        response.find((itm) => itm.school_code === item.school_code) ===
        undefined
      ) {
        response.push({
          school_code: item.school_code,
          school_name: item.school_name,
          region_code: "",
          school_category: "",
          school_id: "",
          school_status: "",
          cell_code: "",
          cell_name: "",
          district_code: item.district_code,
          district_name: item.district_code,
          province_code: "",
          province_name: "",
          sector_code: "",
          sector_name: "",
          village_id: "",
          village_name: ""
        });
      }
    }
    return response;
  };
  getCombinationsList = (): CombinationItemInterface[] => {
    var response: CombinationItemInterface[] = [];
    for (const item of this.props.trainees) {
      if (
        response.find(
          (itm) => itm.combination_name === item.combination_name
        ) === undefined
      ) {
        response.push({
          combination_code: item.combination_name, //Name
          combination_name: item.combination_name,
        });
      }
    }
    return response;
  };
  getGradesList = (): GradeItemInterface[] => {
    var response: GradeItemInterface[] = [];
    for (const item of this.props.trainees) {
      if (
        response.find((itm) => itm.grade_name === item.grade_name) === undefined
      ) {
        response.push({
          grade_code: item.grade_name, //Name
          grade_name: item.grade_name,
        });
      }
    }
    return response;
  };
  getCandidatesBySchoolCode = (school_code: string): number => {
    const response = this.props.trainees.filter(
      (itm) => itm.school_code === school_code
    );
    return response.length;
  };
  getCandidatesByCombinationName = (combination_name: string): number => {
    const response = this.props.trainees.filter(
      (itm) => itm.combination_name === combination_name
    );
    return response.length;
  };
  getCandidatesByGradeName = (grade_name: string): number => {
    const response = this.props.trainees.filter(
      (itm) => itm.grade_name === grade_name
    );
    return response.length;
  };
  render() {
    return (
      <div>
        <div className="pb-3 flex flex-row items-center justify-between gap-2">
          <div className="flex flex-row items-center gap-2">
            <div>
              <RiDraftLine className="text-3xl text-primary-700" />
            </div>
            <div>
              <div className="font-bold text-lg flex flex-row items-center gap-2">
                <div>List of candidates</div>
                <div className="px-2 py-0 text-sm rounded-lg bg-primary-700 text-white font-normal">
                  Total: {commaFy(this.props.trainees.length)}
                </div>
              </div>
            </div>
          </div>
          <div>
            <div
              onClick={this.props.onReset}
              className="w-max truncate bg-accent-200 hover:bg-accent-400 text-accent-900 text-sm px-4 py-2 rounded-md cursor-pointer flex flex-row items-center justify-center gap-2"
            >
              <div>
                <IoReloadSharp className="text-lg" />
              </div>
              <span>Reset the list</span>
            </div>
          </div>
        </div>
        {this.props.trainees.length === 0 ? (
          <div>
            <div className="bg-gray-100 rounded-lg p-6 h-full flex flex-col items-center justify-center text-center">
              <div className="pb-3">
                <RiSearchLine className="text-7xl text-gray-300" />
              </div>
              <span className="text-2xl font-bold animate__animated animate__fadeIn">
                No result found
              </span>
              <span className="text-base text-gray-500">
                No users found that meet the condition set
              </span>
            </div>
          </div>
        ) : (
          <>
            <div className="pb-2 flex flex-row items-center justify-between gap-3">
              <div
                className={`border-b flex flex-row items-center gap-0 ${
                  this.state.tab === TabsEnum.Summary ? "w-full" : ""
                }`}
              >
                {[
                  {
                    caption: "Summary",
                    key: TabsEnum.Summary,
                  },
                  {
                    caption: "List",
                    key: TabsEnum.List,
                  },
                ].map((tab, t) => (
                  <div
                    key={t + 1}
                    className={`px-5 py-3 pt-1 text-sm w-max cursor-pointer ${
                      this.state.tab === tab.key
                        ? "font-bold border-b-2 border-yellow-500"
                        : "px-5 py-3 text-sm w-max cursor-pointer hover:text-accent-900"
                    }`}
                    onClick={() => this.setState({ tab: tab.key })}
                  >
                    {tab.caption}
                  </div>
                ))}
              </div>
              {this.state.tab === TabsEnum.List && (
                <SearchInput
                  searchData={this.state.searchData}
                  onChange={(value: string) =>
                    this.setState({ searchData: value })
                  }
                />
              )}
              <div
                onClick={this.props.onSaveResult}
                className="w-max bg-green-500 hover:bg-green-600 text-white text-sm px-4 py-2 rounded-md cursor-pointer flex flex-row items-center justify-center gap-2"
              >
                <div>
                  <MdOutlineSave className="text-lg" />
                </div>
                <span className="truncate">Save Condition</span>
              </div>
            </div>
            {this.state.tab === TabsEnum.List ? (
              <div
                className="w-full overflow-x-auto overflow-y-auto"
                style={{ height: "400px" }}
              >
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr>
                      <th className="border p-2 text-center">#</th>
                      <th className="border p-2 truncate">Staff Code</th>
                      <th className="border p-2 truncate">Full Names</th>
                      <th className="border p-2 truncate w-1">School Code</th>
                      <th className="border p-2 truncate">School Names</th>
                      <th className="border p-2 truncate">Subject</th>
                      <th className="border p-2 truncate">Grade</th>
                      <th className="border p-2 truncate">Combination</th>
                      <th className="border p-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {this.props.trainees.map((item, i) => (
                      <tr key={i + 1}>
                        <td className="border p-2 text-center">
                          {commaFy(i + 1)}
                        </td>
                        <td className="border p-2 w-1">{item.staff_code}</td>
                        <td className="border p-2 truncate">
                          {item.full_name}
                        </td>
                        <td className="border p-2">{item.school_code}</td>
                        <td className="border p-2 truncate w-1">
                          {item.school_name}
                        </td>
                        <td className="border p-2 truncate w-1">
                          {item.course_name}
                        </td>
                        <td className="border p-2 truncate w-1">
                          {item.grade_name}
                        </td>
                        <td className="border p-2 truncate w-1">
                          {item.combination_name}
                        </td>
                        <td className="border p-1 w-1">
                          <div className="w-max rounded-md bg-accent-200 hover:bg-accent-400 text-accent-900 text-xs px-4 py-2 cursor-pointer">
                            Details
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="overflow-y-auto" style={{ height: "400px" }}>
                <div className="grid grid-cols-12 gap-2 mb-2">
                  <div className="col-span-12 animate__animated animate__fadeInUp animate__faster">
                    <div className="rounded-lg p-4 bg-primary-50">
                      <div className="flex flex-row items-center justify-between gap-3">
                        <div className="font-bold text-primary-80 text-sm">
                          Combinations
                        </div>
                        <div className="flex flex-row items-center justify-end gap-2">
                          {/* <span className="text-sm font-bold text-gray-500">
                            Total combinations:
                          </span> */}
                          <div className="px-2 py-0 text-base w-max text-accent-900 bg-white rounded-lg">
                            {commaFy(this.getCombinationsList().length)}
                          </div>
                        </div>
                      </div>
                      <div className="pt-4 text-sm">
                        {this.getCombinationsList().map((item, i) => (
                          <div
                            className={`flex flex-row items-center justify-between gap-3 ${
                              this.getCombinationsList().length > 0 &&
                              item.combination_name ===
                                this.getCombinationsList()[
                                  this.getCombinationsList().length - 1
                                ].combination_name
                                ? ""
                                : "mb-2 border-b pb-2 border-primary-300"
                            }`}
                          >
                            <div className="flex flex-row items-center gap-2">
                              <div className="rounded-full bg-white flex items-center justify-center h-7 w-7 border border-primary-700">
                                {i + 1}
                              </div>
                              <span>{item.combination_name}</span>
                            </div>
                            <div className="px-2 py-0 w-max border border-primary-800 text-primary-800 bg-white rounded-lg text-xs">
                              {commaFy(
                                this.getCandidatesByCombinationName(
                                  item.combination_name
                                )
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="col-span-12  animate__animated animate__fadeInUp animate__fast">
                    <div className="rounded-lg p-4 bg-primary-50">
                      <div className="flex flex-row items-center justify-between gap-3">
                        <div className="font-bold text-primary-80 text-sm">
                          Candidates Grades
                        </div>
                        <div className="flex flex-row items-center justify-end gap-2">
                          {/* <span className="text-sm font-bold text-gray-500">
                            Total Grades:
                          </span> */}
                          <div className="px-2 py-0 text-base w-max text-accent-900 bg-white rounded-lg">
                            {commaFy(this.getGradesList().length)}
                          </div>
                        </div>
                      </div>
                      <div className="pt-4 text-sm">
                        {this.getGradesList().map((item, i) => (
                          <div
                            className={`flex flex-row items-center justify-between gap-3 ${
                              this.getGradesList().length > 0 &&
                              item.grade_name ===
                                this.getGradesList()[
                                  this.getGradesList().length - 1
                                ].grade_name
                                ? ""
                                : "mb-2 border-b pb-2 border-primary-300"
                            }`}
                          >
                            <div className="flex flex-row items-center gap-2">
                              <div className="rounded-full bg-white flex items-center justify-center h-7 w-7 border border-primary-700">
                                {i + 1}
                              </div>
                              <span>{item.grade_name}</span>
                            </div>
                            <div className="px-2 py-0 w-max border border-primary-800 text-primary-800 bg-white rounded-lg text-xs">
                              {commaFy(
                                this.getCandidatesByGradeName(item.grade_name)
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="rounded-lg p-4 bg-primary-50 animate__animated animate__fadeInUp">
                  <div className="flex flex-row items-center justify-between gap-3">
                    <div className="font-bold text-primary-80 text-sm">
                      Candidates Schools
                    </div>
                    <div className="flex flex-row items-center justify-end gap-2">
                      {/* <span className="text-sm font-bold text-gray-500">
                        Total schools:
                      </span> */}
                      <div className="px-2 py-0 text-base w-max text-accent-900 bg-white rounded-lg">
                        {commaFy(this.getSchoolsList().length)}
                      </div>
                    </div>
                  </div>
                  <div className="pt-4 text-sm">
                    {this.getSchoolsList().map((item, i) => (
                      <div
                        key={i + 1}
                        className={`flex flex-row items-center justify-between w-full ${
                          this.getSchoolsList().length > 0 &&
                          item.school_code ===
                            this.getSchoolsList()[
                              this.getSchoolsList().length - 1
                            ].school_code
                            ? ""
                            : "mb-2 border-b pb-2 border-primary-300"
                        }`}
                      >
                        <div className="flex flex-row items-center gap-2">
                          <div className="flex items-center justify-center h-8 w-8 rounded-full bg-white border border-primary-700">
                            {i + 1}
                          </div>
                          <div>
                            <div>{item.school_name}</div>
                            <div className="text-xs font-light">
                              Code: {item.school_code}
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-row items-center justify-end gap-2">
                          <div className="text-xs">Candidates</div>
                          <div className="px-2 py-0 w-max border border-primary-800 text-primary-800 bg-white rounded-lg text-xs">
                            {commaFy(
                              this.getCandidatesBySchoolCode(item.school_code)
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  }
}
