import React, { Component, Fragment } from "react";
import {
  CohortConditionData,
  CohortInterface,
  CombinationItemInterface,
  CourseItemInterface,
  DistrictLocationItem,
  FC_GetLocationsDetails,
  GetSchoolConditionData,
  GradeItemInterface,
  LocationAPI,
  SchoolInterface,
  SectorLocationItem,
  System,
  TraineeInterface,
} from "../../actions";
import BackButton from "../Fragments/BackButton";
import { BsCheckCircle, BsPersonBoundingBox } from "react-icons/bs";
import Input from "../Fragments/Input";
import { RiSearchLine } from "react-icons/ri";
import SelectCustom from "../SelectCustom/SelectCustom";
import { GoTasklist } from "react-icons/go";
import Alert, { AlertType } from "../Alert/Alert";
import {
  GetAllCombinations,
  GetAllCourses,
  GetAllGrades,
} from "../../utils/functions";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { TraineesList } from "./TraineesList";
import { IoReloadSharp } from "react-icons/io5";
import { SubmitCondition } from "./SubmitCondition";

enum ConditionCategory {
  District = "District",
  Sector = "Sector",
  School = "School",
  Combination = "Combination",
  Grade = "Grade",
  Course = "Course",
}

const getKeyId = (check: ConditionCategory) => {
  switch (check) {
    case ConditionCategory.District:
      return "district_code";
    case ConditionCategory.Sector:
      return "sector_code";
    case ConditionCategory.School:
      return "school_code";
    case ConditionCategory.Combination:
      return "combination_code";
    case ConditionCategory.Grade:
      return "grade_code";
    default:
      return "course_code";
  }
};
const getKeyName = (check: ConditionCategory) => {
  switch (check) {
    case ConditionCategory.District:
      return "district_name";
    case ConditionCategory.Sector:
      return "sector_name";
    case ConditionCategory.School:
      return "school_name";
    case ConditionCategory.Combination:
      return "combination_name";
    case ConditionCategory.Grade:
      return "grade_name";
    default:
      return "course_name";
  }
};

