import React, { Component } from "react";
import {
  AssignedTraineeInterface,
  FC_GetSchoolsFocalTeachers,
  SchoolFocalTeachers,
} from "../../actions";
import Loading from "../Loading/Loading";
import {
  MdAdd,
  MdArrowDropDown,
  MdOutlineAdminPanelSettings,
} from "react-icons/md";
import { NoResultFound } from "../Fragments/NoResultFound";
import SearchInput from "../Fragments/SearchInput";
import { commaFy, search } from "../../utils/functions";
import SelectCustom from "../SelectCustom/SelectCustom";
import { AddFocalTeacher } from "./AddFocalTeacher";
import { UserAccessList } from "../../config/userAccess";
import { RiComputerLine } from "react-icons/ri";

interface FocalTeachersProps {
  trainees: AssignedTraineeInterface[] | null;
}
interface FocalTeachersState {
  loading: boolean;
  error: string;
  success: string;
  focalTeachers: SchoolFocalTeachers[] | null;
  searchData: string;
  selectedSchool: { school_code: string; school_name: string } | null;
  openSelectSchool: boolean;
  selectedDistrict: { district_code: string; district_name: string } | null;
  openSelectDistrict: boolean;
  selectedSector: { sector_code: string; sector_name: string } | null;
  openSelectSector: boolean;
  assignFocalTeacherSchoolCode: string;
}

export class FocalTeachers extends Component<
  FocalTeachersProps,
  FocalTeachersState
