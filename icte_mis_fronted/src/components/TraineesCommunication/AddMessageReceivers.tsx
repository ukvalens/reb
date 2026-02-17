import React, { Component } from "react";
import BackButton from "../Fragments/BackButton";
import {
  AssignedTraineeInterface,
  CohortInterface,
  FC_GetMessageReceivers,
  FC_SendMessage,
  MessageInterface,
  MessageReceiverInterface,
} from "../../actions";
import { MdArrowDropDown } from "react-icons/md";
import SelectCustom from "../SelectCustom/SelectCustom";
import LoaderComponent from "../Loading/LoaderComponent";
import { NoResultFound } from "../Fragments/NoResultFound";
import { commaFy, search } from "../../utils/functions";
import SearchInput from "../Fragments/SearchInput";
import { BsCheckSquareFill } from "react-icons/bs";
import { ImCheckboxUnchecked } from "react-icons/im";
import Alert, { AlertType } from "../Alert/Alert";

enum TabsEnum {
  CREATE = "CREATE",
  VIEW_LIST = "VIEW_LIST",
}

interface AddMessageReceiversProps {
  cohorts: CohortInterface[];
  onBack: () => void;
  onCreated: () => void;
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
  selectedMessage: MessageInterface;
}
interface AddMessageReceiversState {
  openSelectCohort: boolean;
  selectedCohort: CohortInterface | null;
  trainees: AssignedTraineeInterface[];
  loading: boolean;
  error: string;
  success: string;
  searchData: string;
  selectedUserId: string[];
  tab: TabsEnum;
  messageReceivers: MessageReceiverInterface[] | null;
}

export class AddMessageReceivers extends Component<
  AddMessageReceiversProps,
  AddMessageReceiversState
