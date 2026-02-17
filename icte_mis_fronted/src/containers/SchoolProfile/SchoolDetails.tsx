import React, { Component } from "react";
import { Auth, SchoolInterface } from "../../actions";
import BackButton from "../../components/Fragments/BackButton";
import { MdSchool } from "react-icons/md";
import {
  AssetInterface,
  FC_GetSchoolAssets,
} from "../../actions/assets.action";
import Loading from "../../components/Loading/Loading";
import SearchInput from "../../components/Fragments/SearchInput";
import { capitalizeFirstLetters, commaFy, search } from "../../utils/functions";
import { NoResultFound } from "../../components/Fragments/NoResultFound";

interface SchoolDetailsProps {
  auth: Auth;
  selectedSchool: SchoolInterface;
  setSelectedSchool: (selectedSchool: SchoolInterface | null) => void;
}
interface SchoolDetailsState {
  loading: boolean;
  assets: AssetInterface[] | null;
  total_pages: number;
  current_page: number;
  total_assets: number;
  searchData: string;
}

export class SchoolDetails extends Component<
  SchoolDetailsProps,
  SchoolDetailsState
> {
  constructor(props: SchoolDetailsProps) {
    super(props);
    this.state = {
      loading: false,
      assets: null,
      current_page: 1,
      total_assets: 0,
      total_pages: 0,
      searchData: "",
    };
  }

  GetSchoolAssets = (page: number, school: SchoolInterface) => {
    this.setState({
      loading: true,
      assets: null,
    });
    const school_code = school.school_code;
    if (school_code === null || school_code === "") return;

    FC_GetSchoolAssets(
      school_code,
      (
        loading: boolean,
        res: {
          data: AssetInterface[];
          type: "SUCCESS" | "ERROR";
          msg: string;
        } | null
      ) => {
        if (res?.type === "SUCCESS") {
          this.setState({
            loading: loading,
            assets: res.data,
          });
        }
      }
    );
  };

  componentDidMount(): void {
    this.GetSchoolAssets(this.state.current_page, this.props.selectedSchool);
  }

  filteredData = () => {
    if (this.state.assets === null) {
      return [];
    }
    return search(this.state.assets, this.state.searchData) as AssetInterface[];
  };

  getDistinctCategories = () => {
    if (this.state.assets === null) {
      return [];
    }
    var response: { id: string; name: string }[] = [];
    for (const item of this.state.assets) {
      if (
        response.find(
          (itm) => itm.id.toString() === item.assets_categories_id.toString()
        ) === undefined
      ) {
        response.push({
          id: item.assets_categories_id.toString(),
          name: item.assets_categories_name,
        });
      }
    }
    return response;
  };

  render() {
    return (
      <div>
        {this.props.auth.user !== null &&
          (this.props.auth.user.school === undefined ||
            this.props.auth.user.school === null) && (
            <div className="flex flex-row items-center gap-2 bg-white rounded-b-lg p-3">
              <div>
                <BackButton
                  title="Back"
                  className="bg-accent-200 text-accent-900 text-sm rounded-lg"
                  onClick={() => this.props.setSelectedSchool(null)}
                />
              </div>
              <div>
                <div className="font-bold text-xl">{"School Profile"}</div>
                <div className="text-sm text-gray-500 -mt-1">
                  View school assets summary and report
                </div>
              </div>
            </div>
          )}
        {/* School details */}
        <div className="pt-2">
          <div className="bg-white rounded-lg p-4">
            <div className="w-full mb-3">
              <div className="flex flex-row gap-5">
                <div>
                  <div className="p-2 rounded-lg bg-primary-50">
                    <MdSchool className="text-6xl text-primary-700" />
                  </div>
                </div>
                <div className="w-full">
                  <div className="font-bold text-xl uppercase">
                    SCHOOL: {this.props.selectedSchool.school_name}
                  </div>
                  <div className="grid grid-cols-12 gap-3 w-full text-sm">
                    <div className="col-span-12 md:col-span-4">
                      <div>
                        <span className="text-gray-500">School Code: </span>
                        {this.props.selectedSchool.school_code}
                      </div>
                      {this.props.selectedSchool.province_name && (
                        <div>
                          <span className="text-gray-500">Province: </span>
                          {this.props.selectedSchool.province_name}
                        </div>
                      )}
                      {this.props.selectedSchool.district_name && (
                        <div>
                          <span className="text-gray-500">District: </span>
                          {this.props.selectedSchool.district_name}
                        </div>
                      )}
                      {this.props.selectedSchool.sector_name && (
                        <div>
                          <span className="text-gray-500">Sector: </span>
                          {this.props.selectedSchool.sector_name}
                        </div>
                      )}
                      {this.props.selectedSchool.school_category && (
                        <div>
                          <span className="text-gray-500">Category: </span>
                          {capitalizeFirstLetters(
                            this.props.selectedSchool.school_category
                              .toLowerCase()
                              .replaceAll("_", " ")
                          )}
                        </div>
                      )}
                      {this.props.selectedSchool.school_status && (
                        <div>
                          <span className="text-gray-500">Status: </span>
                          {capitalizeFirstLetters(
                            this.props.selectedSchool.school_status
                              .toLowerCase()
                              .replaceAll("_", " ")
                          )}
                        </div>
                      )}
                    </div>
                    <div className="col-span-12 md:col-span-8 grid grid-cols-12 gap-2">
                      {this.getDistinctCategories().map((item, i) => (
                        <div key={i + 1} className="col-span-12 md:col-span-4">
                          <div className="p-3 py-2 cursor-pointer hover:bg-primary-50 hover:text-primary-800 border border-primary-300 rounded-lg flex flex-row items-center gap-2 justify-between">
                            <div>
                              <div className="font-bold">
                                {capitalizeFirstLetters(item.name)}
                              </div>
                              <div className="text-xs">Details</div>
                            </div>
                            <div>
                              <div className="text-xs">Total</div>
                              <div className="font-bold text-primary-700">
                                {commaFy(
                                  this.state.assets === null
                                    ? 0
                                    : this.state.assets.filter(
                                        (itm) =>
                                          itm.assets_categories_id.toString() ===
                                          item.id.toString()
                                      ).length
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Table view */}
            <div>
              <div className="font-bold text-lg">School Assets list</div>
              <SearchInput
                searchData={this.state.searchData}
                onChange={(value: string) =>
                  this.setState({ searchData: value })
                }
              />
              <div className="h-2"></div>
              {this.state.loading === true || this.state.assets === null ? (
                <Loading />
              ) : this.state.assets.length === 0 ? (
                <NoResultFound
                  title="No Assets Found"
                  description="No Assets assigned to this school found"
                />
              ) : this.filteredData().length === 0 ? (
                <NoResultFound />
              ) : (
                <table className="min-w-full text-xs text-left ">
                  <thead>
                    <tr>
                      <th className="p-2 border truncate">#</th>
                      {!this.props.selectedSchool && (
                        <th className="p-2 border truncate">School code</th>
                      )}
                      <th className="p-2 border truncate">Serial N</th>
                      <th className="p-2 border truncate">Tag</th>
                      <th className="p-2 border truncate">Category</th>
                      <th className="p-2 border truncate">Name</th>
                      <th className="p-2 border truncate">Brand</th>
                      <th className="p-2 border truncate">User</th>
                      <th className="p-2 border truncate">Condition</th>
                    </tr>
                  </thead>
                  {this.filteredData().map((item, index) => (
                    <tbody>
                      <tr
                        key={index + 1}
                        //   onClick={() =>
                        //     this.setState({
                        //       viewAsset: true,
                        //       selectedAsset: item,
                        //     })
                        //   }
                        className=" hover:bg-accent-200 cursor-pointer"
                      >
                        <td className="p-2 border truncate">{index + 1}</td>
                        {!this.props.selectedSchool && (
                          <td className="p-2 border truncate">
                            {item.school_code}
                          </td>
                        )}
                        <td className="p-2 border truncate">
                          {item.serial_number}
                        </td>
                        <td className="p-2 border truncate">
                          {item.assets_tag}
                        </td>
                        <td className="p-2 border truncate">
                          {capitalizeFirstLetters(item.assets_categories_name)}
                        </td>
                        <td className="p-2 border truncate">
                          {capitalizeFirstLetters(
                            item.assets_sub_categories_name
                          )}
                        </td>
                        <td className="p-2 border truncate">
                          {item.brand_name}
                        </td>
                        <td className="p-2 border truncate">
                          {item.users || "N/A"}
                        </td>
                        <td className="p-2 border truncate">
                          {item.condition || "N/A"}
                        </td>
                      </tr>
                    </tbody>
                  ))}
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }
}