import React, { Component, Fragment } from "react";
import {
  AiOutlineCloseCircle,
  AiOutlineLoading3Quarters,
} from "react-icons/ai";
import { FC_urlPatternValidation } from "../../utils/validation";
import {
  AssignedTraineeInterface,
  CohortInterface,
  FC_ConnectToElearning,
  FC_TraineeEnroll,
} from "../../actions";
import { commaFy, search } from "../../utils/functions";
import { LiaNetworkWiredSolid, LiaPasteSolid } from "react-icons/lia";
import { HiLink } from "react-icons/hi";
import { NoResultFound } from "../Fragments/NoResultFound";
import SearchInput from "../Fragments/SearchInput";
import Alert, { AlertType } from "../Alert/Alert";
import { FaRegCircleCheck, FaSquareCheck } from "react-icons/fa6";
import { MdCheckBoxOutlineBlank } from "react-icons/md";
import Loading from "../Loading/Loading";
import { TiWarning } from "react-icons/ti";

interface ELearningConnectionProps {
  cohort: CohortInterface;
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
}

interface ELearningConnectionState {
  learningURL: string | null;
  loading: boolean;
  response: "Valid" | "Invalid" | "Waiting";
  searchData: string;
  courseName: string;
  trainees: AssignedTraineeInterface[] | null;
  editMode: boolean;
  bulkEnrolling: boolean;
  enrollingTrainee: string;
  success: string;
  error: string;
  selectedUserStaffCodeEnroll: string[];
  failedTrainees: {
    staff_code: string;
    reason: string;
  }[];
}

export class ELearningConnection extends Component<
  ELearningConnectionProps,
  ELearningConnectionState
