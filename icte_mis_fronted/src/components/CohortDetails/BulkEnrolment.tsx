import React, { Component } from "react";
import {
  CohortInterface,
  FC_CleanUploadedUsersJson,
  FC_GetTempBulkEnrolment,
} from "../../actions";
import {
  UploadUserInterface,
  UploadUserStatus,
} from "../UploadTeachers/UploadedDataValidation";
import Loading from "../Loading/Loading";
import SearchInput from "../Fragments/SearchInput";
import { commaFy, search } from "../../utils/functions";
import { SiMicrosoftexcel } from "react-icons/si";
import { BsCheckCircle } from "react-icons/bs";
import {
  UploadTeacherInterface,
  UploadTeachers,
} from "../UploadTeachers/UploadTeachers";
import { IoReload, IoTrash } from "react-icons/io5";
import Alert, { AlertType } from "../Alert/Alert";
import { NoResultFound } from "../Fragments/NoResultFound";
import { MdClose } from "react-icons/md";
import DownloadCSV from "../GenerateReport/DownloadCSV";

const TempTeacherStatus = (props: { status: UploadUserStatus }) => {
  if (props.status.toLowerCase() === UploadUserStatus.FAILED.toLowerCase()) {
    return (
      <div className="flex items-center justify-center gap-2 p-3 py-1 pl-1 text-xs rounded-full bg-accent-200 text-accent-900">
        <div>
          <MdClose className="text-lg" />
        </div>
        <span>Failed</span>
      </div>
    );
  }
  return (
    <div className="flex items-center justify-center gap-2 p-3 py-1 pl-1 text-xs rounded-full bg-green-50 text-green-600">
      <div>
        <BsCheckCircle className="text-lg" />
      </div>
      <span>Uploaded</span>
    </div>
  );
};

interface BulkEnrolmentProps {
  cohort: CohortInterface;
}
interface BulkEnrolmentState {
  loading: boolean;
  tempData: UploadUserInterface[] | null;
  error: string;
  searchData: string;
  uploadTeachers: boolean;
  success: string;
}

export class BulkEnrolment extends Component<
  BulkEnrolmentProps,
  BulkEnrolmentState
