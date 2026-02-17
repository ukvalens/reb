import React, { Component } from "react";
import {
  BatchStatus,
  DistrictLocationItem,
  FC_GetAllSchools,
  FC_GetLocationsDetails,
  LocationAPI,
  SchoolsInterface,
} from "../../actions";
import { MdAdd, MdCheckBoxOutlineBlank, MdOutlineSchool } from "react-icons/md";
import { valuesInterface } from "./Distribute";
import { BatchDefinitionInterface } from "./DistributionDashboard";
import { ImCheckboxChecked } from "react-icons/im";
import BackButton from "../../components/Fragments/BackButton";
import SearchInput from "../../components/Fragments/SearchInput";
import { NoResultFound } from "../../components/Fragments/NoResultFound";
import { SchoolDistributionInterface } from "./CreateDistribution";
import SelectCustom from "../../components/SelectCustom/SelectCustom";
import { FaAngleDown } from "react-icons/fa";

interface AddSchoolsProps {
  selectedDefinition: BatchDefinitionInterface | null;
  setSelectedDefinition: (selected: BatchDefinitionInterface) => void;
  setAddSchoolsWin: () => void;
  allSchools: SchoolsInterface[];
  setAllSchools: (schools: SchoolsInterface[]) => void;
  batchDefinitions: BatchDefinitionInterface[];
  setBatchDefinitions: (definitions: BatchDefinitionInterface[]) => void;
  setValues: (values: valuesInterface[]) => void;
  schoolDistribution: SchoolDistributionInterface[];
  setSchoolDistribution: (updated: SchoolDistributionInterface[]) => void;
}

interface AddSchoolsState {
  loading: boolean;
  selectedStatus: string;
  searchSchool: string;
  selectedSchools: SchoolsInterface[];
  searchDistrict: boolean;
  districts: DistrictLocationItem[] | undefined;
  selectedDistrict: { name: string; id: string } | null;
}

export interface BatchStatuses {
  Caption: string;
  Key: BatchStatus;
}

export class AddSchools extends Component<AddSchoolsProps, AddSchoolsState> {
  constructor(props: AddSchoolsProps) {
    super(props);
    this.state = {
      loading: true,
      selectedStatus: "ALL",
      searchSchool: "",
      selectedSchools: [],
      searchDistrict: false,
      districts: undefined,
      selectedDistrict: null,
    };
  }

  getSelectedSchools() {
    return (
      this.props.schoolDistribution.find(
        (distribution) =>
          distribution.definition_id ===
          this.props.selectedDefinition?.definition_id
      )?.selectedSchools || []
    );
  }

  getAllSchools = () => {
    FC_GetAllSchools((loading, res) => {
      this.setState({ loading });
      if (res?.type === "SUCCESS") {
        this.props.setAllSchools(res.data);
      } else {
        return;
      }
    });
  };

  selectedSchoolCodes() {
    return this.getSelectedSchools().map((school: SchoolsInterface) =>
      school.school_code.toString()
    );
  }

  filteredData = () => {
    const query = this.state.searchSchool.trim().toLowerCase();

    if (query === "") {
      return (
        this.props.allSchools.filter(
          (school) =>
            school.school_code.toString().slice(0, 2) ===
              this.state.selectedDistrict?.id &&
            !this.selectedSchoolCodes().includes(
              (school.school_code as any).toString()
            )
        ) || []
      );
    } else {
      const filteredSchools = this.props.allSchools.filter((school) =>
        Object.values(school).some(
          (value) =>
            String(value).toLowerCase().includes(query) &&
            school.school_code.toString().slice(0, 2) ===
              this.state.selectedDistrict?.id &&
            !this.selectedSchoolCodes().includes(
              (school.school_code as any).toString()
            )
        )
      );

      return filteredSchools;
    }
  };

  AddSchoolsDefinition = () => {
    const updatedDefinition = this.props.batchDefinitions.map((itm) => {
      if (itm.definition_id === this.props.selectedDefinition?.definition_id) {
        const updatedDef: BatchDefinitionInterface = {
          ...this.props.selectedDefinition,
          schools: this.state.selectedSchools,
        };
        this.props.setSelectedDefinition(updatedDef);
        return updatedDef;
      } else {
        return itm;
      }
    });

    this.props.setBatchDefinitions(updatedDefinition);
  };

  componentDidMount(): void {
    if (this.props.allSchools.length === 0) {
      this.getAllSchools();
    }
    this.setState({
      selectedSchools: this.getSelectedSchools() || [],
      selectedDistrict: { id: "11", name: "Nyarugenge" },
    });
  }

  handleLocationDetails = (
    loading: boolean,
    res: {
      data: LocationAPI | null;
      type: "Error" | "Success";
      msg: string;
    } | null
  ): void => {
    if (loading) {
      console.log("Loading...");
    } else {
      if (res && res.type === "Success") {
        this.setState({ districts: res.data?.districts });
      } else if (res && res.type === "Error") {
        console.error("Error:", res.msg);
      }
    }
  };

