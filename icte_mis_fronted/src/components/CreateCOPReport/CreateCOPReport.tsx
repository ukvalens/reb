import React, { Component, Fragment } from "react";
import BackButton from "../Fragments/BackButton";
import Input from "../Fragments/Input";
import {
  MdAdd,
  MdClose,
  MdKeyboardArrowDown,
  MdOutlineKeyboardArrowRight,
} from "react-icons/md";
import { BsFillCheckCircleFill } from "react-icons/bs";
import { AddItemComponent } from "./AddItem";
import SelectCustom from "../SelectCustom/SelectCustom";
import {
  AssignedTraineeInterface,
  Auth,
  CoPReportDetailsInterface,
  FC_CreateSubmissionCoPReport,
  GenderEnum,
} from "../../actions";
import Alert, { AlertType } from "../Alert/Alert";

interface CreateCOPReportProps {
  onBack: () => void;
  onSuccess: (data: any[]) => void;
  CoP_details: CoPReportDetailsInterface;
  trainees: AssignedTraineeInterface[];
  auth: Auth;
}

const NoDataFound = (props: {
  buttonTitle: string;
  onButtonClick: () => void;
}) => {
  return (
    <div className="px-1 text-sm text-center rounded-md">
      <div
        onClick={props.onButtonClick}
        className="w-full bg-gray-100 hover:bg-white border border-white hover:border-primary-700 text-black font-bold hover:text-primary-900 px-3 py-2 text-sm cursor-pointer rounded-xl flex items-center gap-2 text-left mb-2"
      >
        <div>
          <MdAdd className=" text-primary-700 text-lg" />
        </div>
        <span>{props.buttonTitle}</span>
      </div>
    </div>
  );
};

interface CreateCOPReportState {
  loading: boolean;
  error: {
    target:
      | "main"
      | "meeting_date"
      | "meeting_benefits"
      | "meeting_drawback"
      | "meeting_strategy"
      | "drawback_to_submit_at_school"
      | "next_meeting_date"
      | "next_meeting_superviser"
      | "meeting_attendance"
      | "meeting_supervisor"
      | "meeting_supervisor_occupation";
    msg: string;
  } | null;
  success: string;
  meeting_date: string; // Itariki igaragaza igihe inama y’ihuriro yabereyeho
  meeting_benefits: string[]; // Ibyagenze neza mu nama y’ihuriro
  meeting_drawback: string[]; // Ibikeneye kunozwa cyangwa n’imbogamizi zagaragaye
  meeting_strategy: string[]; // Ingamba zifashishijwe mu gukemura imbogamizi
  drawback_to_submit_at_school: string[]; // Ibindi: Ibibazo bitashoboye gukemuka biza gushyikirizwa umuyobozi w’ikigo k’ishuri
  next_meeting_date: string; // Itariki y’inama y’ubutaha,  and can be null
  next_meeting_superviser: AssignedTraineeInterface | null; // Umuyobozi w’inama y’ubutaha,  cam be null, use full_name for now
  meeting_attendance: AssignedTraineeInterface[]; // Urutonde rw’abitabiriye inama y’ihuriro n’umukono
  meeting_supervisor: AssignedTraineeInterface | null; // Amazina y’uwayoboye inama n’icyo akora, use full_name for now // user_id & role
  meeting_supervisor_occupation: string; // icyo akora // Place role
  addItem: {
    type:
      | "main"
      | "meeting_benefits"
      | "meeting_drawback"
      | "meeting_strategy"
      | "drawback_to_submit_at_school";
    value: string;
  } | null;
  openSelectMeetingSupervisor: boolean;
  openSelectNextMeetingSupervisor: boolean;
  openSelectMeetingAttendance: boolean;
}

export class CreateCOPReport extends Component<
  CreateCOPReportProps,
  CreateCOPReportState
