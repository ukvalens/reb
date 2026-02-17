import React, { Component } from "react";
import { connect } from "react-redux";
import { StoreState } from "../../reducers";
import {
  Auth,
  CohortConditionsInterface,
  CohortInterface,
  FC_AddCohortConditions,
  FC_GetCohortConditions,
  FC_GetTotalTeachersByCell,
  FC_GetTotalTeachersByDistrict,
  FC_GetTotalTeachersByProvince,
  FC_GetTotalTeachersBySchool,
  FC_GetTotalTeachersBySector,
  FC_GetTotalTeachersByVillage,
  SubmitConditionData,
  System,
  totalsByCell,
  totalsByDistrict,
  totalsByProvince,
  totalsBySchool,
  totalsBySector,
  totalsByVillage,
} from "../../actions";
import SelectCustom from "../SelectCustom/SelectCustom";
import { commaFy } from "../../utils/functions";
import Alert, { AlertType } from "../Alert/Alert";

export const Provinces: { province_code: string; province_name: string }[] = [
  {
    province_code: "1",
    province_name: "Kigali city",
  },
  {
    province_code: "2",
    province_name: "South",
  },
  {
    province_code: "3",
    province_name: "Western",
  },
  {
    province_code: "4",
    province_name: "Northern",
  },
  {
    province_code: "5",
    province_name: "Eastern",
  },
];