> {
  constructor(props: BulkEnrolmentProps) {
    super(props);
    this.state = {
      loading: false,
      tempData: null,
      error: "",
      searchData: "",
      uploadTeachers: false,
      success: "",
    };
  }

  getTempData = () => {
    this.setState({ loading: true });
    FC_GetTempBulkEnrolment(
      (
        loading: boolean,
        res: {
          msg: string;
          type: "SUCCESS" | "ERROR";
          data: UploadUserInterface[];
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ tempData: res.data, loading: false, error: "" });
        }
        if (res?.type === "ERROR") {
          this.setState({ error: res.msg, tempData: [], loading: false });
        }
      }
    );
  };

  onCleanUploadedJSONdata = () => {
    this.setState({ loading: true });
    FC_CleanUploadedUsersJson(
      (
        loading: boolean,
        res: {
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ success: res.msg, loading: false, error: "" });
          setTimeout(() => {
            this.getTempData();
          }, 800);
        }
        if (res?.type === "ERROR") {
          this.setState({ success: "", error: res.msg, loading: false });
        }
      }
    );
  };

  componentDidMount(): void {
    this.getTempData();
  }

  render() {
    const FilteredData: UploadUserInterface[] = search(
      (this.state.tempData ?? []) as UploadUserInterface[],
      this.state.searchData
    );
    const UploadableExcel: UploadTeacherInterface[] = FilteredData.filter(
      (itm) => itm.status === UploadUserStatus.FAILED
    ).map((item) => ({
      "Staff Code": item.staff_code,
      "School Code": item.school_code,
      Name: item.name,
      NID: item.nid,
      "Phone Number": item.phone_number,
      Email: item.email,
      Qualification: item.qualification,
      Gender: item.gender,
      Role: item.role,
      Grade: item.grade,
      Subject: item.subject,
      "Study Hierarchy Code": item.hierarchy_code,
    }));
    if (this.state.uploadTeachers === true) {
      return (
        <UploadTeachers
          cohort={this.props.cohort}
          onSuccess={(data: any[]) => {
            this.setState({ uploadTeachers: false, loading: true });
            this.getTempData();
          }}
          onBack={() => this.setState({ uploadTeachers: false })}
        />
      );
    }
    return (
      <div className="pt-3">
        <div className="mb-3 flex flex-row items-center justify-between gap-2 w-full">
          <div>
            <div className="font-bold text-sm flex items-center gap-1">
              <span>Users Validation </span>
              {this.state.tempData !== null && (
                <span className="px-2 py-1 font-normal rounded-md text-xs bg-primary-50 text-primary-800">
                  {commaFy(
                    this.state.tempData.filter(
                      (itm) => itm.status === UploadUserStatus.SUCCESS
                    ).length
                  )}{" "}
                  out of {commaFy(this.state.tempData.length)}
                </span>
              )}
            </div>
          </div>
          {this.state.tempData !== null && this.state.tempData.length > 0 && (
            <div>
              <div
                onClick={() =>
                  this.state.loading === false &&
                  this.setState({ uploadTeachers: true })
                }
                className="px-4 py-2 text-sm pl-3 w-max bg-primary-800 hover:bg-primary-900 text-white cursor-pointer rounded-md flex items-center justify-center gap-2"
              >
                <div>
                  <SiMicrosoftexcel className="text-xl" />
                </div>
                <span>Upload Users</span>
              </div>
            </div>
          )}
        </div>
        <div>
          {this.state.tempData === null || this.state.loading === true ? (
            <Loading />
          ) : this.state.tempData.length === 0 ? (
            <NoResultFound
              title="No uploads available"
              description="No uploaded users available on the server, you can upload teachers in the system by using the above button"
              button={
                <div
                  onClick={() =>
                    this.state.loading === false &&
                    this.setState({ uploadTeachers: true })
                  }
                  className="px-4 py-2 text-sm pl-3 w-max mt-4 bg-primary-800 hover:bg-primary-900 text-white cursor-pointer rounded-md flex items-center justify-center gap-2"
                >
                  <div>
                    <SiMicrosoftexcel className="text-xl" />
                  </div>
                  <span>Upload Users</span>
                </div>
              }
            />
          ) : (
            <div>
              <div className="w-full mb-3 flex flex-row items-center justify-center gap-2">
                <div
                  onClick={() => this.getTempData()}
                  className="flex items-center justify-center gap-2 px-3 py-2 pl-2 rounded-md bg-accent-200 text-accent-950 hover:bg-accent-400 cursor-pointer text-sm"
                >
                  <div>
                    <IoReload className="text-lg" />
                  </div>
                  <span>Reload</span>
                </div>
                <div className="w-full">
                  <SearchInput
                    searchData={this.state.searchData}
                    onChange={(value: string) =>
                      this.setState({ searchData: value })
                    }
                  />
                </div>
                <div>
                  <DownloadCSV
                    fileData={UploadableExcel}
                    fileName={"Failed Users"}
                    btnName="Download Failed"
                    className="text-sm truncate flex flex-row items-center justify-center gap-2 border border-accent-800 text-black hover:border-white hover:bg-primary-50 hover:text-primary-800 px-3 py-1 rounded-md"
                  />
                </div>
                <div
                  onClick={() => this.onCleanUploadedJSONdata()}
                  className="flex items-center justify-center gap-2 px-3 py-2 pl-2 rounded-md bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer text-sm"
                >
                  <div>
                    <IoTrash className="text-lg" />
                  </div>
                  <span className="truncate">Clear list</span>
                </div>
              </div>
              {this.state.success !== "" && (
                <div className="pb-2">
                  <Alert
                    alertType={AlertType.SUCCESS}
                    title={this.state.success}
                    close={() => this.setState({ success: "", error: "" })}
                  />
                </div>
              )}
              {this.state.error !== "" && (
                <div className="pb-2">
                  <Alert
                    alertType={AlertType.DANGER}
                    title={this.state.error}
                    close={() => this.setState({ success: "", error: "" })}
                  />
                </div>
              )}
              <div className="w-full overflow-x-auto">
                <table className="min-w-full text-xs text-left">
                  <thead>
                    <tr>
                      <th className="border p-2">#</th>
                      <th className="border p-2">Staff Code</th>
                      <th className="border p-2">Names</th>
                      <th className="border p-2">NID</th>
                      <th className="border p-2">Gender</th>
                      <th className="border p-2">Phone Number</th>
                      <th className="border p-2">Qualification</th>
                      <th className="border p-2">School Code</th>
                      <th className="border p-2">Grade</th>
                      <th className="border p-2">Role</th>
                      <th className="border p-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {FilteredData.map((item, i) => (
                      <tr key={i + 1} className="">
                        <td className="border p-2">{i + 1}</td>
                        <td className="border p-2">{item.staff_code}</td>
                        <td className="border p-2">{item.name}</td>
                        <td className="border p-2">{item.nid}</td>
                        <td className="border p-2">{item.gender}</td>
                        <td className="border p-2">{item.phone_number}</td>
                        <td className="border p-2">{item.qualification}</td>
                        <td className="border p-2">{item.school_code}</td>
                        <td className="border p-2">{item.grade}</td>
                        <td className="border p-2">{item.role}</td>
                        <td className="border p-2">
                          <TempTeacherStatus status={item.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
}
