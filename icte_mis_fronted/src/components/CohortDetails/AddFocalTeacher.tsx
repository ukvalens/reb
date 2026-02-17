import React, { Component } from "react";
import BackButton from "../Fragments/BackButton";
import { MdClose } from "react-icons/md";
import {
  AssignedTraineeInterface,
  FC_AssignSchoolFocalTeacher,
  SchoolFocalTeachers,
} from "../../actions";
import Loading from "../Loading/Loading";
import { NoResultFound } from "../Fragments/NoResultFound";
import { FiSearch } from "react-icons/fi";
import SearchInput from "../Fragments/SearchInput";
import { search } from "../../utils/functions";
import { UserAccessList } from "../../config/userAccess";
import { BsCheckCircleFill } from "react-icons/bs";
import Alert, { AlertType } from "../Alert/Alert";

interface AddFocalTeacherProps {
  teachersBySchoolCode: {
    staff_code: string;
    full_name: string;
    custom_roles: UserAccessList | null;
  }[];
  selectedSchool: {
    school_code: string;
    school_name: string;
    district_code: string;
    district_name: string;
    sector_code: string;
    sector_name: string;
  };
  focalTeachers: SchoolFocalTeachers[] | null;
  onBack: () => void;
  school_trainees: AssignedTraineeInterface[];
  assignedFocalTeacher: (data: {
    staff_code: string;
    school_code: string;
  }) => void;
}
interface AddFocalTeacherState {
  showSearch: boolean;
  searchData: string;
  loading: boolean;
  error: string;
  success: string;
}

export class AddFocalTeacher extends Component<
  AddFocalTeacherProps,
  AddFocalTeacherState