> {
  constructor(props: CreateCOPReportProps) {
    super(props);
    this.state = {
      loading: false,
      error: null,
      success: "",
      drawback_to_submit_at_school: [],
      meeting_attendance: [],
      meeting_benefits: [],
      meeting_date: "",
      meeting_drawback: [],
      meeting_strategy: [],
      meeting_supervisor: null,
      meeting_supervisor_occupation: "",
      next_meeting_date: "",
      next_meeting_superviser: null,
      addItem: null,
      openSelectMeetingSupervisor: false,
      openSelectNextMeetingSupervisor: false,
      openSelectMeetingAttendance: false,
    };
  }
  submitReport = () => {
    if (this.state.drawback_to_submit_at_school.length === 0) {
      return this.setState({
        error: {
          target: "drawback_to_submit_at_school",
          msg: "Shyiramo Ibibazo bitashoboye gukemuka biza gushyikirizwa umuyobozi w’ikigo k’ishuri",
        },
      });
    }
    if (this.state.meeting_attendance.length === 0) {
      return this.setState({
        error: {
          target: "meeting_attendance",
          msg: "Shyiramo abitabiriye inama",
        },
      });
    }
    if (this.state.meeting_benefits.length === 0) {
      return this.setState({
        error: {
          target: "meeting_benefits",
          msg: "Shyiramo ibyagenze neza mu nama y’ihuriro",
        },
      });
    }
    if (this.state.meeting_date === "") {
      return this.setState({
        error: {
          target: "meeting_date",
          msg: "Shyiramo igihe inama yabereye",
        },
      });
    }
    if (this.state.meeting_drawback.length === 0) {
      return this.setState({
        error: {
          target: "meeting_drawback",
          msg: "Shyiramo Ibikeneye kunozwa cyangwa n’imbogamizi zagaragaye",
        },
      });
    }
    if (this.state.meeting_strategy.length === 0) {
      return this.setState({
        error: {
          target: "meeting_strategy",
          msg: "Shyiramo Ingamba zifashishijwe mu gukemura imbogamizi",
        },
      });
    }
    if (this.state.meeting_supervisor === null) {
      return this.setState({
        error: {
          target: "meeting_supervisor",
          msg: "Shyiramo Umuyobozi w'inama",
        },
      });
    }
    if (this.state.next_meeting_date === "") {
      return this.setState({
        error: {
          target: "next_meeting_date",
          msg: "Shyiramo igihe inama y'ubutaha izaberaho",
        },
      });
    }
    if (this.state.next_meeting_superviser === null) {
      return this.setState({
        error: {
          target: "next_meeting_superviser",
          msg: "Shyiramo Umuyobozi w'inama y'ubutaha",
        },
      });
    }
    this.setState({ loading: true });
    this.props.auth.user !== null &&
      this.props.auth.user.school !== null &&
      this.props.trainees.length > 0 &&
      FC_CreateSubmissionCoPReport(
        {
          cohortsId: this.props.trainees[0].cohortId,
          cop_report_details_id: this.props.CoP_details.cop_report_details_id,
          course: this.props.CoP_details.cop_report_details_title,
          course_summary: this.props.CoP_details.cop_report_details_title,
          drawback_to_submit_at_school: JSON.stringify(
            this.state.drawback_to_submit_at_school
          ),
          meeting_attendance: this.state.meeting_attendance.map((item) => ({
            ...item,
            nid: item.nid,
            email: item.email,
            gender: item.sex === GenderEnum.MALE ? "Male" : "Female",
            full_name: item.traineeName,
            staff_code: item.staff_code,
            phone_number: item.traineePhone,
          })),
          meeting_benefits: JSON.stringify(this.state.meeting_benefits),
          meeting_date: this.state.meeting_date,
          meeting_drawback: JSON.stringify(this.state.meeting_drawback),
          meeting_strategy: JSON.stringify(this.state.meeting_strategy),
          meeting_supervisor: JSON.stringify(this.state.meeting_supervisor),
          meeting_supervisor_occupation: this.state.meeting_supervisor.role_id,
          next_meeting_date: this.state.next_meeting_date,
          next_meeting_superviser: JSON.stringify(
            this.state.next_meeting_superviser
          ),
          school_code: this.state.meeting_attendance[0].school_code,
          sector_code: this.state.meeting_attendance[0].sector_code,
          district_code: this.state.meeting_attendance[0].district_code,
        },
        (
          loading: boolean,
          res: {
            msg: string;
            type: "SUCCESS" | "ERROR";
          } | null
        ) => {
          this.setState({ loading: loading });
          if (res?.type === "SUCCESS") {
            this.setState({ success: res.msg, error: null, loading: false });
            setTimeout(() => {
              this.props.onSuccess([]);
            }, 2000);
          }
          if (res?.type === "ERROR") {
            this.setState({
              success: "",
              error: { target: "main", msg: res.msg },
              loading: false,
            });
          }
        }
      );
  };
  ListItem = (props: {
    data: string[];
    showAdd: {
      title: string;
      value: string;
      onChange: (value: string) => void;
    } | null;
    onRemove: (item: string) => void;
    onAddItem: () => void;
  }) => {
    return (
      <div className="pl-3 pt-2 text-sm">
        {props.data.map((item, i) => (
          <div
            className="px-1 pl-3 py-1 rounded-md bg-primary-50 flex items-center justify-between gap-3 font-semibold mb-2"
            key={i + 1}
          >
            <div className="flex flex-row items-center gap-2">
              <div>
                <BsFillCheckCircleFill className="text-green-600 text-lg" />
              </div>
              <span>{item}</span>
            </div>
            <div>
              <div
                title="Remove"
                onClick={() => props.onRemove(item)}
                className="h-8 w-8 rounded-full flex items-center justify-center cursor-pointer bg-white text-red-500 hover:text-red-700"
              >
                <MdClose className="text-xl cursor-pointer" />
              </div>
            </div>
          </div>
        ))}

        {props.showAdd !== null && props.showAdd !== undefined ? (
          <AddItemComponent
            title={props.showAdd.title}
            value={props.showAdd.value}
            onClose={() => this.setState({ addItem: null })}
            onAdded={(value: string) => {
              if (props.showAdd !== null && props.showAdd !== undefined) {
                props.showAdd.onChange(value);
                this.setState({ addItem: null });
              }
            }}
          />
        ) : (
          <div
            onClick={() => props.onAddItem()}
            className="w-full bg-white border border-white hover:border-primary-700 text-primary-800 px-3 py-2 text-sm cursor-pointer rounded-xl flex items-center gap-2 text-left mb-2"
          >
            <div>
              <MdAdd className="text-lg" />
            </div>
            <span>Add new item</span>
          </div>
        )}
      </div>
    );
  };
  ComponentItem = (props: {
    keyItem:
      | "main"
      | "meeting_benefits"
      | "meeting_drawback"
      | "meeting_strategy"
      | "drawback_to_submit_at_school";
    title: string;
    addTitle: string;
    data: string[];
    setUpdatedData: (data: string[]) => void;
  }) => {
    return (
      <div className="bg-white mb-6">
        <div className="flex items-center gap-2 pl-6">
          {/* <GoTasklist className="text-primary-800 text-lg" /> */}
          <div className="text-xs">{props.title}</div>
        </div>
        <div className="">
          {props.data.length === 0 ? (
            <div className="pt-2">
              {(this.state.addItem === null ||
                this.state.addItem.type !== props.keyItem) && (
                <NoDataFound
                  buttonTitle={props.addTitle}
                  onButtonClick={() =>
                    this.setState({
                      addItem: { type: props.keyItem, value: "" },
                    })
                  }
                />
              )}
              {this.state.addItem !== null &&
                this.state.addItem.type === props.keyItem && (
                  <AddItemComponent
                    title={props.addTitle}
                    value={this.state.addItem.value}
                    onClose={() => this.setState({ addItem: null })}
                    onAdded={(value: string) => {
                      props.setUpdatedData([...props.data, value]);
                      this.setState({ addItem: null });
                    }}
                  />
                )}
            </div>
          ) : (
            <this.ListItem
              data={props.data}
              onRemove={(item: string) =>
                props.setUpdatedData(props.data.filter((itm) => itm !== item))
              }
              showAdd={
                this.state.addItem !== null &&
                this.state.addItem.type === props.keyItem
                  ? {
                      onChange: (value: string) =>
                        props.setUpdatedData([...props.data, value]),
                      title: props.addTitle,
                      value: this.state.addItem.value,
                    }
                  : null
              }
              onAddItem={() =>
                this.setState({
                  addItem: { type: props.keyItem, value: "" },
                })
              }
            />
          )}
        </div>
      </div>
    );
  };

  render() {
    return (
      <Fragment>
        <div className="pt-3">
          <div className="rounded-md">
            <div className="flex flex-row items-center justify-between w-full mb-7">
              <div className="flex flex-row items-center gap-2">
                <BackButton
                  title="Back to details"
                  className="bg-gray-100 hover:bg-accent-200 hover:text-accent-900 text-sm font-normal rounded-xl"
                  onClick={this.props.onBack}
                />
                <div className="flex flex-row items-center gap-0">
                  <div className="text-sm font-normal">Create CoP Report</div>
                  <div className="text-sm text-black px-3 py-1 pl-0 rounded-full flex flex-row items-center gap-0 font-normal">
                    <div>
                      <MdOutlineKeyboardArrowRight className="text-lg text-primary-700" />
                    </div>
                    <span className="text-black">
                      {this.props.CoP_details.cop_report_details_title}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-12 gap-3">
              {this.state.error !== null && (
                <div className="col-span-12">
                  <Alert
                    alertType={AlertType.DANGER}
                    title={this.state.error.msg}
                    close={() => this.setState({ error: null, success: "" })}
                  />
                </div>
              )}
              {this.state.success !== "" && (
                <div className="col-span-12">
                  <Alert
                    alertType={AlertType.SUCCESS}
                    title={this.state.success}
                    close={() => this.setState({ error: null, success: "" })}
                  />
                </div>
              )}
              <div className="col-span-12 md:col-span-6">
                <this.ComponentItem
                  keyItem="meeting_benefits"
                  addTitle="Shyiramo ibyagenze neza mu nama y’ihuriro"
                  title="Ibyagenze neza mu nama y’ihuriro"
                  data={this.state.meeting_benefits}
                  setUpdatedData={(data: string[]) =>
                    this.setState({ meeting_benefits: data })
                  }
                />
                <this.ComponentItem
                  keyItem="meeting_drawback"
                  addTitle="Shyiramo Ibikeneye kunozwa cyangwa n’imbogamizi zagaragaye"
                  title="Ibikeneye kunozwa cyangwa n’imbogamizi zagaragaye"
                  data={this.state.meeting_drawback}
                  setUpdatedData={(data: string[]) =>
                    this.setState({ meeting_drawback: data })
                  }
                />
                <this.ComponentItem
                  keyItem="meeting_strategy"
                  addTitle="Shyiramo Ingamba zifashishijwe mu gukemura imbogamizi"
                  title="Ingamba zifashishijwe mu gukemura imbogamizi"
                  data={this.state.meeting_strategy}
                  setUpdatedData={(data: string[]) =>
                    this.setState({ meeting_strategy: data })
                  }
                />
                <this.ComponentItem
                  keyItem="drawback_to_submit_at_school"
                  addTitle="Shyiramo Ibibazo bitashoboye gukemuka biza gushyikirizwa umuyobozi w’ikigo k’ishuri"
                  title="Ibibazo bitashoboye gukemuka biza gushyikirizwa umuyobozi w’ikigo k’ishuri"
                  data={this.state.drawback_to_submit_at_school}
                  setUpdatedData={(data: string[]) =>
                    this.setState({ drawback_to_submit_at_school: data })
                  }
                />
              </div>
              <div className="col-span-12 md:col-span-6 md:p-6 md:pt-7">
                <div className="flex flex-row items-center w-full justify-center gap-2">
                  <div
                    className={`mb-3 ${
                      this.state.meeting_date === "" ? "bg-white" : "bg-white"
                    } p-0 rounded-md w-full`}
                  >
                    <Input
                      title={"Igihe inama y’ihuriro yabereyeho"}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        this.setState({ meeting_date: e.target.value })
                      }
                      disabled={this.state.loading}
                      value={this.state.meeting_date}
                      error={
                        this.state.error?.target === "meeting_date"
                          ? this.state.error.msg
                          : ""
                      }
                      type={"date"}
                      className={`bg-white focus:outline-none ${
                        this.state.meeting_date === ""
                          ? "border-accent-800 focus:border-black"
                          : "border-primary-700 bg-white"
                      } rounded-xl w-full font-bold text-sm`}
                    />
                  </div>
                  <div
                    className={`mb-3 ${
                      this.state.next_meeting_date === ""
                        ? "bg-white"
                        : "bg-white"
                    } p-0 rounded-md w-full`}
                  >
                    <Input
                      title={"Itariki y’inama y’ubutaha"}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        this.setState({ next_meeting_date: e.target.value })
                      }
                      disabled={this.state.loading}
                      value={this.state.next_meeting_date}
                      error={
                        this.state.error?.target === "next_meeting_date"
                          ? this.state.error.msg
                          : ""
                      }
                      type={"date"}
                      className={`bg-white focus:outline-none ${
                        this.state.next_meeting_date === ""
                          ? "border-accent-800 focus:border-black"
                          : "border-primary-700 bg-white"
                      } rounded-xl w-full font-bold text-sm`}
                    />
                  </div>
                </div>
                <div
                  className={`mb-3 ${
                    this.state.meeting_supervisor === null
                      ? "bg-white"
                      : "bg-white"
                  } rounded-md p-0 relative`}
                >
                  <div className="text-sm mb-1 font-light">
                    Umuyobozi w'inama
                  </div>
                  <div
                    className={`flex flex-row items-center justify-between gap-2 w-full rounded-xl p-2 bg-white border ${
                      this.state.meeting_supervisor === null
                        ? "border-accent-800 hover:border-primary-700"
                        : "border-white bg-primary-50"
                    }  hover:border-primary-700 text-sm cursor-pointer`}
                    onClick={() =>
                      this.setState({
                        openSelectMeetingSupervisor:
                          !this.state.openSelectMeetingSupervisor,
                        openSelectNextMeetingSupervisor: false,
                      })
                    }
                  >
                    <div className="pl-1 font-bold">
                      {this.state.meeting_supervisor === null
                        ? "Hitamo umuyobozi w'inama"
                        : `${this.state.meeting_supervisor.staff_code} - ${this.state.meeting_supervisor.traineeName}`}
                    </div>
                    <div>{<MdKeyboardArrowDown className="text-xl" />}</div>
                  </div>
                  {this.state.openSelectMeetingSupervisor === true &&
                    this.props.auth.user !== null &&
                    this.props.auth.user.school !== null && (
                      <div className="absolute left-0 right-0 px-3 pt-2 animate__animated animate__fadeIn animate__faster z-10">
                        <SelectCustom
                          loading={this.state.loading}
                          id={"user_id"}
                          title={"full_name"}
                          close={() =>
                            this.setState({
                              openSelectMeetingSupervisor: false,
                            })
                          }
                          data={this.props.trainees
                            .filter(
                              (itm) =>
                                this.props.auth.user !== null &&
                                this.props.auth.user.school !== null &&
                                itm.school_code.toString() ===
                                  this.props.auth.user.school.school_code.toString()
                            )
                            .map((item) => ({
                              user_id: item.userId,
                              full_name: `${item.staff_code} - ${item.traineeName}`,
                            }))}
                          click={(data: {
                            user_id: string;
                            full_name: string;
                          }) => {
                            const selected = this.props.trainees.find(
                              (itm) =>
                                itm.userId.toString() ===
                                data.user_id.toString()
                            );
                            if (selected !== undefined) {
                              this.setState({
                                meeting_supervisor: selected,
                                openSelectMeetingSupervisor: false,
                              });
                            }
                          }}
                        />
                      </div>
                    )}
                </div>
                <div
                  className={`mb-3 ${
                    this.state.next_meeting_superviser === null
                      ? "bg-white"
                      : "bg-white"
                  } rounded-md p-0 relative`}
                >
                  <div className="text-sm mb-1 font-light">
                    Umuyobozi w'inama y'ubutaha
                  </div>
                  <div
                    className={`flex flex-row items-center justify-between gap-2 w-full rounded-xl p-2 bg-white border ${
                      this.state.next_meeting_superviser === null
                        ? "border-accent-800 hover:border-primary-700"
                        : "border-white bg-primary-50"
                    }  hover:border-primary-700 text-sm cursor-pointer`}
                    onClick={() =>
                      this.setState({
                        openSelectNextMeetingSupervisor:
                          !this.state.openSelectNextMeetingSupervisor,
                        openSelectMeetingSupervisor: false,
                      })
                    }
                  >
                    <div className="pl-1 font-bold">
                      {this.state.next_meeting_superviser === null
                        ? "Hitamo umuyobozi w'inama y'ubutaha"
                        : `${this.state.next_meeting_superviser.staff_code} - ${this.state.next_meeting_superviser.traineeName}`}
                    </div>
                    <div>{<MdKeyboardArrowDown className="text-xl" />}</div>
                  </div>
                  {this.state.openSelectNextMeetingSupervisor === true &&
                    this.props.auth.user !== null &&
                    this.props.auth.user.school !== null && (
                      <div className="absolute left-0 right-0 px-3 pt-2 animate__animated animate__fadeIn animate__faster z-10">
                        <SelectCustom
                          loading={this.state.loading}
                          id={"user_id"}
                          title={"full_name"}
                          close={() =>
                            this.setState({
                              openSelectNextMeetingSupervisor: false,
                            })
                          }
                          data={this.props.trainees
                            .filter(
                              (itm) =>
                                this.props.auth.user !== null &&
                                this.props.auth.user.school !== null &&
                                itm.school_code.toString() ===
                                  this.props.auth.user.school.school_code.toString()
                            )
                            .map((item) => ({
                              user_id: item.userId,
                              full_name: `${item.staff_code} - ${item.traineeName}`,
                            }))}
                          click={(data: {
                            user_id: string;
                            full_name: string;
                          }) => {
                            const selected = this.props.trainees.find(
                              (itm) =>
                                itm.userId.toString() ===
                                data.user_id.toString()
                            );
                            if (selected !== undefined) {
                              this.setState({
                                next_meeting_superviser: selected,
                                openSelectMeetingSupervisor: false,
                                openSelectNextMeetingSupervisor: false,
                              });
                            }
                          }}
                        />
                      </div>
                    )}
                </div>
                <div
                  className={`mb-3 ${
                    this.state.meeting_attendance.length === 0
                      ? "bg-white"
                      : "bg-white"
                  } rounded-md p-0 relative`}
                >
                  <div className="flex flex-row items-end justify-between mb-1">
                    <div
                      className={` ${
                        this.state.meeting_attendance.length === 0
                          ? "text-sm font-light"
                          : "font-bold text-sm mb-1 text-primary-900"
                      } `}
                    >
                      Abitabiriye inama
                    </div>
                    {this.state.meeting_attendance.length > 0 && (
                      <div
                        onClick={() =>
                          this.setState({ openSelectMeetingAttendance: true })
                        }
                        className="w-max bg-primary-50 hover:bg-white border border-white hover:border-primary-700 text-primary-800 px-3 py-2 text-sm cursor-pointer rounded-xl flex items-center gap-2 text-left mb-2"
                      >
                        <div>
                          <MdAdd className="text-lg" />
                        </div>
                        <span>Add participant</span>
                      </div>
                    )}
                  </div>
                  {this.state.openSelectMeetingAttendance === true && (
                    <div className="absolute left-0 right-0 px-3 pt-2 animate__animated animate__fadeIn animate__faster z-10">
                      <SelectCustom
                        loading={this.state.loading}
                        id={"user_id"}
                        title={"full_name"}
                        close={() =>
                          this.setState({
                            openSelectMeetingAttendance: false,
                          })
                        }
                        data={this.props.trainees
                          .filter(
                            (itm) =>
                              this.props.auth.user !== null &&
                              this.props.auth.user.school !== null &&
                              itm.school_code.toString() ===
                                this.props.auth.user.school.school_code.toString() &&
                              this.state.meeting_attendance.find(
                                (test) => test.userId === itm.userId
                              ) === undefined
                          )
                          .map((item) => ({
                            user_id: item.userId,
                            full_name: `${item.staff_code} - ${item.traineeName}`,
                          }))}
                        click={(data: {
                          user_id: string;
                          full_name: string;
                        }) => {
                          const selected = this.props.trainees.find(
                            (itm) =>
                              itm.userId.toString() === data.user_id.toString()
                          );
                          if (selected !== undefined) {
                            this.setState({
                              meeting_attendance: [
                                ...this.state.meeting_attendance.filter(
                                  (itm) =>
                                    itm.userId.toString() !==
                                    selected.userId.toString()
                                ),
                                selected,
                              ],
                              openSelectMeetingAttendance: false,
                            });
                          }
                        }}
                      />
                    </div>
                  )}
                  {this.state.meeting_attendance.length === 0 ? (
                    <div>
                      <div
                        onClick={() =>
                          this.setState({ openSelectMeetingAttendance: true })
                        }
                        className="w-full font-bold bg-gray-100 border border-white text-black hover:border-primary-700 hover:text-primary-800  hover:bg-white px-3 py-2 text-sm cursor-pointer rounded-xl flex items-center gap-2 text-left mb-2"
                      >
                        <div>
                          <MdAdd className="text-lg text-primary-700" />
                        </div>
                        <span>Shyiraho abitabiriye inama</span>
                      </div>
                    </div>
                  ) : (
                    <div>
                      {this.state.meeting_attendance.map((attended, a) => (
                        <div
                          key={a + 1}
                          className="flex flex-row items-center justify-between gap-2 w-full text-sm p-1 pl-3 border-b"
                        >
                          <div className="flex flex-row items-center gap-2">
                            <div>{a + 1}.</div>
                            <div>
                              {attended.staff_code} - {attended.traineeName}
                            </div>
                          </div>
                          <div>
                            <div
                              title="Remove"
                              onClick={() =>
                                this.setState({
                                  meeting_attendance:
                                    this.state.meeting_attendance.filter(
                                      (itm) => itm.userId !== attended.userId
                                    ),
                                })
                              }
                              className="h-8 w-8 rounded-full flex items-center justify-center cursor-pointer bg-white text-red-500 hover:text-red-700"
                            >
                              <MdClose className="text-xl cursor-pointer" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="">
                  <div
                    onClick={() =>
                      this.state.loading === false && this.submitReport()
                    }
                    className="flex flex-row items-center justify-center gap-2 rounded-xl bg-green-600 hover:bg-green-700 cursor-pointer text-white px-6 py-2 text-sm w-max"
                  >
                    {this.state.loading === true && <div></div>}
                    {this.state.loading === true ? (
                      <div className="animate__animated animate__fadeIn animate__infinite">
                        Saving report, please wait...
                      </div>
                    ) : (
                      <div>Submit Report</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Fragment>
    );
  }
}