> {
  constructor(props: ELearningConnectionProps) {
    super(props);
    this.state = {
      bulkEnrolling: false,
      courseName: "",
      editMode: true,
      enrollingTrainee: "",
      error: "",
      learningURL: this.props.cohort.courseLink,
      loading: false,
      response: "Waiting",
      searchData: "",
      selectedUserStaffCodeEnroll: [],
      success: "",
      trainees: null,
      failedTrainees: [
        {
          staff_code: "57030323004",
          reason: "Not enrolled because he is not ready",
        },
      ],
    };
  }

  validateURL = () => {
    if (this.state.learningURL === null || this.state.learningURL === "") {
      this.setState({ error: "Invalid Learning URL" });
      (this.state.trainees === null || this.state.trainees.length === 0) &&
        this.getAssignedTrainees();
    } else {
      this.setState({ loading: true });
      FC_urlPatternValidation(this.state.learningURL, (loading, res) => {
        if (res?.type === "SUCCESS") {
          const urlParams = new URLSearchParams(
            new URL(this.state.learningURL ?? "").search
          );
          const data = {
            course_id: urlParams.get("id"),
            cohort_id: this.props.cohort.cohortId,
          };

          if (data.course_id === null) {
            this.setState({ response: "Invalid" });
            console.log(res?.msg);
            return;
          }
          // this.setState({ loading: true })
          FC_ConnectToElearning(
            data.course_id,
            data.cohort_id,
            (loading, res) => {
              if (res?.type === "SUCCESS" && res.data !== null) {
                console.log(res?.msg);
                this.setState({
                  response: "Valid",
                  courseName: res.data,
                  editMode: false,
                  success: "Learning course connected successfully!",
                });
                this.state.trainees !== null &&
                  this.state.trainees.length !== 0 &&
                  this.setState({ loading: false });
                (this.state.trainees === null ||
                  this.state.trainees.length === 0) &&
                  this.getAssignedTrainees();
              }
              if (res?.type === "ERROR") {
                this.setState({
                  response: "Invalid",
                  error: res.msg,
                  success: "",
                });
                this.state.trainees !== null &&
                  this.state.trainees.length !== 0 &&
                  this.setState({ loading: false });
                (this.state.trainees === null ||
                  this.state.trainees.length === 0) &&
                  this.getAssignedTrainees();
                console.log(res?.msg);
              }
            }
          );
        }
        if (res?.type === "ERROR") {
          this.setState({
            response: "Invalid",
            loading: false,
            error: res.msg,
            success: "",
          });
          console.log(res?.msg);
        }
      });
    }
  };

  handlePasteClick = async () => {
    try {
      const clipboardText = await navigator.clipboard.readText();
      this.setState({ learningURL: clipboardText });
    } catch (error) {
      console.error("Failed to read clipboard:", error);
    }
  };

  getAssignedTrainees = () => {
    this.setState({ loading: true });
    this.props.FC_GetTrainingParticipantsByCohortId(
      this.props.cohort.cohortId,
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
          this.setState({ trainees: res.data, loading: false });
          console.log("Tested: ", res.data);
        }
        if (res?.type === "ERROR") {
          this.setState({ trainees: [], error: res.msg, loading: false });
        }
      }
    );
  };

  FilteredData = () => {
    if (this.state.trainees === null) {
      return [];
    }
    return search(
      this.state.trainees,
      this.state.searchData
    ) as AssignedTraineeInterface[];
  };

  EnrollTrainee = (staff_code: string, learningURLData: string) => {
    const urlParams = new URLSearchParams(new URL(learningURLData).search);
    const data = {
      course_id: urlParams.get("id"),
      cohort_id: this.props.cohort.cohortId,
    };

    if (data.course_id === null) {
      return this.setState({
        error: "Please connect to the E-learning course",
      });
    }
    this.setState({ enrollingTrainee: staff_code });
    FC_TraineeEnroll(
      {
        course_code: data.course_id,
        staff_code: staff_code,
        cohort_name: this.props.cohort.cohortName,
      },
      (
        loading: boolean,
        res: {
          msg: string;
          type: "SUCCESS" | "ERROR";
          data: {
            staff_code: string;
            message: "enrolled" | "not_enrolled";
            reason: string;
          } | null;
        } | null
      ) => {
        if (res?.type === "SUCCESS") {
          this.setState({
            enrollingTrainee: "",
          });
          if (res.data?.message === "enrolled") {
            return this.setState({
              success: "Trainee enrolled successfully!",
              trainees:
                this.state.trainees === null
                  ? null
                  : this.state.trainees.map((item) => ({
                      ...item,
                      course_id:
                        item.staff_code.toString() === staff_code.toString()
                          ? data.course_id
                          : item.course_id,
                    })),
              selectedUserStaffCodeEnroll: [
                ...this.state.selectedUserStaffCodeEnroll.filter(
                  (itm) => itm !== staff_code
                ),
              ],
              failedTrainees: this.state.failedTrainees.filter(
                (itm) => itm.staff_code.toString() !== staff_code.toString()
              ),
            });
          }
          if (res.data === null || res.data.message === "not_enrolled") {
            return this.setState({
              error: res.data === null ? "" : res.data.reason,
              failedTrainees:
                res.data === null
                  ? this.state.failedTrainees
                  : [
                      ...this.state.failedTrainees.filter(
                        (itm) =>
                          res.data !== null &&
                          itm.staff_code.toString() !==
                            res.data.staff_code.toString()
                      ),
                      {
                        reason: res.data.message,
                        staff_code: res.data.staff_code,
                      },
                    ],
            });
          }
        }
        if (res?.type === "ERROR") {
          this.setState({
            success: "",
            error: res.msg,
            enrollingTrainee: "",
            selectedUserStaffCodeEnroll: [
              ...this.state.selectedUserStaffCodeEnroll.filter(
                (itm) => itm !== staff_code
              ),
            ],
          });
        }
        if (
          this.state.selectedUserStaffCodeEnroll.filter(
            (itm) => itm !== staff_code
          ).length === 0
        ) {
          this.setState({ bulkEnrolling: false });
        }
      }
    );
  };

  onBulkEnroll = () => {
    if (this.state.learningURL !== null) {
      this.setState({ bulkEnrolling: true });
      for (const item of this.state.selectedUserStaffCodeEnroll) {
        this.setState({ enrollingTrainee: item });
        this.EnrollTrainee(item, this.state.learningURL);
      }
      if (this.state.selectedUserStaffCodeEnroll.length === 0) {
        return this.setState({
          // success: "Trainees enrolled successfully!",
          bulkEnrolling: false,
        });
      }
    } else {
      return this.setState({
        error: "Learning URL is not valid",
        bulkEnrolling: false,
      });
    }
  };

  isEnrolledUser = (course_id: string | null) => {
    if (this.state.learningURL !== null && this.state.learningURL !== "") {
      const urlParams = new URLSearchParams(
        new URL(this.state.learningURL).search
      );
      const data = {
        course_id: urlParams.get("id"),
        cohort_id: this.props.cohort.cohortId,
      };
      if (data.course_id !== undefined && course_id !== undefined) {
        if (data.course_id !== null && course_id !== null) {
          if (`${data.course_id}`.toString() === `${course_id.toString()}`) {
            return true;
          }
        }
      }
    }
    return false;
  };

  totalEnrolledTrainees = () => {
    if (this.state.trainees === null) {
      return 0;
    }
    return this.state.trainees.filter(
      (itm) => this.isEnrolledUser(itm.course_id) === true
    ).length;
  };

  onSelectAll = () => {
    if (this.state.trainees !== null) {
      const unEnrolled = this.state.trainees.filter(
        (itm) =>
          itm.course_id === null || this.isEnrolledUser(itm.course_id) === false
      );
      if (unEnrolled.length === this.state.selectedUserStaffCodeEnroll.length) {
        this.setState({ selectedUserStaffCodeEnroll: [] });
      } else {
        this.setState({
          selectedUserStaffCodeEnroll: unEnrolled.map(
            (item) => item.staff_code
          ),
        });
      }
    }
  };

  componentDidMount(): void {
    this.validateURL();
  }
  render() {
    return (
      <Fragment>
        <div className="pt-3 px-2 flex flex-col gap-2">
          {(this.state.editMode === true || this.state.trainees === null) && (
            <>
              <div className="pt-2 flex items-center gap-2">
                <LiaNetworkWiredSolid
                  size={30}
                  className="w-max text-green-500"
                />
                {this.state.loading === false &&
                  this.state.trainees !== null &&
                  this.state.learningURL !== "" &&
                  this.state.learningURL !== null &&
                  this.state.response === "Valid" && (
                    <div
                      onClick={() => this.setState({ editMode: false })}
                      className="bg-accent-200 hover:text-accent-950 text-accent-900 rounded-md px-2 py-1 text-sm cursor-pointer"
                    >
                      Back
                    </div>
                  )}
                <div className="flex flex-col w-max">
                  <div className="font-bold">Connect to E-Learning course</div>
                </div>
              </div>

              <div className="w-full flex gap-2">
                <div className="relative w-full">
                  <input
                    type="link"
                    className="bg-gray-100 rounded-md px-3 py-2 w-full pl-10 text-base font-light"
                    placeholder="Link to E-Learning"
                    value={this.state.learningURL ? this.state.learningURL : ""}
                    onChange={(e) =>
                      this.setState({
                        learningURL: e.target.value,
                        response: "Waiting",
                        error: "",
                        success: "",
                      })
                    }
                    disabled={
                      this.state.trainees === null ? true : this.state.loading
                    }
                  />
                  <LiaPasteSolid
                    onClick={() => {
                      this.handlePasteClick();
                    }}
                    className="absolute top-3 left-3 text-xl"
                    style={{ marginTop: "-1.5px" }}
                  />
                </div>
                {this.state.loading === true || this.state.trainees === null ? (
                  <div className="bg-gray-200 cursor-not-allowed text-black px-4 py-2 rounded-md text-sm flex flex-row items-center justify-center gap-2">
                    <div>
                      <AiOutlineLoading3Quarters className="animate-spin text-xl text-accent-800" />
                    </div>
                    <span className="truncate">
                      <span className="animate__animated animate__fadeIn animate__infinite animate__faster">
                        Please wait...
                      </span>
                    </span>
                  </div>
                ) : this.state.response === "Invalid" ? (
                  <div className="flex justify-center space-x-4">
                    <div className="gap-2 text-sm truncate flex flex-row items-center justify-center text-red-600 border border-red-600 hover:border-white hover:bg-red-600 hover:text-white cursor-pointer px-4 py-1 pl-2 rounded-md">
                      <AiOutlineCloseCircle size={20} />
                      <span>Invalid URL</span>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => {
                      if (
                        this.state.learningURL === "" ||
                        this.state.learningURL === null
                      ) {
                        return this.setState({
                          error: "Please fill REB E-learning course link",
                        });
                      } else {
                        this.validateURL();
                      }
                    }}
                    className="flex justify-center space-x-4"
                  >
                    <div className="gap-2 text-sm truncate flex flex-row items-center justify-center text-green-600 border border-green-600 hover:border-white hover:bg-green-600 hover:text-white cursor-pointer px-4 py-1 pl-2 rounded-md">
                      <HiLink />
                      <span>Connect</span>
                    </div>
                  </div>
                )}
              </div>
              {this.state.success !== "" && (
                <div className="py-2">
                  <Alert
                    alertType={AlertType.SUCCESS}
                    title={this.state.success}
                    close={() => this.setState({ success: "", error: "" })}
                  />
                </div>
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
              {this.props.cohort.courseLink === null ||
              this.props.cohort.courseLink === "" ? (
                <NoResultFound
                  title="No Link Provided"
                  description="Please fill the link to E-learning to enroll trainees!"
                />
              ) : this.state.trainees === null ? (
                <div className="pt-6">
                  <Loading />
                </div>
              ) : (
                <div className="flex flex-col gap-2 w-max border-l-2 px-2">
                  <div className="flex align-middle text-sm">
                    <span>{this.state.courseName}</span>
                  </div>
                  <a
                    href={this.state.learningURL ? this.state.learningURL : ""}
                    className="text-xs text-primary-800"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {this.state.learningURL}
                  </a>
                </div>
              )}
            </>
          )}

          {this.state.editMode === false && this.state.trainees !== null && (
            <div className="">
              <div className="pt-2 flex items-center gap-2">
                <LiaNetworkWiredSolid
                  size={30}
                  className="w-max text-green-500"
                />
                <div className="flex flex-row items-center gap-2 w-max">
                  <div className="font-bold">
                    Connected to E-Learning course
                  </div>
                  <div className="text-sm">
                    {this.state.trainees === null ? (
                      <span className="animate__animated animate__fadeIn animate__infinite">
                        Please wait...
                      </span>
                    ) : this.totalEnrolledTrainees() <
                      this.state.trainees.length ? (
                      <div className="flex flex-row items-center gap-1 bg-white border border-accent-800 rounded-md px-2">
                        <span className="font-bold">
                          {commaFy(this.totalEnrolledTrainees())}
                        </span>
                        <span>out of</span>
                        <span className="text-black">
                          {commaFy(this.state.trainees.length)}
                        </span>
                      </div>
                    ) : (
                      this.totalEnrolledTrainees() > 0 && (
                        <div className="flex flex-row items-center gap-1 bg-green-50 rounded-md px-3 py-1 pl-1">
                          <div>
                            <FaRegCircleCheck className="text-xl text-green-600" />
                          </div>
                          <span className="text-xs text-black font-normal">
                            All trainees enrolled
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
              <div className="w-full flex justify-between rounded-lg shadow-sm p-2 my-2 bg-gray-20 border border-green-400">
                <div className="flex flex-col gap-2 w-max border-l-2 px-2">
                  <div className="flex align-middle text-sm">
                    <span>{this.state.courseName}</span>
                  </div>
                  <a
                    href={this.state.learningURL ? this.state.learningURL : ""}
                    className="text-xs text-primary-800"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {this.state.learningURL}
                  </a>
                </div>
                <div className="flex justify-end items-center">
                  <button
                    onClick={() =>
                      this.setState({ editMode: true, response: "Valid" })
                    }
                    className="px-4 py-2 text-xs text-white bg-green-600 rounded-full hover:bg-green-700 focus:outline-none focus:ring focus:ring-green-300"
                  >
                    Edit
                  </button>
                </div>
              </div>
              {this.state.success !== "" && (
                <div className="py-2">
                  <Alert
                    alertType={AlertType.SUCCESS}
                    title={this.state.success}
                    close={() => this.setState({ success: "", error: "" })}
                  />
                </div>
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
              {this.state.trainees?.length === 0 ? (
                <NoResultFound
                  title="No Available trainees"
                  description="Please wait for trainees to be assigned!"
                />
              ) : (
                this.state.loading === false &&
                this.state.trainees !== null && (
                  <div className="w-full mt-4">
                    <div className="flex flow-row items-center mb-2 align-middle justify-between gap-2">
                      {this.state.enrollingTrainee === "" &&
                        this.state.bulkEnrolling === false &&
                        this.state.trainees.find(
                          (itm) => this.isEnrolledUser(itm.staff_code) === false
                        ) !== undefined && (
                          <div
                            className={`${
                              this.state.trainees.length -
                                this.totalEnrolledTrainees() !==
                              this.state.selectedUserStaffCodeEnroll.length
                                ? "bg-accent-200 text-accent-900 hover:bg-accent-400"
                                : "bg-primary-50 text-primary-800 hover:bg-primary-100"
                            } rounded-md px-4 py-1 text-sm pl-1 cursor-pointer flex flex-row items-center justify-center gap-2`}
                            onClick={() =>
                              this.state.enrollingTrainee === "" &&
                              this.state.bulkEnrolling === false &&
                              this.onSelectAll()
                            }
                          >
                            <div>
                              {this.state.trainees.length -
                                this.totalEnrolledTrainees() ===
                              this.state.selectedUserStaffCodeEnroll.length ? (
                                <FaSquareCheck className="text-3xl text-primary-700 hover:text-gray-400 animate__animated animate__bounceIn animate__faster" />
                              ) : (
                                <MdCheckBoxOutlineBlank className="text-3xl text-accent-900 hover:text-accent-900" />
                              )}
                            </div>
                            {this.state.trainees.length -
                              this.totalEnrolledTrainees() ===
                            this.state.selectedUserStaffCodeEnroll.length ? (
                              <span className="truncate">
                                selected{" "}
                                <span className="font-bold">
                                  (
                                  {commaFy(
                                    this.state.selectedUserStaffCodeEnroll
                                      .length
                                  )}
                                  )
                                </span>
                              </span>
                            ) : (
                              <span className="truncate">Select All</span>
                            )}
                          </div>
                        )}
                      <div className="w-full">
                        <SearchInput
                          searchData={this.state.searchData}
                          onChange={(value: string) =>
                            this.setState({ searchData: value })
                          }
                        />
                      </div>
                      {this.state.selectedUserStaffCodeEnroll.length > 0 && (
                        <div className="flex justify-center space-x-4">
                          <div
                            onClick={() =>
                              this.state.bulkEnrolling === false &&
                              this.onBulkEnroll()
                            }
                            className={`gap-2 text-sm truncate flex flex-row items-center justify-center ${
                              this.state.bulkEnrolling === false
                                ? "bg-green-600 text-white hover:border-white hover:bg-green-700"
                                : "bg-gray-500 text-white"
                            } cursor-pointer px-3 py-2 pr-2 rounded-md`}
                          >
                            <div>
                              {this.state.bulkEnrolling === true ? (
                                <AiOutlineLoading3Quarters className="animate-spin text-xl text-yellow-300" />
                              ) : (
                                <HiLink className="text-xl" />
                              )}
                            </div>
                            <div className="flex flex-row items-center gap-3">
                              {this.state.bulkEnrolling === true ? (
                                <span className="animate__animated animate__fadeIn animate__infinite">
                                  Enrolling
                                </span>
                              ) : (
                                <span>Bulk Enroll</span>
                              )}
                              <span className="border border-yellow-300 text-yellow-200 rounded-md text-sm px-1">
                                Total:{" "}
                                {commaFy(
                                  this.state.selectedUserStaffCodeEnroll.length
                                )}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    <table className="min-w-full text-left text-xs">
                      <thead>
                        <tr>
                          <th className="border p-2 text-center">#</th>
                          <th className="border p-2 text-center"></th>
                          <th className="border p-2 truncate">Staff Code</th>
                          <th className="border p-2 truncate">Full Names</th>
                          <th className="border p-2 truncate">Phone Number</th>
                          <th className="border p-2 truncate">School</th>
                          <th className="border p-2 truncate">District</th>
                          {this.state.selectedUserStaffCodeEnroll.length ===
                            0 && (
                            <th className="border p-2 truncate w-1">Status</th>
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {this.FilteredData().map((item, i) => (
                          <tr key={i + 1}>
                            <td className="border p-2 text-center w-1">
                              {commaFy(i + 1)}
                            </td>
                            <td className="border p-1 text-center w-1">
                              {this.isEnrolledUser(item.course_id) === true ? (
                                <div>
                                  <FaSquareCheck className="text-3xl text-gray-300 animate__animated animate__bounceIn animate__faster cursor-not-allowed" />
                                </div>
                              ) : (
                                <div
                                  onClick={() => {
                                    if (
                                      this.state.selectedUserStaffCodeEnroll.find(
                                        (itm) =>
                                          itm.toString() ===
                                          item.staff_code.toString()
                                      ) === undefined
                                    ) {
                                      this.setState({
                                        selectedUserStaffCodeEnroll: [
                                          ...this.state
                                            .selectedUserStaffCodeEnroll,
                                          item.staff_code,
                                        ],
                                      });
                                    } else {
                                      this.setState({
                                        selectedUserStaffCodeEnroll:
                                          this.state.selectedUserStaffCodeEnroll.filter(
                                            (itm) =>
                                              itm.toString() !==
                                              item.staff_code.toString()
                                          ),
                                      });
                                    }
                                  }}
                                  className="cursor-pointer"
                                >
                                  {this.state.selectedUserStaffCodeEnroll.find(
                                    (itm) => itm === item.staff_code
                                  ) !== undefined ? (
                                    <FaSquareCheck className="text-3xl text-primary-700 hover:text-gray-400 animate__animated animate__bounceIn animate__faster" />
                                  ) : (
                                    <MdCheckBoxOutlineBlank className="text-3xl text-gray-500 hover:text-primary-700" />
                                  )}
                                </div>
                              )}
                            </td>
                            <td className="border p-2 w-1">
                              {item.staff_code}
                            </td>
                            <td className="border p-2 truncate">
                              {item.traineeName}
                            </td>
                            <td className="border p-2 truncate">
                              {item.traineePhone}
                            </td>
                            <td className="border p-2 truncate">
                              {item.school_name}
                            </td>
                            <td className="border p-2 truncate">
                              {item.district_name}
                            </td>
                            {this.state.failedTrainees.find(
                              (itm) =>
                                itm.staff_code.toString() ===
                                item.staff_code.toString()
                            ) !== undefined ? (
                              <td className="border p-1 truncate w-1">
                                <div
                                  onClick={() => {
                                    if (
                                      window.confirm(
                                        `${
                                          this.state.failedTrainees.find(
                                            (itm) =>
                                              itm.staff_code.toString() ===
                                              item.staff_code.toString()
                                          )?.reason
                                        }, Please retry to enroll again`
                                      ) === true
                                    ) {
                                      this.state.enrollingTrainee === "" &&
                                        this.state.learningURL !== null &&
                                        this.EnrollTrainee(
                                          item.staff_code,
                                          this.state.learningURL
                                        );
                                    }
                                  }}
                                  className="text-sm truncate flex flex-row items-center justify-center px-2 py-1 pl-1 rounded bg-red-500 hover:bg-red-600 text-white gap-1 group cursor-pointer"
                                >
                                  <div>
                                    <TiWarning className="text-xl" />
                                  </div>
                                  <span>Failed</span>
                                </div>
                              </td>
                            ) : this.isEnrolledUser(item.course_id) === true ? (
                              <td>
                                <div className="flex flex-row items-center gap-2">
                                  <div>
                                    <FaRegCircleCheck className="text-xl text-green-500 animate__animated animate_bounceIn" />
                                  </div>
                                  <div className="text-xs">Enrolled</div>
                                </div>
                              </td>
                            ) : (
                              this.state.learningURL !== null &&
                              this.state.selectedUserStaffCodeEnroll.length ===
                                0 && (
                                <td className="border p-1 truncate w-1">
                                  <button
                                    onClick={() =>
                                      this.state.enrollingTrainee === "" &&
                                      this.state.learningURL !== null &&
                                      this.EnrollTrainee(
                                        item.staff_code,
                                        this.state.learningURL
                                      )
                                    }
                                    className={`text-sm truncate flex flex-row items-center justify-center border ${
                                      this.state.enrollingTrainee === ""
                                        ? "text-primary-800 border-primary-700 hover:bg-primary-700 hover:text-white px-5"
                                        : this.state.enrollingTrainee ===
                                          item.staff_code
                                        ? "border-white bg-gray-100 text-gray-400 px-1 pr-2"
                                        : "border-white bg-gray-100 text-gray-400 px-5"
                                    } cursor-pointer py-1 rounded`}
                                  >
                                    {this.state.enrollingTrainee ===
                                    item.staff_code ? (
                                      <div className="flex flex-row items-center gap-2">
                                        <div>
                                          <AiOutlineLoading3Quarters className="animate-spin text-xl text-accent-800" />
                                        </div>
                                        <span className="text-xs animate__animated animate__fadeIn animate__infinite text-black">
                                          Wait...
                                        </span>
                                      </div>
                                    ) : (
                                      <span>Enroll</span>
                                    )}
                                  </button>
                                </td>
                              )
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      </Fragment>
    );
  }
}
