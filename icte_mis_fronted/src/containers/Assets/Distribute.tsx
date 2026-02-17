import React, { Component } from "react";
import {
  CategoryInterface,
  DistributeAssetInterface,
  FC_DistributeAssets,
  FC_GetAllCategories,
  FC_GetAllSchools,
  FC_GetCurrentSchoolAssets,
  FC_UpdateServedRequest,
  SchoolAssetsInterface,
  SchoolDataInterface,
  SchoolsInterface,
} from "../../actions";
import { commaFy, search } from "../../utils/functions";
import { NoResultFound } from "../../components/Fragments/NoResultFound";
import { BatchDefinitionInterface } from "./DistributionDashboard";
import { AiFillCheckCircle, AiOutlineClear } from "react-icons/ai";
import { BsCheck2Circle } from "react-icons/bs";
import { IoIosAdd } from "react-icons/io";
import { MdErrorOutline, MdSchool } from "react-icons/md";
import Modal, { Themes, ModalSize } from "../../components/Modal/Modal";
import { TiDelete } from "react-icons/ti";
import { AddSchools } from "./AddSchools";
import { SchoolDistributionInterface } from "./CreateDistribution";
import { FormErrorInterface } from "./definitions";
import Alert, { AlertType } from "../../components/Alert/Alert";
import { CiSquareQuestion } from "react-icons/ci";
import { SelectAssetRequest } from "./SelectAssetRequest";
import { SchoolAssetCountInterface } from "../../actions/assets.action";

export enum RequestStatus {
  WAITING = "Waiting",
  PENDING = "Pending",
  APPROVED = "Approved",
}

interface schoolDistributionProps {
  batchDefinitions: BatchDefinitionInterface[];
  selectedDefinition: BatchDefinitionInterface;
  setSelectedDefinition: (def: BatchDefinitionInterface) => void;
  setBatchDefinitions: (updated: BatchDefinitionInterface[]) => void;
  schoolDistribution: SchoolDistributionInterface[];
  setSchoolDistribution: (updated: SchoolDistributionInterface[]) => void;
  setCurrent: (step: number) => void;
  updateBatchDefinitions: () => void;
  allSchoolAssetCount: SchoolAssetCountInterface[] | null;
  isDonor: boolean;
}
export interface RequestInterface {
  request_date: string;
  school_code: string;
  school_name: string;
  district: string;
  requested_category_id: string;
  used_by: string;
  qty: number;
  status: RequestStatus;
}

interface schoolDistributionState {
  searchData: string;
  loading: boolean;
  openSelectSchool: boolean;
  openSelectRequest: boolean;
  selectedDistrict: { district_code: string; district_name: string } | null;
  openSelectDistrict: boolean;
  selectedSector: { sector_code: string; sector_name: string } | null;
  openSelectSector: boolean;
  selectedRequest: RequestInterface | null;
  requests: RequestInterface[];
  openRequest: boolean;
  selectedCategoryId: CategoryInterface | null;
  categories: CategoryInterface[] | null;
  error: string;
  loadingSchoolData: boolean;
  values: valuesInterface[];
  allSchools: SchoolsInterface[];
  selectedSchools: SchoolsInterface[];
  formError: FormErrorInterface | null;
  success: string;
}

export interface valuesInterface {
  school_code: number;
  school_current_assets: number;
  new_assets: number;
  total_assets: number;
}

export class SchoolDistribution extends Component<
  schoolDistributionProps,
  schoolDistributionState