> {
  constructor(props: AddMessageReceiversProps) {
    super(props);
    this.state = {
      openSelectCohort: false,
      selectedCohort: null,
      trainees: [],
      loading: false,
      error: "",
      success: "",
      searchData: "",
      selectedUserId: [],
      tab: TabsEnum.VIEW_LIST,
      messageReceivers: null,
    };
  }
  getAssignedTrainees = (cohortId: string) => {
    this.setState({ loading: true });
    this.props.FC_GetTrainingParticipantsByCohortId(
      cohortId,
      (
        loading: boolean,
        res: {
          data: AssignedTraineeInterface[];
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ trainees: res.data, loading: false, error: "" });
        }
        if (res?.type === "ERROR") {
          this.setState({ error: res.msg, trainees: [], loading: false });
        }
      }
    );
  };
  isAdded = (userId: string) => {
    const selected = this.state.selectedUserId.find(
      (itm) => itm.toString() === userId.toString()
    );
    return selected === undefined ? false : true;
  };
  FilterData = () => {
    const response = this.state.trainees.filter(
      (itm) =>
        this.state.messageReceivers?.find(
          (test) => test.phone_number === itm.traineePhone
        ) === undefined
    );
    return search(
      response,
      this.state.searchData
    ) as AssignedTraineeInterface[];
  };
  getMessageReceivers = (message_id: string) => {
    FC_GetMessageReceivers(
      message_id,
      (
        loading: boolean,
        res: {
          msg: string;
          type: "SUCCESS" | "ERROR";
          data: MessageReceiverInterface[];
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            loading: false,
            messageReceivers: res.data,
            error: "",
          });
        }
        if (res?.type === "ERROR") {
          this.setState({
            error: res.msg,
            loading: false,
            messageReceivers: [],
          });
        }
      }
    );
  };
  SendMessage = () => {
    if (this.state.selectedUserId.length === 0) {
      return this.setState({ error: "Please select receivers" });
    }
    const submittedData = this.state.trainees
      .filter(
        (itm) =>
          this.state.selectedUserId.find(
            (test) => test.toString() === itm.userId.toString()
          ) !== undefined
      )
      .map((item) => ({
        phone_number: item.traineePhone,
        full_name: item.traineeName,
        email: item.email,
      }));
    this.setState({ loading: true });
    FC_SendMessage(
      {
        messages_id: this.props.selectedMessage.messages_id,
        receivers: submittedData,
      },
      (
        loading: boolean,
        res: { msg: string; type: "SUCCESS" | "ERROR" } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ success: res.msg, loading: false, error: "" });
          setTimeout(() => {
            this.setState({
              selectedUserId: [],
              tab: TabsEnum.VIEW_LIST,
              success: "",
              error: "",
            });
            this.getMessageReceivers(this.props.selectedMessage.messages_id);
          }, 800);
        }
        if (res?.type === "ERROR") {
          this.setState({ error: res.msg, loading: false, success: "" });
        }
      }
    );
  };

  componentDidMount(): void {
    this.getMessageReceivers(this.props.selectedMessage.messages_id);
  }
  render() {
    return (
      <div className="rounded-md bg-primary-50 p-2 animate__animated animate__fadeIn animate__faster">
        <div className="flex flex-row items-center gap-2 justify-between w-full mb-3">
          <div className="flex flex-row items-center gap-2">
            <BackButton
              title={"Back"}
              className="bg-white hover:bg-primary-800 hover:text-white text-primary-800 text-sm rounded-md"
              onClick={this.props.onBack}
            />
            <div>
              <div className="font-bold text-base">
                {this.props.selectedMessage.messages_title}
              </div>
              <div className="text-xs">
                Mode:{" "}
                <span className="font-semibold">
                  {this.props.selectedMessage.message_type}
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-row items-center justify-end">
            {[
              {
                title: "List",
                key: TabsEnum.VIEW_LIST,
              },
              {
                title: "Add Receivers",
                key: TabsEnum.CREATE,
              },
            ].map((item, i) => (
              <div
                onClick={() => {
                  this.setState({ tab: item.key });
                  if (
                    item.key === TabsEnum.VIEW_LIST &&
                    this.state.messageReceivers === null
                  ) {
                    this.getMessageReceivers(
                      this.props.selectedMessage.messages_id
                    );
                  }
                }}
                key={i + 1}
                className={`px-6 py-2 border-b-2 text-sm cursor-pointer ${
                  this.state.tab === item.key
                    ? "border-accent-800 font-bold"
                    : "hover:border-accent-600"
                }`}
              >
                {item.key === TabsEnum.CREATE && this.state.tab !== item.key ? (
                  <span className="px-3 py-2 rounded-md bg-primary-700 hover:bg-primary-800 text-white">
                    {item.title}
                  </span>
                ) : (
                  <span>{item.title}</span>
                )}
              </div>
            ))}
          </div>
        </div>
        {this.state.loading === true ? (
          <LoaderComponent />
        ) : (
          <div>
            {this.state.tab === TabsEnum.CREATE && (
              <div className="flex flex-row items-center justify-between gap-2 mb-2 p-2 rounded-md bg-white">
                <div className="relative" style={{ minWidth: "350px" }}>
                  <div
                    onClick={() =>
                      this.setState({
                        openSelectCohort: !this.state.openSelectCohort,
                      })
                    }
                    className="flex text-sm flex-row items-center justify-between gap-6 cursor-pointer hover:bg-primary-800 hover:text-white hover:border border-primary-300-white bg-white border border-accent-800 hover:border-white rounded-md p-2 pl-3"
                  >
                    {this.state.selectedCohort === null ? (
                      <div>Choose cohort</div>
                    ) : (
                      <div className="bg-green-600 text-white px-2 text-sm rounded-md w-max font-normal">
                        Cohort:{" "}
                        <span className="font-bold">
                          {this.state.selectedCohort.cohortName}
                        </span>
                        <span className="text-yellow-300">
                          {" "}
                          ({commaFy(this.state.trainees.length)})
                        </span>
                      </div>
                    )}
                    <div>
                      <MdArrowDropDown className="text-xl" />
                    </div>
                  </div>
                  {this.state.openSelectCohort === true && (
                    <div className="absolute pt-1 animate__animated animate__slideInUp animate__faster right-0 left-0 z-10">
                      <SelectCustom
                        loading={false}
                        id={"cohortId"}
                        title={"cohortName"}
                        close={() => this.setState({ openSelectCohort: false })}
                        data={this.props.cohorts}
                        click={(data: {
                          cohortId: string;
                          cohortName: string;
                        }) => {
                          const selected = this.props.cohorts.find(
                            (itm) =>
                              itm.cohortId.toString() ===
                              data.cohortId.toString()
                          );
                          this.setState({
                            selectedCohort: selected ?? null,
                            openSelectCohort: false,
                          });
                          selected !== undefined &&
                            this.getAssignedTrainees(selected.cohortId);
                        }}
                      />
                    </div>
                  )}
                </div>
                {this.state.trainees.length > 0 && (
                  <div className="flex flex-row items-center justify-end gap-2">
                    <div className="flex flex-row items-center gap-2 w-36">
                      <div
                        onClick={() => {
                          this.setState({
                            selectedUserId:
                              this.state.selectedUserId.length ===
                              this.state.trainees.length
                                ? []
                                : this.state.trainees.map(
                                    (item) => item.userId
                                  ),
                          });
                        }}
                        className="cursor-pointer group"
                      >
                        {this.state.selectedUserId.length ===
                        this.state.trainees.length ? (
                          <BsCheckSquareFill className="text-2xl text-green-600 group-hover:text-accent-800 animate__animated animate__bounceIn animate__faster" />
                        ) : (
                          <ImCheckboxUnchecked className="text-2xl text-gray-400 group-hover:text-primary-800" />
                        )}
                      </div>
                      <div className="truncate text-sm">
                        {this.state.selectedUserId.length ===
                        this.state.trainees.length
                          ? "Unselect All"
                          : "Select All"}
                      </div>
                    </div>
                    <div className="truncate text-sm w-24">
                      <span className="font-bold text-green-700">
                        {commaFy(this.state.selectedUserId.length)}
                      </span>
                      <span> of </span>
                      <span className="font-bold">
                        {" "}
                        {commaFy(this.state.trainees.length)}
                      </span>
                    </div>
                    <div>
                      <div
                        onClick={() => this.SendMessage()}
                        className="px-3 py-2 rounded-md text-sm bg-primary-700 hover:bg-primary-800 text-white cursor-pointer w-max"
                      >
                        Send Message
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
            {this.state.tab === TabsEnum.CREATE && (
              <SearchInput
                searchData={this.state.searchData}
                onChange={(value: string) =>
                  this.setState({ searchData: value })
                }
                className="bg-white"
              />
            )}
            {this.state.error !== "" && (
              <div className="py-2">
                <Alert
                  alertType={AlertType.DANGER}
                  title={this.state.error}
                  close={() => this.setState({ error: "", success: "" })}
                />
              </div>
            )}
            {this.state.success !== "" && (
              <div className="py-2">
                <Alert
                  alertType={AlertType.SUCCESS}
                  title={this.state.success}
                  close={() => this.setState({ error: "", success: "" })}
                />
              </div>
            )}
            <div
              className="w-full overflow-x-auto pt-2 overflow-y-auto"
              style={{ height: "calc(100vh - 333px)" }}
            >
              {this.state.tab === TabsEnum.CREATE && (
                <div>
                  {this.state.selectedCohort === null ? (
                    <NoResultFound
                      title="No Cohort selected"
                      description="Please choose cohort to view list of trainees"
                      className="bg-white"
                    />
                  ) : this.state.trainees.length === 0 ? (
                    <NoResultFound
                      title="No Trainees Found"
                      description="Please choose another cohort to view list of trainees"
                      className="bg-white"
                    />
                  ) : this.FilterData().length === 0 ? (
                    <NoResultFound />
                  ) : (
                    <table className="min-w-full text-left text-xs">
                      <thead>
                        <tr>
                          <th className="border border-primary-300 p-2 text-center"></th>
                          <th className="border border-primary-300 p-2 text-center">
                            #
                          </th>
                          <th className="border border-primary-300 p-2 truncate">
                            Staff Code
                          </th>
                          <th className="border border-primary-300 p-2 truncate">
                            Full Names
                          </th>
                          <th className="border border-primary-300 p-2 truncate">
                            NID
                          </th>
                          <th className="border border-primary-300 p-2 truncate">
                            Gender
                          </th>
                          <th className="border border-primary-300 p-2 truncate">
                            Phone Number
                          </th>
                          <th className="border border-primary-300 p-2 truncate">
                            District
                          </th>
                          <th className="border border-primary-300 p-2 truncate">
                            Sector
                          </th>
                          <th className="border border-primary-300 p-2 truncate w-1">
                            School Code
                          </th>
                          <th className="border border-primary-300 p-2 truncate">
                            School Name
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {this.FilterData().map((item, i) => (
                          <tr
                            onClick={() => {
                              if (this.isAdded(item.userId) === true) {
                                this.setState({
                                  selectedUserId:
                                    this.state.selectedUserId.filter(
                                      (itm) =>
                                        itm.toString() !==
                                        item.userId.toString()
                                    ),
                                });
                              } else {
                                this.setState({
                                  selectedUserId: [
                                    ...this.state.selectedUserId,
                                    item.userId,
                                  ],
                                });
                              }
                            }}
                            key={i + 1}
                            className={`cursor-pointer ${
                              this.isAdded(item.userId) === true
                                ? "bg-white"
                                : "hover:bg-white"
                            }`}
                          >
                            <td className="border border-primary-300 p-2 text-center w-1">
                              <div className="cursor-pointer group">
                                {this.isAdded(item.userId) === true ? (
                                  <BsCheckSquareFill className="text-2xl text-green-600 group-hover:text-accent-800 animate__animated animate__bounceIn animate__faster" />
                                ) : (
                                  <ImCheckboxUnchecked className="text-2xl text-gray-400 group-hover:text-primary-800" />
                                )}
                              </div>
                            </td>
                            <td className="border border-primary-300 p-2 text-center w-1">
                              {commaFy(i + 1)}
                            </td>
                            <td className="border border-primary-300 p-2 w-1">
                              {item.staff_code}
                            </td>
                            <td className="border border-primary-300 p-2 truncate">
                              {item.traineeName}
                            </td>
                            <td className="border border-primary-300 p-2 truncate">
                              {item.nid}
                            </td>
                            <td className="border border-primary-300 p-2 truncate">
                              {item.sex}
                            </td>
                            <td className="border border-primary-300 p-2 truncate">
                              {item.traineePhone}
                            </td>
                            <td className="border border-primary-300 p-2 truncate">
                              {item.district_name}
                            </td>
                            <td className="border border-primary-300 p-2 truncate">
                              {item.sector_name}
                            </td>
                            <td className="border border-primary-300 p-2">
                              {item.school_code}
                            </td>
                            <td className="border border-primary-300 p-2 truncate w-1">
                              {item.school_name}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
              {this.state.tab === TabsEnum.VIEW_LIST && (
                <div className="w-full overflow-x-auto">
                  <div className="text-base font-bold mb-2 pl-2">
                    List of Message Receivers
                  </div>
                  {this.state.messageReceivers === null ? (
                    <LoaderComponent />
                  ) : (
                    <table className="min-w-full text-left text-xs bg-white">
                      <thead>
                        <tr>
                          <th className="border border-primary-300 p-2 text-center">
                            #
                          </th>
                          <th className="border border-primary-300 p-2 truncate">
                            Names
                          </th>
                          <th className="border border-primary-300 p-2 truncate">
                            Phone
                          </th>
                          <th className="border border-primary-300 p-2 truncate">
                            Email
                          </th>
                          <th className="border border-primary-300 p-2 truncate">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {this.state.messageReceivers.map((item, i) => (
                          <tr className="cursor-pointer">
                            <td className="border border-primary-300 p-2 text-center w-1">
                              {commaFy(i + 1)}
                            </td>
                            <td className="border border-primary-300 p-2 truncate">
                              {item.full_name}
                            </td>
                            <td className="border border-primary-300 p-2 truncate w-1">
                              {item.phone_number}
                            </td>
                            <td className="border border-primary-300 p-2 truncate w-1">
                              {item.email}
                            </td>
                            <td className="border border-primary-300 p-2 truncate w-1">
                              {item.messages_send_success === "true"
                                ? "SUCCESS"
                                : "NOT SENT"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }
}
