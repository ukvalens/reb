import React, { Component, Fragment } from "react";
import {
  AssignedTraineeInterface,
  Auth,
  CohortInterface,
  FC_ChangeUserRoleStatus,
  FC_GetHTTraineesGeneralReport,
  FC_GetLocationsDetails,
  ProgressReportInterface,
  LocationAPI,
  System,
  USER_QUALIFICATIONS,
  UserRoleStatus,
  FC_AddHTMarks,
} from "../../actions";
import { TrainingInterface } from "../TrainingItem/TrainingItem";
import { commaFy, search } from "../../utils/functions";
import SearchInput from "../Fragments/SearchInput";
import LoaderComponent from "../Loading/LoaderComponent";
import { NoResultFound } from "../Fragments/NoResultFound";
import ExportToExcel from "../GenerateReport/ExportToExcel";
import { TrainingInvites } from "../TrainingInvites/TrainingInvites";
import SelectCustom from "../SelectCustom/SelectCustom";
import { MdArrowDropDown, MdTransferWithinAStation } from "react-icons/md";
import { FocalTeachers } from "./FocalTeachers";
import {
  RiArrowDownSLine,
  RiArrowUpSLine,
  RiLockPasswordLine,
} from "react-icons/ri";
import { ResetPassword } from "../ResetPassword/ResetPassword";
import { FaRegCirclePause } from "react-icons/fa6";
import { IoTrashOutline } from "react-icons/io5";
import { BulkEnrolment } from "./BulkEnrolment";
import { HiMiniUsers } from "react-icons/hi2";
import { IoMdPersonAdd } from "react-icons/io";
import { UserSchoolInfo } from "../RegisterUserAccountPage/UserSchoolInfo";
import Loading from "../Loading/Loading";
import Alert, { AlertType } from "../Alert/Alert";
import { SchoolsSSLs } from "../AssignedTraineesMonitoringDashboard/SchoolsSSLs";
import Select from "../Fragments/Select";
import Modal, { ModalSize, Themes } from "../Modal/Modal";
import Input from "../Fragments/Input";
import { GeneralReportTypeEnum } from "../ElearningReport/ElearningReport";

enum TabMenu {
  SSL = "SSL",
  FocalTeachers = "FocalTeachers",
  List = "List",
  Invites = "Invites",
  BulkEnrolment = "BulkEnrolment",
}

interface ListAssignedTraineesProps {
  auth: Auth;
  training: TrainingInterface;
  cohort: CohortInterface;
  onGoBack: () => void;
  onReload: () => void;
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
  hideTab?: boolean;
  allowResetPassword: boolean;
  onAddNewUser: () => void;
  FC_GetAllPositions: (callback: (loading: boolean) => void) => void;
  system: System;
}
interface ListAssignedTraineesState {
  error: string;
  success: string;
  tab: TabMenu;
  searchData: string;
  trainees: AssignedTraineeInterface[] | null;
  loading: boolean;
  selectedSchool: { school_code: string; school_name: string } | null;
  openSelectSchool: boolean;
  selectedDistrict: { district_code: string; district_name: string } | null;
  openSelectDistrict: boolean;
  selectedSector: { sector_code: string; sector_name: string } | null;
  openSelectSector: boolean;
  selectedMenu: AssignedTraineeInterface | null;
  onResetPassword: AssignedTraineeInterface | null;
  onTransfer: AssignedTraineeInterface | null;
  locations: LocationAPI | null;
  generalReportDetails: ProgressReportInterface[] | null;
  selectedModule: { module_id: string; module_name: string } | null;
  selectedUnit: { unit_id: string; unit_name: string } | null;
  editUser: {
    staff_code: string;
    names: string;
    markType: GeneralReportTypeEnum;
    marks: string;
    userId: string;
    cohortId: string;
    unitId: string;
  } | null;
}

export class ListAssignedTrainees extends Component<
  ListAssignedTraineesProps,
  ListAssignedTraineesState