> {
  constructor(props: FocalTeachersProps) {
    super(props);
    this.state = {
      loading: false,
      error: "",
      success: "",
      focalTeachers: null,
      searchData: "",
      selectedSchool: null,
      openSelectSchool: false,
      selectedDistrict: null,
      openSelectDistrict: false,
      selectedSector: null,
      openSelectSector: false,
      assignFocalTeacherSchoolCode: "",
    };
  }
  getSchoolsList = () => {
    if (this.props.trainees === null) {
      return [];
    }
    var response: {
      school_code: string;
      school_name: string;
      district_code: string;
      district_name: string;
      sector_code: string;
      sector_name: string;
    }[] = [];
    var tempData = this.props.trainees;

    for (const item of tempData) {
      if (
        response.find((itm) => itm.school_code === item.school_code) ===
        undefined
      ) {
        response.push({
          school_code: item.school_code,
          school_name: item.school_name,
          district_code: item.district_code,
          district_name: item.district_name,
          sector_code: item.sector_code,
          sector_name: item.sector_name,
        });
      }
    }
    return response;
  };

  getSchoolsListFilter = () => {
    var response: { school_code: string; school_name: string }[] = [];
    var tempData = this.getSchoolsList();
    if (this.state.selectedDistrict !== null) {
      tempData = tempData.filter(
        (itm) =>
          itm.district_code === this.state.selectedDistrict?.district_code
      );
    }
    if (this.state.selectedSector !== null) {
      tempData = tempData.filter(
        (itm) => itm.sector_code === this.state.selectedSector?.sector_code
      );
    }

    for (const item of tempData) {
      if (
        response.find((itm) => itm.school_code === item.school_code) ===
        undefined
      ) {
        response.push({
          school_code: item.school_code,
          school_name: item.school_name,
        });
      }
    }

    return response;
  };

  getSchoolsFocalTeachers = () => {
    this.setState({ loading: true });
    if (this.props.trainees?.length === 0) {
      return this.setState({ focalTeachers: [], loading: false });
    }
    const cohortId =
      this.props.trainees === null || this.props.trainees.length === 0
        ? null
        : this.props.trainees[0].cohortId;
    cohortId !== null &&
      FC_GetSchoolsFocalTeachers(
        {
          cohort_id: cohortId,
          schools: this.getSchoolsList().map((itm) => itm.school_code),
        },
        (
          loading: boolean,
          res: {
            data: SchoolFocalTeachers[];
            type: "SUCCESS" | "ERROR";
            msg: string;
          } | null
        ) => {
          this.setState({ loading: loading });
          if (res?.type === "ERROR") {
            this.setState({ error: res?.msg, success: "", focalTeachers: [] });
          }
          if (res?.type === "SUCCESS") {
            this.setState({
              success: res?.msg,
              error: "",
              focalTeachers: res.data,
            });
          }
        }
      );
  };
  getDistrictsList = () => {
    var response: { district_code: string; district_name: string }[] = [];
    for (const item of this.getSchoolsList()) {
      if (
        response.find((itm) => itm.district_code === item.district_code) ===
        undefined
      ) {
        response.push({
          district_code: item.district_code,
          district_name: item.district_name,
        });
      }
    }
    return response;
  };
  getSectorsList = () => {
    var response: { sector_code: string; sector_name: string }[] = [];
    var temp_data = this.getSchoolsList();
    if (this.state.selectedDistrict !== null) {
      temp_data = temp_data.filter(
        (itm) =>
          itm.district_code === this.state.selectedDistrict?.district_code
      );
    }
    for (const item of temp_data) {
      if (
        response.find((itm) => itm.sector_code === item.sector_code) ===
        undefined
      ) {
        response.push({
          sector_code: item.sector_code,
          sector_name: item.sector_name,
        });
      }
    }
    return response;
  };
  componentDidMount(): void {
    this.getSchoolsFocalTeachers();
  }
  FilteredData = () => {
    var response = this.getSchoolsList();
    if (this.state.selectedDistrict !== null) {
      response = response.filter(
        (itm) =>
          itm.district_code === this.state.selectedDistrict?.district_code
      );
    }
    if (this.state.selectedSector !== null) {
      response = response.filter(
        (itm) => itm.sector_code === this.state.selectedSector?.sector_code
      );
    }
    if (this.state.selectedSchool !== null) {
      response = response.filter(
        (itm) => itm.school_code === this.state.selectedSchool?.school_code
      );
    }
    return search(response, this.state.searchData) as {
      school_code: string;
      school_name: string;
      district_code: string;
      district_name: string;
      sector_code: string;
      sector_name: string;
    }[];
  };
  teachersBySchoolCode = (school_code: string) => {
    var response: {
      staff_code: string;
      full_name: string;
      custom_roles: UserAccessList | null;
    }[] = [];
    if (this.state.focalTeachers !== null) {
      const temp_data = this.state.focalTeachers.find(
        (itm) => itm.schoolCode === school_code
      );
      if (temp_data !== undefined) {
        response = temp_data.teachers;
      }
    }
    return response;
  };
  getSchoolTrainees = (school_code: string): AssignedTraineeInterface[] => {
    if (this.props.trainees === null) {
      return [];
    }
    return this.props.trainees.filter((itm) => itm.school_code === school_code);
  };
  getSchoolFocalTeacher = (school_code: string) => {
    const focalTeacher = this.state.focalTeachers?.find(
      (itm) => itm.schoolCode === school_code
    );
    if (focalTeacher !== undefined) {
      const focalTeacherDetails = focalTeacher.teachers.find(
        (itm) =>
          itm.custom_roles !== null &&
          itm.custom_roles.length > 0 &&
          itm.custom_roles === UserAccessList.FOCAL_TEACHER
      );
      if (focalTeacherDetails !== undefined) {
        return focalTeacherDetails;
      }
    }
    return null;
  };
  render() {
    return (
      <div className="pt-3">
        <div className="font-bold mb-2 text-sm flex flex-row items-center gap-2">
          <div>
            <MdOutlineAdminPanelSettings className="text-xl text-primary-800" />
          </div>
          <span>Focal Teachers for training schools</span>
        </div>
        {this.props.trainees === null || this.state.loading === true ? (
          <div className="pt-2">
            <Loading />
          </div>
        ) : (
          <div className="pt-2">
            <div className="w-full flex flex-row items-center gap-3 mb-3">
              <div className="relative w-full h-10">
                {this.state.openSelectDistrict === false && (
                  <div
                    onClick={() =>
                      this.setState({
                        openSelectDistrict: !this.state.openSelectDistrict,
                        openSelectSchool: false,
                        openSelectSector: false,
                      })
                    }
                    className={`flex flex-row items-center justify-between gap-2 w-full h-10 border rounded-md cursor-pointer hover:border-primary-300 ${
                      this.state.selectedDistrict !== null
                        ? "border-accent-800"
                        : ""
                    } px-3 pr-2 py-2 text-sm`}
                  >
                    {this.state.selectedDistrict === null ? (
                      <span className="font-light text-gray-500">
                        Choose District
                      </span>
                    ) : (
                      <span className="font-bold text-black">
                        {this.state.selectedDistrict.district_name}
                      </span>
                    )}
                    {this.state.selectedDistrict !== null ? (
                      <div className="text-xs flex items-center justify-center gap-2 rounded-xl px-3 py-1 bg-gray-100">
                        <span>Schools: </span>
                        <span>
                          {commaFy(
                            this.getSchoolsList().filter(
                              (itm) =>
                                itm.district_code ===
                                this.state.selectedDistrict?.district_code
                            ).length
                          )}
                        </span>
                      </div>
                    ) : (
                      <div>
                        <MdArrowDropDown className="text-xl text-gray-400" />
                      </div>
                    )}
                  </div>
                )}
                {this.state.openSelectDistrict === true && (
                  <div className="absolute top-0 left-0 right-0 animate__animated animate__fadeInUp animate__faster z-10">
                    <SelectCustom
                      loading={this.state.loading}
                      id={"district_code"}
                      title={"district_name"}
                      close={() => this.setState({ openSelectDistrict: false })}
                      data={[
                        {
                          district_code: "all",
                          district_name: "All Districts",
                        },
                        ...this.getDistrictsList().map((item) => ({
                          ...item,
                          district_name: `${item.district_name} (${commaFy(
                            this.getSchoolsList().filter(
                              (itm) => itm.district_code === item.district_code
                            ).length
                          )})`,
                        })),
                      ]}
                      click={(data: {
                        district_code: string;
                        district_name: string;
                      }) => {
                        const selectedDistrict = this.getSchoolsList().find(
                          (itm) => itm.district_code === data.district_code
                        );
                        selectedDistrict === undefined &&
                          this.setState({ selectedDistrict: null });
                        selectedDistrict !== undefined &&
                          this.setState({
                            selectedDistrict:
                              data.district_code === "all"
                                ? null
                                : selectedDistrict,
                          });
                        this.setState({
                          openSelectDistrict: false,
                          selectedSchool: null,
                          selectedSector: null,
                        });
                      }}
                    />
                  </div>
                )}
              </div>
              <div className="relative w-full h-10">
                {this.state.openSelectSector === false && (
                  <div
                    onClick={() =>
                      this.setState({
                        openSelectSector: !this.state.openSelectSector,
                        openSelectSchool: false,
                        openSelectDistrict: false,
                      })
                    }
                    className={`flex flex-row items-center justify-between gap-2 w-full h-10 border rounded-md cursor-pointer hover:border-primary-300 ${
                      this.state.selectedSector !== null
                        ? "border-accent-800"
                        : ""
                    } px-3 pr-2 py-2 text-sm`}
                  >
                    {this.state.selectedSector === null ? (
                      <span className="font-light text-gray-500">
                        Choose Sector
                      </span>
                    ) : (
                      <span className="font-bold text-black">
                        {this.state.selectedSector.sector_name}
                      </span>
                    )}
                    {this.state.selectedSector !== null ? (
                      <div className="text-xs flex items-center justify-center gap-2 rounded-xl px-3 py-1 bg-gray-100">
                        <span>Schools: </span>
                        <span>
                          {commaFy(
                            this.getSchoolsList().filter(
                              (itm) =>
                                itm.sector_code ===
                                this.state.selectedSector?.sector_code
                            ).length
                          )}
                        </span>
                      </div>
                    ) : (
                      <div>
                        <MdArrowDropDown className="text-xl text-gray-400" />
                      </div>
                    )}
                  </div>
                )}
                {this.state.openSelectSector === true && (
                  <div className="absolute top-0 left-0 right-0 animate__animated animate__fadeInUp animate__faster z-10">
                    <SelectCustom
                      loading={this.state.loading}
                      id={"sector_code"}
                      title={"sector_name"}
                      close={() => this.setState({ openSelectSector: false })}
                      data={[
                        {
                          sector_code: "all",
                          sector_name: "All Sectors",
                        },
                        ...this.getSectorsList().map((item) => ({
                          ...item,
                          sector_name: `${item.sector_name} (${commaFy(
                            this.getSchoolsList().filter(
                              (itm) => itm.sector_code === item.sector_code
                            ).length
                          )})`,
                        })),
                      ]}
                      click={(data: {
                        sector_code: string;
                        sector_name: string;
                      }) => {
                        this.setState({
                          openSelectSector: false,
                          selectedSchool: null,
                          openSelectSchool: false,
                          openSelectDistrict: false,
                        });
                        const selectedSector = this.getSchoolsList().find(
                          (itm) => itm.sector_code === data.sector_code
                        );
                        selectedSector === undefined &&
                          this.setState({ selectedSector: null });
                        if (selectedSector !== undefined) {
                          this.setState({
                            selectedSector:
                              data.sector_code === "all"
                                ? null
                                : selectedSector,
                            selectedDistrict: {
                              district_code: selectedSector.district_code,
                              district_name: selectedSector.district_name,
                            },
                          });
                        }
                      }}
                    />
                  </div>
                )}
              </div>
              <div className="relative w-full h-10">
                {this.state.openSelectSchool === false && (
                  <div
                    onClick={() =>
                      this.setState({
                        openSelectSchool: !this.state.openSelectSchool,
                        openSelectDistrict: false,
                        openSelectSector: false,
                      })
                    }
                    className={`flex flex-row items-center justify-between gap-2 w-full h-10 border rounded-md cursor-pointer hover:border-primary-300 ${
                      this.state.selectedSchool !== null
                        ? "border-accent-800"
                        : ""
                    } px-3 py-2 text-sm`}
                  >
                    {this.state.selectedSchool === null ? (
                      <span className="font-light text-gray-500">
                        Choose School
                      </span>
                    ) : (
                      <span className="font-bold text-black">
                        {this.state.selectedSchool.school_name}
                      </span>
                    )}
                    {this.state.selectedSchool !== null ? (
                      <div></div>
                    ) : (
                      <div>
                        <MdArrowDropDown className="text-xl text-gray-400" />
                      </div>
                    )}
                  </div>
                )}
                {this.state.openSelectSchool === true && (
                  <div className="absolute top-0 left-0 right-0 animate__animated animate__fadeInUp animate__faster z-10">
                    <SelectCustom
                      loading={this.state.loading}
                      id={"school_code"}
                      title={"school_name"}
                      close={() => this.setState({ openSelectSchool: false })}
                      data={[
                        { school_code: "all", school_name: "All Schools" },
                        ...this.getSchoolsListFilter(),
                      ]}
                      click={(data: {
                        school_code: string;
                        school_name: string;
                      }) => {
                        this.setState({
                          selectedSchool:
                            data.school_code === "all" ? null : data,
                          openSelectSchool: false,
                        });
                        const selectedDistrict = this.getSchoolsList().find(
                          (itm) => itm.school_code === data.school_code
                        );
                        if (selectedDistrict !== undefined) {
                          this.setState({
                            selectedDistrict: {
                              district_code: selectedDistrict.district_code,
                              district_name: selectedDistrict.district_name,
                            },
                            selectedSector: {
                              sector_code: selectedDistrict.sector_code,
                              sector_name: selectedDistrict.sector_name,
                            },
                          });
                        }
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
            <div className="pb-2 w-full">
              <SearchInput
                searchData={this.state.searchData}
                onChange={(value: string) => {
                  this.setState({ searchData: value });
                }}
              />
            </div>
            {this.props.trainees.length === 0 ? (
              <NoResultFound />
            ) : (
              <div className="w-full overflow-x-auto">
                <table className="w-auto min-w-full text-left text-xs">
                  <thead>
                    <tr>
                      <th className="border p-2 text-center w-1">#</th>
                      <th className="border p-2 truncate w-2">District</th>
                      <th className="border p-2 truncate w-2">Sector</th>
                      <th className="border p-2 truncate w-2">School Code</th>
                      <th className="border p-2 truncate">School Name</th>
                      <th className="border p-2 w-2 truncate">Trainees</th>
                      <th className="border p-2 w-2 truncate">Focal Teacher</th>
                    </tr>
                  </thead>
                  <tbody>
                    {this.FilteredData().map((item, i) => (
                      <tr key={i + 1} className="group relative">
                        <td className="border p-2 text-center w-1">{i + 1}</td>
                        <td className="border p-2 truncate w-2">
                          {item.district_name}
                        </td>
                        <td className="border p-2 truncate w-2">
                          {item.sector_name}
                        </td>
                        <td className="border p-2 truncate w-2">
                          {item.school_code}
                        </td>
                        <td className="border p-2 truncate">
                          {item.school_name}
                        </td>
                        <td className="border p-2 truncate w-2">
                          {commaFy(
                            this.props.trainees === null
                              ? 0
                              : this.props.trainees.filter(
                                  (itm) => itm.school_code === item.school_code
                                ).length
                          )}
                        </td>
                        <td className="border p-2">
                          {this.getSchoolFocalTeacher(item.school_code) !==
                          null ? (
                            <div
                              onClick={() =>
                                this.setState({
                                  assignFocalTeacherSchoolCode:
                                    item.school_code,
                                })
                              }
                              className="flex flex-row items-center gap-2 px-3 pl-2 py-2 rounded-md cursor-pointer hover:bg-green-100 bg-green-50 text-green-700"
                            >
                              <div>
                                <RiComputerLine className="text-xl" />
                              </div>
                              <div className="truncate">
                                {
                                  this.getSchoolFocalTeacher(item.school_code)
                                    ?.full_name
                                }
                              </div>
                            </div>
                          ) : (
                            <div
                              onClick={() =>
                                this.setState({
                                  assignFocalTeacherSchoolCode:
                                    item.school_code,
                                })
                              }
                              className="px-2 pr-4 text-center flex flex-row items-center gap-2 text-sm w-max bg-white border border-primary-400 rounded-md py-1 cursor-pointer group-hover:bg-primary-800 group-hover:text-white group-hover:border-white group"
                            >
                              <div>
                                <MdAdd className="text-2xl text-primary-700 group-hover:text-white" />
                              </div>
                              <span>Add Focal Teacher</span>
                            </div>
                          )}
                          {this.state.assignFocalTeacherSchoolCode ===
                            item.school_code && (
                            <AddFocalTeacher
                              teachersBySchoolCode={this.teachersBySchoolCode(
                                item.school_code
                              )}
                              selectedSchool={item}
                              focalTeachers={this.state.focalTeachers}
                              onBack={() =>
                                this.setState({
                                  assignFocalTeacherSchoolCode: "",
                                })
                              }
                              school_trainees={this.getSchoolTrainees(
                                item.school_code
                              )}
                              assignedFocalTeacher={(data: {
                                staff_code: string;
                                school_code: string;
                              }) => {
                                const updatedSchool = this.teachersBySchoolCode(
                                  data.school_code
                                ).map((schoof) => ({
                                  ...schoof,
                                  custom_roles:
                                    schoof.staff_code === data.staff_code
                                      ? UserAccessList.FOCAL_TEACHER
                                      : null,
                                }));
                                this.setState({
                                  focalTeachers:
                                    this.state.focalTeachers === null
                                      ? null
                                      : this.state.focalTeachers.map(
                                          (updatedSchoolTeacher) => ({
                                            ...updatedSchoolTeacher,
                                            schoolCode:
                                              updatedSchoolTeacher.schoolCode,
                                            teachers:
                                              updatedSchoolTeacher.schoolCode ===
                                              data.school_code
                                                ? updatedSchool
                                                : updatedSchoolTeacher.teachers,
                                          })
                                        ),
                                });
                              }}
                            />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }
}
