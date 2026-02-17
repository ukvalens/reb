import React, { Component } from "react";
import { UploadTeacherInterface } from "./UploadTeachers";
import { HiOutlineDocumentDuplicate } from "react-icons/hi";
import { commaFy, search } from "../../utils/functions";
import { NoResultFound } from "../Fragments/NoResultFound";
import SearchInput from "../Fragments/SearchInput";
import { MdOutlineEdit } from "react-icons/md";

interface DuplicatedDataProps {
  data: {
    staff_code: UploadTeacherInterface[];
    phone_number: UploadTeacherInterface[];
    nid: UploadTeacherInterface[];
  };
  onRemoveItem: (item: UploadTeacherInterface) => void;
  onBack: () => void;
}

enum TabEnum {
  "nid",
  "phone",
  "staff_code",
}
interface DuplicatedDataState {
  tab: TabEnum;
  searchData: string;
  selectedStaffCode: string;
  selectedPhoneNumber: string;
  selectedNID: string;
}

export class DuplicatedData extends Component<
  DuplicatedDataProps,
  DuplicatedDataState
> {
  constructor(props: DuplicatedDataProps) {
    super(props);
    this.state = {
      tab: TabEnum.staff_code,
      searchData: "",
      selectedNID: "",
      selectedPhoneNumber: "",
      selectedStaffCode: "",
    };
  }
  getTotalDuplicates = (type: TabEnum) => {
    if (type === TabEnum.staff_code) {
      return this.props.data.staff_code;
    }
    if (type === TabEnum.phone) {
      return this.props.data.phone_number;
    }
    return this.props.data.nid;
  };
  componentDidMount(): void {
    if (this.getTotalDuplicates(TabEnum.nid).length > 0) {
      this.setState({ tab: TabEnum.nid });
    }
    if (this.getTotalDuplicates(TabEnum.phone).length > 0) {
      this.setState({ tab: TabEnum.phone });
    }
    if (this.getTotalDuplicates(TabEnum.staff_code).length > 0) {
      this.setState({ tab: TabEnum.staff_code });
    }
  }
  render() {
    return (
      <div>
        <div className="bg-white text-black px-3 py-2 mb-3">
          <div className="flex flex-row items-center justify-between gap-2 mb-2 w-full">
            <div className="flex flex-row items-center gap-2">
              <div>
                <HiOutlineDocumentDuplicate className="text-xl text-accent-900" />
              </div>
              <div className="font-bold">Duplicated Data</div>
              <div className="text-xs px-3 py-1 rounded-md bg-red-50 text-red-700 font-light">
                Found Total{" "}
                <span className="font-bold">
                  {commaFy(
                    this.props.data.nid.length +
                      this.props.data.phone_number.length +
                      this.props.data.staff_code.length
                  )}
                </span>{" "}
                duplicates
              </div>
            </div>
            <div>
              <div
                onClick={this.props.onBack}
                className="px-5 pl-2 py-2 rounded-md text-sm bg-primary-700 text-white cursor-pointer hover:bg-primary-800 w-max flex flex-row items-center justify-center gap-2"
              >
                <div>
                  <MdOutlineEdit className="text-xl" />
                </div>
                <div>Correct Excel Data & Upload Again</div>
              </div>
            </div>
          </div>
          <div className="flex flex-row items-center gap-0 w-full border-b">
            {[
              {
                key: TabEnum.staff_code,
                value: "Staff Code",
              },
              {
                key: TabEnum.nid,
                value: "NID",
              },
              {
                key: TabEnum.phone,
                value: "Phone Number",
              },
            ].map((item, i) => (
              <div
                key={i + 1}
                onClick={() => this.setState({ tab: item.key })}
                className={`flex flex-row items-center gap-1 text-center text-xs font-light px-6 pt-3 pb-3 border-b-2 cursor-pointer ${
                  this.state.tab === item.key
                    ? "border-primary-700 font-bold"
                    : "border-white hover:bg-primary-50 hover:text-primary-900"
                }`}
              >
                <span>{item.value}</span>
                <div className="rounded-md border border-primary-700 text-primary-800 px-2 text-center text-xs">
                  {commaFy(this.getTotalDuplicates(item.key).length)}
                </div>
              </div>
            ))}
          </div>
          {this.getTotalDuplicates(this.state.tab).length === 0 ? (
            <NoResultFound
              title="No Duplicates Found"
              description={`There are no duplicated found in the uploaded data`}
            />
          ) : (
            <div className="pt-3">
              <div className="mb-3">
                <SearchInput
                  searchData={this.state.searchData}
                  onChange={(value: string) =>
                    this.setState({ searchData: value })
                  }
                />
              </div>
              <div className="w-full overflow-x-auto">
                <table className="w-full min-w-full text-xs text-left">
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
                  <tbody className="font-light">
                    {(
                      search(
                        this.getTotalDuplicates(this.state.tab),
                        this.state.searchData
                      ) as UploadTeacherInterface[]
                    ).map((item, i) => (
                      <tr
                        key={i + 1}
                        className="hover:bg-accent-200 hover:text-accent-950 cursor-pointer group"
                      >
                        <td className="p-2 border text-center">{i + 1}</td>
                        <td
                          className={`p-2 border truncate ${
                            this.state.selectedStaffCode === item["Staff Code"]
                              ? "bg-red-700 text-white"
                              : ""
                          } ${
                            this.state.tab === TabEnum.staff_code &&
                            this.state.selectedStaffCode !== item["Staff Code"]
                              ? "bg-red-50 text-red-700 group-hover:bg-red-600 group-hover:text-white"
                              : ""
                          }`}
                          onClick={() =>
                            this.state.tab === TabEnum.staff_code
                              ? this.setState({
                                  selectedStaffCode: item["Staff Code"],
                                  selectedNID: "",
                                  selectedPhoneNumber: "",
                                })
                              : this.setState({ selectedStaffCode: "" })
                          }
                        >
                          {item["Staff Code"]}
                        </td>
                        <td className="p-2 border truncate">
                          {item["School Code"]}
                        </td>
                        <td className="p-2 border truncate">{item.Name}</td>
                        <td
                          className={`p-2 border truncate ${
                            this.state.selectedNID === item.NID
                              ? "bg-red-700 text-white"
                              : ""
                          } ${
                            this.state.tab === TabEnum.nid &&
                            this.state.selectedNID !== item.NID
                              ? "bg-red-50 text-red-700 group-hover:bg-red-600 group-hover:text-white"
                              : ""
                          }`}
                          onClick={() =>
                            this.state.tab === TabEnum.nid
                              ? this.setState({
                                  selectedNID: item.NID,
                                  selectedPhoneNumber: "",
                                  selectedStaffCode: "",
                                })
                              : this.setState({ selectedNID: "" })
                          }
                        >
                          {item.NID}
                        </td>
                        <td
                          className={`p-2 border truncate ${
                            this.state.selectedPhoneNumber ===
                            item["Phone Number"]
                              ? "bg-red-700 text-white"
                              : ""
                          } ${
                            this.state.tab === TabEnum.phone &&
                            this.state.selectedPhoneNumber !==
                              item["Phone Number"]
                              ? "bg-red-50 text-red-700 group-hover:bg-red-600 group-hover:text-white"
                              : ""
                          }`}
                          onClick={() =>
                            this.state.tab === TabEnum.phone
                              ? this.setState({
                                  selectedPhoneNumber: item["Phone Number"],
                                  selectedNID: "",
                                  selectedStaffCode: "",
                                })
                              : this.setState({ selectedPhoneNumber: "" })
                          }
                        >
                          {item["Phone Number"]}
                        </td>
                        <td className="p-2 border truncate">{item.Email}</td>
                        <td className="p-2 border truncate">
                          {item.Qualification}
                        </td>
                        <td className="p-2 border truncate">{item.Gender}</td>
                        <td className="p-2 border truncate">{item.Role}</td>
                        <td className="p-2 border truncate">{item.Grade}</td>
                        <td className="p-2 border truncate">{item.Subject}</td>
                        <td className="p-2 border truncate">
                          {item["Study Hierarchy Code"]}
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
