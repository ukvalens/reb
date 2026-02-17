import React, { Component, ReactNode, useState } from "react";
import { UploadTeacherInterface } from "./UploadTeachers";
import BackButton from "../Fragments/BackButton";
import SearchInput from "../Fragments/SearchInput";
import { commaFy, search } from "../../utils/functions";
import { IoCheckmarkCircleOutline, IoWarningOutline } from "react-icons/io5";
import { CohortInterface, FC_UploadTeachersBulkEnrolment } from "../../actions";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import Alert, { AlertType } from "../Alert/Alert";
import { MdClose } from "react-icons/md";
import { RiErrorWarningFill } from "react-icons/ri";
import { UserAccessList } from "../../config/userAccess";
import { DuplicatedData } from "./DuplicatedData";

export enum UploadUserStatus {
  FAILED = "Failed",
  SUCCESS = "success",
}

export interface UploadUserInterface {
  staff_code: string;
  school_code: string;
  name: string;
  nid: string;
  phone_number: string;
  qualification: string;
  gender: string;
  role: string;
  grade: string;
  subject: string;
  email: string;
  hierarchy_code: string;
  status: UploadUserStatus;
}

const TD = (props: {
  children: ReactNode;
  error: string;
  value: string;
  staff_code: string;
  onUpdated: (value: string, staff_code: string) => void;
}) => {
  const [show, setShow] = useState(false);
  //   const [update, setUpdate] = useState(false);
  //   const [value, setValue] = useState(props.value);

  return (
    <td className="relative p-0">
      <div
        className={`relative px-2 h-8 flex items-center w-full border rounded-sm ${
          props.error !== ""
            ? "border-red-400 hover:border-red-500"
            : "hover:border-primary-700"
        }`}
        // onClick={() => setUpdate(true)}
      >
        {props.children}
      </div>
      {show === false && props.error !== "" && (
        <div
          onClick={() => setShow(true)}
          className="absolute right-0 top-0 bottom-0 h-full"
          style={{ paddingTop: "0.4rem", paddingRight: "0.2rem" }}
          title={props.error}
        >
          <RiErrorWarningFill className="text-xl text-red-600" />
        </div>
      )}
      {show === true && props.error !== "" && (
        <div
          className="absolute bg-accent-900 text-white rounded-md left-0 top-0 p-1 truncate flex flex-row items-center justify-between w-full gap-2 cursor-pointer shadow-xl z-50 animate__animated animate__bounceIn animate__faster"
          style={{ minWidth: "200px" }}
          onClick={() => setShow(false)}
        >
          <div className="flex flex-row items-center gap-2">
            <div>
              <IoWarningOutline className="text-2xl" />
            </div>
            <div>
              <div
                className="text-xs border-b"
                style={{ paddingBottom: "1px" }}
              >
                Invalid Input
              </div>
              <div className="text-xs font-bold" style={{ marginTop: "1px" }}>
                {props.error}
              </div>
            </div>
          </div>
          <div>
            <div className="h-6 w-6 flex items-center justify-center rounded-full bg-accent-900 text-white text-xl hover:bg-accent-800">
              <MdClose />
            </div>
          </div>
        </div>
      )}
      {/* {update === true && (
        <div
          style={{ minWidth: "400px" }}
          className="absolute bg-white rounded-md left-0 top-0 p-3 truncate w-full gap-2 cursor-pointer shadow-xl z-50 animate__animated animate__bounceIn animate__faster"
        >
          <div className="mb-1 flex flex-row gap-2 w-full items-center justify-between">
            <div className="font-bold text-sm">Update Value</div>
            <div>
              <div
                className="h-7 w-7 rounded-full cursor-pointer bg-red-50 hover:bg-red-100 text-red-500 flex items-center justify-center"
                onClick={() => {
                  setUpdate(false);
                }}
              >
                <MdClose className="text-xl hover:text-red-600 cursor-pointer" />
              </div>
            </div>
          </div>
          <div className="flex flex-row items-center gap-2">
            <div className="w-full">
              <Input
                title={""}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setValue(e.target.value)
                }
                disabled={false}
                value={value}
                error={""}
                type={"text"}
              />
            </div>
            <div
              onClick={async () => {
                if (value !== "") {
                  setShow(false);
                  setUpdate(false);
                  await props.onUpdated(value, props.staff_code);
                }
              }}
              className="px-3 py-2 rounded-md bg-primary-700 text-white hover:bg-primary-800 cursor-pointer"
            >
              Update
            </div>
          </div>
        </div>
      )} */}
    </td>
  );
};