  handleSelect(school: SchoolsInterface) {
    const selectedSchoolCodes = this.selectedSchoolCodes();
    if (selectedSchoolCodes.includes(school.school_code.toString())) {
      const updatedSchools = this.getSelectedSchools().filter(
        (sch) => sch !== school
      );
      this.updateSchoolDistribution(updatedSchools);
    } else {
      const updatedSchools = [...this.getSelectedSchools(), school];
      this.updateSchoolDistribution(updatedSchools);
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
    return (
      <div className="pt-2 animate__animated animate__fadeInRight animate__faster w-full">
        <div className="bg-white rounded-xl w-full">
          <div className="flex flex-row items-center gap-2 border-b pb-3 px-3 pt-2">
            <BackButton
              title="Back"
              onClick={() => this.props.setAddSchoolsWin()}
              className="bg-primary-50 hover:bg-primary-100 text-primary-800 text-sm rounded-lg"
            />
            <div>
              <MdOutlineSchool className="text-2xl text-primary-700" />
            </div>
            <div className="text-lg font-bold">Select Schools</div>
          </div>

          <div className="flex flex-col p-4 gap-4">
            <div className="flex flex-col bg-primary-100 rounded-lg p-4">
              <h2 className="font-bold">selected definition</h2>
              <div className="rounded-lg flex flex-row items-center justify-between gap-4 w-full p-2 relative bg-white shadow-sm">
                <ul
                  className={`gap-4 justify-between flex flex-row items-center cursor-pointer rounded-lg`}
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
                <span className="font-bold truncate w-max text-base text-white bg-primary-700 py-1 px-4 rounded-lg">
                  0 of {this.props.selectedDefinition?.distributionLimit}
                </span>
              </div>
            </div>
            <div className="flex flex-row h-96 gap-4 w-full">
              <div className="flex flex-col border bg-white border-primary-400 shadow-sm w-1/2 p-2 h-full rounded-xl relative">
                <div className="flex w-full gap-2">
                  <div className="w-2/3">
                    <SearchInput
                      searchData={this.state.searchSchool}
                      onChange={(value: string) => {
                        this.setState({ searchSchool: value });
                      }}
                    />
                  </div>
                  <div className="w-1/3 flex-1 flex flex-col h-full p-0">
                    <span
                      onClick={() => {
                        FC_GetLocationsDetails(this.handleLocationDetails);
                        this.setState({ searchDistrict: true });
                      }}
                      className="border-2 border-primary-700 cursor-pointer hover:bg-primary-100 bg-white rounded-md px-3 py-1.5 w-full text-sm relative"
                    >
                      {this.state.selectedDistrict === null
                        ? "Select District"
                        : this.state.selectedDistrict.name}
                      <FaAngleDown
                        size={24}
                        className="absolute right-2 top-1 text-primary-700"
                      />
                    </span>

                    {this.state.searchDistrict && (
                      <div className="absolute z-10 right-3 top-3 h-44 animate__animated animate__fadeIn animate__faster">
                        <SelectCustom
                          loading={false}
                          id={"id"}
                          title={"name"}
                          close={() => this.setState({ searchDistrict: false })}
                          data={
                            this.state.districts?.map((itm) => ({
                              name: itm.district_name,
                              id: itm.district_code,
                            })) || []
                          }
                          click={(itm: any) => {
                            this.setState({
                              searchDistrict: false,
                              selectedDistrict: itm,
                            });
                          }}
                          height={48}
                        />
                      </div>
                    )}
                  </div>
                </div>
                {this.filteredData().length === 0 ? (
                  <NoResultFound
                    title="No schools available"
                    description="No schools available"
                  />
                ) : (
                  <ul className="mt-2 flex flex-col gap-2 overflow-y-auto">
                    {this.filteredData().map((school, index) => (
                      <li
                        key={index}
                        onClick={() => {
                          this.handleSelect(school);
                        }}
                        className="flex flex-row items-center gap-2 py-1 px-2 border border-gray-100 bg-white cursor-pointer shadow-sm rounded-lg"
                      >
                        {this.getSelectedSchools().includes(school) ? (
                          <ImCheckboxChecked
                            size={28}
                            className="animate__animated animate__bounceIn animate__faster font-thin cursor-pointer text-primary-700"
                          />
                        ) : (
                          <MdCheckBoxOutlineBlank
                            size={28}
                            className="font-thin cursor-pointer"
                          />
                        )}

                        <div className="flex flex-col items-start gap-1">
                          <span className="text-black text-sm">
                            {school.school_name}
                          </span>
                          <span className="text-xs text-primary-800">
                            {school.school_category}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="flex flex-col border p-2 border-primary-400 bg-primary-50 w-1/2 h-full rounded-xl">
                <div className="flex flex-row items-center justify-between p-2">
                  <h3 className="font-bold">Selected Schools</h3>
                  <span className="flex flex-col items-center">
                    <span className="text-xs">Total selected</span>
                    <span className="text-lg font-bold">
                      {this.getSelectedSchools().length}
                    </span>
                  </span>
                </div>
                <ul className="mt-2 flex flex-col gap-2 overflow-y-auto">
                  {this.getSelectedSchools().length > 0 &&
                    this.getSelectedSchools().map((school, index) => (
                      <li
                        key={index}
                        onClick={() => {
                          this.handleDeselect(school);
                        }}
                        className="animate__animated animate__fadeIn animate__faster  flex flex-row items-center gap-2 py-1 px-2 border border-gray-200 bg-white shadow-sm cursor-pointer rounded-lg"
                      >
                        <ImCheckboxChecked
                          size={28}
                          className="font-thin cursor-pointer text-primary-700"
                        />
                        <div className="flex flex-col items-start gap-1">
                          <span className="text-black text-sm">
                            {school.school_name}
                          </span>
                          <span className="text-xs text-primary-800">
                            {school.school_category}
                          </span>
                        </div>
                      </li>
                    ))}
                </ul>
              </div>
            </div>
            <div
              onClick={() => {
                this.props.setAddSchoolsWin();
                this.AddSchoolsDefinition();
              }}
              className="h-14 w-full bg-primary-700 items-center text-white flex flex-row justify-center rounded-lg hover:bg-primary-800"
            >
              <MdAdd className="text-xl text-white" />
              <span>Add Schools</span>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