> {
  constructor(props: AddFocalTeacherProps) {
    super(props);
    this.state = {
      showSearch: false,
      searchData: "",
      loading: false,
      error: "",
      success: "",
    };
  }
  FilteredData = () => {
    return search(this.props.teachersBySchoolCode, this.state.searchData) as {
      staff_code: string;
      full_name: string;
      custom_roles: UserAccessList | null;
    }[];
  };
  onAddFocalTeacher = (staff: { staff_code: string; full_name: string }) => {
    if (
      window.confirm(
        "Are you sure do you want to assign " + staff.full_name + " ?"
      ) === true
    ) {
      const cohortId =
        this.props.school_trainees.length === 0
          ? null
          : this.props.school_trainees[0].cohortId;
      cohortId === null && this.setState({ error: "Invalid cohort!" });
      cohortId !== null && this.setState({ loading: true });
      cohortId !== null &&
        FC_AssignSchoolFocalTeacher(
          {
            cohort_id: cohortId,
            school_code: this.props.selectedSchool.school_code,
            staff_code: staff.staff_code,
          },
          (
            loading: boolean,
            res: {
              type: "SUCCESS" | "ERROR";
              msg: string;
            } | null
          ) => {
            this.setState({ loading: loading });
            if (res?.type === "SUCCESS") {
              this.setState({ success: res.msg, error: "", loading: false });
              this.props.assignedFocalTeacher({
                staff_code: staff.staff_code,
                school_code: this.props.selectedSchool.school_code,
              });
            }
          }
        );
    }
  };
  render() {
    return (
      <div className="fixed right-0 z-40 md:right-10 pb-3">
        <div className="bg-white z-40 rounded-lg shadow-xl">
          <div className="px-3 pl-2 py-2 flex items-center justify-between gap-4 md:gap-40 border-b rounded-t-lg border-primary-400 mb-2 pb-2 w-full bg-primary-50 text-primary-800">
            <div className="flex flex-row items-center gap-2">
              <BackButton
                title="Back"
                className="border bg-white border-accent-600 hover:border-white text-black text-sm hover:bg-primary-800 hover:text-white rounded-md"
                onClick={this.props.onBack}
              />
              <div>
                <div className="font-bold">
                  {this.props.selectedSchool.school_name}
                </div>
                <div className="text-xs font-light">School Focal Teacher</div>
              </div>
            </div>
            <div className="flex flex-row items-center justify-end gap-2">
              {this.state.showSearch === false && (
                <div>
                  <FiSearch
                    onClick={() => this.setState({ showSearch: true })}
                    className="text-xl cursor-pointer hover:text-primary-700"
                  />
                </div>
              )}
              <div>
                <MdClose
                  onClick={this.props.onBack}
                  className="text-2xl cursor-pointer text-accent-900 hover:text-red-600"
                />
              </div>
            </div>
          </div>
          {this.state.showSearch === true && (
            <div className="flex flex-row items-center justify-between gap-2 px-3 w-full">
              <div className="w-full">
                <SearchInput
                  searchData={this.state.searchData}
                  onChange={(value: string) =>
                    this.setState({ searchData: value })
                  }
                />
              </div>
              <div>
                <div
                  onClick={() => this.setState({ showSearch: false })}
                  className="text-sm px-3 py-1 bg-gray-100 hover:bg-accent-200 hover:text-accent-900 rounded-md cursor-pointer"
                >
                  Hide
                </div>
              </div>
            </div>
          )}
          {this.state.error !== "" && (
            <div className="p-2">
              <Alert
                alertType={AlertType.DANGER}
                title={"Action Failed"}
                description={this.state.error}
                close={() => this.setState({ error: "", success: "" })}
              />
            </div>
          )}
          {this.state.success !== "" && (
            <div className="p-2">
              <Alert
                alertType={AlertType.SUCCESS}
                title={"Action Succeeded"}
                description={this.state.success}
                close={() => this.setState({ error: "", success: "" })}
              />
            </div>
          )}
          <div
            className="px-3 py-2 overflow-y-auto"
            style={{ height: "300px" }}
          >
            <table className="w-full text-xs text-left">
              <thead>
                <tr>
                  <th className="border p-2 text-center">#</th>
                  <th className="border p-2">Staff Code</th>
                  <th className="border p-2">Full Name</th>
                  <th className="border p-2 w-1">Status</th>
                  <th className="border p-2 w-1 px-16">
                    <div></div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {this.props.focalTeachers === null ||
                this.state.loading === true ? (
                  <tr>
                    <td colSpan={5}>
                      <Loading />
                    </td>
                  </tr>
                ) : this.FilteredData().length === 0 ? (
                  <tr>
                    <td colSpan={5}>
                      <NoResultFound />
                    </td>
                  </tr>
                ) : (
                  this.FilteredData().map((teacher, f) => (
                    <tr key={f + 1} className="">
                      <td className="border p-2 text-center">{f + 1}</td>
                      <td className="border p-2 truncate">
                        {teacher.staff_code}
                      </td>
                      <td className="border p-2 truncate">
                        {teacher.full_name}
                      </td>
                      <td className="border p-2 truncate w-1">
                        <div className="w-max flex flex-row items-center gap-2">
                          {this.props.school_trainees.find(
                            (itm) => itm.staff_code === teacher.staff_code
                          ) !== undefined ? (
                            <span className="bg-green-50 text-green-700 px-2 rounded-full">
                              Trainee
                            </span>
                          ) : (
                            <span className="bg-gray-100 text-black px-2 rounded-full">
                              Not Trainee
                            </span>
                          )}
                          {teacher.custom_roles !== null &&
                            teacher.custom_roles ===
                              UserAccessList.FOCAL_TEACHER && (
                              <span className="bg-primary-100 text-primary-900 px-2 rounded-full">
                                Focal Teacher
                              </span>
                            )}
                        </div>
                      </td>
                      <td className="border p-2 py-1 w-1 truncate">
                        {teacher.custom_roles === null ||
                        teacher.custom_roles !==
                          UserAccessList.FOCAL_TEACHER ? (
                          <button
                            type="button"
                            onClick={() =>
                              this.onAddFocalTeacher({
                                staff_code: teacher.staff_code,
                                full_name: teacher.full_name,
                              })
                            }
                            className="bg-white border border-accent-800 hover:bg-primary-800 hover:text-white hover:border-white rounded-md px-3 py-2 w-full text-black cursor-pointer truncate"
                          >
                            Add Focal Teacher
                          </button>
                        ) : (
                          <div className="flex flex-row items-center justify-center gap-2 bg-green-50 text-green-600 rounded-full px-2 pl-1 py-1">
                            <div>
                              <BsCheckCircleFill className="text-xl" />
                            </div>
                            <span>Focal Teacher</span>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }
}