interface AssignTraineesProps {
  cohort: CohortInterface;
  onGoBack: () => void;
  FC_GetTotalTeachersByProvince: (
    province_code: string,
    callback: (
      loading: boolean,
      res: {
        data: totalsByProvince | null;
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
  FC_GetTotalTeachersByDistrict: (
    district_code: string,
    callback: (
      loading: boolean,
      res: {
        data: totalsByDistrict | null;
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
  FC_GetTotalTeachersBySector: (
    sector_code: string,
    callback: (
      loading: boolean,
      res: {
        data: totalsBySector | null;
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
  FC_GetTotalTeachersByCell: (
    cell_code: string,
    callback: (
      loading: boolean,
      res: {
        data: totalsByCell | null;
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
  FC_GetTotalTeachersByVillage: (
    village_code: string,
    callback: (
      loading: boolean,
      res: {
        data: totalsByVillage | null;
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
  FC_GetTotalTeachersBySchool: (
    school_code: string,
    callback: (
      loading: boolean,
      res: {
        data: totalsBySchool | null;
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
  FC_GetCohortConditions: (
    cohort_id: string,
    callback: (
      loading: boolean,
      res: {
        data: CohortConditionsInterface[];
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
  FC_AddCohortConditions: (
    cohort_id: string,
    data: SubmitConditionData,
    callback: (
      loading: boolean,
      res: {
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
  onSubmitted: () => void;
}
interface AssignTraineesState {
  error: string;
  success: string;
  loading: boolean;
  openSelectProvince: boolean;
  openSelectDistrict: boolean;
  openSelectSector: boolean;
  openSelectCell: boolean;
  openSelectVillage: boolean;
  openSelectSchool: boolean;
  selectedProvince: { province_code: string; province_name: string } | null;
  selectedDistrict: { district_code: string; district_name: string } | null;
  selectedSector: { sector_code: string; sector_name: string } | null;
  selectedCell: { cell_code: string; cell_name: string } | null;
  selectedVillage: { village_code: string; village_name: string } | null;
  selectedSchool: { school_code: string; school_name: string } | null;
  provinceResponse: totalsByProvince | null;
  districtResponse: totalsByDistrict | null;
  sectorResponse: totalsBySector | null;
  VillageResponse: totalsByVillage | null;
  cellResponse: totalsByCell | null;
  schoolResponse: totalsBySchool | null;
  requestedTrainees: string;
  submittingRequests: boolean;
  formError: { target: "requestedTrainees" | "main"; msg: string } | null;
  cohortConditions: CohortConditionsInterface[] | null;
}

class _AssignTrainees extends Component<
  AssignTraineesProps,
  AssignTraineesState
> {
  constructor(props: AssignTraineesProps) {
    super(props);
    this.state = {
      error: "",
      success: "",
      loading: false,
      openSelectProvince: false,
      selectedProvince: null,
      selectedDistrict: null,
      selectedSector: null,
      selectedSchool: null,
      provinceResponse: null,
      openSelectDistrict: false,
      districtResponse: null,
      sectorResponse: null,
      openSelectSector: false,
      cellResponse: null,
      openSelectCell: false,
      selectedCell: null,
      selectedVillage: null,
      openSelectSchool: false,
      openSelectVillage: false,
      VillageResponse: null,
      schoolResponse: null,
      requestedTrainees: "",
      submittingRequests: false,
      formError: null,
      cohortConditions: null,
    };
  }
  LoadProvinceSummary = (province_code: string) => {
    this.setState({ loading: true });
    this.props.FC_GetTotalTeachersByProvince(
      province_code,
      (
        loading: boolean,
        res: {
          data: totalsByProvince | null;
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ provinceResponse: res.data, error: "", success: "" });
        }
        if (res?.type === "ERROR") {
          this.setState({ provinceResponse: null, error: res.msg });
        }
      }
    );
  };

  LoadDistrictSummary = (district_code: string) => {
    this.setState({ loading: true });
    this.props.FC_GetTotalTeachersByDistrict(
      district_code,
      (
        loading: boolean,
        res: {
          data: totalsByDistrict | null;
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ districtResponse: res.data, error: "", success: "" });
        }
        if (res?.type === "ERROR") {
          this.setState({ districtResponse: null, error: res.msg });
        }
      }
    );
  };
  LoadSectorSummary = (sector_code: string) => {
    this.setState({ loading: true });
    this.props.FC_GetTotalTeachersBySector(
      sector_code,
      (
        loading: boolean,
        res: {
          data: totalsBySector | null;
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ sectorResponse: res.data, error: "", success: "" });
        }
        if (res?.type === "ERROR") {
          this.setState({ sectorResponse: null, error: res.msg });
        }
      }
    );
  };
  LoadCellSummary = (cell_code: string) => {
    this.setState({ loading: true });
    this.props.FC_GetTotalTeachersByCell(
      cell_code,
      (
        loading: boolean,
        res: {
          data: totalsByCell | null;
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ cellResponse: res.data, error: "", success: "" });
        }
        if (res?.type === "ERROR") {
          this.setState({ cellResponse: null, error: res.msg });
        }
      }
    );
  };
  LoadVillageSummary = (village_code: string) => {
    this.setState({ loading: true });
    this.props.FC_GetTotalTeachersByVillage(
      village_code,
      (
        loading: boolean,
        res: {
          data: totalsByVillage | null;
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ VillageResponse: res.data, error: "", success: "" });
        }
        if (res?.type === "ERROR") {
          this.setState({ VillageResponse: null, error: res.msg });
        }
      }
    );
  };
  LoadSchoolSummary = (school_code: string) => {
    this.setState({ loading: true });
    this.props.FC_GetTotalTeachersBySchool(
      school_code,
      (
        loading: boolean,
        res: {
          data: totalsBySchool | null;
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ schoolResponse: res.data, error: "", success: "" });
        }
        if (res?.type === "ERROR") {
          this.setState({ schoolResponse: null, error: res.msg });
        }
      }
    );
  };

  RequestTraineesFn = (AvailableTrainees: number) => {
    if (this.state.requestedTrainees === "") {
      return this.setState({
        formError: {
          target: "requestedTrainees",
          msg: "Please fill requested trainees number",
        },
      });
    }
    if (isNaN(parseInt(this.state.requestedTrainees))) {
      return this.setState({
        formError: {
          target: "requestedTrainees",
          msg: "Please request should be numeric",
        },
      });
    }
    if (parseInt(this.state.requestedTrainees) > AvailableTrainees) {
      return this.setState({
        formError: {
          target: "requestedTrainees",
          msg: "Please request can not be greater than available teachers",
        },
      });
    }
    if (parseInt(this.state.requestedTrainees) <= 0) {
      return this.setState({
        formError: {
          target: "requestedTrainees",
          msg: "Please request should be greater than 0",
        },
      });
    }

    const conditions =
      this.state.selectedSchool !== null
        ? `locations/getperschool/${this.state.selectedSchool.school_code}`
        : this.state.selectedVillage !== null
        ? `locations/getvillages/${this.state.selectedVillage.village_code}`
        : this.state.selectedCell !== null
        ? `locations/getcells/${this.state.selectedCell.cell_code}`
        : this.state.selectedSector !== null
        ? `locations/getsectors/${this.state.selectedSector.sector_code}`
        : this.state.selectedDistrict !== null
        ? `locations/getdistricts/${this.state.selectedDistrict.district_code}`
        : this.state.selectedProvince !== null
        ? `locations/getprovince/${this.state.selectedProvince.province_code}`
        : "";
    this.setState({ submittingRequests: true });
    this.props.FC_AddCohortConditions(
      this.props.cohort.cohortId,
      {
        availabletrainees: AvailableTrainees.toString(),
        conditions: conditions,
        location: [
          {
            provinceCode:
              this.state.selectedProvince === null
                ? ""
                : this.state.selectedProvince.province_code,
            provinceName:
              this.state.selectedProvince === null
                ? ""
                : this.state.selectedProvince.province_name,
          },
          {
            districtCode:
              this.state.selectedDistrict === null
                ? ""
                : this.state.selectedDistrict.district_code,
            districtName:
              this.state.selectedDistrict === null
                ? ""
                : this.state.selectedDistrict.district_name,
          },
          {
            sectorCode:
              this.state.selectedSector === null
                ? ""
                : this.state.selectedSector.sector_code,
            sectorName:
              this.state.selectedSector === null
                ? ""
                : this.state.selectedSector.sector_name,
          },
          {
            cellCode:
              this.state.selectedCell === null
                ? ""
                : this.state.selectedCell.cell_code,
            cellName:
              this.state.selectedCell === null
                ? ""
                : this.state.selectedCell.cell_name,
          },
          {
            villageCode:
              this.state.selectedVillage === null
                ? ""
                : this.state.selectedVillage.village_code,
            villageName:
              this.state.selectedVillage === null
                ? ""
                : this.state.selectedVillage.village_name,
          },
          {
            schoolCode:
              this.state.selectedSchool === null
                ? ""
                : this.state.selectedSchool.school_code,
            schoolName:
              this.state.selectedSchool === null
                ? ""
                : this.state.selectedSchool.school_name,
          },
        ],
        limit: this.state.requestedTrainees,
        trainingId: this.props.cohort.trainingId,
      },
      (
        loading: boolean,
        res: {
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ submittingRequests: loading });
        res?.type === "ERROR" &&
          this.setState({ formError: { target: "main", msg: res.msg } });
        res?.type === "SUCCESS" &&
          this.setState({
            formError: null,
            success: "Condition submitted successfully!",
          });
        if (res?.type === "SUCCESS") {
          setTimeout(() => {
            this.props.onSubmitted();
          }, 1000);
        }
      }
    );
  };

  render() {
    const GetTotalAvailableTrainees =
      this.state.schoolResponse !== null
        ? this.state.schoolResponse.total.available_teachers
        : this.state.VillageResponse !== null
        ? this.state.VillageResponse.total.available_teachers
        : this.state.cellResponse !== null
        ? this.state.cellResponse.total.available_teachers
        : this.state.sectorResponse !== null
        ? this.state.sectorResponse.total.available_teachers
        : this.state.districtResponse !== null
        ? this.state.districtResponse.total.available_teachers
        : this.state.provinceResponse !== null
        ? this.state.provinceResponse.total.available_teachers
        : "0";
    return (
      <div className="pb-5">
        <div className="bg-gray-600 text-white rounded-lg mb-2 w-full animate__animated animate__fadeIn">
          <div className="px-3 py-2 pb-3 rounded-lg w-full">
            <div className="text-base font-bold text-yellow-200">
              {this.state.selectedSchool !== null
                ? `${this.state.selectedSchool.school_name} SCHOOL`
                : this.state.selectedVillage !== null
                ? `${this.state.selectedVillage.village_name} VILLAGE`
                : this.state.selectedCell !== null
                ? `${this.state.selectedCell.cell_name} CELL`
                : this.state.selectedSector !== null
                ? `${this.state.selectedSector.sector_name} SECTOR`
                : this.state.selectedDistrict !== null
                ? `${this.state.selectedDistrict.district_name} DISTRICT`
                : this.state.selectedProvince !== null
                ? `${this.state.selectedProvince.province_name} Province`
                : "Cohort participants"}
            </div>
            <div className="text-xs">Available participants</div>
            <div className="flex flex-row items-end justify-between">
              <div className="text-2xl font-bold w-1/2 rounded-md bg-gray-500 px-3 py-2 cursor-not-allowed mt-1">
                {commaFy(parseInt(GetTotalAvailableTrainees))}
              </div>
              <div>
                {/* Form here */}
                {this.state.provinceResponse !== null && (
                  <div className="pl-3 flex flex-row items-end justify-end gap-2">
                    <div className="w-full">
                      <div className="text-sm">Set participants limit</div>
                      <input
                        type="text"
                        className="px-3 py-2 rounded-md bg-gray-500 text-white border-2 border-white focus:outline-none font-bold w-full"
                        value={this.state.requestedTrainees}
                        onChange={(e) =>
                          this.setState({
                            requestedTrainees: e.target.value,
                            formError: null,
                            error: "",
                          })
                        }
                        disabled={this.state.submittingRequests}
                      />
                    </div>
                    <div
                      onClick={() =>
                        this.state.submittingRequests === false &&
                        this.RequestTraineesFn(
                          parseInt(GetTotalAvailableTrainees)
                        )
                      }
                      className={`${
                        this.state.submittingRequests === true
                          ? "bg-gray-500 text-white cursor-wait"
                          : "bg-green-500 text-white hover:bg-green-600"
                      } rounded-md font-bold cursor-pointer px-5 py-2 mb-1`}
                    >
                      <span
                        className={`truncate ${
                          this.state.submittingRequests === true
                            ? "animate__animated animate__fadeIn animate__infinite animate__faster"
                            : ""
                        }`}
                      >
                        {this.state.submittingRequests === true
                          ? "Requesting trainees..."
                          : "Request trainees"}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
            {this.state.formError?.target === "requestedTrainees" && (
              <div className="flex flex-row items-center justify-end w-full px-4 pt-1 animate__animated animate__fadeIn">
                <span
                  onClick={() => this.setState({ formError: null })}
                  className="text-red-400 text-xs"
                >
                  {this.state.formError.msg}
                </span>
              </div>
            )}
            {this.state.formError?.target === "main" && (
              <div className="pt-2">
                <Alert
                  alertType={AlertType.DANGER}
                  title={this.state.formError.msg}
                  close={() => this.setState({ formError: null, success: "" })}
                />
              </div>
            )}
            {this.state.success !== "" && (
              <div className="pt-2">
                <Alert
                  alertType={AlertType.SUCCESS}
                  title={this.state.success}
                  close={() => this.setState({ formError: null, success: "" })}
                />
              </div>
            )}
          </div>
        </div>
        {this.state.submittingRequests === false && (
          <div className="bg-primary-100 rounded-lg p-3 pt-2 mb-3">
            <div className="font-bold text-black text-base">
              Location condition
            </div>
            {/* <div className="text-xs font-light mb-2">
              Choose locations to filter cohort participant
            </div> */}
            <div className="grid grid-cols-12 gap-2">
              <div className="col-span-12 md:col-span-6 lg:col-span-4 relative">
                {/* {this.state.openSelectProvince === false && ( */}
                <span className="text-xs">Province</span>
                <div
                  onClick={() =>
                    this.setState({
                      openSelectProvince: !this.state.openSelectProvince,
                      openSelectDistrict: false,
                      openSelectSector: false,
                      openSelectCell: false,
                      openSelectVillage: false,
                      openSelectSchool: false,
                    })
                  }
                  className="px-3 py-2 rounded-md text-sm border border-primary-700 font-bold cursor-pointer bg-white hover:bg-primary-100 animate__animated animate__bounceIn"
                >
                  {this.state.selectedProvince !== null ? (
                    <span>{this.state.selectedProvince.province_name}</span>
                  ) : (
                    <span className="italic font-light">
                      Click to select province
                    </span>
                  )}
                </div>
                {/* )} */}
                {this.state.openSelectProvince === true && (
                  <div className="absolute animate__animated animate__fadeInUp animate__faster pt-1 z-20">
                    <SelectCustom
                      loading={this.state.loading}
                      id={"province_code"}
                      title={"province_name"}
                      close={() => this.setState({ openSelectProvince: false })}
                      data={Provinces}
                      click={(data: {
                        province_code: string;
                        province_name: string;
                      }) => {
                        this.setState({
                          selectedProvince: data,
                          openSelectProvince: false,
                          openSelectDistrict: true,
                          districtResponse: null,
                          sectorResponse: null,
                          selectedDistrict: null,
                          selectedSector: null,
                          selectedCell: null,
                          cellResponse: null,
                          selectedVillage: null,
                          VillageResponse: null,
                          selectedSchool: null,
                          schoolResponse: null,
                        });
                        this.LoadProvinceSummary(data.province_code);
                      }}
                    />
                  </div>
                )}
              </div>
              {this.state.provinceResponse !== null && (
                <div className="col-span-12 md:col-span-6 lg:col-span-4 relative">
                  {/* {this.state.openSelectProvince === false && ( */}
                  <span className="text-xs">District</span>
                  <div
                    onClick={() =>
                      this.setState({
                        openSelectDistrict: !this.state.openSelectDistrict,
                        openSelectProvince: false,
                        openSelectSector: false,
                        openSelectCell: false,
                        openSelectVillage: false,
                        openSelectSchool: false,
                      })
                    }
                    className="px-3 py-2 rounded-md text-sm border border-primary-700 font-bold cursor-pointer bg-white hover:bg-primary-100"
                  >
                    {this.state.selectedDistrict !== null ? (
                      <span>{this.state.selectedDistrict.district_name}</span>
                    ) : (
                      <span className="italic font-light">
                        Click to select district
                      </span>
                    )}
                  </div>
                  {/* )} */}
                  {this.state.openSelectDistrict === true && (
                    <div className="absolute animate__animated animate__fadeInUp animate__faster pt-1 z-20">
                      <SelectCustom
                        loading={this.state.loading}
                        id={"districtcode"}
                        title={"namedistrict"}
                        close={() =>
                          this.setState({ openSelectDistrict: false })
                        }
                        data={this.state.provinceResponse.locations.map(
                          (itm) => ({
                            districtcode: itm.districtcode,
                            namedistrict: itm.namedistrict,
                          })
                        )}
                        click={(data: {
                          districtcode: string;
                          namedistrict: string;
                        }) => {
                          this.setState({
                            selectedDistrict: {
                              district_code: data.districtcode,
                              district_name: data.namedistrict,
                            },
                            openSelectDistrict: false,
                            openSelectProvince: false,
                            openSelectSector: true,
                            sectorResponse: null,
                            selectedSector: null,
                            selectedCell: null,
                            cellResponse: null,
                            selectedVillage: null,
                            VillageResponse: null,
                            selectedSchool: null,
                            schoolResponse: null,
                          });
                          this.LoadDistrictSummary(data.districtcode);
                        }}
                      />
                    </div>
                  )}
                </div>
              )}
              {this.state.districtResponse !== null && (
                <div className="col-span-12 md:col-span-6 lg:col-span-4 relative">
                  {/* {this.state.openSelectProvince === false && ( */}
                  <span className="text-xs">Sector</span>
                  <div
                    onClick={() =>
                      this.setState({
                        openSelectSector: !this.state.openSelectSector,
                        openSelectProvince: false,
                        openSelectDistrict: false,
                        openSelectCell: false,
                        openSelectVillage: false,
                        openSelectSchool: false,
                      })
                    }
                    className="px-3 py-2 rounded-md text-sm border border-primary-700 font-bold cursor-pointer bg-white hover:bg-primary-100"
                  >
                    {this.state.selectedSector !== null ? (
                      <span>{this.state.selectedSector.sector_name}</span>
                    ) : (
                      <span className="italic font-light">
                        Click to select sector
                      </span>
                    )}
                  </div>
                  {/* )} */}
                  {this.state.openSelectSector === true && (
                    <div className="absolute right-0 animate__animated animate__fadeInUp animate__faster pt-1 z-20">
                      <SelectCustom
                        loading={this.state.loading}
                        id={"sectorcode"}
                        title={"namesector"}
                        close={() => this.setState({ openSelectSector: false })}
                        data={this.state.districtResponse.locations.map(
                          (itm) => ({
                            sectorcode: itm.sectorcode,
                            namesector: itm.namesector,
                          })
                        )}
                        click={(data: {
                          sectorcode: string;
                          namesector: string;
                        }) => {
                          this.setState({
                            selectedSector: {
                              sector_code: data.sectorcode,
                              sector_name: data.namesector,
                            },
                            openSelectDistrict: false,
                            openSelectProvince: false,
                            openSelectSector: false,
                            openSelectCell: true,
                            selectedCell: null,
                            cellResponse: null,
                            selectedVillage: null,
                            VillageResponse: null,
                            selectedSchool: null,
                            schoolResponse: null,
                          });
                          this.LoadSectorSummary(data.sectorcode);
                        }}
                      />
                    </div>
                  )}
                </div>
              )}
              {this.state.sectorResponse !== null && (
                <div className="col-span-12 md:col-span-6 lg:col-span-4 relative">
                  {/* {this.state.openSelectProvince === false && ( */}
                  <span className="text-xs">Cell</span>
                  <div
                    onClick={() =>
                      this.setState({
                        openSelectCell: !this.state.openSelectCell,
                        openSelectProvince: false,
                        openSelectDistrict: false,
                        openSelectVillage: false,
                        openSelectSchool: false,
                        openSelectSector: false,
                      })
                    }
                    className="px-3 py-2 rounded-md text-sm border border-primary-700 font-bold cursor-pointer bg-white hover:bg-primary-100"
                  >
                    {this.state.selectedCell !== null ? (
                      <span>{this.state.selectedCell.cell_name}</span>
                    ) : (
                      <span className="italic font-light">
                        Click to select cell
                      </span>
                    )}
                  </div>
                  {/* )} */}
                  {this.state.openSelectCell === true && (
                    <div className="absolute animate__animated animate__fadeInUp animate__faster pt-1 z-20">
                      <SelectCustom
                        loading={this.state.loading}
                        id={"codecell"}
                        title={"nameCell"}
                        close={() => this.setState({ openSelectCell: false })}
                        data={this.state.sectorResponse.locations.map(
                          (itm) => ({
                            codecell: itm.codecell,
                            nameCell: itm.nameCell,
                          })
                        )}
                        click={(data: {
                          codecell: string;
                          nameCell: string;
                        }) => {
                          this.setState({
                            selectedCell: {
                              cell_code: data.codecell,
                              cell_name: data.nameCell,
                            },
                            openSelectDistrict: false,
                            openSelectProvince: false,
                            openSelectSector: false,
                            openSelectCell: false,
                            openSelectVillage: true,
                            selectedVillage: null,
                            VillageResponse: null,
                            selectedSchool: null,
                            schoolResponse: null,
                          });
                          this.LoadCellSummary(data.codecell);
                        }}
                      />
                    </div>
                  )}
                </div>
              )}
              {this.state.cellResponse !== null && (
                <div className="col-span-12 md:col-span-6 lg:col-span-4 relative">
                  {/* {this.state.openSelectProvince === false && ( */}
                  <span className="text-xs">Village</span>
                  <div
                    onClick={() =>
                      this.setState({
                        openSelectVillage: !this.state.openSelectVillage,
                        openSelectProvince: false,
                        openSelectDistrict: false,
                        openSelectCell: false,
                        openSelectSchool: false,
                        openSelectSector: false,
                      })
                    }
                    className="px-3 py-2 rounded-md text-sm border border-primary-700 font-bold cursor-pointer bg-white hover:bg-primary-100"
                  >
                    {this.state.selectedVillage !== null ? (
                      <span>{this.state.selectedVillage.village_name}</span>
                    ) : (
                      <span className="italic font-light">
                        Click to select village
                      </span>
                    )}
                  </div>
                  {/* )} */}
                  {this.state.openSelectVillage === true && (
                    <div className="absolute animate__animated animate__fadeInUp animate__faster pt-1 z-20">
                      <SelectCustom
                        loading={this.state.loading}
                        id={"CodeVillage"}
                        title={"VillageName"}
                        close={() =>
                          this.setState({ openSelectVillage: false })
                        }
                        data={this.state.cellResponse.locations.map((itm) => ({
                          CodeVillage: itm.CodeVillage,
                          VillageName: itm.VillageName,
                        }))}
                        click={(data: {
                          CodeVillage: string;
                          VillageName: string;
                        }) => {
                          this.setState({
                            selectedVillage: {
                              village_code: data.CodeVillage,
                              village_name: data.VillageName,
                            },
                            openSelectDistrict: false,
                            openSelectProvince: false,
                            openSelectSector: false,
                            openSelectCell: false,
                            openSelectSchool: true,
                            openSelectVillage: false,
                            selectedSchool: null,
                            schoolResponse: null,
                          });
                          this.LoadVillageSummary(data.CodeVillage);
                        }}
                      />
                    </div>
                  )}
                </div>
              )}
              {this.state.VillageResponse !== null && (
                <div className="col-span-12 md:col-span-6 lg:col-span-4 relative">
                  {/* {this.state.openSelectProvince === false && ( */}
                  <span className="text-xs">School</span>
                  <div
                    onClick={() =>
                      this.setState({
                        openSelectSchool: !this.state.openSelectSchool,
                        openSelectProvince: false,
                        openSelectDistrict: false,
                        openSelectCell: false,
                        openSelectVillage: false,
                        openSelectSector: false,
                      })
                    }
                    className="px-3 py-2 rounded-md text-sm border border-primary-700 font-bold cursor-pointer bg-white hover:bg-primary-100"
                  >
                    {this.state.selectedSchool !== null ? (
                      <span>{this.state.selectedSchool.school_name}</span>
                    ) : (
                      <span className="italic font-light">
                        Click to select school
                      </span>
                    )}
                  </div>
                  {/* )} */}
                  {this.state.openSelectSchool === true && (
                    <div className="absolute right-0 animate__animated animate__fadeInUp animate__faster pt-1 z-20">
                      <SelectCustom
                        loading={this.state.loading}
                        id={"school_code"}
                        title={"school_name"}
                        close={() => this.setState({ openSelectSchool: false })}
                        data={this.state.VillageResponse.locations.map(
                          (itm) => ({
                            school_code: itm.school_code,
                            school_name: itm.school_name,
                          })
                        )}
                        click={(data: {
                          school_code: string;
                          school_name: string;
                        }) => {
                          this.setState({
                            selectedSchool: {
                              school_code: data.school_code,
                              school_name: data.school_name,
                            },
                            openSelectDistrict: false,
                            openSelectProvince: false,
                            openSelectSector: false,
                            openSelectCell: false,
                            openSelectSchool: false,
                            openSelectVillage: false,
                          });
                          this.LoadSchoolSummary(data.school_code);
                        }}
                      />
                    </div>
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

const mapStateToProps = ({
  auth,
  system,
}: StoreState): {
  auth: Auth;
  system: System;
} => {
  return {
    auth,
    system,
  };
};

export const AssignTrainees = connect(mapStateToProps, {
  FC_GetTotalTeachersByProvince,
  FC_GetTotalTeachersByDistrict,
  FC_GetTotalTeachersBySector,
  FC_GetTotalTeachersByCell,
  FC_GetTotalTeachersByVillage,
  FC_GetTotalTeachersBySchool,
  FC_GetCohortConditions,
  FC_AddCohortConditions,
})(_AssignTrainees);
