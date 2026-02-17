import React, { Component } from "react";
import { connect } from "react-redux";
import {
  Auth,
  CategoryInterface,
  FC_GetAllCategories,
  FC_GetAllSubCategories,
  FC_SendAssetsRequest,
  SendAssetsRequestInterface,
  SubCategoryInterface,
  System,
} from "../../actions";
import { StoreState } from "../../reducers";
import { MdAdd, MdKeyboardArrowDown } from "react-icons/md";
import SelectCustom from "../../components/SelectCustom/SelectCustom";
import { BsCheckCircleFill } from "react-icons/bs";
import { AssetUserEnum, DataMigrationUsers } from "../../actions/assets.action";
import { capitalizeFirstLetters } from "../../utils/functions";
import Input from "../../components/Fragments/Input";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import Alert, { AlertType } from "../../components/Alert/Alert";
import { IoCheckbox, IoSquareOutline } from "react-icons/io5";
import { ImCheckboxUnchecked } from "react-icons/im";
import Textarea from "../../components/Fragments/Textarea";
import BackButton from "../../components/Fragments/BackButton";
import { Link } from "react-router-dom";

interface CreateAssetRequestProps {
  auth: Auth;
  system: System;
}
interface CreateAssetRequestState {
  loading: boolean;
  categories: CategoryInterface[] | null;
  openSelectCategory: boolean;
  selectedCategory: CategoryInterface | null;
  selectedSubCategory: SubCategoryInterface | null;
  openSelectSubCategory: boolean;
  subcategories: SubCategoryInterface[] | null;
  loadingSubcategories: boolean;
  error: string;
  openSelectUsers: boolean;
  selectedUsers: AssetUserEnum | null;
  total_requested_assets: string;
  reason: string;
  success: string;
  checklist: Checklist;
  hasAllCheckList: boolean;
}

export type Checklist = {
  [key: string]: boolean;
};

class _CreateAssetRequest extends Component<
  CreateAssetRequestProps,
  CreateAssetRequestState
