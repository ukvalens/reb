import React, { Component, Fragment } from "react";
import { connect } from "react-redux";
import {
  Auth,
  BrandInterface,
  CategoryInterface,
  DistrictLocationItem,
  FC_GetAllBrands,
  FC_GetAllCategories,
  FC_GetAllSubCategories,
  FC_GetLocationsDetails,
  FC_GetSchoolsList,
  LocationAPI,
  SchoolInterface,
  SubCategoryInterface,
  System,
} from "../../actions";
import { StoreState } from "../../reducers";
import { BsDatabase } from "react-icons/bs";
import Loading from "../../components/Loading/Loading";
import SearchInput from "../../components/Fragments/SearchInput";
import { search } from "../../utils/functions";
import { DataMigrationForm } from "./DataMigrationForm";
import Modal, { ModalSize, Themes } from "../../components/Modal/Modal";
import { HandleAssets } from "./HandleAssets";
import ValidationTable from "./ValidationTable";
import { UploadedAssets } from "./UploadedAssets";

enum MenusType {
  UPLOADED_ASSETS = "UPLOADED_ASSETS",
  DATA_MIGRATION = "DATA_MIGRATION",
}

interface DataMigrationProps {}
interface DataMigrationState {
  loading: boolean;
  selectedMenu: MenusType;
  loadingSchools: boolean;
  schoolsList: SchoolInterface[];
  error: string;
  locations: LocationAPI | null;
  searchLocation: string;
  searchSchool: string;
  selectedDistrict: DistrictLocationItem | null;
  selectedSchool: SchoolInterface | null;
  assetsFile: File | null;
  selectedCategory: CategoryInterface | null;
  onViewValidationTable: boolean;
  subcategories: SubCategoryInterface[] | null;
  brands: BrandInterface[] | null;
  loadingData: boolean;
  categories: CategoryInterface[] | null;
}