interface UploadedDataValidationProps {
  cohort: CohortInterface;
  uploadedData: UploadTeacherInterface[];
  onCancel: () => void;
  onSubmitted: (data: UploadTeacherInterface[]) => void;
}
interface UploadedDataValidationState {
  searchData: string;
  validData: UploadTeacherInterface[];
  loading: boolean;
  error: string;
  success: string;
}

export class UploadedDataValidation extends Component<
  UploadedDataValidationProps,
  UploadedDataValidationState
> {
  constructor(props: UploadedDataValidationProps) {
    super(props);
    this.state = {
      searchData: "",
      validData: this.props.uploadedData.map((item, i) => ({
        ...item,
        No: i,
      })),
      loading: false,
      success: "",
      error: "",
    };
  }
  FilteredData = () => {
    return search(
      this.state.validData,
      this.state.searchData
    ) as UploadTeacherInterface[];
  };
  onSubmitData = () => {
    if (
      this.state.validData.find((itm) => itm["Staff Code"] === "") !== undefined
    ) {
      return this.setState({ error: "Please staff code is not valid" });
    }
    if (this.state.validData.find((itm) => itm.Gender === "") !== undefined) {
      return this.setState({ error: "Please staff gender is not valid" });
    }
    if (this.state.validData.find((itm) => itm.Grade === "") !== undefined) {
      return this.setState({ error: "Please staff grade is not valid" });
    }
    if (this.state.validData.find((itm) => itm.NID === "") !== undefined) {
      return this.setState({ error: "Please staff NID is not valid" });
    }
    if (this.state.validData.find((itm) => itm.Name === "") !== undefined) {
      return this.setState({ error: "Please Name is not valid" });
    }
    if (
      this.state.validData.find((itm) => itm.Qualification === "") !== undefined
    ) {
      return this.setState({
        error: "Please staff qualification is not valid",
      });
    }
    if (
      this.state.validData.find((itm) => itm["Phone Number"] === "") !==
      undefined
    ) {
      return this.setState({ error: "Please phone numbers is not valid" });
    }
    if (this.state.validData.find((itm) => itm.Email === "") !== undefined) {
      return this.setState({
        error: "Please Email is not valid",
      });
    }
    if (
      this.state.validData.find((itm) => itm["School Code"] === "") !==
      undefined
    ) {
      return this.setState({ error: "Please school code is not valid" });
    }
    // if (
    //   this.state.validData.find((itm) => itm["Study Hierarchy Code"] === "") !==
    //   undefined
    // ) {
    //   return this.setState({
    //     error: "Please study hierarchy Code is not valid",
    //   });
    // }

    this.setState({ loading: true });

    FC_UploadTeachersBulkEnrolment(
      {
        cohort_id: this.props.cohort.cohortId,
        teachers: this.state.validData.map((item) => ({
          gender: item.Gender,
          sex: item.Gender,
          grade: item.Grade,
          name: item.Name,
          nid: item.NID,
          phone_number: item["Phone Number"],
          qualification: item.Qualification,
          role:
            item.Role.toLowerCase().replace(/\s/g, "") ===
            "ICT Focal Teacher".toLocaleLowerCase().replace(/\s/g, "")
              ? UserAccessList.FOCAL_TEACHER
              : item.Role,
          school_code: item["School Code"],
          staff_code: item["Staff Code"],
          subject: item.Subject,
          email: item.Email,
          hierarchy_code: item["Study Hierarchy Code"],
          status: UploadUserStatus.SUCCESS,
        })),
      },
      (
        loading: boolean,
        res: {
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "ERROR") {
          this.setState({ error: res.msg, success: "", loading: false });
        }
        setTimeout(() => {
          this.setState({ loading: true });
          this.props.onSubmitted(this.state.validData);
        }, 2000);
        if (res?.type === "SUCCESS") {
          this.setState({ success: res.msg, loading: true, error: "" });
        }
      }
    );
  };

  checkDuplicatedStaffCode = (staff_code: string) =>
    this.state.validData.filter(
      (itm) => itm["Staff Code"].toString() === staff_code.toString()
    );

  checkDuplicatedPhone = (phone_number: string) =>
    this.state.validData.filter(
      (itm) => itm["Phone Number"].toString() === phone_number.toString()
    );

  checkDuplicatedNID = (nid: string) =>
    this.state.validData.filter((itm) => itm.NID.toString() === nid.toString());

  duplicatedData = () => {
    var tempData = this.state.validData;
    var response: {
      staff_code: UploadTeacherInterface[];
      phone_number: UploadTeacherInterface[];
      nid: UploadTeacherInterface[];
    } = {
      nid: [],
      phone_number: [],
      staff_code: [],
    };
    tempData.forEach((item) => {
      const duplicatedStaffCode = this.checkDuplicatedStaffCode(
        item["Staff Code"]
      );
      const duplicatedPhoneNumber = this.checkDuplicatedPhone(
        item["Phone Number"]
      );
      const duplicatedNID = this.checkDuplicatedNID(item.NID);
      if (duplicatedStaffCode.length > 1) {
        response = {
          nid: response.nid,
          phone_number: response.phone_number,
          staff_code: [
            ...response.staff_code,
            ...duplicatedStaffCode.filter(
              (itm) =>
                response.staff_code.find(
                  (test) => test["Staff Code"] === itm["Staff Code"]
                ) === undefined
            ),
          ],
        };
      }
      if (duplicatedPhoneNumber.length > 1) {
        response = {
          nid: response.nid,
          phone_number: [
            ...response.phone_number,
            ...duplicatedPhoneNumber.filter(
              (itm) =>
                response.phone_number.find(
                  (test) => test["Phone Number"] === itm["Phone Number"]
                ) === undefined
            ),
          ],
          staff_code: response.staff_code,
        };
      }
      if (duplicatedNID.length > 1) {
        response = {
          nid: [
            ...response.nid,
            ...duplicatedNID.filter(
              (itm) =>
                response.nid.find((test) => test.NID === itm.NID) === undefined
            ),
          ],
          phone_number: response.phone_number,
          staff_code: response.staff_code,
        };
      }
    });

    return response;
  };
  render() {
    return (
      <div className="">
        <div className="flex flex-row items-center justify-between w-full gap-2 p-3 mb-2">
          <div className="flex flex-row items-center gap-2">
            {this.state.loading === false && (
              <BackButton
                title={"Back"}
                className="bg-accent-200 hover:bg-accent-400 text-accent-900 text-sm rounded-md pr-4"
                onClick={this.props.onCancel}
              />
            )}
            <div className="text-lg font-bold">Uploaded Users</div>
          </div>
          {this.duplicatedData().nid.length +
            this.duplicatedData().phone_number.length +
            this.duplicatedData().staff_code.length ===
            0 && (
            <div>
              {this.state.loading === false ? (
                <div
                  onClick={() => this.onSubmitData()}
                  className="flex items-center justify-center gap-2 rounded-md px-3 py-2 bg-green-600 text-white hover:bg-green-700 cursor-pointer"
                >
                  <div>
                    <IoCheckmarkCircleOutline className="text-2xl" />
                  </div>
                  <span>Submit Users</span>
                </div>
              ) : (
                <div className="bg-gray-500 rounded-md text-white text-sm px-5 py-2 pl-2 flex items-center justify-center gap-2 cursor-not-allowed">
                  <div className="text-yellow-400">
                    <AiOutlineLoading3Quarters className="text-xl animate-spin" />
                  </div>
                  <span className="animate__animated animate__fadeIn animate__infinite">
                    Loading, please wait...
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
        {this.state.error !== "" && (
          <div className="pb-3 px-3">
            <Alert
              alertType={AlertType.DANGER}
              title={"Action Failed"}
              description={this.state.error}
              close={() => this.setState({ error: "", success: "" })}
            />
          </div>
        )}
        {this.state.success !== "" && (
          <div className="pb-3 px-3">
            <Alert
              alertType={AlertType.SUCCESS}
              title={"Action Succeeded"}
              description={this.state.success}
              close={() => this.setState({ error: "", success: "" })}
            />
          </div>
        )}
        {this.duplicatedData().nid.length > 0 ||
        this.duplicatedData().phone_number.length > 0 ||
        this.duplicatedData().staff_code.length > 0 ? (
          <div>
            <DuplicatedData
              data={this.duplicatedData()}
              onRemoveItem={(item: UploadTeacherInterface) => {}}
              onBack={this.props.onCancel}
            />
          </div>
        ) : (
          <>
            <div className="mb-3 px-2 md:px-3">
              <SearchInput
                searchData={this.state.searchData}
                onChange={(value: string) =>
                  this.setState({ searchData: value })
                }
              />
            </div>
            <div
              className="w-full overflow-x-auto overflow-y-auto"
              style={{ height: "calc(100vh - 240px)" }}
            >
              <table className="min-w-full text-xs text-left">
                <thead>
                  <tr>
                    <th className="p-2 border text-center">#</th>
                    <th className="p-2 border">Staff Code</th>
                    <th className="p-2 border truncate">School Code</th>
                    <th className="p-2 border">Names</th>
                    <th className="p-2 border">NID</th>
                    <th className="p-2 border truncate">Phone Number</th>
                    <th className="p-2 border truncate">Email</th>
                    <th className="p-2 border truncate">Qualification</th>
                    <th className="p-2 border truncate">Gender</th>
                    <th className="p-2 border truncate">Role</th>
                    <th className="p-2 border truncate">Grade</th>
                    <th className="p-2 border truncate">Subject</th>
                    <th className="p-2 border truncate">
                      Study Hierarchy Code
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {this.FilteredData().map((item, i) => (
                    <tr key={i + 1} className="cursor-pointer">
                      <td className="p-2 border text-center">
                        {commaFy(i + 1)}
                      </td>
                      <TD
                        error={
                          item["Staff Code"] === ""
                            ? "Invalid staff code"
                            : this.checkDuplicatedStaffCode(item["Staff Code"])
                                .length > 1
                            ? "Duplicated"
                            : ""
                        }
                        staff_code={item["Staff Code"]}
                        value={item["Staff Code"]}
                        onUpdated={(value: string, staff_code: string) => {
                          //   this.setState({
                          //     validData: this.state.validData.map((updated) => ({
                          //       ...updated,
                          //       "Staff Code":
                          //         item.No.toString() === index.toString()
                          //           ? value
                          //           : updated["Staff Code"],
                          //     })),
                          //   });
                        }}
                      >
                        {item["Staff Code"]}
                      </TD>
                      <TD
                        error={
                          item["School Code"] === ""
                            ? "Invalid school code"
                            : ""
                        }
                        staff_code={item["Staff Code"]}
                        value={item["School Code"]}
                        onUpdated={(value: string, staff_code: string) => {
                          this.setState({
                            validData: this.state.validData.map((updated) => ({
                              ...updated,
                              "School Code":
                                item["Staff Code"] === staff_code
                                  ? value
                                  : item["School Code"],
                            })),
                          });
                        }}
                      >
                        {item["School Code"]}
                      </TD>
                      <TD
                        error={item.Name === "" ? "Invalid names" : ""}
                        value={item.Name}
                        onUpdated={(value: string) => {
                          this.setState({
                            validData: this.state.validData.map((updated) => ({
                              ...updated,
                              Name: value,
                            })),
                          });
                        }}
                        staff_code={item["Staff Code"]}
                      >
                        {item.Name}
                      </TD>
                      <TD
                        error={
                          item.NID === ""
                            ? "Invalid NID"
                            : this.checkDuplicatedNID(item.NID).length > 1
                            ? "Duplicated NID"
                            : ""
                        }
                        value={item.NID}
                        onUpdated={(value: string) => {
                          this.setState({
                            validData: this.state.validData.map((updated) => ({
                              ...updated,
                              NID: value,
                            })),
                          });
                        }}
                        staff_code={item["Staff Code"]}
                      >
                        {item.NID}
                      </TD>
                      <TD
                        error={
                          item["Phone Number"] === ""
                            ? "Invalid phone number"
                            : this.checkDuplicatedPhone(item["Phone Number"])
                                .length > 1
                            ? "Duplicated phone number"
                            : ""
                        }
                        value={item["Phone Number"]}
                        onUpdated={(value: string) => {
                          this.setState({
                            validData: this.state.validData.map((updated) => ({
                              ...updated,
                              "Phone Number": value,
                            })),
                          });
                        }}
                        staff_code={item["Staff Code"]}
                      >
                        {item["Phone Number"]}
                      </TD>
                      <TD
                        error={item.Email === "" ? "Invalid Email" : ""}
                        value={item.Email}
                        onUpdated={(value: string) => {
                          this.setState({
                            validData: this.state.validData.map((updated) => ({
                              ...updated,
                              Email: value,
                            })),
                          });
                        }}
                        staff_code={item["Staff Code"]}
                      >
                        {item.Email}
                      </TD>
                      <TD
                        error={
                          item.Qualification === ""
                            ? "Invalid qualification"
                            : ""
                        }
                        value={item.Qualification}
                        onUpdated={(value: string) => {
                          this.setState({
                            validData: this.state.validData.map((updated) => ({
                              ...updated,
                              Qualification: value,
                            })),
                          });
                        }}
                        staff_code={item["Staff Code"]}
                      >
                        {item.Qualification}
                      </TD>
                      <TD
                        error={item.Gender === "" ? "Invalid gender" : ""}
                        value={item.Gender}
                        onUpdated={(value: string) => {
                          this.setState({
                            validData: this.state.validData.map((updated) => ({
                              ...updated,
                              Gender: value,
                            })),
                          });
                        }}
                        staff_code={item["Staff Code"]}
                      >
                        {item.Gender}
                      </TD>
                      <TD
                        error={""}
                        value={item.Role}
                        onUpdated={(value: string) => {
                          this.setState({
                            validData: this.state.validData.map((updated) => ({
                              ...updated,
                              Role: value,
                            })),
                          });
                        }}
                        staff_code={item["Staff Code"]}
                      >
                        {item.Role}
                      </TD>
                      <TD
                        error={item.Grade === "" ? "Invalid Grade" : ""}
                        value={item.Grade}
                        onUpdated={(value: string) => {
                          this.setState({
                            validData: this.state.validData.map((updated) => ({
                              ...updated,
                              Grade: value,
                            })),
                          });
                        }}
                        staff_code={item["Staff Code"]}
                      >
                        {item.Grade}
                      </TD>
                      <TD
                        error={""}
                        value={item.Subject}
                        onUpdated={(value: string) => {
                          this.setState({
                            validData: this.state.validData.map((updated) => ({
                              ...updated,
                              Subject: value,
                            })),
                          });
                        }}
                        staff_code={item["Staff Code"]}
                      >
                        {item.Subject}
                      </TD>
                      <TD
                        error={""}
                        value={item["Study Hierarchy Code"]}
                        onUpdated={(value: string) => {
                          // this.setState({
                          //   validData: this.state.validData.map((updated) => ({
                          //     ...updated,
                          //     ["Study Hierarchy Code"]: value,
                          //   })),
                          // });
                        }}
                        staff_code={item["Staff Code"]}
                      >
                        {item["Study Hierarchy Code"]}
                      </TD>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    );
  }
}