> {
  constructor(props: ListAssignedTraineesProps) {
    super(props);
    this.state = {
      tab: TabMenu.List,
      error: "",
      searchData: "",
      success: "",
      trainees: null,
      loading: true,
      selectedSchool: null,
      openSelectSchool: false,
      selectedDistrict: null,
      openSelectDistrict: false,
      selectedSector: null,
      openSelectSector: false,
      selectedMenu: null,
      onResetPassword: null,
      onTransfer: null,
      locations: null,
      generalReportDetails: null,
      selectedModule: null,
      selectedUnit: null,
      editUser: null,
    };
  }
  GetTotalAssignedCandidates = () => {
    var total: number = 0;
    for (const item of this.props.cohort.cohorts_condition) {
      total += parseInt(item.providedTrainees);
    }
    return total;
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
          if (
            this.props.auth.user !== null &&
            this.props.auth.user.school !== null
          ) {
            this.setState({
              trainees: res.data.filter(
                (itm) =>
                  itm.school_code === this.props.auth.user?.school?.school_code
              ),
            });
          } else if (
            this.props.auth.user !== null &&
            this.props.auth.user.district !== null
          ) {
            this.setState({
              trainees: res.data.filter(
                (itm) =>
                  itm.district_code ===
                  this.props.auth.user?.district?.district_code
              ),
            });
          } else {
            this.setState({ trainees: res.data, error: "", loading: false });
          }
        }
        if (res?.type === "ERROR") {
          this.setState({ error: res.msg, trainees: [] });
        }
      }
    );
  };
  getSchoolsList = (): { school_code: string; school_name: string }[] => {
    var response: { school_code: string; school_name: string }[] = [];
    if (this.state.trainees !== null) {
      var temp_data = this.state.trainees;
      if (this.state.selectedSector !== null) {
        temp_data = temp_data.filter(
          (itm) => itm.sector_code === this.state.selectedSector?.sector_code
        );
      }
      if (this.state.selectedDistrict !== null) {
        temp_data = temp_data.filter(
          (itm) =>
            itm.district_code === this.state.selectedDistrict?.district_code
        );
      }
      for (const item of temp_data) {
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
    }
    return response;
  };
  getDistrictsList = () => {
    var response: { district_code: string; district_name: string }[] = [];
    if (this.state.trainees !== null) {
      for (const item of this.state.trainees) {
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
    }
    return response;
  };
  getSectorsList = () => {
    var response: { sector_code: string; sector_name: string }[] = [];
    if (this.state.trainees !== null) {
      var temp_data = this.state.trainees;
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
    }
    return response;
  };
  componentDidMount(): void {
    this.getAssignedTrainees();
    this.GetLocations();
    if (
      this.props.auth.user !== null &&
      this.props.auth.user.role !== undefined &&
      this.props.auth.user.role.role_id.toString() === "2"
    ) {
      this.loadMarkingDetails();
    }
  }
  FilterData = (): AssignedTraineeInterface[] => {
    if (this.state.trainees === null) {
      return [];
    }
    var response: AssignedTraineeInterface[] = this.state.trainees;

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

    return (
      search(response, this.state.searchData) as AssignedTraineeInterface[]
    ).sort(function (a, b) {
      if (a.school_name < b.school_name) {
        return -1;
      }
      if (a.school_name > b.school_name) {
        return 1;
      }
      return 0;
    });
  };
  GetLocations = () => {
    if (this.state.locations === null) {
      this.setState({ loading: true });
      FC_GetLocationsDetails(
        (
          loading: boolean,
          res: {
            data: LocationAPI | null;
            type: "Error" | "Success";
            msg: string;
          } | null
        ) => {
          this.setState({ loading: loading });
          if (res?.type === "Success") {
            this.setState({
              locations: res.data,
              loading: false,
              error: "",
              success: "",
            });
          }
          if (res?.type === "Error") {
            this.setState({ error: res.msg, success: "", loading: false });
          }
        }
      );
    }
  };
  onChangeRoleStatus = (data: {
    user_id: string;
    current_status: UserRoleStatus;
    new_status: UserRoleStatus;
  }) => {
    this.setState({ loading: true });
    FC_ChangeUserRoleStatus(
      data,
      (
        loading: boolean,
        res: {
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ success: res.msg, loading: true, error: "" });
          setTimeout(() => {
            this.getAssignedTrainees();
          }, 2000);
        }
        if (res?.type === "ERROR") {
          this.setState({ error: res.msg, loading: false, success: "" });
        }
      }
    );
  };
  loadMarkingDetails = () => {
    this.setState({ loading: true });
    FC_GetHTTraineesGeneralReport(
      this.props.training.trainingId,
      (
        loading: boolean,
        res: {
          msg: string;
          type: "SUCCESS" | "ERROR";
          data: ProgressReportInterface[];
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            generalReportDetails: res.data,
            error: "",
            success: "",
            loading: false,
          });
        }
        if (res?.type === "ERROR") {
          this.setState({
            generalReportDetails: [],
            error: res.msg,
            loading: false,
            success: "",
          });
        }
      }
    );
  };
  getModulesList = () => {
    if (this.state.generalReportDetails === null) {
      return [];
    }
    var modules: { module_id: string; module_name: string }[] = [];
    for (const item of this.state.generalReportDetails) {
      if (
        modules.find((itm) => itm.module_id === item.moduleId) === undefined
      ) {
        modules.push({
          module_id: item.moduleId,
          module_name: item.moduleName,
        });
      }
    }
    return modules;
  };
  getUnitsList = (module_id: string) => {
    if (this.state.generalReportDetails === null) {
      return [];
    }
    var units: { unit_id: string; unit_name: string }[] = [];
    for (const item of this.state.generalReportDetails.filter(
      (itm) => itm.moduleId === module_id
    )) {
      if (units.find((itm) => itm.unit_id === item.chapterId) === undefined) {
        units.push({
          unit_id: item.chapterId,
          unit_name: item.chapterName,
        });
      }
    }
    return units;
  };
  getTeacherGeneralReportDetails = (staff_code: string) => {
    if (this.state.generalReportDetails === null) {
      return null;
    }
    const selected = this.state.generalReportDetails
      .filter(
        (itm) =>
          this.state.selectedUnit === null ||
          itm.chapterId === this.state.selectedUnit.unit_id
      )
      .find((itm) => itm.staff_code === staff_code);
    return selected ?? null;
  };
  submitMarking = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // submit
    if (this.state.editUser !== null) {
      if (this.state.editUser.marks === "") {
        return this.setState({ error: "Please add value" });
      }
      this.setState({ loading: true });
      FC_AddHTMarks(
        {
          userId: this.state.editUser.userId,
          cohortId: this.state.editUser.cohortId,
          chapterId: this.state.editUser.unitId,
          markType: this.state.editUser.markType,
          marks: this.state.editUser.marks,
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
            this.setState({
              success: res.msg,
              error: "",
              loading: true,
            });
            setTimeout(() => {
              this.setState({ editUser: null });
              this.loadMarkingDetails();
            }, 800);
          }
          if (res?.type === "ERROR") {
            this.setState({
              error: res.msg,
              success: "",
              loading: false,
              editUser: null,
            });
          }
        }
      );
    }
  };
  render() {
    const tabs: { caption: string; key: TabMenu }[] = [
      {
        caption: "SSLs",
        key: TabMenu.SSL,
      },
      {
        caption: "Focal Teachers",
        key: TabMenu.FocalTeachers,
      },
      {
        caption: "Users Validation",
        key: TabMenu.BulkEnrolment,
      },
      {
        caption: "Assigned Trainees",
        key: TabMenu.List,
      },
      {
        caption: "Invites",
        key: TabMenu.Invites,
      },
    ];
    return (
      <Fragment>
        <div>
          {this.props.hideTab !== true && (
            <div className="border-b flex flex-row items-center gap-0 mb-4">
              {tabs.map((tab, t) => (
                <div
                  key={t + 1}
                  className={`px-5 py-3 text-sm w-max cursor-pointer flex flex-row items-center gap-1 ${
                    this.state.tab === tab.key
                      ? "font-bold border-b-2 border-primary-700 animate__animated animate__fadeIn animate__faster"
                      : "px-5 py-3 text-xs w-max cursor-pointer hover:text-accent-900"
                  }`}
                  onClick={() => {
                    this.state.loading === false &&
                      this.setState({ tab: tab.key });
                  }}
                >
                  {tab.key === TabMenu.BulkEnrolment && (
                    <div className="">
                      <HiMiniUsers className="text-xl text-primary-700" />
                    </div>
                  )}
                  <span className="text-sm">{tab.caption}</span>{" "}
                  {tab.key === TabMenu.List && (
                    <span className="bg-white border border-primary-700 text-primary-800 text-xs p-0 px-1 rounded-md font-bold">
                      {commaFy(this.GetTotalAssignedCandidates())}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
          {/* Details for selected tab here */}
          {this.state.tab === TabMenu.SSL && (
            <SchoolsSSLs
              trainees={this.state.trainees}
              training={this.props.training}
              cohort={this.props.cohort}
              onGoBack={() => {}}
            />
          )}
          {this.state.tab === TabMenu.BulkEnrolment && (
            <BulkEnrolment cohort={this.props.cohort} />
          )}
          {this.state.tab === TabMenu.FocalTeachers && (
            <FocalTeachers trainees={this.state.trainees} />
          )}
          {this.state.tab === TabMenu.List && (
            <div
              className={`${
                this.props.auth.user !== null &&
                this.props.auth.user.role !== undefined &&
                this.props.auth.user.role.role_id.toString() !== "2"
                  ? "pt-0 -mt-2"
                  : "pt-2"
              }`}
            >
              {this.props.auth.user !== null &&
                this.props.auth.user.role !== undefined &&
                this.props.auth.user.role.role_id.toString() !== "2" && (
                  <>
                    <div className="flex flow-row items-center justify-between gap-2">
                      <div className="w-full flex flex-row items-center gap-3">
                        {this.props.auth.user !== null &&
                          this.props.auth.user.district === null && (
                            <div className="relative w-full h-10">
                              {this.state.openSelectDistrict === false && (
                                <div
                                  onClick={() =>
                                    this.setState({
                                      openSelectDistrict:
                                        !this.state.openSelectDistrict,
                                      openSelectSchool: false,
                                      openSelectSector: false,
                                    })
                                  }
                                  className={`flex flex-row items-center justify-between gap-2 w-full h-10 border rounded-md cursor-pointer hover:border-primary-700 ${
                                    this.state.selectedDistrict !== null
                                      ? "border-accent-800"
                                      : ""
                                  } px-3 py-2 text-sm`}
                                >
                                  {this.state.selectedDistrict === null ? (
                                    <span className="font-normal text-gray-500">
                                      Choose District
                                    </span>
                                  ) : (
                                    <span className="font-bold text-black">
                                      {
                                        this.state.selectedDistrict
                                          .district_name
                                      }
                                    </span>
                                  )}
                                  {this.state.selectedDistrict !== null ? (
                                    <div>
                                      {this.state.trainees !== null &&
                                        commaFy(
                                          this.state.trainees.filter(
                                            (itm) =>
                                              itm.district_code ===
                                              this.state.selectedDistrict
                                                ?.district_code
                                          ).length
                                        )}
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
                                    close={() =>
                                      this.setState({
                                        openSelectDistrict: false,
                                      })
                                    }
                                    data={[
                                      {
                                        district_code: "all",
                                        district_name: "All Districts",
                                      },
                                      ...this.getDistrictsList(),
                                    ]}
                                    click={(data: {
                                      district_code: string;
                                      district_name: string;
                                    }) => {
                                      // console.log("data: ", data);
                                      this.setState({
                                        selectedDistrict:
                                          data.district_code === "all"
                                            ? null
                                            : data,
                                        openSelectDistrict: false,
                                        selectedSchool: null,
                                        selectedSector: null,
                                      });
                                    }}
                                  />
                                </div>
                              )}
                            </div>
                          )}
                        {this.props.auth.user !== null &&
                          this.props.auth.user.sector === null && (
                            <div className="relative w-full h-10">
                              {this.state.openSelectSector === false && (
                                <div
                                  onClick={() =>
                                    this.setState({
                                      openSelectSector:
                                        !this.state.openSelectSector,
                                      openSelectSchool: false,
                                      openSelectDistrict: false,
                                    })
                                  }
                                  className={`flex flex-row items-center justify-between gap-2 w-full h-10 border rounded-md cursor-pointer hover:border-primary-700 ${
                                    this.state.selectedSector !== null
                                      ? "border-accent-800"
                                      : ""
                                  } px-3 py-2 text-sm`}
                                >
                                  {this.state.selectedSector === null ? (
                                    <span className="font-normal text-gray-500">
                                      Choose Sector
                                    </span>
                                  ) : (
                                    <span className="font-bold text-black">
                                      {this.state.selectedSector.sector_name}
                                    </span>
                                  )}
                                  {this.state.selectedSector !== null ? (
                                    <div>
                                      {this.state.trainees !== null &&
                                        commaFy(
                                          this.state.trainees.filter(
                                            (itm) =>
                                              itm.sector_code ===
                                              this.state.selectedSector
                                                ?.sector_code
                                          ).length
                                        )}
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
                                    close={() =>
                                      this.setState({ openSelectSector: false })
                                    }
                                    data={[
                                      {
                                        sector_code: "all",
                                        sector_name: "All Sectors",
                                      },
                                      ...this.getSectorsList(),
                                    ]}
                                    click={(data: {
                                      sector_code: string;
                                      sector_name: string;
                                    }) => {
                                      // console.log("data: ", data);
                                      this.setState({
                                        selectedSector:
                                          data.sector_code === "all"
                                            ? null
                                            : data,
                                        openSelectSector: false,
                                        selectedSchool: null,
                                        openSelectSchool: false,
                                        openSelectDistrict: false,
                                      });
                                      const selectedSector =
                                        this.state.trainees?.find(
                                          (itm) =>
                                            itm.sector_code === data.sector_code
                                        );
                                      if (selectedSector !== undefined) {
                                        this.setState({
                                          selectedSector: {
                                            sector_code:
                                              selectedSector.sector_code,
                                            sector_name:
                                              selectedSector.sector_name,
                                          },
                                        });
                                      }
                                    }}
                                  />
                                </div>
                              )}
                            </div>
                          )}
                        {this.props.auth.user !== null &&
                          this.props.auth.user.school === null && (
                            <div className="relative w-full h-10">
                              {this.state.openSelectSchool === false && (
                                <div
                                  onClick={() =>
                                    this.setState({
                                      openSelectSchool:
                                        !this.state.openSelectSchool,
                                      openSelectDistrict: false,
                                      openSelectSector: false,
                                    })
                                  }
                                  className={`flex flex-row items-center justify-between gap-2 w-full h-10 border rounded-md cursor-pointer hover:border-primary-700 ${
                                    this.state.selectedSchool !== null
                                      ? "border-accent-800"
                                      : ""
                                  } px-3 py-2 text-sm`}
                                >
                                  {this.state.selectedSchool === null ? (
                                    <span className="font-normal text-gray-500">
                                      Choose School
                                    </span>
                                  ) : (
                                    <span className="font-bold text-black">
                                      {this.state.selectedSchool.school_name}
                                    </span>
                                  )}
                                  {this.state.selectedSchool !== null ? (
                                    <div>
                                      {this.state.trainees !== null &&
                                        commaFy(
                                          this.state.trainees.filter(
                                            (itm) =>
                                              itm.school_code ===
                                              this.state.selectedSchool
                                                ?.school_code
                                          ).length
                                        )}
                                    </div>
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
                                    close={() =>
                                      this.setState({ openSelectSchool: false })
                                    }
                                    data={[
                                      {
                                        school_code: "all",
                                        school_name: "All Schools",
                                      },
                                      ...this.getSchoolsList(),
                                    ]}
                                    click={(data: {
                                      school_code: string;
                                      school_name: string;
                                    }) => {
                                      this.setState({
                                        selectedSchool:
                                          data.school_code === "all"
                                            ? null
                                            : data,
                                        openSelectSchool: false,
                                      });
                                      const selectedDistrict =
                                        this.state.trainees?.find(
                                          (itm) =>
                                            itm.school_code === data.school_code
                                        );
                                      if (selectedDistrict !== undefined) {
                                        this.setState({
                                          selectedDistrict: {
                                            district_code:
                                              selectedDistrict.district_code,
                                            district_name:
                                              selectedDistrict.district_name,
                                          },
                                          selectedSector: {
                                            sector_code:
                                              selectedDistrict.sector_code,
                                            sector_name:
                                              selectedDistrict.sector_name,
                                          },
                                        });
                                      }
                                    }}
                                  />
                                </div>
                              )}
                            </div>
                          )}
                      </div>
                    </div>
                  </>
                )}
              <div className="mt-2 flex flex-row items-end justify-center gap-3 w-full">
                <div className="w-full animate__animated">
                  <SearchInput
                    searchData={this.state.searchData}
                    onChange={(value: string) =>
                      this.setState({ searchData: value })
                    }
                  />
                </div>
                {this.state.selectedUnit !== null &&
                  this.state.selectedModule !== null &&
                  this.props.auth.user !== null &&
                  this.props.auth.user.role !== undefined &&
                  this.props.auth.user.role.role_id.toString() === "2" && (
                    <>
                      <Select
                        title={"Choose Module"}
                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                          this.setState({
                            selectedModule:
                              this.getModulesList().find(
                                (itm) => itm.module_id === e.target.value
                              ) ?? null,
                          })
                        }
                        disabled={this.state.loading}
                        value={
                          this.state.selectedModule === null
                            ? ""
                            : this.state.selectedModule.module_id
                        }
                        error={""}
                        data={this.getModulesList().map((item) => ({
                          caption: item.module_name,
                          value: item.module_id,
                        }))}
                        className="w-56 font-bold border-accent-800"
                      />
                      <Select
                        title={"Choose Unit"}
                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                          this.setState({
                            selectedUnit:
                              this.state.selectedModule === null
                                ? null
                                : this.getUnitsList(
                                    this.state.selectedModule.module_id
                                  ).find(
                                    (itm) => itm.unit_id === e.target.value
                                  ) ?? null,
                          })
                        }
                        disabled={this.state.loading}
                        value={
                          this.state.selectedUnit === null
                            ? ""
                            : this.state.selectedUnit.unit_id
                        }
                        error={""}
                        data={(this.state.selectedModule === null
                          ? []
                          : this.getUnitsList(
                              this.state.selectedModule.module_id
                            )
                        ).map((item) => ({
                          caption: item.unit_name,
                          value: item.unit_id,
                        }))}
                        className="w-56 font-bold border-accent-800"
                      />
                    </>
                  )}
                <div className="flex flex-row items-center justify-end gap-2">
                  <div>
                    <ExportToExcel
                      fileData={this.FilterData().map((item, i) => ({
                        No: i + 1,
                        "Staff Code": item.staff_code,
                        "Full Name": item.traineeName,
                        NID: item.nid,
                        "Martial Status": item.marital_status,
                        Gender: item.sex,
                        "Date of Birth": item.dob,
                        "Phone Number": item.traineePhone,
                        District: item.district_name,
                        Sector: item.sector_name,
                        "School Code": item.school_code,
                        "School Name": item.school_name,
                      }))}
                      fileName={"Assigned Trainees"}
                      btnName={` Download (${
                        this.state.trainees !== null
                          ? commaFy(this.state.trainees.length)
                          : ""
                      })`}
                      className="text-sm truncate flex flex-row items-center justify-center gap-1 text-green-600 border border-green-600 hover:border-white hover:bg-green-600 hover:text-white cursor-pointer px-4 py-2 pl-2 rounded-md"
                    />
                  </div>
                  {this.props.allowResetPassword === true && (
                    <div>
                      <div
                        onClick={this.props.onAddNewUser}
                        className="flex flex-row items-center justify-center gap-2 rounded-md bg-primary-700 hover:bg-primary-800 text-white cursor-pointer px-3 py-2 text-sm"
                      >
                        <div>
                          <IoMdPersonAdd className="text-xl" />
                        </div>
                        <span className="truncate">Register User</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              {(this.state.selectedUnit === null ||
                this.state.selectedModule === null) &&
                this.props.auth.user !== null &&
                this.props.auth.user.role !== undefined &&
                this.props.auth.user.role.role_id.toString() === "2" && (
                  <div className="flex flex-row items-center justify-center w-full gap-2 my-6 p-4 bg-primary-50 rounded-lg">
                    <Select
                      title={"Choose Module"}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                        this.setState({
                          selectedModule:
                            this.getModulesList().find(
                              (itm) => itm.module_id === e.target.value
                            ) ?? null,
                        })
                      }
                      disabled={this.state.loading}
                      value={
                        this.state.selectedModule === null
                          ? ""
                          : this.state.selectedModule.module_id
                      }
                      error={""}
                      data={this.getModulesList().map((item) => ({
                        caption: item.module_name,
                        value: item.module_id,
                      }))}
                      className="w-64 font-bold border-accent-800"
                    />
                    <Select
                      title={"Choose Unit"}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                        this.setState({
                          selectedUnit:
                            this.state.selectedModule === null
                              ? null
                              : this.getUnitsList(
                                  this.state.selectedModule.module_id
                                ).find(
                                  (itm) => itm.unit_id === e.target.value
                                ) ?? null,
                        })
                      }
                      disabled={this.state.loading}
                      value={
                        this.state.selectedUnit === null
                          ? ""
                          : this.state.selectedUnit.unit_id
                      }
                      error={""}
                      data={(this.state.selectedModule === null
                        ? []
                        : this.getUnitsList(this.state.selectedModule.module_id)
                      ).map((item) => ({
                        caption: item.unit_name,
                        value: item.unit_id,
                      }))}
                      className="w-64 font-bold border-accent-800"
                    />
                  </div>
                )}
              <div
                className="w-full overflow-x-auto pt-2 overflow-y-auto"
                style={{ height: "calc(100vh - 354px)" }}
              >
                {this.state.trainees === null ? (
                  <LoaderComponent />
                ) : this.state.trainees.length === 0 ? (
                  <NoResultFound title="No Trainees Assigned" />
                ) : this.FilterData().length === 0 ? (
                  <NoResultFound />
                ) : this.state.selectedUnit === null &&
                  this.props.auth.user !== null &&
                  this.props.auth.user.role !== undefined &&
                  this.props.auth.user.role.role_id.toString() === "2" ? (
                  <div>
                    <NoResultFound
                      title="No Unit Selected"
                      description="Please choose module and unit"
                    />
                  </div>
                ) : (
                  <table className="min-w-full text-left text-xs">
                    <thead>
                      <tr>
                        <th className="border p-2 text-center">#</th>
                        <th className="border p-2 truncate">Staff Code</th>
                        <th className="border p-2 truncate">Full Names</th>
                        <th className="border p-2 truncate">NID</th>
                        <th className="border p-2 truncate">Gender</th>
                        <th className="border p-2 truncate">Phone Number</th>
                        {this.props.auth.user !== null &&
                          this.props.auth.user.role !== undefined &&
                          this.props.auth.user.role.role_id.toString() !==
                            "2" && (
                            <>
                              <th className="border p-2 truncate">District</th>
                              <th className="border p-2 truncate">Sector</th>
                              <th className="border p-2 truncate w-1">
                                School Code
                              </th>
                              <th className="border p-2 truncate">
                                School Name
                              </th>
                            </>
                          )}
                        {this.props.allowResetPassword === true && (
                          <th className="border p-2 truncate"></th>
                        )}
                        {this.props.auth.user !== null &&
                          this.props.auth.user.role !== undefined &&
                          this.props.auth.user.role.role_id.toString() ===
                            "2" && (
                            <>
                              <th className="border p-2 truncate">Feedback</th>
                              <th className="border p-2 truncate">
                                Completion
                              </th>
                              <th className="border p-2 truncate">Grade</th>
                              <th className="border p-2 truncate">CoP Marks</th>
                              <th className="border p-2 truncate">
                                Class Marks
                              </th>
                              <th className="border p-2 truncate">
                                Notes Marks
                              </th>
                            </>
                          )}
                      </tr>
                    </thead>
                    <tbody>
                      {this.FilterData().map((item, i) => (
                        <tr
                          key={i + 1}
                          className="group hover:text-primary-800"
                        >
                          <td className="border p-2 text-center w-1">
                            {commaFy(i + 1)}
                          </td>
                          <td className="border p-2 w-1">{item.staff_code}</td>
                          <td className="border p-2 truncate">
                            {item.traineeName}
                          </td>
                          <td className="border p-2 truncate">{item.nid}</td>
                          <td className="border p-2 truncate">{item.sex}</td>
                          {/* <td className="border p-2 truncate">
                            {item.marital_status}
                          </td>
                          <td className="border p-2 truncate">{item.dob}</td> */}
                          <td className="border p-2 truncate">
                            {item.traineePhone}
                          </td>
                          {this.props.auth.user !== null &&
                            this.props.auth.user.role !== undefined &&
                            this.props.auth.user.role.role_id.toString() !==
                              "2" && (
                              <>
                                <td className="border p-2 truncate">
                                  {item.district_name}
                                </td>
                                <td className="border p-2 truncate">
                                  {item.sector_name}
                                </td>
                                <td className="border p-2">
                                  {item.school_code}
                                </td>
                                <td className="border p-2 truncate w-1">
                                  {item.school_name}
                                </td>
                              </>
                            )}
                          {this.props.allowResetPassword === true && (
                            <td className="border p-1 truncate w-1 relative">
                              <button
                                type="submit"
                                className="flex flex-row items-center justify-center gap-3 font-semibold text-primary-800 bg-white border border-primary-400 group-hover:border-white group-hover:bg-primary-700 group-hover:text-white cursor-pointer px-3 py-2 rounded-md"
                                onClick={() =>
                                  this.state.loading === false &&
                                  this.setState({
                                    selectedMenu:
                                      this.state.selectedMenu === null
                                        ? item
                                        : null,
                                    onResetPassword: null,
                                    onTransfer: null,
                                  })
                                }
                              >
                                <span>Action</span>
                                <div>
                                  {this.state.selectedMenu?.userId ===
                                  item.userId ? (
                                    <RiArrowUpSLine className="text-xl" />
                                  ) : (
                                    <RiArrowDownSLine className="text-xl" />
                                  )}
                                </div>
                              </button>
                              {this.state.selectedMenu?.userId ===
                                item.userId && (
                                <div className="fixed right-6 pt-1 z-50">
                                  <div className="bg-white rounded-md shadow-xl p-3 z-50 font-bold">
                                    {this.state.error !== "" ? (
                                      <div
                                        className="pt-5"
                                        style={{ minWidth: "500px" }}
                                      >
                                        <Alert
                                          alertType={AlertType.DANGER}
                                          title={"Action Failed"}
                                          description={this.state.error}
                                          close={() =>
                                            this.setState({
                                              error: "",
                                              success: "",
                                            })
                                          }
                                        />
                                      </div>
                                    ) : this.state.success !== "" ? (
                                      <div
                                        className="pt-5"
                                        style={{ minWidth: "500px" }}
                                      >
                                        <Alert
                                          alertType={AlertType.SUCCESS}
                                          title={"Action Succeeded"}
                                          description={this.state.success}
                                          close={() =>
                                            this.setState({
                                              error: "",
                                              success: "",
                                            })
                                          }
                                        />
                                      </div>
                                    ) : this.state.loading === true ? (
                                      <div
                                        style={{ minWidth: "500px" }}
                                        className="pt-4"
                                      >
                                        <div className="animate__animated animate__fadeIn animate__infinite text-lg font-light pl-4">
                                          Please wait...
                                        </div>
                                        <Loading />
                                      </div>
                                    ) : (
                                      <>
                                        <div
                                          onClick={() =>
                                            this.setState({
                                              onResetPassword: item,
                                              selectedMenu: null,
                                              onTransfer: null,
                                            })
                                          }
                                          className="flex flex-row items-center group gap-2 px-3 py-2 pr-9 bg-white border border-accent-800 rounded-md w-full mb-1 hover:bg-accent-200 hover:border-white cursor-pointer"
                                        >
                                          <div>
                                            <RiLockPasswordLine className="text-lg text-accent-800" />
                                          </div>
                                          <span>Reset Password</span>
                                        </div>
                                        <div
                                          onClick={() =>
                                            this.setState({
                                              onResetPassword: null,
                                              selectedMenu: null,
                                              onTransfer: item,
                                            })
                                          }
                                          className="flex flex-row items-center group gap-2 px-3 py-2 pr-9 bg-white border border-green-500 rounded-md w-full mb-1 hover:bg-green-50 hover:border-white cursor-pointer"
                                        >
                                          <div>
                                            <MdTransferWithinAStation className="text-lg text-green-500" />
                                          </div>
                                          <span>Transfer</span>
                                        </div>
                                        {/* <div className="flex flex-row items-center group gap-2 px-3 py-2 pr-9 bg-white border border-primary-700 rounded-md w-full mb-1 hover:bg-primary-50 hover:border-white cursor-pointer">
                                      <div>
                                        <MdOutlineEdit className="text-lg text-primary-700" />
                                      </div>
                                      <span>Edit</span>
                                    </div> */}
                                        <div
                                          onClick={() => {
                                            this.onChangeRoleStatus({
                                              current_status: item.status,
                                              new_status:
                                                UserRoleStatus.SUSPENDED,
                                              user_id: item.userId,
                                            });
                                          }}
                                          className="flex flex-row items-center group gap-2 px-3 py-2 pr-9 bg-white border border-gray-400 rounded-md w-full mb-1 hover:bg-gray-100 hover:border-white cursor-pointer"
                                        >
                                          <div>
                                            <FaRegCirclePause className="text-lg text-gray-400" />
                                          </div>
                                          <span>Suspend</span>
                                        </div>
                                        <div
                                          onClick={() => {
                                            this.onChangeRoleStatus({
                                              current_status: item.status,
                                              new_status:
                                                UserRoleStatus.TERMINATED,
                                              user_id: item.userId,
                                            });
                                          }}
                                          className="flex flex-row items-center group gap-2 px-3 py-2 pr-9 bg-white border border-red-500 rounded-md w-full hover:bg-red-50 hover:border-white cursor-pointer"
                                        >
                                          <div>
                                            <IoTrashOutline className="text-lg text-red-500" />
                                          </div>
                                          <span>Remove</span>
                                        </div>
                                      </>
                                    )}
                                  </div>
                                </div>
                              )}
                              {this.state.onResetPassword?.userId ===
                                item.userId && (
                                <div className="fixed right-6 pt-2 z-50">
                                  <div className="bg-white rounded-md shadow-xl p-3 z-50 font-bold border">
                                    <div>
                                      <ResetPassword
                                        user_id={
                                          this.state.onResetPassword.userId
                                        }
                                        staff_code={
                                          this.state.onResetPassword.staff_code
                                        }
                                        full_names={
                                          this.state.onResetPassword.traineeName
                                        }
                                        onBack={() =>
                                          this.setState({
                                            onResetPassword: null,
                                          })
                                        }
                                        focal_teacher_staff_code="1"
                                      />
                                    </div>
                                  </div>
                                </div>
                              )}
                              {this.state.onTransfer?.userId === item.userId &&
                                this.state.loading === false && (
                                  <div className="fixed right-6 pt-2 left-0 md:left-1/2 bg-white rounded-lg shadow-xl p-0 z-50 font-bold border">
                                    <UserSchoolInfo
                                      selectedSchool={{
                                        school_code:
                                          this.state.onTransfer.school_code,
                                        school_name:
                                          this.state.onTransfer.school_name,
                                      }}
                                      user_id={this.state.onTransfer.userId}
                                      locations={this.state.locations}
                                      selected_user_role_id={
                                        this.state.onTransfer.role_id
                                      }
                                      selectedUserQualification={{
                                        qualification_id:
                                          this.state.onTransfer
                                            .qualification_id,
                                        qualification_name:
                                          USER_QUALIFICATIONS.find(
                                            (itm) =>
                                              itm.qualification_id ===
                                              this.state.onTransfer
                                                ?.qualification_id
                                          )?.qualification_name.toString() ??
                                          "",
                                      }}
                                      FC_GetAllPositions={
                                        this.props.FC_GetAllPositions
                                      }
                                      positions={this.props.system.positions}
                                      selectedUserPosition={{
                                        position_code:
                                          this.state.onTransfer.position_code,
                                        position_name:
                                          this.state.onTransfer.position_code,
                                      }}
                                      isTransfer={true}
                                      onClose={() =>
                                        this.setState({
                                          onTransfer: null,
                                          selectedMenu: null,
                                        })
                                      }
                                      onSuccess={() => {
                                        this.setState({
                                          onTransfer: null,
                                          selectedMenu: null,
                                        });
                                        this.getAssignedTrainees();
                                      }}
                                    />
                                  </div>
                                )}
                            </td>
                          )}
                          {this.props.auth.user !== null &&
                            this.props.auth.user.role !== undefined &&
                            this.props.auth.user.role.role_id.toString() ===
                              "2" && (
                              <>
                                <td className="border p-1 truncate w-1 relative">
                                  {
                                    this.getTeacherGeneralReportDetails(
                                      item.staff_code
                                    )?.selfAssesment
                                  }
                                </td>
                                <td className="border p-1 truncate w-1 relative">
                                  {
                                    this.getTeacherGeneralReportDetails(
                                      item.staff_code
                                    )?.courseNavigation
                                  }
                                </td>
                                <td className="border p-1 truncate w-1 relative">
                                  {
                                    this.getTeacherGeneralReportDetails(
                                      item.staff_code
                                    )?.endOfCourse
                                  }
                                </td>
                                <td className="border p-1 truncate w-1 relative">
                                  {this.getTeacherGeneralReportDetails(
                                    item.staff_code
                                  ) !== null &&
                                  parseFloat(
                                    this.getTeacherGeneralReportDetails(
                                      item.staff_code
                                    )!.copMarks.toString()
                                  ) === 0 ? (
                                    <div
                                      onClick={() =>
                                        this.setState({
                                          editUser: {
                                            staff_code: item.staff_code,
                                            names: item.traineeName,
                                            markType:
                                              GeneralReportTypeEnum.copMarks,
                                            marks: "0",
                                            cohortId: item.cohortId,
                                            unitId:
                                              this.getTeacherGeneralReportDetails(
                                                item.staff_code
                                              )!.chapterId,
                                            userId:
                                              this.getTeacherGeneralReportDetails(
                                                item.staff_code
                                              )!.userId,
                                          },
                                        })
                                      }
                                      className="px-3 py-2 text-xs rounded-md border border-primary-700 group-hover:border-white bg-white text-primary-800 group-hover:text-white cursor-pointer group-hover:bg-primary-800 text-center"
                                    >
                                      Add Marks
                                    </div>
                                  ) : (
                                    this.getTeacherGeneralReportDetails(
                                      item.staff_code
                                    )?.copMarks
                                  )}
                                </td>
                                <td className="border p-1 truncate w-1 relative">
                                  {this.getTeacherGeneralReportDetails(
                                    item.staff_code
                                  ) !== null &&
                                  parseFloat(
                                    this.getTeacherGeneralReportDetails(
                                      item.staff_code
                                    )!.classroomApplication
                                  ) === 0 ? (
                                    <div
                                      onClick={() =>
                                        this.getTeacherGeneralReportDetails(
                                          item.staff_code
                                        ) !== null &&
                                        this.setState({
                                          editUser: {
                                            staff_code: item.staff_code,
                                            names: item.traineeName,
                                            markType:
                                              GeneralReportTypeEnum.classroomApplication,
                                            marks: "0",
                                            cohortId: item.cohortId,
                                            unitId:
                                              this.getTeacherGeneralReportDetails(
                                                item.staff_code
                                              )!.chapterId,
                                            userId:
                                              this.getTeacherGeneralReportDetails(
                                                item.staff_code
                                              )!.userId,
                                          },
                                        })
                                      }
                                      className="px-3 py-2 text-xs rounded-md border border-primary-700 group-hover:border-white bg-white text-primary-800 group-hover:text-white cursor-pointer group-hover:bg-primary-800 text-center"
                                    >
                                      Add Marks
                                    </div>
                                  ) : (
                                    this.getTeacherGeneralReportDetails(
                                      item.staff_code
                                    )?.classroomApplication
                                  )}
                                </td>
                                <td className="border p-1 truncate w-1 relative">
                                  {this.getTeacherGeneralReportDetails(
                                    item.staff_code
                                  ) !== null &&
                                  parseFloat(
                                    this.getTeacherGeneralReportDetails(
                                      item.staff_code
                                    )!.reflectionNotes
                                  ) === 0 ? (
                                    <div
                                      onClick={() =>
                                        this.setState({
                                          editUser: {
                                            staff_code: item.staff_code,
                                            names: item.traineeName,
                                            markType:
                                              GeneralReportTypeEnum.reflectionNotes,
                                            marks: "0",
                                            cohortId: item.cohortId,
                                            unitId:
                                              this.getTeacherGeneralReportDetails(
                                                item.staff_code
                                              )!.chapterId,
                                            userId:
                                              this.getTeacherGeneralReportDetails(
                                                item.staff_code
                                              )!.userId,
                                          },
                                        })
                                      }
                                      className="px-3 py-2 text-xs rounded-md border border-primary-700 group-hover:border-white bg-white text-primary-800 group-hover:text-white cursor-pointer group-hover:bg-primary-800 text-center"
                                    >
                                      Add Marks
                                    </div>
                                  ) : (
                                    this.getTeacherGeneralReportDetails(
                                      item.staff_code
                                    )?.reflectionNotes
                                  )}
                                </td>
                              </>
                            )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
          {this.state.tab === TabMenu.Invites && (
            <div className="">
              <TrainingInvites
                training={this.props.training}
                selectedCohort={this.props.cohort}
                onGoBack={() => this.setState({ tab: TabMenu.List })}
              />
            </div>
          )}
        </div>
        {this.state.editUser !== null && (
          <div>
            <Modal
              backDrop={false}
              theme={Themes.default}
              close={() => this.setState({ editUser: null })}
              backDropClose={false}
              widthSizeClass={ModalSize.medium}
              displayClose={true}
              padding={{
                title: true,
                body: true,
                footer: undefined,
              }}
              title={this.state.editUser.names}
            >
              <div className="font-bold mb-2 pt-3 -mt-6 text-primary-800 border-t">
                Add{" "}
                {this.state.editUser.markType ===
                GeneralReportTypeEnum.classroomApplication
                  ? "Classroom Application"
                  : this.state.editUser.markType ===
                    GeneralReportTypeEnum.reflectionNotes
                  ? "Reflection Notes"
                  : "CoP Marks"}
              </div>
              <form onSubmit={this.submitMarking}>
                <Input
                  title={"Add Marks"}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    this.setState({
                      editUser:
                        this.state.editUser === null
                          ? null
                          : {
                              ...this.state.editUser,
                              marks: e.target.value,
                            },
                    })
                  }
                  disabled={this.state.loading}
                  value={this.state.editUser.marks}
                  error={""}
                  type={"text"}
                  className="font-bold text-black bg-white border-accent-800"
                />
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
                <button
                  type="submit"
                  disabled={this.state.loading}
                  className="px-4 py-2 rounded-md  w-full text-center bg-primary-700 hover:bg-primary-800 text-white mt-3"
                >
                  {this.state.loading === true ? (
                    <span className="animate__animated animate__fadeIn animate__infinite">
                      Saving, Please wait...
                    </span>
                  ) : (
                    "Submit Marks"
                  )}
                </button>
              </form>
            </Modal>
          </div>
        )}
      </Fragment>
    );
  }
}
