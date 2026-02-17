import { Component } from "react";
import { AiFillCheckCircle } from "react-icons/ai";
import {
  AttributesInterface,
  BatchInterface,
  BatchStatus,
  BrandInterface,
  CategoryInterface,
  FC_AddBatchDefinition,
  FC_EditBatchDefinition,
  FC_GetAllBrands,
  FC_GetAllCategories,
  FC_GetAllSubCategories,
  FC_GetRemainingAssets,
  SubCategoryInterface,
} from "../../actions";
import { GoArrowRight } from "react-icons/go";
import { IoIosAdd } from "react-icons/io";
import { NoResultFound } from "../../components/Fragments/NoResultFound";
import { BatchDefinitionInterface } from "./DistributionDashboard";
import { BsCheckCircleFill } from "react-icons/bs";
import { MdKeyboardArrowDown } from "react-icons/md";
import Alert, { AlertType } from "../../components/Alert/Alert";
import BackButton from "../../components/Fragments/BackButton";
import Modal, { Themes, ModalSize } from "../../components/Modal/Modal";
import SelectCustom from "../../components/SelectCustom/SelectCustom";
import { SchoolDistributionInterface } from "./CreateDistribution";
import { FaRegEdit } from "react-icons/fa";

interface DefinitionStepProps {
  setBatchDefinitions: (updated: BatchDefinitionInterface[]) => void;
  setSelectedDefinition: (def: BatchDefinitionInterface) => void;
  setCurrent: (step: number) => void;
  selectedDefinition: BatchDefinitionInterface | null;
  batchDefinition: BatchDefinitionInterface[];
  currentBatch: BatchInterface;
  schoolDistribution: SchoolDistributionInterface[];
  setSchoolDistribution: (updated: SchoolDistributionInterface[]) => void;
  setBrands: (brands: BrandInterface[]) => void;
}

export interface FormErrorInterface {
  target: string;
  msg: string;
}

interface DefinitionStepState {
  loading: boolean;
  openDefModel: boolean;
  assetResults: AssetResultInterface | undefined;
  openSelectCategory: boolean;
  openSelectSubCategory: boolean;
  openSelectBrand: boolean;
  selectedCategory: CategoryInterface | null;
  selectedSubCategory: SubCategoryInterface | null;
  selectedBrand: BrandInterface | null;
  categories: CategoryInterface[];
  subCategories: SubCategoryInterface[];
  brands: BrandInterface[];
  attributes: AttributesInterface[];
  formError: FormErrorInterface | null;
  bookedAsset: number;
  checkingStock: boolean;
  processedBatches: string[];
  values: valuesInterface[];
  editMode: boolean;
  definitionId: string | null;
}

export interface valuesInterface {
  school_code: number;
  school_current_assets: number;
  new_assets: number;
  total_assets: number;
}

export interface BatchStatuses {
  Caption: string;
  Key: BatchStatus;
}

export interface AssetResultInterface {
  available: number;
  assigned: number;
  booked: number;
}

export class DefinitionStep extends Component<
  DefinitionStepProps,
  DefinitionStepState