class _DataMigration extends Component<DataMigrationProps, DataMigrationState> {
  constructor(props: DataMigrationProps) {
    super(props);
    this.state = {
      loading: false,
      selectedMenu: MenusType.DATA_MIGRATION,
      loadingSchools: false,
      schoolsList: [],
      error: "",
      locations: null,
      searchLocation: "",
      searchSchool: "",
      selectedDistrict: null,
      selectedSchool: null,
      assetsFile: null,
      selectedCategory: null,
      onViewValidationTable: false,
      subcategories: null,
      brands: null,
      loadingData: false,
      categories: null,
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
            schoolsList: res.data,
            loadingSchools: false,
            error: "",
            selectedDistrict: district_code,
            selectedSchool: null,
          });
        }
        if (res?.type === "ERROR") {
          this.setState({
            error: res.msg,
            schoolsList: [],
            loadingSchools: false,
          });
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
        }
      }
    );
  };
  // Load basic data
  getSubcategories = (category_id: string) => {
    this.setState({ loadingData: true, assetsFile: null });
    FC_GetAllSubCategories(
      parseInt(category_id),
      (
        loading: boolean,
        res: {
          data: SubCategoryInterface[];
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loadingData: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            subcategories: res.data,
            error: "",
            loadingData: false,
          });
        }
        if (res?.type === "ERROR") {
          this.setState({
            subcategories: [],
            loadingData: false,
            error: res.msg,
          });
        }
      }
    );
  };
  getBrands = () => {
    this.setState({ loadingData: true });
    FC_GetAllBrands(
      (
        loading: boolean,
        res: {
          data: BrandInterface[];
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loadingData: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ brands: res.data, loadingData: false, error: "" });
        }
        if (res?.type === "ERROR") {
          this.setState({ error: res.msg, loadingData: false, brands: [] });
        }
      }
    );
  };
  getCategories = () => {
    this.setState({ loadingData: true });
    FC_GetAllCategories(
      (
        loading: boolean,
        res: {
          data: CategoryInterface[];
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loadingData: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            categories: res.data,
            loadingData: false,
            error: "",
          });
        }
        if (res?.type === "ERROR") {
          this.setState({ error: res.msg, loadingData: false, categories: [] });
        }
      }
    );
  };
  componentDidMount(): void {
    this.state.brands === null && this.getBrands();
    this.state.locations === null && this.GetLocations();
  }
  render() {
    return (
      <Fragment>
        <div className="bg-white rounded-b-lg p-3 pb-0 flex flex-row items-center justify-between gap-2 mb-2">
          <div className="flex flex-row items-start gap-2">
            <div className="pt-1">
              <BsDatabase className="text-3xl text-primary-700" />
            </div>
            <div>
              <div className="font-bold text-xl">Data Migration</div>
              <div className="text-sm text-gray-400 font-light">
                Migrating data from excel to the system
              </div>
              <div className="flex flex-row items-center text-sm">
                {[
                  { title: "Data Migration", type: MenusType.DATA_MIGRATION },
                  { title: "Uploaded Assets", type: MenusType.UPLOADED_ASSETS },
                ].map((item, i) => (
                  <div
                    key={i + 1}
                    onClick={() =>
                      this.state.loadingData === false &&
                      this.setState({ selectedMenu: item.type })
                    }
                    className={`px-6 py-3 border-b-4 ${
                      this.state.selectedMenu === item.type
                        ? "border-accent-600 font-bold"
                        : "cursor-pointer border-gray-50 hover:border-accent-600 hover:text-accent-900"
                    }`}
                  >
                    {item.title}
                  </div>
                ))}
              </div>
            </div>
          </div>
          {/* <div className="flex flex-row items-center justify-end gap-2">
            <div className="border-r border-gray-200 pr-4">
              <div className="text-sm font-light">Total Schools</div>
              <div className="font-bold text-3xl">90</div>
            </div>
            <div className="pl-3">
              <div className="text-sm font-light">Total Assets</div>
              <div className="font-bold text-3xl">9,000</div>
            </div>
          </div> */}
        </div>

        {this.state.selectedMenu === MenusType.DATA_MIGRATION && (
          <div className="bg-white rounded-lg p-3 animate__animated animate__fadeInLeft animate__faster grid grid-cols-12 w-full">
            <div className="col-span-12 md:col-span-3 border-r border-gray-200 text-sm">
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
                style={{ height: "calc(100vh - 280px)" }}
              >
                {this.state.loading === true ||
                this.state.locations === null ? (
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
                        this.state.selectedDistrict?.district_code ===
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
            <div className="col-span-12 md:col-span-5 border-r border-gray-200">
              <div className="font-bold mb-2 px-2 uppercase text-sm">
                {this.state.selectedDistrict?.district_name} Schools List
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
                style={{ height: "calc(100vh - 280px)" }}
              >
                {this.state.loadingSchools === true ? (
                  <Loading />
                ) : (
                  (
                    search(
                      this.state.schoolsList,
                      this.state.searchSchool
                    ) as SchoolInterface[]
                  ).map((item, i) => (
                    <div
                      key={i + 1}
                      className={`px-4 py-2 text-sm rounded-md ${
                        this.state.selectedSchool?.school_code ===
                        item.school_code
                          ? "bg-accent-400 text-accent-900"
                          : "hover:bg-accent-500 cursor-pointer"
                      }`}
                      onClick={() => {
                        this.state.loadingData === false &&
                          this.setState({ selectedSchool: item });
                        this.state.categories === null && this.getCategories();
                      }}
                    >
                      {item.school_name}
                    </div>
                  ))
                )}
              </div>
            </div>
            {this.state.loadingData === true ||
            (this.state.categories === null &&
              this.state.selectedSchool !== null) ? (
              <div className="col-span-12 md:col-span-4">
                <div className="pl-4 pt-4 animate__animated animate__fadeIn animate__infinite">
                  Please wait...
                </div>
                <Loading />
              </div>
            ) : (
              this.state.categories !== null &&
              this.state.selectedSchool !== null && (
                <DataMigrationForm
                  selectedSchool={this.state.selectedSchool}
                  onSelectFile={(file: File) =>
                    this.setState({ assetsFile: file })
                  }
                  selectedFile={this.state.assetsFile}
                  selectedCategory={this.state.selectedCategory}
                  setSelectedCategory={(
                    selectedCategory: CategoryInterface
                  ) => {
                    this.setState({ selectedCategory: selectedCategory });
                    (this.state.subcategories === null ||
                      this.state.subcategories.find(
                        (itm) =>
                          itm.assets_categories_id.toString() ===
                          selectedCategory.assets_categories_id.toString()
                      ) === undefined) &&
                      this.getSubcategories(
                        selectedCategory.assets_categories_id.toString()
                      );
                    this.state.brands === null && this.getBrands();
                  }}
                  onOpenValidationTable={(status: boolean) =>
                    this.setState({ onViewValidationTable: status })
                  }
                  categories={this.state.categories}
                />
              )
            )}
          </div>
        )}

        {this.state.selectedMenu === MenusType.UPLOADED_ASSETS && (
          <UploadedAssets
            loadingSchools={this.state.loadingSchools}
            schoolsList={this.state.schoolsList}
            locations={this.state.locations}
            searchLocation={this.state.searchLocation}
            selectedDistrict={this.state.selectedDistrict}
            selectedSchool={this.state.selectedSchool}
            selectedCategory={this.state.selectedCategory}
            categories={this.state.categories}
            subCategories={this.state.subcategories}
            brands={this.state.brands}
            getSchoolsByDistrict={(id: DistrictLocationItem)=> this.getSchoolsByDistrict(id)}
            setSelectedSchool={(school: SchoolInterface) =>
              this.setState({ selectedSchool: school })
            }
            setSelectedDistict={(district: DistrictLocationItem | null) =>{
              if(district){
                this.getSchoolsByDistrict(district)
              }
              this.setState({ selectedDistrict: district })}
            }
          />
        )}
        
        {this.state.assetsFile !== null &&
          this.state.selectedSchool !== null &&
          this.state.selectedCategory !== null &&
          this.state.subcategories !== null &&
          this.state.brands !== null && (
            <Modal
              backDrop={true}
              theme={Themes.default}
              close={() => this.setState({ assetsFile: null })}
              backDropClose={false}
              widthSizeClass={ModalSize.maxWidth}
              displayClose={false}
              padding={{
                title: undefined,
                body: undefined,
                footer: undefined,
              }}
            >
              <HandleAssets
                selectedSchool={this.state.selectedSchool}
                assetsFile={this.state.assetsFile}
                onBack={() => this.setState({ assetsFile: null })}
                selectedCategory={this.state.selectedCategory}
                onSubmitted={() =>
                  this.setState({
                    assetsFile: null,
                  })
                }
                brands={this.state.brands}
                subcategories={this.state.subcategories}
              />
            </Modal>
          )}
        {this.state.onViewValidationTable === true &&
          this.state.selectedCategory !== null &&
          this.state.subcategories !== null &&
          this.state.brands !== null && (
            <Modal
              backDrop={true}
              theme={Themes.default}
              close={() => this.setState({ onViewValidationTable: false })}
              backDropClose={true}
              widthSizeClass={ModalSize.large}
              displayClose={false}
              padding={{
                title: undefined,
                body: undefined,
                footer: undefined,
              }}
            >
              <ValidationTable
                onClose={() => this.setState({ onViewValidationTable: false })}
                selectedCategory={this.state.selectedCategory}
                subcategories={this.state.subcategories}
                brands={this.state.brands}
              />
            </Modal>
          )}
      </Fragment>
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

export const DataMigration = connect(mapStateToProps, {})(_DataMigration);
