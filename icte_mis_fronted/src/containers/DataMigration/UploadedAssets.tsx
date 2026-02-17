import React, { Component } from "react";
import SearchInput from "../../components/Fragments/SearchInput";
import {
  BrandInterface,
  CategoryInterface,
  DistrictLocationItem,
  LocationAPI,
  SchoolInterface,
  SubCategoryInterface,
} from "../../actions";
import { commaFy } from "../../utils/functions";
import { NoResultFound } from "../../components/Fragments/NoResultFound";
import {
  FC_GetUploadedAssetsMigration,
  UploadedAssetsInterface,
  UploadedAssetsResponseI,
} from "../../actions/assets.action";
import { FaAngleDown } from "react-icons/fa";
import SelectCustom from "../../components/SelectCustom/SelectCustom";
import ViewAsset from "./ViewAsset";
import Modal, { Themes, ModalSize } from "../../components/Modal/Modal";
import Loading from "../../components/Loading/Loading";
import Pagination from "../../components/Pagination/Pagination";

interface uploadedAssetsProps {
  loadingSchools: boolean;
  schoolsList: SchoolInterface[];
  locations: LocationAPI | null;
  searchLocation: string;
  selectedDistrict: DistrictLocationItem | null;
  categories: CategoryInterface[] | null;
  subCategories: SubCategoryInterface[] | null;
  brands: BrandInterface[] | null;
  selectedSchool: SchoolInterface | null;
  selectedCategory: CategoryInterface | null;
  getSchoolsByDistrict: (id: DistrictLocationItem) => void;
  setSelectedSchool: (school: SchoolInterface) => void;
  setSelectedDistict: (district: DistrictLocationItem | null) => void;
}

interface AssetsRequestState {
  searchData: string;
  loading: boolean;
  uploadedAssets: UploadedAssetsInterface[] | null;
  total_pages: number;
  current_page: number;
  searchDistrict: boolean;
  searchSchool: string;
  viewAsset: boolean;
  selectedAsset: UploadedAssetsInterface | null;
  total_assets: number;
}

export class UploadedAssets extends Component<
  uploadedAssetsProps,
  AssetsRequestState