> {
  constructor(props: DefinitionStepProps) {
    super(props);
    this.state = {
      loading: false,
      openDefModel: false,
      assetResults: undefined,
      openSelectCategory: false,
      openSelectSubCategory: false,
      openSelectBrand: false,
      selectedCategory: null,
      selectedSubCategory: null,
      selectedBrand: null,
      categories: [],
      subCategories: [],
      brands: [],
      attributes: [],
      formError: null,
      bookedAsset: 0,
      checkingStock: false,
      processedBatches: [],
      values: [],
      editMode: false,
      definitionId: null,
    };
  }

  handleSubmit = () => {
    if (this.state.selectedCategory === null) {
      this.setState({
        formError: {
          target: "category",
          msg: "please add category",
        },
      });
      return;
    }
    if (this.state.selectedSubCategory === null) {
      this.setState({
        formError: {
          target: "sub category",
          msg: "please add sub category",
        },
      });
      return;
    }
    if (this.state.selectedBrand === null) {
      this.setState({
        formError: {
          target: "brand",
          msg: "please select a brand",
        },
      });
      return;
    }
    if (this.state.bookedAsset === 0) {
      this.setState({
        formError: {
          target: "limit",
          msg: "please asset limit",
        },
      });
      return;
    }

    const specifications: any = {
      Processor: "i5",
      RAM: "4GB",
      "Screen Size": "15-inch",
      "HDD or SSD": "500GB",
    };

    if (this.props.currentBatch === null) return;

    if (this.state.editMode && this.state.definitionId !== null) {
      const data = {
        id: this.state.definitionId,
        batch_id: this.props.currentBatch.id,
        assets_categories_id:
          this.state.selectedCategory?.assets_categories_id + "",
        assets_number_limit: this.state.bookedAsset,
        assets_sub_categories_id: this.state.selectedSubCategory?.id,
        brand_id: this.state.selectedBrand?.id,
        specification: specifications,
      };
      FC_EditBatchDefinition(data, (loading, res) => {
        this.setState({ loading });
        if (res?.type === "SUCCESS") {
          this.setState({ openDefModel: false });
          const updatedDefinitions = this.props.batchDefinition.map(
            (definition) => {
              if (definition.id === this.state.definitionId) {
                return {
                  batch_id: this.props.currentBatch.id,
                  definition_id: res.data?.id || "",
                  selectedCategory: this.state.selectedCategory,
                  selectedSubCategory: this.state.selectedSubCategory,
                  selectedBrand: this.state.selectedBrand,
                  selectedAttributes: this.state.attributes,
                  distributionLimit: this.state.bookedAsset,
                  schools: [],
                  bookedAssets: 0,
                };
              } else {
                return definition;
              }
            }
          );

          this.props.setBatchDefinitions(updatedDefinitions);

          this.setState({
            selectedBrand: null,
            selectedCategory: null,
            selectedSubCategory: null,
            attributes: [],
            assetResults: undefined,
            bookedAsset: 0,
          });
        }
      });
    } else {
      const data = {
        batch_id: this.props.currentBatch.id,
        assets_categories_id:
          this.state.selectedCategory?.assets_categories_id + "",
        assets_number_limit: this.state.bookedAsset,
        assets_sub_categories_id: this.state.selectedSubCategory?.id,
        brand_id: this.state.selectedBrand?.id,
        specification: specifications,
      };
      FC_AddBatchDefinition(data, (loading, res) => {
        this.setState({ loading });
        if (res?.type === "SUCCESS") {
          this.setState({ openDefModel: false });
          this.props.setBatchDefinitions([
            ...this.props.batchDefinition,
            {
              batch_id: this.props.currentBatch.id,
              definition_id: res.data?.id || "",
              selectedCategory: this.state.selectedCategory,
              selectedSubCategory: this.state.selectedSubCategory,
              selectedBrand: this.state.selectedBrand,
              selectedAttributes: this.state.attributes,
              distributionLimit: this.state.bookedAsset,
              schools: [],
              bookedAssets: 0,
            },
          ]);

          const updatedSchoolDistribution = [
            ...this.props.schoolDistribution,
            {
              definition_id: res.data?.id || "",
              selectedSchools: [],
            },
          ];

          this.props.setSchoolDistribution(updatedSchoolDistribution);

          this.setState({
            selectedBrand: null,
            selectedCategory: null,
            selectedSubCategory: null,
            attributes: [],
            assetResults: undefined,
            bookedAsset: 0,
          });
        }
      });
    }
  };

  getSubCategories = (category_id: number) => {
    if (!this.state.selectedCategory) return;
    FC_GetAllSubCategories(category_id, (loading, res) => {
      this.setState({ loading });
      if (res?.type === "SUCCESS") {
        this.setState({ subCategories: res.data, openSelectSubCategory: true });
      } else {
        return;
      }
    });

    if (this.state.selectedCategory.attributes) {
      const allAttributes = this.state.selectedCategory.attributes.map(
        (attr) => ({
          ...attr,
          selected: null,
          open: false,
        })
      );
      this.setState({ attributes: allAttributes });
    }
  };

  CheckStock = () => {
    if (this.state.selectedCategory === null) {
      this.setState({
        formError: {
          target: "category",
          msg: "please add category",
        },
      });
      return;
    }
    if (this.state.selectedSubCategory === null) {
      this.setState({
        formError: {
          target: "sub category",
          msg: "please add sub category",
        },
      });
      return;
    }
    if (this.state.selectedBrand === null) {
      this.setState({
        formError: {
          target: "brand",
          msg: "please select a brand",
        },
      });
      return;
    }

    const data = {
      assets_categories_id:
        this.state.selectedCategory.assets_categories_id + "",
      assets_sub_categories_id: this.state.selectedSubCategory.id,
      brand_id: this.state.selectedBrand.id,
    };
    FC_GetRemainingAssets(data, (loading, res) => {
      this.setState({ checkingStock: loading });
      if (res?.type === "SUCCESS") {
        if (!res.data) return;

        this.setState({ assetResults: res.data });
      } else {
        if (!res?.msg) return;
        this.setState({
          formError: {
            target: res.msg,
            msg: res?.msg,
          },
        });
      }
    });
  };

  getSelectedSchools() {
    return (
      this.props.schoolDistribution.find(
        (distribution) =>
          distribution.definition_id ===
          this.props.selectedDefinition?.definition_id
      )?.selectedSchools || []
    );
  }

  getBookedAssets(definition_id: string) {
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

  componentDidMount(): void {
    if (this.state.brands.length === 0) {
      FC_GetAllBrands((loading, res) => {
        this.setState({ loading });
        if (res?.type === "SUCCESS") {
          this.setState({ brands: res.data });
          this.props.setBrands(res.data);
        } else {
          return;
        }
      });
    }
    if (this.state.categories.length === 0) {
      FC_GetAllCategories((loading, res) => {
        this.setState({ loading });
        if (res?.type === "SUCCESS") {
          this.setState({ categories: res.data });
        } else {
          return;
        }
      });
    }
    if (!this.props.currentBatch) return;
  }

  editDefinition = (def: BatchDefinitionInterface) => {
    console.log("edit mode", def);
    this.setState({
      selectedCategory: def.selectedCategory || null,
      selectedSubCategory: def.selectedSubCategory || null,
      selectedBrand: def.selectedBrand || null,
      bookedAsset: def.distributionLimit,
      openDefModel: true,
      editMode: true,
    });
  };

  render() {
    return (
      <div className="flex flex-col w-full p-4 relative gap-4 ">
        {this.props.batchDefinition.length > 0 ? (
          <>
            <div className="flex flex-row justify-between w-full items-end">
              <span className="text-lg font-bold">Batch definition</span>
              <span className="bg-white border-primary-700 border-2 h-10 flex flex-row items-center gap-2 justify-center rounded-lg px-2 shadow-sm hover:bg-primary-800 hover:text-white cursor-pointer">
                <IoIosAdd size={20} />
                <span
                  onClick={() => this.setState({ openDefModel: true })}
                  className="text-sm font-bold"
                >
                  Add new Definition
                </span>
              </span>
            </div>

            <table className="w-full text-md text-left overflow-y-auto h-auto">
              <thead>
                <tr className="bg-gray-200">
                  <th className="p-3 border w-1 truncate">#</th>
                  <th className="p-3 border w-1 truncate">Category</th>
                  <th className="p-3 border w-1 truncate">Sub category</th>
                  <th className="p-3 border w-1 truncate">Brand</th>
                  <th className="p-3 border w-1 truncate">Booked</th>
                  <th className="p-3 border w-1 truncate">Actions</th>
                </tr>
              </thead>

              <tbody className="text-xs">
                {this.props.batchDefinition.map((def, index) => (
                  <tr
                    key={index}
                    title="Click to view"
                    onClick={() => {
                      this.props.setSelectedDefinition(def);
                      this.props.setCurrent(2);
                    }}
                    className={`hover:bg-accent-200 cursor-pointer hover:text-accent-900 p-2  ${
                      index % 2 === 0 ? "bg-white" : "bg-gray-50"
                    }`}
                  >
                    <td className="p-3 border text-base truncate w-1 text-left">
                      {index + 1}
                    </td>
                    <td className="p-3 border text-base truncate w-1 text-left">
                      {def.selectedCategory?.assets_categories_name}
                    </td>
                    <td className="p-3 border text-base truncate w-1 text-left">
                      {def.selectedSubCategory?.name}
                    </td>
                    <td className="p-3 border text-base truncate w-1 text-left">
                      {def.selectedBrand?.name}
                    </td>
                    <td className="p-3 border text-base truncate w-1 text-left">
                      {this.getBookedAssets(def.definition_id)} of{" "}
                      {def.distributionLimit}
                    </td>
                    <td className="p-3 border text-xs truncate w-1 text-center">
                      {def.bookedAssets === def.distributionLimit ? (
                        <AiFillCheckCircle
                          size={20}
                          className="text-accent-800"
                        />
                      ) : (
                        <div className="flex gap-4">
                          <span
                            onClick={(e) => {
                              e.stopPropagation();
                              this.editDefinition(def);
                              this.setState({
                                definitionId: def.definition_id,
                              });
                            }}
                            className=" hover:bg-gray-800 hover:text-white text-base p-2 rounded-full"
                          >
                            <FaRegEdit size={20} />
                          </span>
                          <span className=" hover:bg-gray-800 hover:text-white text-base p-2 rounded-full">
                            <GoArrowRight size={20} />
                          </span>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : (
          <NoResultFound
            title="No Batch added yet!"
            description=""
            button={
              <div
                onClick={() => this.setState({ openDefModel: true })}
                className="bg-primary-700 text-white rounded-md cursor-pointer hover:bg-primary-800 flex flex-row items-center justify-center gap-2 mt-2 px-4 py-2 pl-3 font-bold"
              >
                <div>
                  <IoIosAdd className="text-xl" />
                </div>
                <span>Add new Batch definition</span>
              </div>
            }
          />
        )}

        {this.state.openDefModel && (
          <Modal
            backDrop={true}
            theme={Themes.default}
            close={() => this.setState({ openDefModel: false })}
            backDropClose={true}
            widthSizeClass={ModalSize.large}
            displayClose={false}
            padding={{
              title: undefined,
              body: undefined,
              footer: undefined,
            }}
          >
            <div className="p-0 relative">
              <div className="pb-3 mb-3 border-b p-3">
                <div className="flex flex-row items-center gap-2 text-lg font-bold">
                  <BackButton
                    onClick={() => this.setState({ openDefModel: false })}
                    title="Back"
                    className="bg-primary-50 hover:bg-primary-100 text-primary-800 text-sm font-normal rounded-md"
                  />
                  {this.state.editMode ? (
                    <div>Edit batch definition</div>
                  ) : (
                    <div>Create batch definition</div>
                  )}
                </div>
              </div>
              <div className="col-span-12 p-2">
                <div className="mb-3 flex flex-col items-center justify-between gap-4">
                  <div className="relative w-full">
                    <div
                      onClick={() => {
                        this.setState({
                          assetResults: undefined,
                          openSelectCategory: !this.state.openSelectCategory,
                          openSelectSubCategory: false,
                          openSelectBrand: false,
                        });
                        const updatedAttributes = this.state.attributes.map(
                          (attr) => ({
                            ...attr,
                            open: false,
                          })
                        );
                        this.setState({ attributes: updatedAttributes });
                      }}
                      className="flex flex-row items-center justify-between w-full border border-primary-400 rounded-lg p-2 pl-3 cursor-pointer text-gray-400 hover:border-primary-400 hover:text-primary-800"
                    >
                      {this.state.selectedCategory === null ? (
                        <div className="text-sm font-bold">Choose category</div>
                      ) : (
                        <div className="flex flex-row items-center gap-2">
                          <div>
                            <BsCheckCircleFill className="text-xl text-green-600" />
                          </div>
                          <div className="font-bold text-sm text-black">
                            <label className="text-gray-400">Category - </label>
                            {this.state.selectedCategory.assets_categories_name}
                          </div>
                        </div>
                      )}
                      <div>
                        <MdKeyboardArrowDown className="text-xl" />
                      </div>
                    </div>
                    {this.state.openSelectCategory && (
                      <div className="absolute left-0 right-0 z-10 pt-1 animate__animated animate__fadeInUp animate__faster">
                        <SelectCustom
                          loading={this.state.loading}
                          id={"assets_categories_id"}
                          title={"assets_categories_name"}
                          close={() =>
                            this.setState({ openSelectCategory: false })
                          }
                          data={this.state.categories ?? []}
                          click={(data: {
                            assets_categories_id: string;
                            assets_categories_name: string;
                          }) => {
                            const selected = this.state.categories?.find(
                              (itm) =>
                                itm.assets_categories_id.toString() ===
                                data.assets_categories_id.toString()
                            );
                            if (selected !== undefined) {
                              this.setState({
                                openSelectCategory: false,
                                assetResults: undefined,
                                selectedCategory: selected,
                                selectedSubCategory: null,
                              });
                              if (selected.attributes) {
                                this.setState({
                                  attributes: selected.attributes,
                                });
                              }
                              this.getSubCategories(
                                selected.assets_categories_id
                              );
                            }
                          }}
                        />
                      </div>
                    )}
                  </div>
                  <div className="relative w-full">
                    <div
                      onClick={() => {
                        if (this.state.selectedCategory) {
                          this.getSubCategories(
                            this.state.selectedCategory.assets_categories_id
                          );
                        }
                        this.setState({
                          assetResults: undefined,
                          openSelectCategory: false,
                          openSelectSubCategory:
                            !this.state.openSelectSubCategory,
                          openSelectBrand: false,
                        });
                        const updatedAttributes = this.state.attributes.map(
                          (attr) => ({
                            ...attr,
                            open: false,
                          })
                        );
                        this.setState({ attributes: updatedAttributes });
                      }}
                      className="flex flex-row items-center justify-between w-full border border-primary-400 rounded-lg p-2 pl-3 cursor-pointer text-gray-400 hover:border-primary-400 hover:text-primary-800"
                    >
                      {this.state.loading ? (
                        <div>Loading, please wait...</div>
                      ) : this.state.selectedSubCategory === null ? (
                        <div className="text-sm font-bold">
                          Choose subcategory
                        </div>
                      ) : (
                        <div className="flex flex-row items-center gap-2">
                          <div>
                            <BsCheckCircleFill className="text-xl text-green-600" />
                          </div>
                          <div className="font-bold text-sm text-black">
                            <label className="text-gray-400">
                              Subcategory -{" "}
                            </label>
                            {this.state.selectedSubCategory.name}
                          </div>
                        </div>
                      )}
                      <div>
                        <MdKeyboardArrowDown className="text-xl" />
                      </div>
                    </div>
                    {this.state.openSelectSubCategory && (
                      <div className="absolute left-0 right-0 z-10 pt-1  animate__animated animate__fadeInUp animate__faster">
                        <SelectCustom
                          loading={this.state.loading}
                          id={"id"}
                          title={"name"}
                          close={() =>
                            this.setState({ openSelectSubCategory: false })
                          }
                          data={this.state.subCategories ?? []}
                          click={(data: { id: string; name: string }) => {
                            const selected = this.state.subCategories?.find(
                              (itm) => itm.id === data.id
                            );
                            if (selected !== undefined) {
                              this.setState({
                                openSelectSubCategory: false,
                                selectedSubCategory: selected,
                                formError: null,
                              });
                            }
                          }}
                        />
                      </div>
                    )}
                  </div>
                  <div className="relative w-full">
                    <div
                      onClick={() => {
                        this.setState({
                          assetResults: undefined,
                          openSelectCategory: false,
                          openSelectSubCategory: false,
                          openSelectBrand: !this.state.openSelectBrand,
                        });
                        const updatedAttributes = this.state.attributes.map(
                          (attr) => ({
                            ...attr,
                            open: false,
                          })
                        );
                        this.setState({ attributes: updatedAttributes });
                      }}
                      className="flex flex-row items-center justify-between w-full border border-primary-400 rounded-lg p-2 pl-3 cursor-pointer text-gray-400 hover:border-primary-400 hover:text-primary-800"
                    >
                      {this.state.selectedBrand == null ? (
                        <div className="text-sm font-bold">Choose brand</div>
                      ) : (
                        <div className="flex flex-row items-center gap-2">
                          <div>
                            <BsCheckCircleFill className="text-xl text-green-600" />
                          </div>
                          <div className="font-bold text-sm text-black">
                            <label className="text-gray-400">Brand - </label>
                            {this.state.selectedBrand.name}
                          </div>
                        </div>
                      )}
                      <div>
                        <MdKeyboardArrowDown className="text-xl" />
                      </div>
                    </div>
                    {this.state.openSelectBrand && (
                      <div className="absolute left-0 right-0 z-10 pt-1  animate__animated animate__fadeInUp animate__faster">
                        <SelectCustom
                          loading={this.state.loading}
                          id={"id"}
                          title={"name"}
                          close={() =>
                            this.setState({ openSelectBrand: false })
                          }
                          data={this.state.brands ?? []}
                          click={(data: { id: string; name: string }) => {
                            const selected = this.state.brands?.find(
                              (itm) => itm.id === data.id
                            );
                            if (selected !== undefined) {
                              this.setState({
                                openSelectBrand: false,
                                selectedBrand: selected,
                                formError: null,
                              });
                            }
                          }}
                        />
                      </div>
                    )}
                  </div>
                  <div className="relative w-full">
                    <div className="flex flex-row items-center justify-between w-full border rounded-lg p-2 pl-3 cursor-pointer text-gray-400 hover:border-primary-400 hover:text-primary-800">
                      <div className="text-sm font-bold">
                        Distribution limit
                      </div>
                      <input
                        value={this.state.bookedAsset}
                        onChange={(e) =>
                          this.setState({
                            bookedAsset: Number(e.target.value) || 0,
                          })
                        }
                        className="text-center border border-primary-700 w-2/3 text-xl text-black font-bold rounded-lg bg-white px-4 py-1"
                      />
                    </div>
                  </div>
                </div>

                <div className="h-44 w-full flex-col flex justify-end">
                  {this.state.formError !== null && (
                    <div className="px-1 py-3">
                      <Alert
                        alertType={AlertType.DANGER}
                        title={this.state.formError.msg}
                        close={() => this.setState({ formError: null })}
                      />
                    </div>
                  )}

                  {
                    <div className="flex flex-col w-full gap-4 items-center text-center mt-4">
                      <span
                        onClick={() => this.handleSubmit()}
                        className="bg-primary-700 cursor-pointer py-3 w-full text-center p-4 text-white text-sm rounded-lg hover:bg-primary-800"
                      >
                        Confirm
                      </span>
                    </div>
                  }
                </div>
              </div>
            </div>
          </Modal>
        )}
      </div>
    );
  }
}