interface CreateCohortConditionProps {
  selectedCohort: CohortInterface;
  system: System;
  onSubmitted: () => void;
  onGoBack: () => void;
  FC_GetSchoolHierarchy: (callback: (loading: boolean) => void) => void;
  FC_GetSchoolsByCondition: (
    condition: GetSchoolConditionData,
    callback: (
      loading: boolean,
      res: {
        data: SchoolInterface[];
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
  FC_SubmitTrainingCohortCondition: (
    condition_data: CohortConditionData,
    callback: (
      loading: boolean,
      res: {
        data: TraineeInterface[];
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
  FC_GetRoles: (
    callback: (
      loading: boolean,
      res: {
        type: "SUCCESS" | "ERROR";
        msg: string;
      } | null
    ) => void
  ) => void;
}
interface CreateCohortConditionState {
  openSelectCondition: ConditionCategory | null;
  loading: boolean;
  locations: LocationAPI | null;
  selectedDistrict: DistrictLocationItem | null;
  selectedSector: SectorLocationItem | null;
  selectedSchool: SchoolInterface | null;
  schools: SchoolInterface[] | null;
  error: string;
  selectedCombination: CombinationItemInterface | null;
  selectedGrade: GradeItemInterface | null;
  selectedCourse: CourseItemInterface | null;
  success: string;
  limit: string;
  sendingRequest: boolean;
  trainees: TraineeInterface[] | null;
  formError: { target: "limit" | "confirmed"; msg: string } | null;
  submitCondition: boolean;
}

export class CreateCohortCondition extends Component<
  CreateCohortConditionProps,
  CreateCohortConditionState
> {
  constructor(props: CreateCohortConditionProps) {
    super(props);
    this.state = {
      openSelectCondition: null,
      loading: false,
      locations: null,
      selectedDistrict: null,
      selectedSector: null,
      selectedSchool: null,
      schools: null,
      error: "",
      selectedCombination: null,
      selectedCourse: null,
      selectedGrade: null,
      success: "",
      limit: "",
      sendingRequest: false,
      trainees: null,
      formError: null,
      submitCondition: false,
    };
  }
  ReturnSelectedConditionValueComponent = (check: ConditionCategory) => {
    switch (check) {
      case ConditionCategory.District:
        return (
          <div className="bg-primary-50 text-primary-900 text-xs px-3 py-1 w-max text-center rounded-lg">
            {this.state.selectedDistrict?.district_name}
          </div>
        );
      case ConditionCategory.Sector:
        return (
          <div className="bg-primary-50 text-primary-900 text-xs px-3 py-1 w-max text-center rounded-lg">
            {this.state.selectedSector?.sector_name}
          </div>
        );
      case ConditionCategory.School:
        return (
          <div
            className="bg-primary-50 text-primary-900 text-xs px-3 py-1 w-max text-left rounded-lg"
            style={{ maxWidth: "280px" }}
          >
            {this.state.selectedSchool?.school_name}
          </div>
        );
      case ConditionCategory.Combination:
        return (
          <div className="bg-primary-50 text-primary-900 text-xs px-3 py-1 w-max text-center rounded-lg">
            {this.state.selectedCombination?.combination_name}
          </div>
        );
      case ConditionCategory.Grade:
        return (
          <div className="bg-primary-50 text-primary-900 text-xs px-3 py-1 w-max text-center rounded-lg">
            {this.state.selectedGrade?.grade_name}
          </div>
        );
      default:
        return (
          <div className="bg-primary-50 text-primary-900 text-xs px-3 py-1 w-max text-center rounded-lg">
            {this.state.selectedCourse?.course_name}
          </div>
        );
    }
  };

  GetLocations = () => {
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
          this.setState({ locations: res.data, loading: false });
        }
      }
    );
  };

  getArrayInTheList = (
    category: ConditionCategory,
    type: "Location" | "Subject"
  ) => {
    if (type === "Location") {
      if (this.state.locations === null) return [];
    }
    switch (category) {
      case ConditionCategory.District:
        return this.state.locations === null
          ? []
          : this.state.locations.districts;
      case ConditionCategory.Sector:
        return this.state.locations === null
          ? []
          : this.state.locations.sectors.filter(
              (itm) =>
                this.state.selectedDistrict === null ||
                itm.district_code === this.state.selectedDistrict.district_code
            );
      case ConditionCategory.School:
        return this.state.schools === null
          ? []
          : this.state.schools
              .sort(function (a, b) {
                if (a.school_name < b.school_name) {
                  return -1;
                }
                if (a.school_name > b.school_name) {
                  return 1;
                }
                return 0;
              })
              .map((item) => ({
                ...item,
                school_name: `${item.school_code} - ${item.school_name}`,
              }));
      case ConditionCategory.Combination:
        return GetAllCombinations(this.props.system.school_hierarchy ?? []);
      case ConditionCategory.Grade:
        return GetAllGrades(
          this.props.system.school_hierarchy ?? [],
          this.state.selectedCombination === null
            ? undefined
            : this.state.selectedCombination.combination_code
        );
      default:
        return GetAllCourses(
          this.props.system.school_hierarchy ?? [],
          this.state.selectedCombination === null
            ? undefined
            : this.state.selectedCombination.combination_code,
          this.state.selectedGrade === null
            ? undefined
            : this.state.selectedGrade.grade_code
        );
    }
  };

  GetSchoolsList = (condition: GetSchoolConditionData) => {
    if (condition.district_code === "") {
      return this.setState({
        error: "Please choose district or sector",
        openSelectCondition: null,
      });
    }
    this.setState({ loading: true });
    this.props.FC_GetSchoolsByCondition(
      condition,
      (
        loading: boolean,
        res: {
          data: SchoolInterface[];
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ schools: res.data, loading: false });
        }
      }
    );
  };

  GetSchoolHierarchy = () => {
    if (this.props.system.school_hierarchy === null) {
      this.setState({ loading: true });
      this.props.FC_GetSchoolHierarchy((loading: boolean) =>
        this.setState({ loading: loading })
      );
    }
  };

  getCombinationCode = (grade_code: string, course_code: string) => {
    if (this.props.system.school_hierarchy === null) {
      return "";
    }
    var response: string = "";
    if (grade_code !== "") {
      const temp = this.props.system.school_hierarchy.find(
        (itm) => itm.grade_code === grade_code
      );
      if (temp !== undefined) response = temp.combination_code;
    }
    if (course_code !== "") {
      const temp = this.props.system.school_hierarchy.find(
        (itm) => itm.course_code === course_code
      );
      if (temp !== undefined) response = temp.combination_code;
    }
    return response;
  };

  getCombinationName = (combination_code: string): string => {
    if (this.props.system.school_hierarchy === null) {
      return "";
    }
    const response = this.props.system.school_hierarchy.find(
      (itm) => itm.combination_code === combination_code
    );
    return response === undefined ? "" : response.combination_name;
  };

  getGradeCode = (course_code: string) => {
    if (this.props.system.school_hierarchy === null) {
      return "";
    }
    var response: string = "";
    if (course_code !== "") {
      const temp = this.props.system.school_hierarchy.find(
        (itm) => itm.course_code === course_code
      );
      if (temp !== undefined) response = temp.combination_code;
    }
    return response;
  };

  getGradeName = (grade_code: string): string => {
    if (this.props.system.school_hierarchy === null) {
      return "";
    }
    const response = this.props.system.school_hierarchy.find(
      (itm) => itm.grade_code === grade_code
    );
    return response === undefined ? "" : response.grade_name;
  };

  getProvinceName = (province_code: string) => {
    if (this.state.locations === null) return "";
    const res = this.state.locations.provinces.find(
      (itm) => itm.province_code === province_code
    );
    return res === undefined ? "" : res.province_name;
  };
  getDistrictName = (district_code: string) => {
    if (this.state.locations === null) return "";
    const res = this.state.locations.districts.find(
      (itm) => itm.district_code === district_code
    );
    return res === undefined ? "" : res.district_name;
  };
  getSectorName = (sector_code: string) => {
    if (this.state.locations === null) return "";
    const res = this.state.locations.sectors.find(
      (itm) => itm.sector_code === sector_code
    );
    return res === undefined ? "" : res.sector_name;
  };
  getSchoolName = (school_code: string) => {
    if (this.state.schools === null) return "";
    const res = this.state.schools.find(
      (itm) => itm.school_code === school_code
    );
    return res === undefined ? "" : res.school_name;
  };

  getCohortConditionDataTemp = (): CohortConditionData => {
    return {
      approval_role_id: "3",
      capacity: parseInt(this.state.limit),
      cohortId: this.props.selectedCohort.cohortId,
      combination_code:
        this.state.selectedCombination === null
          ? this.getCombinationCode(
              this.state.selectedGrade === null
                ? ""
                : this.state.selectedGrade.grade_code,
              this.state.selectedCourse === null
                ? ""
                : this.state.selectedCourse.course_code
            )
          : this.state.selectedCombination.combination_code,
      comfirmed: 0,
      grade_code:
        this.state.selectedGrade === null
          ? this.getGradeCode(
              this.state.selectedCourse === null
                ? ""
                : this.state.selectedCourse.course_code
            )
          : this.state.selectedGrade.grade_code,
      course_name:
        this.state.selectedCourse === null
          ? ""
          : this.state.selectedCourse.course_name,
      provincecode:
        this.state.selectedDistrict === null
          ? this.state.selectedSector !== null
            ? this.state.selectedSector.district_code.substring(0, 1)
            : this.state.selectedSchool !== null
            ? this.state.selectedSchool.school_code.substring(0, 1)
            : ""
          : this.state.selectedDistrict.province_code,
      district_code:
        this.state.selectedDistrict === null
          ? this.state.selectedSector !== null
            ? this.state.selectedSector.district_code
            : this.state.selectedSchool !== null
            ? this.state.selectedSchool.school_code.substring(0, 2)
            : ""
          : this.state.selectedDistrict.district_code,
      sector_code:
        this.state.selectedSector === null
          ? this.state.selectedSchool !== null
            ? this.state.selectedSchool.school_code.substring(0, 4)
            : ""
          : this.state.selectedSector.sector_code,
      school_code:
        this.state.selectedSchool === null
          ? ""
          : this.state.selectedSchool.school_code,
      combination_name: "",
      district_name: "",
      grade_name: "",
      provincename: "",
      school_name: "",
      sector_name: "",
    };
  };

  //   This is because we can not get IDs exactly that's why we need another function after having IDs
  getCohortConditionData = (): CohortConditionData => {
    const data: CohortConditionData = this.getCohortConditionDataTemp();
    return {
      ...data,
      provincename: this.getProvinceName(data.provincecode),
      district_name: this.getDistrictName(data.district_code),
      sector_name: this.getSectorName(data.sector_code),
      school_name: this.getSchoolName(data.school_code),
      combination_name: this.getCombinationName(data.combination_code),
      grade_name: this.getGradeName(data.grade_code),
    };
  };

  SubmitRequest = () => {
    this.setState({ formError: null });
    if (this.state.limit === "") {
      return this.setState({
        formError: {
          target: "limit",
          msg: "Please fill the limit number of participants",
        },
      });
    }
    if (isNaN(parseInt(this.state.limit))) {
      return this.setState({
        formError: {
          target: "limit",
          msg: "Please fill numeric value",
        },
      });
    }
    this.setState({ sendingRequest: true });
    this.props.FC_SubmitTrainingCohortCondition(
      this.getCohortConditionData(),
      (
        loading: boolean,
        res: {
          data: TraineeInterface[];
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading, sendingRequest: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            success: res.msg,
            error: "",
            trainees: res.data,
            loading: false,
            sendingRequest: false,
          });
        }
        if (res?.type === "ERROR") {
          this.setState({
            success: "",
            error: res.msg,
            trainees: null,
            loading: false,
            sendingRequest: false,
          });
        }
      }
    );
  };

  componentDidMount(): void {
    this.GetLocations();
  }
  render() {
    const LocationConditions: {
      key: ConditionCategory;
      caption: string;
      type: "LOCATION" | "SUBJECT";
    }[] = [
      {
        key: ConditionCategory.District,
        caption: "District",
        type: "LOCATION",
      },
      {
        key: ConditionCategory.Sector,
        caption: "Sector",
        type: "LOCATION",
      },
      {
        key: ConditionCategory.School,
        caption: "School",
        type: "LOCATION",
      },
      {
        key: ConditionCategory.Combination,
        caption: "Combination",
        type: "SUBJECT",
      },
      {
        key: ConditionCategory.Grade,
        caption: "Grade",
        type: "SUBJECT",
      },
      {
        key: ConditionCategory.Course,
        caption: "Course",
        type: "SUBJECT",
      },
    ];
    return (
      <Fragment>
        <div>
          <div className="flex flex-row items-center justify-between gap-3 border-b pb-3 mb-3">
            <div className="flex flex-row items-center gap-2">
              <BackButton
                title="Back"
                onClick={this.props.onGoBack}
                className="border border-accent-600 hover:border-accent-800 hover:text-accent-900 hover:bg-accent-400 rounded-md"
              />
              <div>
                <div className="text-base font-bold">Create a condition</div>
                <div className="text-xs text-gray-500">
                  Condition to be considered during trainees selection
                </div>
              </div>
            </div>
          </div>
          <div>
            <div className="grid grid-cols-12">
              <div className="col-span-12 md:col-span-5 border-r border-gray-300 pr-3">
                {(["Location", "Subject"] as "Location"[] | "Subject"[]).map(
                  (conditionCategory, c) => (
                    <div key={c + 1} className="p-2">
                      <div className="flex flex-row items-center gap-2">
                        {/* For location */}
                        {(this.state.selectedSchool !== null ||
                          this.state.selectedSector !== null ||
                          this.state.selectedDistrict !== null) &&
                          conditionCategory === "Location" && (
                            <div
                              onClick={() => {
                                conditionCategory === "Location" &&
                                  this.setState({
                                    selectedSchool: null,
                                    selectedSector: null,
                                    selectedDistrict: null,
                                  });
                              }}
                              className="w-max truncate bg-accent-200 hover:bg-accent-400 hover:text-accent-900 text-sm px-1 py-1 rounded-md cursor-pointer flex flex-row items-center justify-center gap-2 animate__animated animate__bounceIn"
                              title="Reset location condition"
                            >
                              <div>
                                <IoReloadSharp className="text-lg" />
                              </div>
                              {/* <span>Reset</span> */}
                            </div>
                          )}
                        {/* For subject */}
                        {(this.state.selectedCombination !== null ||
                          this.state.selectedGrade !== null ||
                          this.state.selectedCourse !== null) &&
                          conditionCategory === "Subject" && (
                            <div
                              onClick={() => {
                                conditionCategory === "Subject" &&
                                  this.setState({
                                    selectedCombination: null,
                                    selectedGrade: null,
                                    selectedCourse: null,
                                  });
                              }}
                              className="w-max truncate bg-accent-200 hover:bg-accent-400 hover:text-accent-900 text-sm px-1 py-1 rounded-md cursor-pointer flex flex-row items-center justify-center gap-2 animate__animated animate__bounceIn"
                              title="Reset subject condition"
                            >
                              <div>
                                <IoReloadSharp className="text-lg" />
                              </div>
                              {/* <span>Reset</span> */}
                            </div>
                          )}
                        <div className="font-bold">{conditionCategory}</div>
                      </div>
                      <div className="">
                        {LocationConditions.filter(
                          (itm) =>
                            itm.type ===
                            (conditionCategory === "Location"
                              ? "LOCATION"
                              : "SUBJECT")
                        ).map((item, i) => (
                          <div key={i + 1} className="w-full mb-1 relative">
                            <div className="flex flex-row items-center justify-between w-full">
                              <div
                                className={`flex flex-row items-center gap-2 text-sm ${
                                  this.state.openSelectCondition === item.key
                                    ? "mt-3"
                                    : ""
                                }`}
                              >
                                <div className="pl-1">
                                  {this.state.openSelectCondition ===
                                  item.key ? (
                                    <GoTasklist className="text-lg text-primary-700" />
                                  ) : (
                                    <BsCheckCircle className="text-lg text-green-500" />
                                  )}
                                </div>

                                <div
                                  className={`${
                                    this.state.openSelectCondition === item.key
                                      ? "font-bold text-primary-800"
                                      : ""
                                  }`}
                                >
                                  {this.state.openSelectCondition === item.key
                                    ? "Choose "
                                    : ""}
                                  {item.caption}
                                </div>
                              </div>
                              <div className="flex flex-row items-center justify-end gap-2">
                                {this.ReturnSelectedConditionValueComponent(
                                  item.key
                                )}
                                {this.state.openSelectCondition !==
                                  item.key && (
                                  <div
                                    onClick={() => {
                                      if (
                                        this.state.sendingRequest === false &&
                                        this.state.submitCondition === false
                                      ) {
                                        this.setState({
                                          openSelectCondition: item.key,
                                        });
                                        if (
                                          item.key === ConditionCategory.School
                                        ) {
                                          this.GetSchoolsList({
                                            district_code:
                                              this.state.selectedDistrict ===
                                              null
                                                ? this.state.selectedSector !==
                                                  null
                                                  ? this.state.selectedSector
                                                      .district_code
                                                  : ""
                                                : this.state.selectedDistrict
                                                    .district_code,
                                            provincecode:
                                              this.state.selectedDistrict ===
                                              null
                                                ? ""
                                                : this.state.selectedDistrict
                                                    .district_code[0],
                                            sector_code:
                                              this.state.selectedSector === null
                                                ? ""
                                                : this.state.selectedSector
                                                    .sector_code,
                                            school_code: "",
                                          });
                                        }
                                        if (item.type === "SUBJECT") {
                                          this.GetSchoolHierarchy();
                                        }
                                      }
                                    }}
                                    className="border border-primary-700 px-3 py-2 rounded-md text-xs cursor-pointer hover:bg-primary-800 hover:text-white hover:border-white"
                                  >
                                    Choose
                                  </div>
                                )}
                              </div>
                            </div>
                            {this.state.openSelectCondition !== null &&
                              this.state.openSelectCondition === item.key && (
                                <div className="absolute left-0 right-0 z-20 pt-1 animate__animated animate__fadeInUp animate__faster">
                                  <SelectCustom
                                    loading={this.state.loading}
                                    id={getKeyId(item.key)}
                                    title={getKeyName(item.key)}
                                    close={() => {
                                      this.setState({
                                        openSelectCondition: null,
                                      });
                                    }}
                                    data={this.getArrayInTheList(
                                      item.key,
                                      conditionCategory
                                    )}
                                    click={(data: any) => {
                                      if (item.type === "LOCATION") {
                                        switch (item.key) {
                                          case ConditionCategory.District:
                                            return this.setState({
                                              selectedDistrict: data,
                                              openSelectCondition: null,
                                              selectedSector: null,
                                              selectedSchool: null,
                                            });
                                          case ConditionCategory.Sector:
                                            return this.setState({
                                              selectedSector: data,
                                              openSelectCondition: null,
                                              selectedSchool: null,
                                            });
                                          case ConditionCategory.School:
                                            return this.setState({
                                              selectedSchool: data,
                                              openSelectCondition: null,
                                            });
                                        }
                                      } else {
                                        if (
                                          this.props.system.school_hierarchy ===
                                          null
                                        ) {
                                          return this.setState({
                                            error:
                                              "Please wait for school hierarchy to be loaded",
                                            openSelectCondition: null,
                                          });
                                        }
                                        switch (item.key) {
                                          case ConditionCategory.Combination:
                                            return this.setState({
                                              selectedCombination: {
                                                combination_code:
                                                  data.combination_code,
                                                combination_name:
                                                  data.combination_name,
                                              },
                                              selectedGrade: null,
                                              selectedCourse: null,
                                              openSelectCondition: null,
                                            });
                                          case ConditionCategory.Grade:
                                            return this.setState({
                                              selectedGrade: {
                                                grade_code: data.grade_code,
                                                grade_name: data.grade_name,
                                              },
                                              selectedCourse: null,
                                              openSelectCondition: null,
                                            });
                                          case ConditionCategory.Course:
                                            return this.setState({
                                              selectedCourse: {
                                                course_code: data.course_code,
                                                course_name: data.course_name,
                                              },
                                              openSelectCondition: null,
                                            });
                                        }
                                      }
                                    }}
                                  />
                                </div>
                              )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                )}
                {this.state.submitCondition === false && (
                  <div className="bg-gray-100 rounded-lg p-3 w-full flex flex-row items-end gap-2 mt-2">
                    <div className="w-full">
                      <Input
                        title={"Set limit"}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          this.setState({
                            limit: e.target.value,
                            error: "",
                            success: "",
                            formError: null,
                          })
                        }
                        disabled={this.state.loading}
                        value={this.state.limit}
                        error={
                          this.state.formError?.target === "limit"
                            ? this.state.formError.msg
                            : ""
                        }
                        type={"text"}
                        className="border-2 bg-white border-primary-700 font-bold text-primary-800"
                        onCloseError={() => this.setState({ formError: null })}
                      />
                    </div>
                    <div>
                      <div
                        className={`${
                          this.state.sendingRequest === true
                            ? "bg-gray-500 cursor-not-allowed"
                            : "bg-primary-700 cursor-pointer"
                        } text-white px-4 py-2 rounded-md text-sm flex flex-row items-center justify-center gap-2`}
                        onClick={() => {
                          this.setState({ openSelectCondition: null });
                          // Submission function
                          this.SubmitRequest();
                        }}
                      >
                        <div>
                          {this.state.sendingRequest === true ? (
                            <AiOutlineLoading3Quarters className="animate-spin text-xl text-yellow-400" />
                          ) : (
                            <RiSearchLine className="text-xl" />
                          )}
                        </div>
                        <span className="truncate">
                          {this.state.sendingRequest === true ? (
                            <span className="animate__animated animate__fadeIn animate__infinite animate__faster">
                              Please wait...
                            </span>
                          ) : (
                            "Search Trainees"
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div className="col-span-12 md:col-span-7 pl-2">
                {this.state.submitCondition === true &&
                this.state.trainees !== null ? (
                  <SubmitCondition
                    cohort={this.props.selectedCohort}
                    onCancel={() => this.setState({ submitCondition: false })}
                    submittedCohortCondition={this.getCohortConditionData()}
                    result_capacity={this.state.trainees.length}
                    system={this.props.system}
                    FC_GetRoles={this.props.FC_GetRoles}
                    FC_SubmitTrainingCohortCondition={
                      this.props.FC_SubmitTrainingCohortCondition
                    }
                    onSubmitted={this.props.onSubmitted}
                  />
                ) : this.state.trainees === null ? (
                  <div className="bg-gray-100 rounded-lg p-2 h-full flex flex-col items-center justify-center text-center">
                    <div className="pb-3">
                      <BsPersonBoundingBox className="text-7xl text-gray-300" />
                    </div>
                    <span className="text-3xl font-bold">Search Result</span>
                    <span className="text-base text-gray-500">
                      Fill the left side form to view results
                    </span>
                  </div>
                ) : this.state.sendingRequest === true ? (
                  <div className="bg-white border rounded-lg p-2 h-full flex flex-col items-center justify-center text-center">
                    <div className="pb-3">
                      <AiOutlineLoading3Quarters className="text-7xl text-yellow-600 animate-spin" />
                    </div>
                    <span className="text-3xl font-bold animate__animated animate__fadeIn animate__infinite animate__faster">
                      Please wait...
                    </span>
                    <span className="text-base text-gray-500">
                      Response is going to be displayed here before the approval
                    </span>
                  </div>
                ) : (
                  <TraineesList
                    trainees={this.state.trainees}
                    onReset={() =>
                      this.setState({ trainees: null, error: "", success: "" })
                    }
                    onSaveResult={() =>
                      this.setState({ submitCondition: true })
                    }
                  />
                )}
              </div>
            </div>
          </div>
        </div>
        {this.state.error !== "" && (
          <div className="fixed top-0 right-0 z-20 animate__animated animate__backInUp animate__faster shadow-xl w-max rounded-full">
            <Alert
              alertType={AlertType.DANGER}
              title={""}
              description={this.state.error}
              close={() => this.setState({ error: "" })}
              timeOut={6000}
            />
          </div>
        )}
        {this.state.success !== "" && (
          <div className="fixed top-0 right-0 z-20 animate__animated animate__backInUp animate__faster shadow-xl w-max rounded-full">
            <Alert
              alertType={AlertType.SUCCESS}
              title={""}
              description={this.state.success}
              close={() => this.setState({ success: "" })}
              timeOut={6000}
            />
          </div>
        )}
      </Fragment>
    );
  }
}