> {
  constructor(props: schoolDistributionProps) {
    super(props);
    this.state = {
      searchData: "",
      loading: true,
      openSelectSchool: false,
      openSelectRequest: false,
      selectedDistrict: null,
      openSelectDistrict: false,
      selectedSector: null,
      openSelectSector: false,
      selectedRequest: null,
      requests: [],
      openRequest: false,
      selectedCategoryId: null,
      categories: null,
      error: "",
      loadingSchoolData: false,
      allSchools: [],
      values: [],
      selectedSchools: [],
      formError: null,
      success: "",
    };
  }

  getAllSchools = () => {
    FC_GetAllSchools((loading, res) => {
      this.setState({ loadingSchoolData: loading });
      if (res?.type === "SUCCESS") {
        this.setState({
          allSchools: res.data,
        });
      } else {
        return;
      }
    });
  };

  filteredData = () => {
    if (this.state.requests === null) {
      return [];
    }
    return search(
      this.state.requests.filter(
        (itm) =>
          this.state.selectedCategoryId === null ||
          this.state.selectedCategoryId.assets_categories_id.toString() ===
            itm.requested_category_id.toString()
      ),
      this.state.searchData
    ) as RequestInterface[];
  };

  getSelectedSchools() {
    return (
      this.props.schoolDistribution.find(
        (distribution) =>
          distribution.definition_id ===
          this.props.selectedDefinition.definition_id
      )?.selectedSchools || []
    );
  }

  componentDidMount(): void {
    this.getCurrentAssets();
    this.getCategories();
    if (this.state.allSchools.length === 0) {
      this.getAllSchools();
    }
    if (!this.props.selectedDefinition) {
      this.props.setSelectedDefinition(this.props.batchDefinitions[0]);
    }
  }

  getCategories = () => {
    this.setState({ loading: true });
    FC_GetAllCategories(
      (
        loading: boolean,
        res: {
          data: CategoryInterface[];
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ categories: res.data, loading: false, error: "" });
          if (res.data.length > 0) {
            this.setState({
              selectedCategoryId: res.data[0],
            });
          }
        }
        if (res?.type === "ERROR") {
          this.setState({ error: res.msg, loading: false, categories: [] });
        }
      }
    );
  };

  getAssetCategories = (): CategoryInterface[] => {
    if (this.state.requests === null || this.state.categories === null) {
      return [];
    }
    var categories: { id: string; name: string }[] = [];
    for (const item of this.state.requests) {
      if (
        categories.find((itm) => itm.id === item.requested_category_id) ===
        undefined
      ) {
        categories = [
          ...categories,
          { id: item.requested_category_id, name: item.requested_category_id },
        ];
      }
    }
    return this.state.categories.filter(
      (itm) =>
        categories.find(
          (test) => test.id.toString() === itm.assets_categories_id.toString()
        ) !== undefined
    );
  };

  getCategoryCount = (category_id: string) => {
    if (this.state.requests === null) {
      return 0;
    }

    return this.state.requests.filter(
      (itm) => itm.requested_category_id === category_id
    ).length;
  };

  getCurrentAssets = () => {
    if (!this.props.selectedDefinition) return;

    const selectedSchool: SchoolDataInterface[] =
      this.getSelectedSchools().map((itm) => ({
        school_code: itm.school_code + "",
        level_code: itm.level_code || "1",
        assets_categories_id:
          this.props.selectedDefinition?.selectedCategory
            ?.assets_categories_id + "" || "",
        assets_sub_categories_id:
          this.props.selectedDefinition?.selectedSubCategory?.id || "",
        brand_id: this.props.selectedDefinition?.selectedBrand?.id || "",
      })) || [];

    const data = {
      schools: selectedSchool,
    };

    FC_GetCurrentSchoolAssets(data, (loading, res) => {
      this.setState({ loadingSchoolData: loading });
      if (res?.type === "SUCCESS") {
        const updatedDistribution = this.props.schoolDistribution.map(
          (distribution) => {
            const updatedSchools = distribution.selectedSchools.map(
              (selectedSchool) => {
                const currentAsset = res.data?.find(
                  (asset) =>
                    asset.school_code === selectedSchool.school_code.toString()
                );
                if (currentAsset) {
                  return {
                    ...selectedSchool,
                    current_assets: currentAsset.school_current_assets,
                  };
                }
                return selectedSchool;
              }
            );
            return { ...distribution, selectedSchools: updatedSchools };
          }
        );

        this.props.setSchoolDistribution(updatedDistribution);
      } else {
        return;
      }
    });
  };

  updateValues = (code: string, value: number) => {
    if (!this.props.selectedDefinition) return;

    this.setState({ formError: null });

    const updated = this.getSelectedSchools().map((school) => {
      if (school.school_code.toString() === code) {
        return { ...school, assets_number_limit: value };
      } else {
        return school;
      }
    });

    this.updateSchoolDistribution(updated);
  };

  getSchoolDistribution = (): SchoolDistributionInterface | null => {
    return (
      this.props.schoolDistribution.find((distribution) => {
        return (
          distribution.definition_id ===
          this.props.selectedDefinition?.definition_id
        );
      }) || null
    );
  };

  updateRequest = () => {
    const requests_ids = this.getSelectedSchools()
      .map((school) => school.request_id || "")
      .filter((ids) => ids !== "");

    if (requests_ids.length === 0) return;

    const data = {
      assets_request_ids: requests_ids,
      confirm_status: "SERVED",
    };
    FC_UpdateServedRequest(data, (loading, res) => {
      this.setState({ loadingSchoolData: loading });
      if (res?.type === "SUCCESS") {
        return;
      }
      if (res?.type === "ERROR") {
        this.setState({
          loading: false,
          error: "Failed to distribute assets",
          success: "",
        });
        return null;
      }

      setTimeout(() => {
        this.setState({
          success: "",
          error: "",
        });
      }, 3000);
    });
  };

  getCurrentAsset = (schoolCode: string): number => {
    if (!this.props.selectedDefinition) return 0;

    return (
      (this.props.allSchoolAssetCount ?? []).find(
        (school) =>
          school.assets_categories_id.toString() ===
            this.props.selectedDefinition?.selectedCategory?.assets_categories_id.toString() &&
          school.school_code.toString() === schoolCode.toString()
      )?.count || 0
    );
  };

  distributeAssets = () => {
    if (!this.props.selectedDefinition) return;

    if (
      !this.getSelectedSchools().every(
        (school) => school.assets_number_limit && school.assets_number_limit > 0
      )
    ) {
      this.setState({
        formError: {
          target: "Please remove schools with no assigned assets.",
          msg: "Please remove schools with no assigned assets.",
        },
      });
      return;
    }

    this.setState({ formError: null });

    const selectedSchool: SchoolAssetsInterface[] =
      this.getSelectedSchools().map((itm) => ({
        batch_id: this.props.selectedDefinition?.batch_id || "",
        level_code: itm.level_code || "1",
        school_code: itm.school_code + "" || "",
        batch_details_id: this.props.selectedDefinition?.definition_id || "",
        assets_number_limit: itm.assets_number_limit || 0,
      })) || [];

    const data: DistributeAssetInterface = {
      school_distribution: selectedSchool,
    };

    FC_DistributeAssets(data, (loading, res) => {
      this.setState({ loadingSchoolData: loading });
      if (res?.type === "SUCCESS") {
        if (!this.props.selectedDefinition) {
          return;
        }

        const updatedDistribution = this.props.schoolDistribution.map(
          (distribution) => {
            if (
              distribution.definition_id ===
              this.props.selectedDefinition?.definition_id
            ) {
              return { ...distribution, distributed: true };
            } else {
              return distribution;
            }
          }
        );

        this.props.setSchoolDistribution(updatedDistribution);

        this.props.setSelectedDefinition({
          ...this.props.selectedDefinition,
          bookedAssets: this.state.values.reduce(
            (total, itm) => total + Number(itm.new_assets),
            0
          ),
        });

        this.setState({
          loading: false,
          error: "",
          success: "Asset distributed successfully!",
        });

        this.updateRequest();

        const updatedBatchDefinition = this.props.batchDefinitions.map(
          (def) => {
            if (
              def.definition_id === this.props.selectedDefinition?.definition_id
            ) {
              return {
                ...this.props.selectedDefinition,
                bookedAssets: this.state.values.reduce(
                  (total, itm) => total + Number(itm.new_assets),
                  0
                ),
              };
            } else {
              return def;
            }
          }
        );

        this.props.setBatchDefinitions(updatedBatchDefinition);

        const allMeetLimit = this.props.batchDefinitions.every((definition) => {
          return definition.bookedAssets === definition.distributionLimit;
        });

        if (allMeetLimit) {
          this.props.setCurrent(3);
        }
      }
      if (res?.type === "ERROR") {
        this.setState({
          loading: false,
          error: "Failed to distribute assets",
          success: "",
        });
        return null;
      }

      setTimeout(() => {
        this.setState({
          success: "",
          error: "",
        });
      }, 3000);
    });
  };

  getBookedAssets(
    definition_id: string = this.props.selectedDefinition.definition_id
  ) {
    const distribution = this.props.schoolDistribution.find(
      (distribution) => distribution.definition_id === definition_id
    );

    if (distribution) {
      return distribution.selectedSchools.reduce(
        (total, school) => total + (Number(school.assets_number_limit) || 0),
        0
      );
    } else {
      return 0;
    }
  }

  handleDeselect(school: SchoolsInterface) {
    const updatedSchools = this.getSelectedSchools().filter(
      (sch) => sch !== school
    );
    this.updateSchoolDistribution(updatedSchools);
  }

  updateSchoolDistribution(updatedSchools: SchoolsInterface[]) {
    const updatedDistribution = this.props.schoolDistribution.map(
      (distribution) => {
        if (
          distribution.definition_id ===
          this.props.selectedDefinition?.definition_id
        ) {
          return { ...distribution, selectedSchools: updatedSchools };
        } else {
          return distribution;
        }
      }
    );

    this.props.setSchoolDistribution(updatedDistribution);
  }

  render() {
    if (!this.props.selectedDefinition) {
      return (
        <div className="w-full h-full p-12 gap-6 flex flex-row items-center justify-center animate__animated animate__fadeInRight animate__faster">
          <div className="bg-white h-80 gap-4 flex flex-col w-full rounded-lg items-center justify-center text-center p-4">
            <MdErrorOutline size={60} className="text-accent-950" />
            <span className="font-bold text-xl">Please select definitionn</span>
            <span
              onClick={() => {
                this.props.setCurrent(1);
              }}
              className="text-base bg-accent-950 text-white flex flex-row items-center justify-center hover:bg-accent-950 px-8 py-2 rounded-xl"
            >
              Select definition
            </span>
          </div>
        </div>
      );
    }
    return (
      <div className="grid grid-cols-12 gap-2 w-full">
        <div className="col-span-12 md:col-span-3  mt-2 bg-white rounded-md p-3 w-full">
          <div className="font-bold border-b pb-3 mb-3">Definitions</div>
          {this.props.batchDefinitions.map((item, i) => (
            <div
              key={i + 1}
              className={`flex flex-row items-center justify-between gap-2 mb-2 h-min  text-base cursor-pointer ${
                item === this.props.selectedDefinition
                  ? "font-semibold border bg-accent-500"
                  : " text-black font-mediume animate__animated animate__bounceIn animate__faster hover:bg-accent-200 hover:text-accent-900  bg-gray-100"
              } p-2 rounded-md hover:rounded-full pl-3`}
              onClick={() => this.props.setSelectedDefinition(item)}
            >
              <div className="flex flex-col items-start gap-1 p-2">
                <span>{item.selectedCategory?.assets_categories_name}</span>
                <span>{item.selectedSubCategory?.name}</span>
                <span>{item.selectedBrand?.name}</span>
              </div>
              {this.getBookedAssets(item.definition_id) ===
              item.distributionLimit ? (
                <AiFillCheckCircle size={34} className="text-accent-800" />
              ) : (
                <div
                  className={`${"bg-white text-black border border-accent-800"} px-2 rounded-full`}
                >
                  {commaFy(item.distributionLimit || 0)}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="col-span-12 md:col-span-9 mt-2 bg-white rounded-md p-3 pt-2 w-full">
          <div className="flex flex-col w-full  gap-4 animate__animated animate__fadeInRight animate__faster">
            <div className="flex flex-col bg-primary-100 rounded-lg p-4">
              <h2 className="font-bold">Distribute assets on schools</h2>
              <div className="relative">
                <div className="rounded-lg flex flex-row items-center justify-between gap-4 w-full bg-white shadow-sm">
                  <ul
                    className={`gap-4 justify-between flex flex-row items-center cursor-pointer rounded-lg p-2`}
                  >
                    <li className="truncate w-max text-base text-black">
                      {
                        this.props.selectedDefinition?.selectedCategory
                          ?.assets_categories_name
                      }
                    </li>
                    <li className="truncate w-max text-base text-black">
                      {this.props.selectedDefinition?.selectedSubCategory?.name}
                    </li>
                    <li className="truncate w-max text-base text-black">
                      {this.props.selectedDefinition?.selectedBrand?.name}
                    </li>
                  </ul>
                  <div className="flex flex-row items-center gap-4">
                    <span className="font-bold truncate w-max text-base text-white bg-primary-700 py-1 px-4 rounded-lg">
                      {this.getBookedAssets()} of{" "}
                      {this.props.selectedDefinition?.distributionLimit}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {this.state.formError !== null && (
              <div className="px-1 py-3">
                <Alert
                  alertType={AlertType.DANGER}
                  title={this.state.formError.target}
                  close={() => this.setState({ formError: null })}
                />
              </div>
            )}

            {this.state.error !== "" && (
              <div className="pt-2">
                <Alert
                  alertType={AlertType.DANGER}
                  title={this.state.error}
                  close={() => this.setState({ error: "", success: "" })}
                  timeOut={8000}
                />
              </div>
            )}
            {this.state.success !== "" && (
              <div className="pt-2">
                <Alert
                  alertType={AlertType.SUCCESS}
                  title={this.state.success}
                  close={() => this.setState({ error: "", success: "" })}
                  timeOut={8000}
                />
              </div>
            )}
            {this.getSelectedSchools()?.length > 0 ? (
              <>
                <div className="flex flex-row justify-between w-full items-end">
                  <span className="text-lg font-bold">Schools</span>
                  {this.props.selectedDefinition?.bookedAssets !==
                    this.props.selectedDefinition?.distributionLimit && (
                    <span className="flex flex-row gap-3">
                      {this.getSchoolDistribution()?.distributed !== true &&
                        !this.getSelectedSchools().some(
                          (itm) => itm.assets_booked
                        ) && (
                          <div className="flex gap-2">
                            <span className="bg-white border-primary-700 border-2 h-10 flex flex-row items-center gap-2 justify-center rounded-lg px-2 shadow-sm hover:bg-primary-800 hover:text-white cursor-pointer">
                              <IoIosAdd size={20} />
                              <span
                                onClick={() => {
                                  this.setState({ openSelectSchool: true });
                                }}
                                className="text-sm font-bold"
                              >
                                Add schools
                              </span>
                            </span>
                            <span className="bg-white border-primary-700 border-2 h-10 flex flex-row items-center gap-2 justify-center rounded-lg px-2 shadow-sm hover:bg-primary-800 hover:text-white cursor-pointer">
                              <IoIosAdd size={20} />
                              <span
                                onClick={() => {
                                  this.setState({ openSelectRequest: true });
                                }}
                                className="text-sm font-bold"
                              >
                                Asset Requests
                              </span>
                            </span>
                          </div>
                        )}
                    </span>
                  )}
                </div>
                <div className="w-full text-md text-left rounded-lg">
                  <ul className="text-sm bg-gray-200 flex flex-row w-full items-center">
                    <li className="p-2 border w-2/6 truncate">School name</li>
                    <li className="p-2 border w-1/6 truncate">level</li>
                    {this.props.allSchoolAssetCount !== null && (
                      <li className="p-2 border w-1/6 truncate">
                        Current Assets
                      </li>
                    )}
                    {this.props.isDonor === false ? (
                      <>
                        <li className="p-2 border w-1/6 truncate">
                          Requested Assets
                        </li>
                        <li className="p-2 border w-1/6 truncate">New Asset</li>
                        <li className="p-2 border w-1/6 truncate">
                          Total Assets
                        </li>
                        {this.getSchoolDistribution()?.distributed !== true &&
                          !this.getSelectedSchools().some(
                            (itm) => itm.assets_booked
                          ) && (
                            <li className="p-2 border w-1/12 truncate">
                              Remove
                            </li>
                          )}
                      </>
                    ) : (
                      <li className="p-2 border w-1/6 truncate">
                        Assign Assets
                      </li>
                    )}
                  </ul>

                  <ul className="text-xs overflow-y-auto h-80 flex flex-col w-full items-center">
                    {this.getSelectedSchools().map((school) => {
                      const current_asset = this.getCurrentAsset(
                        school.school_code
                      );
                      return (
                        <li
                          key={school.school_code}
                          title="Click to view"
                          className={`border cursor-pointer  bg-gray-50 flex flex-row w-full items-center`}
                        >
                          <span className="p-3 text-base gap-4 truncate w-2/6 text-left flex flex-row items-center">
                            <MdSchool
                              size={28}
                              className="font-thin cursor-pointer text-primary-700"
                            />
                            {school.school_name}
                          </span>
                          <span className="p-1 text-base truncate w-1/6 text-left">
                            Secondary
                          </span>
                          {this.props.allSchoolAssetCount !== null && (
                            <span className="p-1 border text-base truncate w-1/6 text-left">
                              {this.state.loadingSchoolData ? (
                                <div className="animate-pulse text-base">
                                  ...
                                </div>
                              ) : (
                                <input
                                  value={current_asset}
                                  className="p-2 w-full h-full"
                                  disabled
                                />
                              )}
                            </span>
                          )}

                          {this.props.isDonor === false && (
                            <span className="p-1 border text-base truncate w-1/6 text-left">
                              {this.state.loadingSchoolData ? (
                                <div className="animate-pulse text-base">
                                  ...
                                </div>
                              ) : (
                                <input
                                  value={Number(school.requested_assets || "0")}
                                  className="p-2 w-full h-full"
                                  disabled
                                />
                              )}
                            </span>
                          )}
                          <span className="p-1  text-base truncate w-1/6 text-left">
                            {this.state.loadingSchoolData ? (
                              <div className="animate-pulse text-base">...</div>
                            ) : (
                              <input
                                value={Number(
                                  school.assets_number_limit || "0"
                                )}
                                className="p-2 w-full h-full"
                                type="number"
                                min={0}
                                disabled={
                                  school.assets_booked ||
                                  this.getSchoolDistribution()?.distributed ===
                                    true
                                }
                                onClick={(e) => {
                                  if (e.target instanceof HTMLInputElement) {
                                    e.target.select();
                                  }
                                }}
                                onChange={(e) => {
                                  this.updateValues(
                                    school.school_code + "",
                                    Number(e.target.value)
                                  );
                                }}
                              />
                            )}
                          </span>
                          {this.props.isDonor === false && (
                            <span className="p-1 border text-base truncate w-1/6 text-left">
                              {this.state.loadingSchoolData ? (
                                <div className="animate-pulse text-base">
                                  ...
                                </div>
                              ) : (
                                <input
                                  value={
                                    Number(current_asset) +
                                    Number(school.assets_number_limit || 0)
                                  }
                                  className="p-2 w-full h-full"
                                  disabled
                                />
                              )}
                            </span>
                          )}
                          {this.getSchoolDistribution()?.distributed !== true &&
                            school.assets_booked !== true && (
                              <span className="p-3 text-base gap-4 truncate w-1/12 text-left flex flex-row items-center">
                                <button
                                  type="button"
                                  className="rounded-full hover:text-yellow-800 text-yellow-600 cursor-pointer truncate mx-auto"
                                  onClick={() => this.handleDeselect(school)}
                                >
                                  <TiDelete size={32} />
                                </button>
                              </span>
                            )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </>
            ) : (
              <NoResultFound
                title="No school selected!"
                description=""
                button={
                  <div className="flex gap-2 p-4 bg-gray-50 w-full rounded-md mt-6">
                    <div
                      onClick={() => this.setState({ openSelectSchool: true })}
                      className="bg-primary-700 text-white w-48 rounded-md cursor-pointer hover:bg-primary-800 flex flex-row items-center justify-center gap-2 px-4 py-3 font-bold"
                    >
                      <div>
                        <MdSchool
                          size={28}
                          className="font-thin cursor-pointer"
                        />
                      </div>
                      <span>Select schools</span>
                    </div>
                    <div
                      onClick={() => this.setState({ openSelectRequest: true })}
                      className="bg-primary-700 text-white rounded-md w-48 cursor-pointer hover:bg-primary-800 flex flex-row items-center justify-center gap-2 px-4 py-3 font-bold"
                    >
                      <div>
                        <CiSquareQuestion
                          size={28}
                          className="font-thin cursor-pointer"
                        />
                      </div>
                      <span>Asset Request</span>
                    </div>
                  </div>
                }
              />
            )}

            {this.getSchoolDistribution()?.distributed !== true &&
              !this.getSelectedSchools().some((itm) => itm.assets_booked) &&
              !this.getSelectedSchools().some((itm) => itm.assets_booked) &&
              this.getSelectedSchools().length > 0 && (
                <div className="flex flex-row items-center self-end gap-4 w-max">
                  <button
                    onClick={(e) => {
                      this.setState({ values: [] });
                    }}
                    className="w-50 bg-gray-200 text-black px-4 py-3 rounded-md text-sm flex flex-row items-center justify-center gap-2 hover:bg-gray-300 cursor-pointer"
                  >
                    <AiOutlineClear size={20} />
                    <span>Clear form</span>
                  </button>

                  <button
                    onClick={() => this.distributeAssets()}
                    className={` ${
                      this.getSelectedSchools().every(
                        (school) =>
                          school.assets_number_limit &&
                          school.assets_number_limit > 0
                      ) &&
                      this.props.selectedDefinition.distributionLimit ===
                        this.getBookedAssets()
                        ? "bg-primary-700 hover:bg-primary-800"
                        : "bg-primary-400"
                    } text-white px-4 py-3 rounded-md text-sm flex flex-row items-center justify-center gap-2  cursor-pointer `}
                  >
                    {this.getSelectedSchools().every(
                      (school) =>
                        school.assets_number_limit &&
                        school.assets_number_limit > 0 &&
                        this.props.selectedDefinition.distributionLimit !==
                          this.getBookedAssets()
                    ) &&
                      this.props.selectedDefinition.distributionLimit ===
                        this.getBookedAssets() && <BsCheck2Circle size={24} />}

                    <span>Distribute</span>
                  </button>
                </div>
              )}
          </div>
        </div>
        {this.state.openSelectSchool && (
          <Modal
            backDrop={true}
            theme={Themes.default}
            close={() => this.setState({ openSelectSchool: false })}
            backDropClose={true}
            widthSizeClass={ModalSize.extraExtraLarge}
            displayClose={false}
            padding={{
              title: undefined,
              body: undefined,
              footer: undefined,
            }}
          >
            <AddSchools
              selectedDefinition={this.props.selectedDefinition}
              setSelectedDefinition={(value: BatchDefinitionInterface) =>
                this.props.setSelectedDefinition(value)
              }
              setAddSchoolsWin={() =>
                this.setState({ openSelectSchool: false })
              }
              allSchools={this.state.allSchools}
              setAllSchools={(schools: SchoolsInterface[]) =>
                this.setState({ allSchools: schools })
              }
              batchDefinitions={this.props.batchDefinitions}
              setValues={(values: valuesInterface[]) =>
                this.setState({ values })
              }
              setBatchDefinitions={(definitions: BatchDefinitionInterface[]) =>
                this.props.setBatchDefinitions(definitions)
              }
              schoolDistribution={this.props.schoolDistribution}
              setSchoolDistribution={(updated: SchoolDistributionInterface[]) =>
                this.props.setSchoolDistribution(updated)
              }
            />
          </Modal>
        )}

        {this.state.openSelectRequest && (
          <Modal
            backDrop={true}
            theme={Themes.default}
            close={() => this.setState({ openSelectRequest: false })}
            backDropClose={true}
            widthSizeClass={ModalSize.extraExtraLarge}
            displayClose={false}
            padding={{
              title: undefined,
              body: undefined,
              footer: undefined,
            }}
          >
            <SelectAssetRequest
              selectedDefinition={this.props.selectedDefinition}
              setSelectedDefinition={(value: BatchDefinitionInterface) =>
                this.props.setSelectedDefinition(value)
              }
              setAddSchoolsWin={() =>
                this.setState({ openSelectRequest: false })
              }
              allSchools={this.state.allSchools}
              setAllSchools={(schools: SchoolsInterface[]) =>
                this.setState({ allSchools: schools })
              }
              batchDefinitions={this.props.batchDefinitions}
              setValues={(values: valuesInterface[]) =>
                this.setState({ values })
              }
              setBatchDefinitions={(definitions: BatchDefinitionInterface[]) =>
                this.props.setBatchDefinitions(definitions)
              }
              schoolDistribution={this.props.schoolDistribution}
              setSchoolDistribution={(updated: SchoolDistributionInterface[]) =>
                this.props.setSchoolDistribution(updated)
              }
              handleDeselect={(school: SchoolsInterface) =>
                this.handleDeselect(school)
              }
            />
          </Modal>
        )}
      </div>
    );
  }
}