> {
  constructor(props: CreateAssetRequestProps) {
    super(props);
    this.state = {
      loading: false,
      categories: null,
      loadingSubcategories: false,
      openSelectCategory: false,
      openSelectSubCategory: false,
      selectedCategory: null,
      selectedSubCategory: null,
      subcategories: null,
      error: "",
      openSelectUsers: false,
      selectedUsers: null,
      total_requested_assets: "",
      reason: "",
      success: "",
      checklist: {},
      hasAllCheckList: false,
    };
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
        }
        if (res?.type === "ERROR") {
          this.setState({ error: res.msg, loading: false, categories: [] });
        }
      }
    );
  };
  getSubcategories = (category_id: string) => {
    this.setState({ loadingSubcategories: true, subcategories: [] });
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
        this.setState({ loadingSubcategories: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            subcategories: res.data,
            error: "",
            loadingSubcategories: false,
            openSelectSubCategory: true,
            selectedSubCategory: null,
          });
        }
        if (res?.type === "ERROR") {
          this.setState({
            subcategories: [],
            loadingSubcategories: false,
            error: res.msg,
          });
        }
      }
    );
  };

  submitRequest = () => {
    console.log("checklist", this.state.checklist);
    if (this.state.loading === false) {
      if (this.state.hasAllCheckList === false) {
        return this.setState({
          error: "Please confirm that you have all of the requirements",
        });
      }
      if (this.state.selectedCategory === null) {
        return this.setState({ error: "Choose asset category" });
      }
      if (this.state.selectedSubCategory === null) {
        return this.setState({ error: "Choose asset subcategory" });
      }
      if (this.state.selectedUsers === null) {
        return this.setState({ error: "Choose users group" });
      }
      if (this.state.total_requested_assets === "") {
        return this.setState({
          error: "Please type number assets to be requested",
        });
      }
      if (
        this.props.auth.user !== null &&
        this.props.auth.user.school === null
      ) {
        return this.setState({
          error: "School information io not found!",
        });
      }
      if (
        this.props.auth.user !== null &&
        this.props.auth.user.school !== null
      ) {
        this.setState({ loading: true });
        const data: SendAssetsRequestInterface = {
          assets_number: this.state.total_requested_assets,
          category_id:
            this.state.selectedCategory.assets_categories_id.toString(),
          checklist: this.state.checklist,
          reason: this.state.reason,
          school_code: this.props.auth.user.school.school_code,
          subcategory_id: this.state.selectedSubCategory.id,
          users: this.state.selectedUsers,
        };

        FC_SendAssetsRequest(data, (loading, res) => {
          this.setState({ loading });
          if (res?.type === "SUCCESS") {
            this.setState({
              success: res.msg,
              loading: false,
              error: "",
              total_requested_assets: "",
              selectedCategory: null,
              selectedSubCategory: null,
              selectedUsers: null,
              reason: "",
            });
          }
          if (res?.type === "ERROR") {
            this.setState({ success: "", error: res.msg, loading: false });
          }
        });
      }
    }
  };

  componentDidMount(): void {
    this.getCategories();
  }

  updateChecklist = (selectedCategory: CategoryInterface | null) => {
    console.log("selectedCategory", selectedCategory);
    if (selectedCategory == null || !selectedCategory?.checklist) {
      this.setState({ checklist: {} });
      return;
    }

    const initialChecklist: Checklist = {};
    console.log("checklist", selectedCategory.checklist);
    for (const key in selectedCategory?.checklist) {
      if (selectedCategory.checklist.hasOwnProperty(key)) {
        initialChecklist[key] = false;
      }
    }

    console.log("initialChecklist", initialChecklist);
    this.setState({ checklist: initialChecklist });
  };

  handleCheckboxToggle = (key: string) => {
    this.setState((prevState) => ({
      checklist: {
        ...prevState.checklist,
        [key]: !prevState.checklist[key],
      },
    }));
  };

  render() {
    const { checklist } = this.state;
    return (
      <div>
        <div className="flex flex-row items-center gap-2 px-2 py-3 bg-white rounded-b-md mb-2">
          <Link to={"/requests"}>
            <BackButton
              title="Back to list"
              className="bg-accent-200 text-accent-900 text-sm text-center rounded-lg"
            />
          </Link>
          <div>
            <MdAdd className="text-2xl text-primary-800" />
          </div>
          <div className="font-bold text-xl">Request an Asset</div>
        </div>
        <div className="rounded-lg bg-white p-3">
          <div className="col-span-12 p-2">
            <div className="mb-3 grid grid-cols-12 gap-2">
              <div className="col-span-12 md:col-span-6 relative w-full mb-3">
                <div className="text-sm mb-1">Choose asset category</div>
                <div
                  onClick={() =>
                    this.setState({
                      openSelectCategory: !this.state.openSelectCategory,
                      openSelectSubCategory: false,
                    })
                  }
                  className="flex flex-row items-center justify-between w-full border rounded-lg p-2 pl-3 cursor-pointer text-gray-400 hover:border-primary-400 hover:text-primary-800"
                >
                  {this.state.selectedCategory === null ? (
                    <div className="text-sm font-bold">Choose category</div>
                  ) : (
                    <div className="flex flex-row items-center gap-2">
                      <div>
                        <BsCheckCircleFill className="text-xl text-green-500" />
                      </div>
                      <div className="font-bold text-sm text-black">
                        {capitalizeFirstLetters(
                          this.state.selectedCategory.assets_categories_name
                        )}
                      </div>
                    </div>
                  )}
                  <div>
                    <MdKeyboardArrowDown className="text-xl" />
                  </div>
                </div>
                {this.state.openSelectCategory === true && (
                  <div className="absolute left-0 right-0 z-10 pt-1 animate__animated animate__fadeInUp animate__faster">
                    <SelectCustom
                      loading={this.state.loading}
                      id={"assets_categories_id"}
                      title={"assets_categories_name"}
                      close={() => this.setState({ openSelectCategory: false })}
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
                          this.updateChecklist(selected);
                          this.setState({
                            openSelectCategory: false,
                            selectedCategory: selected,
                            error: "",
                            selectedSubCategory: null,
                          });
                          this.getSubcategories(data.assets_categories_id);
                        }
                      }}
                    />
                  </div>
                )}
              </div>
              <div className="col-span-12 md:col-span-6 relative w-full mb-3">
                <div className="text-sm mb-1">Choose asset subcategory</div>
                <div
                  onClick={() =>
                    this.state.selectedCategory !== null
                      ? this.setState({
                          openSelectSubCategory:
                            !this.state.openSelectSubCategory,
                        })
                      : this.setState({
                          openSelectCategory: !this.state.openSelectCategory,
                        })
                  }
                  className="flex flex-row items-center justify-between w-full border rounded-lg p-2 pl-3 cursor-pointer text-gray-400 hover:border-primary-400 hover:text-primary-800"
                >
                  {this.state.loadingSubcategories === true ? (
                    <div>Loading, please wait...</div>
                  ) : this.state.selectedSubCategory === null ? (
                    <div className="text-sm font-bold">Choose subcategory</div>
                  ) : (
                    <div className="flex flex-row items-center gap-2">
                      <div>
                        <BsCheckCircleFill className="text-xl text-green-500" />
                      </div>
                      <div className="font-bold text-sm text-black">
                        {capitalizeFirstLetters(
                          this.state.selectedSubCategory.name
                        )}
                      </div>
                    </div>
                  )}
                  <div>
                    <MdKeyboardArrowDown className="text-xl" />
                  </div>
                </div>
                {this.state.openSelectSubCategory === true && (
                  <div className="absolute left-0 right-0 z-10 pt-1 animate__animated animate__fadeInUp animate__faster">
                    <SelectCustom
                      loading={this.state.loading}
                      id={"id"}
                      title={"name"}
                      close={() =>
                        this.setState({ openSelectSubCategory: false })
                      }
                      data={this.state.subcategories ?? []}
                      click={(data: { id: string; name: string }) => {
                        const selected = this.state.subcategories?.find(
                          (itm) => itm.id === data.id
                        );
                        if (selected !== undefined) {
                          this.setState({
                            openSelectSubCategory: false,
                            selectedSubCategory: selected,
                            error: "",
                          });
                        }
                      }}
                    />
                  </div>
                )}
              </div>
              <div className="col-span-12 md:col-span-6 relative w-full mb-3">
                <div className="text-sm mb-1">Choose users group</div>
                <div
                  onClick={() =>
                    this.setState({
                      openSelectUsers: !this.state.openSelectUsers,
                    })
                  }
                  className="flex flex-row items-center justify-between w-full border rounded-lg p-2 pl-3 cursor-pointer text-gray-400 hover:border-primary-400 hover:text-primary-800"
                >
                  {this.state.loadingSubcategories === true ? (
                    <div>Loading, please wait...</div>
                  ) : this.state.selectedUsers === null ? (
                    <div className="text-sm font-bold">Choose users group</div>
                  ) : (
                    <div className="flex flex-row items-center gap-2">
                      <div>
                        <BsCheckCircleFill className="text-xl text-green-500" />
                      </div>
                      <div className="font-bold text-sm text-black">
                        {this.state.selectedUsers.includes("_")
                          ? this.state.selectedUsers.replace("_", " ")
                          : this.state.selectedUsers}
                      </div>
                    </div>
                  )}
                  <div>
                    <MdKeyboardArrowDown className="text-xl" />
                  </div>
                </div>
                {this.state.openSelectUsers === true && (
                  <div className="absolute left-0 right-0 z-10 pt-1 animate__animated animate__fadeInUp animate__faster">
                    <SelectCustom
                      loading={this.state.loading}
                      id={"id"}
                      title={"name"}
                      close={() => this.setState({ openSelectUsers: false })}
                      data={DataMigrationUsers.map((item) => ({
                        id: item,
                        name:
                          (item.includes("_") ? item.replace("_", " ") : item) +
                          "S",
                      }))}
                      click={(data: { id: AssetUserEnum; name: string }) => {
                        this.setState({
                          selectedUsers: data.id,
                          openSelectUsers: false,
                          openSelectSubCategory: false,
                          openSelectCategory: false,
                        });
                      }}
                    />
                  </div>
                )}
              </div>
              <div className="col-span-12 md:col-span-6">
                <Input
                  title={"Number of Requested Assets"}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    this.setState({
                      total_requested_assets: e.target.value,
                      error: "",
                    })
                  }
                  disabled={this.state.loading}
                  value={this.state.total_requested_assets}
                  error={""}
                  type={"text"}
                  className="bg-white rounded-lg font-bold"
                />
              </div>
              <div className="col-span-12">
                <Textarea
                  title={"Describe assets request reason"}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                    this.setState({
                      reason: e.target.value,
                      error: "",
                    })
                  }
                  disabled={this.state.loading}
                  value={this.state.reason}
                  error={""}
                  className="bg-white rounded-lg font-bold"
                />
              </div>
            </div>
            {this.state.selectedCategory !== null && (
              <div className="bg-accent-200 rounded-lg p-3 mb-4">
                <div className="font-bold text-md mb-3 uppercase text-accent-900">
                  Checklist details
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {this.state.selectedCategory.checklist &&
                    Object.keys(this.state.selectedCategory.checklist).map(
                      (key, i) => (
                        <div
                          key={i}
                          className=" flex flex-row items-center gap-2 hover:border-b font-medium cursor-pointer"
                          onClick={() => this.handleCheckboxToggle(key)}
                        >
                          <div>
                            {checklist[key] ? (
                              <IoCheckbox className="text-2xl text-green-500" />
                            ) : (
                              <IoSquareOutline className="text-2xl text-gray-500" />
                            )}
                          </div>
                          <div className="text-black text-sm hover:text-green-900 font-medium">
                            {capitalizeFirstLetters(key.replaceAll("_", " "))}
                          </div>
                        </div>
                      )
                    )}
                </div>
              </div>
            )}
            {this.state.selectedCategory !== null && (
              <div className="flex flex-row items-center gap-2 mt-4 mb-4 text-sm pl-3">
                <div
                  className="cursor-pointer"
                  onClick={() =>
                    this.setState({
                      hasAllCheckList: !this.state.hasAllCheckList,
                      error: "",
                      success: "",
                    })
                  }
                >
                  {this.state.hasAllCheckList === true ? (
                    <IoCheckbox className="text-3xl text-green-500" />
                  ) : (
                    <ImCheckboxUnchecked className="text-2xl text-yellow-500" />
                  )}
                </div>
                <div>
                  I confirm that the all of the above checked requirements to
                  request {this.state.selectedCategory.assets_categories_name}{" "}
                  are true.
                </div>
              </div>
            )}
            {this.state.error !== "" && (
              <div className="pb-3">
                <Alert
                  alertType={AlertType.DANGER}
                  title={this.state.error}
                  close={() => this.setState({ error: "", success: "" })}
                />
              </div>
            )}
            {this.state.success !== "" && (
              <div className="pb-3">
                <Alert
                  alertType={AlertType.SUCCESS}
                  title={this.state.success}
                  close={() => this.setState({ error: "", success: "" })}
                />
              </div>
            )}
            <div className="flex flex-row items-center w-full">
              <div
                onClick={() => this.submitRequest()}
                className="flex flex-row items-center justify-center font-bold gap-2 px-5 py-2 rounded-lg text-base cursor-pointer bg-primary-700 hover:bg-primary-800 text-white"
              >
                {this.state.loading === true && (
                  <div>
                    <AiOutlineLoading3Quarters className="text-xl text-yellow-100 animate-spin font-bold" />
                  </div>
                )}
                {this.state.loading === false ? (
                  <div>Submit Request</div>
                ) : (
                  <div className="animate__animated animate__fadeIn animate__infinite">
                    Please wait...
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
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

export const CreateAssetRequest = connect(
  mapStateToProps,
  {}
)(_CreateAssetRequest);