> {
  constructor(props: uploadedAssetsProps) {
    super(props);
    this.state = {
      searchData: "",
      loading: true,
      uploadedAssets: [],
      searchDistrict: false,
      searchSchool: "",
      viewAsset: false,
      selectedAsset: null,
      total_pages: 0,
      current_page: 0,
      total_assets: 0,
    };
  }

  getBrandName = (id: string): string => {
    return this.props.brands?.find((brand) => brand.id === id)?.name || "";
  };

  getSubCategoryName = (id: string): string => {
    return this.props.subCategories?.find((sub) => sub.id === id)?.name || "";
  };

  GetUploadedAssets = (page: number, school: SchoolInterface) => {
    this.setState({
      loading: true,
      uploadedAssets: [],
      total_pages: 0,
      current_page: 0,
      total_assets: 0,
    });
    const school_code = school.school_code;
    if (school_code === null || school_code === "") return;

    FC_GetUploadedAssetsMigration(
      school_code,
      page,
      (
        loading: boolean,
        res: {
          data: UploadedAssetsResponseI | null;
          type: "SUCCESS" | "ERROR";
          msg: string;
        } | null
      ) => {
        if (res?.type === "SUCCESS") {
          this.setState({
            loading: loading,
            uploadedAssets: res.data?.assets || [],
            total_pages: res.data?.total_pages || 0,
            current_page: res.data?.current_page || 0,
            total_assets: res.data?.total_assets || 0,
          });
        }
      }
    );
  };

  filteredSchools = () => {
    const query = this.state.searchSchool.trim().toLowerCase();

    if (query === "") {
      return (
        this.props.schoolsList.filter(
          (school) =>
            school.school_code.toString().slice(0, 2) ===
            this.props.selectedDistrict?.district_code
        ) || []
      );
    } else {
      const filteredSchools = this.props.schoolsList.filter((school) =>
        Object.values(school).some(
          (value) =>
            String(value).toLowerCase().includes(query) &&
            school.school_code.toString().slice(0, 2) ===
              this.props.selectedDistrict?.district_code
        )
      );

      return filteredSchools;
    }
  };

  // componentDidMount(): void {
  //   if (!this.state.uploadedAssets && this.props.selectedSchool) {
  //     this.GetUploadedAssets();
  //   }
  // }

  filterCategory = (id: string) => {
    return (
      this.state.uploadedAssets?.filter(
        (itm) => itm.assets_categories_id.toString() === id
      ) || []
    );
  };

  render() {
    return (
      <div className="grid grid-cols-12 gap-2">
        <div className="col-span-12 md:col-span-3  bg-white rounded-md p-3 w-full relative h-full">
          <div className="font-bold border-b pb-2 text-sm">SELECT SCHOOL</div>
          <span
            onClick={() => {
              this.setState({ searchDistrict: !this.state.searchDistrict });
            }}
            className="gap-4 justify-between border-2 border-primary-700 cursor-pointer hover:bg-primary-100 bg-white rounded-md px-2 py-1 w-full text-sm flex mb-2"
          >
            {this.props.selectedDistrict === null
              ? "Select District"
              : this.props.selectedDistrict.district_name}
            <FaAngleDown size={20} className=" text-primary-700" />
          </span>
          {this.state.searchDistrict && (
            <div className="absolute z-10 left-4 top-18 h-44 animate__animated animate__fadeIn animate__faster">
              <SelectCustom
                loading={false}
                id={"id"}
                title={"name"}
                close={() => this.setState({ searchDistrict: false })}
                data={
                  this.props.locations?.districts?.map((itm) => ({
                    name: itm.district_name,
                    id: itm.district_code,
                  })) || []
                }
                click={(itm: any) => {
                  this.setState({
                    searchDistrict: false,
                  });
                  this.props.setSelectedDistict({
                    district_code: itm.id,
                    district_name: itm.name,
                    province_id: itm.district_name,
                    province_code: itm.province_code,
                    _id: itm._id,
                  });
                }}
                height={48}
              />
            </div>
          )}

          <SearchInput
            searchData={this.state.searchSchool}
            onChange={(value: string) => {
              this.setState({ searchSchool: value });
            }}
          />
          <div className="w-full flex-1 flex flex-col h-full p-0 py-2 relative">
            {this.filteredSchools().length === 0 ? (
              <NoResultFound
                title="No schools available"
                description="No schools available"
              />
            ) : (
              <ul
                className=" flex flex-col gap-1 overflow-y-auto w-full"
                style={{ height: "calc(100vh - 280px)" }}
              >
                {this.filteredSchools().map((school, index) => (
                  <li
                    key={index}
                    onClick={() => {
                      this.props.setSelectedSchool(school);
                      this.setState({
                        uploadedAssets: [],
                        total_pages: 0,
                        current_page: 0,
                      });
                      this.GetUploadedAssets(1, school);
                    }}
                    className={`flex flex-row items-center gap-2 px-2 py-2 text-xs rounded-sm hover:bg-accent-500 cursor-pointer ${
                      this.props.selectedSchool === school
                        ? "bg-accent-500"
                        : "bg-white"
                    }`}
                  >
                    {school.school_name}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        {this.state.uploadedAssets !== null && (
          <div className="col-span-12 md:col-span-9  bg-white rounded-md p-3 pt-2 w-full">
            <div className="flex flex-col gap-2">
              <div className="flex flex-row justify-between items-center font-bold text-base text-black ">
                <div className="text-sm mb-4">
                  <div className="font-light">Selected School</div>
                  <div className="font-bold">
                    {this.props.selectedSchool?.school_code} -{" "}
                    {this.props.selectedSchool?.school_name}
                  </div>
                </div>

                <div className="flex gap-6">
                  {this.state.uploadedAssets !== null &&
                    this.state.uploadedAssets?.length > 0 &&
                    this.props.categories?.map((category, index) => {
                      const count = this.filterCategory(
                        category.assets_categories_id.toString()
                      ).length;
                      if (count > 0) {
                        return (
                          <div
                            key={index + 1}
                            className="border-r border-gray-200 pr-3 hover:bg-accent-200 cursor-pointer px-4 py-1 rounded-md"
                          >
                            <div className="text-xs text-gray-500">
                              {category.assets_categories_name}
                            </div>
                            <div className="text-xl font-bold text-red-700">
                              {commaFy(count)}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    })}
                  <div className="border-r border-gray-200 pr-3 hover:bg-accent-200 cursor-pointer px-4 py-1 rounded-md">
                    <div className="text-xs text-gray-500">Total</div>
                    <div className="text-xl font-bold text-red-700">
                      {commaFy(
                        (this.state.uploadedAssets !== null &&
                          this.state.total_assets) ||
                          0
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex flow-row items-center justify-between w-full gap-3">
                {this.state.loading ? (
                  <Loading />
                ) : this.state.uploadedAssets !== null &&
                  this.state.uploadedAssets?.length === 0 &&
                  !this.state.loading &&
                  this.state.searchData === "" ? (
                  <div className="w-full">
                    <NoResultFound
                      title="No uploaded assets"
                      description="No uploaded Assets yet!"
                    />
                  </div>
                ) : this.state.uploadedAssets !== null &&
                  this.state.uploadedAssets.length === 0 &&
                  this.state.searchData !== "" ? (
                  <div className="w-full flex flex-col">
                    <SearchInput
                      searchData={this.state.searchData}
                      onChange={(value: string) => {
                        this.setState({ searchData: value });
                      }}
                    />
                  </div>
                ) : (
                  <div className="w-full flex flex-col">
                    <SearchInput
                      searchData={this.state.searchData}
                      onChange={(value: string) => {
                        this.setState({ searchData: value });
                      }}
                    />
                    <div
                      className="w-full overflow-y-auto"
                      style={{ height: "calc(100vh - 280px)" }}
                    >
                      <table className="min-w-full text-xs text-left ">
                        <thead>
                          <tr>
                            <th className="p-2 border truncate">#</th>
                            {!this.props.selectedSchool && (
                              <th className="p-2 border truncate">
                                School code
                              </th>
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
                        {this.state.uploadedAssets?.map((item, index) => (
                          <tbody>
                            <tr
                              key={index + 1}
                              onClick={() =>
                                this.setState({
                                  viewAsset: true,
                                  selectedAsset: item,
                                })
                              }
                              className=" hover:bg-accent-200 cursor-pointer"
                            >
                              <td className="p-2 border truncate">
                                {index + 1}
                              </td>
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
                                {item.assets_categories_name}
                              </td>
                              <td className="p-2 border truncate">
                                {item.name}
                              </td>
                              <td className="p-2 border truncate">
                                {this.getBrandName(item.brand_id)}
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
                    </div>
                    {this.state.total_pages > 1 && (
                      <Pagination
                        total_pages={Number(this.state.total_pages)}
                        current_page={Number(this.state.current_page)}
                        onPageChange={(page: number) => {
                          if (this.props.selectedSchool !== null) {
                            this.GetUploadedAssets(
                              page,
                              this.props.selectedSchool
                            );
                          }
                        }}
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        {this.state.viewAsset && this.state.selectedAsset && (
          <Modal
            backDrop={true}
            theme={Themes.default}
            close={() => this.setState({ viewAsset: false })}
            backDropClose={true}
            widthSizeClass={ModalSize.large}
            displayClose={false}
            padding={{
              title: undefined,
              body: undefined,
              footer: undefined,
            }}
          >
            <ViewAsset
              onClose={() => this.setState({ viewAsset: false })}
              selectedAsset={this.state.selectedAsset}
              assetBrand={this.getBrandName(this.state.selectedAsset.brand_id)}
              assetSubCategory={this.getSubCategoryName(
                this.state.selectedAsset.assets_sub_categories_id
              )}
            />
          </Modal>
        )}
      </div>
    );
  }
}
