import React, { Component } from "react";
import {
  Auth,
  DistrictLocationItem,
  FC_GetLocationsDetails,
  FC_GetSchoolsList,
  LocationAPI,
  SchoolInterface,
} from "../../actions";
import SearchInput from "../../components/Fragments/SearchInput";
import { commaFy, search } from "../../utils/functions";
import Loading from "../../components/Loading/Loading";
import { IoLocationOutline } from "react-icons/io5";

interface NationalNavigationProps {
  selectedSchool: SchoolInterface | null;
  setSelectedSchool: (selectedSchool: SchoolInterface | null) => void;
  selectedDistrict: DistrictLocationItem | null;
  onSetSelectedDistrict: (
    selectedDistrict: DistrictLocationItem | null
  ) => void;
  schoolsList: SchoolInterface[];
  onSetSchoolsList: (schoolsList: SchoolInterface[]) => void;
  auth: Auth;
}
interface NationalNavigationState {
  loading: boolean;
  loadingSchools: boolean;
  error: string;
  locations: LocationAPI | null;
  searchSchool: string;
  searchLocation: string;
  loadingData: boolean;
}

export class NationalNavigation extends Component<
  NationalNavigationProps,
  NationalNavigationState
> {
  constructor(props: NationalNavigationProps) {
    super(props);
    this.state = {
      loading: false,
      loadingSchools: false,
      error: "",
      locations: null,
      searchSchool: "",
      searchLocation: "",
      loadingData: false,
    };
  }

  getSchoolsByDistrict = (district_code: DistrictLocationItem) => {
    this.setState({ loadingSchools: true });
    FC_GetSchoolsList(
      {
        province_code: district_code.district_code.slice(0, 1),
        district_code: district_code.district_code,
        sector_code: null,
        cell_code: null,
      },
      (
        loading: boolean,
        res: {
          msg: string;
          type: "SUCCESS" | "ERROR";
          data: SchoolInterface[];
        } | null
      ) => {
        this.setState({ loadingSchools: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            // schoolsList: res.data,
            loadingSchools: false,
            error: "",
          });
          //   this.props.setSelectedSchool(null);
          this.props.onSetSelectedDistrict(district_code);
          this.props.onSetSchoolsList(res.data);
        }
        if (res?.type === "ERROR") {
          this.setState({
            error: res.msg,
            loadingSchools: false,
          });
          this.props.onSetSchoolsList([]);
        }
      }
    );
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
          if (this.props.selectedDistrict !== null) {
            this.getSchoolsByDistrict(this.props.selectedDistrict);
          }
        }
      }
    );
  };
  componentDidMount(): void {
    this.GetLocations();
  }
  render() {
    return (
      <div className="bg-white rounded-lg p-3 animate__animated animate__fadeInLeft animate__faster grid grid-cols-12 w-full">
        {this.props.selectedDistrict === null ||
        (this.props.auth.user !== null &&
          this.props.auth.user.district === null) ? (
          <div className="col-span-12 md:col-span-4 border-r border-gray-200 text-sm">
            <div className="font-bold mb-2 px-2 uppercase text-sm">
              Districts
            </div>
            <div className="pr-2">
              <SearchInput
                searchData={this.state.searchLocation}
                onChange={(value: string) =>
                  this.setState({
                    searchLocation: value,
                  })
                }
              />
            </div>
            <div
              className="overflow-y-auto pt-1 pr-1"
              style={{ height: "calc(100vh - 245px)" }}
            >
              {this.state.loading === true || this.state.locations === null ? (
                <Loading />
              ) : (
                (
                  search(
                    this.state.locations.districts,
                    this.state.searchLocation
                  ) as DistrictLocationItem[]
                ).map((item, i) => (
                  <div
                    key={i + 1}
                    className={`px-3 py-2 cursor-pointer ${
                      this.props.selectedDistrict?.district_code ===
                      item.district_code
                        ? "bg-accent-400 text-accent-900 rounded-md"
                        : "rounded-md hover:bg-accent-500"
                    }`}
                    onClick={() =>
                      this.state.loadingData === false &&
                      this.getSchoolsByDistrict(item)
                    }
                  >
                    {item.district_name}
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          this.props.selectedDistrict !== null && (
            <div className="col-span-12 md:col-span-4 border-r text-center border-gray-200 text-sm flex flex-col items-center justify-start pt-4 md:pt-32">
              <div>
                <IoLocationOutline className="text-6xl text-primary-700" />
              </div>
              <div>Selected District</div>
              <div className="text-3xl font-bold">
                {this.props.selectedDistrict.district_name}
              </div>
              <div className="mt-4">Total Schools</div>
              <div>
                <span className="font-bold text-3xl text-gray-300">
                  {commaFy(this.props.schoolsList.length)}
                </span>
              </div>
            </div>
          )
        )}
        <div className="col-span-12 md:col-span-7 border-r border-gray-200">
          <div className="font-bold mb-2 px-2 uppercase text-sm">
            {this.props.selectedDistrict?.district_name} Schools List
          </div>
          <div className="px-2">
            <SearchInput
              searchData={this.state.searchSchool}
              onChange={(value: string) =>
                this.setState({
                  searchSchool: value,
                })
              }
            />
          </div>
          <div
            className="overflow-y-auto px-1 pt-1"
            style={{ height: "calc(100vh - 245px)" }}
          >
            {this.state.loadingSchools === true ? (
              <Loading />
            ) : (
              (
                search(
                  this.props.schoolsList,
                  this.state.searchSchool
                ) as SchoolInterface[]
              ).map((item, i) => (
                <div
                  key={i + 1}
                  className={`px-4 py-2 text-sm rounded-md ${
                    this.props.selectedSchool?.school_code === item.school_code
                      ? "bg-accent-400 text-accent-900"
                      : "hover:bg-accent-500 cursor-pointer"
                  }`}
                  onClick={() => this.props.setSelectedSchool(item)}
                >
                  {item.school_name}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }
}