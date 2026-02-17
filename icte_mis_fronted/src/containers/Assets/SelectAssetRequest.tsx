import React, { Component } from "react";
import {
  AssetRequestInterface,
  BatchStatus,
  DistrictLocationItem,
  FC_AssetsRequest,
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
import {
  DATE,
  DATE_DATA,
  capitalizeFirstLetters,
  getDateFromToday,
} from "../../utils/functions";
import Input from "../../components/Fragments/Input";

interface SelectRequestProps {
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
  handleDeselect: (school: SchoolsInterface) => void;
}

interface SelectRequestState {
  loading: boolean;
  selectedStatus: string;
  searchSchool: string;
  selectedSchools: SchoolsInterface[];
  searchDistrict: boolean;
  districts: DistrictLocationItem[] | undefined;
  requests: AssetRequestInterface[] | null;
  selectedDistrict: { name: string; id: string } | null;
  start_date: string;
  end_date: string;
}

export interface BatchStatuses {
  Caption: string;
  Key: BatchStatus;
}

export class SelectAssetRequest extends Component<
  SelectRequestProps,
  SelectRequestState
> {
  constructor(props: SelectRequestProps) {
    super(props);
    this.state = {
      start_date: DATE_DATA(getDateFromToday(30).toUTCString(), "YYYY-MM-DD"),
      end_date: DATE_DATA(new Date().toUTCString(), "YYYY-MM-DD"),
      loading: true,
      selectedStatus: "ALL",
      searchSchool: "",
      requests: null,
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

  isSelected(request_id: string) {
    return this.getSelectedSchools().some(
      (itm) => itm.request_id === request_id
    );
  }

  GetAllAssetsRequest = () => {
    this.setState({ loading: true });
    FC_AssetsRequest(
      (
        loading: boolean,
        res: {
          type: "SUCCESS" | "ERROR";
          msg: string;
          data: AssetRequestInterface[];
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ requests: res.data });
        }
        if (res?.type === "ERROR") {
          this.setState({ requests: [] });
        }
      }
    );
  };

  selectedSchoolCodes() {
    return this.getSelectedSchools().map((school: SchoolsInterface) =>
      school.school_code.toString()
    );
  }

  filteredData = () => {
    const query = this.state.searchSchool.trim().toLowerCase();

    if (!this.props.selectedDefinition) return [];

    if (query === "" && this.state.requests !== null) {
      return (
        this.state.requests
          .filter(
            (request) =>
              request.assets_request_status === "APPROVED" &&
              request.updated_at >= this.state.start_date &&
              request.updated_at <= this.state.end_date + 1
          )
          .sort(
            (a, b) =>
              new Date(a.updated_at).getTime() -
              new Date(b.updated_at).getTime()
          ) || []
      );
    } else {
      const filteredRequests = this.state.requests?.filter((request) =>
        Object.values(request).some((value) =>
          String(value).toLowerCase().includes(query)
        )
      );

      return filteredRequests || [];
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
    if (this.state.requests === null) {
      this.GetAllAssetsRequest();
    }
  }

  handleSelect(school: SchoolsInterface) {
    const updatedSchools = [...this.getSelectedSchools(), school];
    this.updateSchoolDistribution(updatedSchools);
  }

  handleDeselect(school: SchoolsInterface) {
    const updatedSchools = this.getSelectedSchools().filter(
      (sch) => sch.request_id !== school.request_id
    );
    console.log("deselected", updatedSchools);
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
            <div className="text-lg font-bold">Select Asset Request</div>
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
            <div className="flex w-full gap-6 h-max items-end justify-between">
              <div className="bg-primary-200  w-2/3 flex flex-col gap-2">
                <SearchInput
                  searchData={this.state.searchSchool}
                  onChange={(value: string) => {
                    this.setState({ searchSchool: value });
                  }}
                  className="bg-white border-green-500 h-10"
                />
              </div>
              <div className="w-1/3 flex gap-2">
                <Input
                  title={"Start date"}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    this.setState({ start_date: e.target.value });
                  }}
                  disabled={this.state.loading}
                  value={DATE_DATA(this.state.start_date, "YYYY-MM-DD")}
                  error={""}
                  max={this.state.end_date}
                  type={"date"}
                  className="bg-white focus:outline-none focus:border-black font-bold text-sm w-fill"
                />
                <Input
                  title={"End date"}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    this.setState({ end_date: e.target.value });
                  }}
                  disabled={this.state.loading}
                  value={DATE_DATA(this.state.end_date, "YYYY-MM-DD")}
                  min={this.state.start_date}
                  error={""}
                  type={"date"}
                  className="bg-white focus:outline-none focus:border-black font-bold text-sm w-fill"
                />
              </div>
            </div>
            <div className="flex flex-row h-96 gap-4 w-full">
              <div className="flex flex-col gap-6 border bg-white border-primary-400 shadow-sm w-full p-2 h-full rounded-xl relative">
                {this.filteredData().length === 0 ? (
                  <NoResultFound
                    title="No schools available"
                    description="No schools available"
                  />
                ) : (
                  <div className="flex flex-col gap-2 overflow-y-auto">
                    <table className="min-w-full text-xs text-left">
                      <thead>
                        <tr className="font-normal border-b">
                          <th className="p-2  truncate">Request Date</th>
                          <th className="p-2  truncate">School Name</th>
                          <th className="p-2  truncate">Category</th>
                          <th className="p-2  truncate">Sub Category</th>
                          <th className="p-2  truncate">Requested</th>
                          <th className="p-2  truncate">User</th>
                          <th className="p-2  truncate">Action</th>
                        </tr>
                      </thead>
                      {this.filteredData().map((item, index) => (
                        <tbody key={index + 1}>
                          {this.state.loading ? (
                            <tr>
                              <td colSpan={8}>Loading...</td>
                            </tr>
                          ) : (
                            <tr
                              key={index + item.assets_number}
                              onClick={() => {
                                const school = {
                                  assets_number_limit: 0,
                                  assets_school_distribution_id: "",
                                  batch_details_id:
                                    this.props.selectedDefinition?.id || "",
                                  batch_id:
                                    this.props.selectedDefinition?.batch_id ||
                                    "",
                                  level_code: "2",
                                  school_category: "",
                                  school_code: item.school_code,
                                  school_name: item.school_name,
                                  total_distributed: 0,
                                  request_id: item.assets_request_id,
                                  requested_assets: item.assets_number,
                                };
                                this.isSelected(item.assets_request_id)
                                  ? this.handleDeselect(school)
                                  : this.handleSelect(school);
                              }}
                              className="font-normal text-base border-b py-4 hover:bg-accent-200 cursor-pointer"
                            >
                              <td className="p-2 truncate w-1">
                                <div className="bg-accent-500 p-1 rounded-md text-sm font-semibold">
                                  {DATE(item.updated_at)}
                                </div>
                              </td>
                              <td className="p-2 truncate font-bold text-sm">
                                {item.school_name}
                              </td>
                              <td className="p-2 truncate">
                                {capitalizeFirstLetters(
                                  item.assets_categories_name
                                )}
                              </td>
                              <td className="p-2 truncate">
                                {capitalizeFirstLetters(
                                  item.assets_sub_categories_name
                                )}
                              </td>
                              <td className="p-2 truncate">
                                {item.assets_number}
                              </td>
                              <td className="p-2 truncate">
                                {capitalizeFirstLetters(
                                  item.users.toLowerCase()
                                )}
                              </td>
                              <td className="p-2 truncate w-1">
                                {this.isSelected(item.assets_request_id) ? (
                                  <ImCheckboxChecked
                                    size={28}
                                    className="animate__animated animate__bounceIn animate__faster font-thin cursor-pointer text-green-500"
                                  />
                                ) : (
                                  <MdCheckBoxOutlineBlank
                                    size={28}
                                    className="font-thin cursor-pointer"
                                  />
                                )}
                              </td>
                            </tr>
                          )}
                        </tbody>
                      ))}
                    </table>
                  </div>
                )}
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
