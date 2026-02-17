import React, { Component } from "react";
import Modal, { ModalSize, Themes } from "../../components/Modal/Modal";
import BackButton from "../../components/Fragments/BackButton";
import { TbSchool } from "react-icons/tb";
import {
  CategoryInterface,
  Checklist,
  FC_GetAllSubCategories,
  FC_SendAssetsRequest,
  SendAssetsRequestInterface,
  SubCategoryInterface,
} from "../../actions";
import { BsCheckCircleFill } from "react-icons/bs";
import { MdKeyboardArrowDown } from "react-icons/md";
import SelectCustom from "../../components/SelectCustom/SelectCustom";
import { FormErrorInterface } from "../Assets/definitions";
import { AssetUserEnum } from "../../actions/assets.action";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

export enum RequestStatus {
  WAITING = "Waiting",
  PENDING = "Pending",
  APPROVED = "Approved",
}

interface AddAssetRequestProps {
  setOpenAddRequest: () => void;
  categories: CategoryInterface[] | null;
}

interface AddAssetRequestState {
  loading: boolean;
  school_code: string;
  category_id: string | null;
  subcategory_id: string | null;
  assets_number: number;
  reason: string;
  checklist: Checklist | null;
  openSelectCategory: boolean;
  openSelectSubCategory: boolean;
  selectedCategory: CategoryInterface | null;
  selectedSubCategory: SubCategoryInterface | null;
  subCategories: SubCategoryInterface[] | null;
  formError: FormErrorInterface | null;
  assetNumber: number | null;
  selectedAssetUser: AssetUserEnum | null;
  openSelectUser: boolean;
  openSelectNumber: boolean;
}

export class AddAssetRequest extends Component<
  AddAssetRequestProps,
  AddAssetRequestState
> {
  constructor(props: AddAssetRequestProps) {
    super(props);
    this.state = {
      loading: false,
      school_code: "",
      category_id: null,
      subcategory_id: null,
      assets_number: 0,
      reason: "",
      checklist: {},
      openSelectCategory: false,
      openSelectSubCategory: false,
      selectedCategory: null,
      selectedSubCategory: null,
      subCategories: null,
      formError: null,
      assetNumber: null,
      selectedAssetUser: null,
      openSelectUser: false,
      openSelectNumber: false,
    };
  }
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
  };

  getAssetUser = (): { id: number; name: AssetUserEnum }[] => {
    return [
      {
        id: 1,
        name: AssetUserEnum.SCHOOL,
      },
      {
        id: 2,
        name: AssetUserEnum.HEAD_TEACHER,
      },
      {
        id: 3,
        name: AssetUserEnum.STAFF,
      },
      {
        id: 4,
        name: AssetUserEnum.TEACHER,
      },
      {
        id: 5,
        name: AssetUserEnum.STUDENT,
      },
    ];
  };

  getAssetNumbers = (): { id: number; value: string }[] | null => {
    if (!this.state.selectedAssetUser) return null;

    switch (this.state.selectedAssetUser) {
      case AssetUserEnum.HEAD_TEACHER:
      case AssetUserEnum.STAFF:
      case AssetUserEnum.TEACHER:
      case AssetUserEnum.SCHOOL:
        return [
          {
            id: 1,
            value: "5",
          },
          {
            id: 2,
            value: "10",
          },
          {
            id: 3,
            value: "15",
          },
          {
            id: 4,
            value: "20",
          },
        ];

      case AssetUserEnum.STUDENT:
        return [
          {
            id: 1,
            value: "25",
          },
          {
            id: 2,
            value: "50",
          },
          {
            id: 3,
            value: "100",
          },
        ];
      default:
        return [];
    }
  };

  getChecklist = (): string[] => {
    return [
      "school_has_compound_wall",
      "school_has_electricity",
      "school_has_security_guard",
      "school_has_smart_rooms",
    ];
  };

  handleChange = (reason: string) => {
    this.setState({ reason });
  };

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
    if (this.state.selectedAssetUser === null) {
      this.setState({
        formError: {
          target: "asset user",
          msg: "please select asset user",
        },
      });
      return;
    }
    if (this.state.assetNumber === 0) {
      this.setState({
        formError: {
          target: "asset number",
          msg: "please add asset number",
        },
      });
      return;
    }

    const data: SendAssetsRequestInterface = {
      school_code: "110103",
      category_id: this.state.selectedCategory.assets_categories_id.toString(),
      subcategory_id: this.state.selectedSubCategory.id,
      assets_number: (this.state.assetNumber ?? "").toString(),
      reason: this.state.reason,
      checklist: {
        school_has_electricity: true,
        school_has_smart_rooms: true,
        school_has_security_guard: true,
        school_has_compound_wall: true,
      },
      users: AssetUserEnum.STUDENT,
    };

    FC_SendAssetsRequest(data, (loading, res) => {
      this.setState({ loading });
      if (res?.type === "SUCCESS") {
        console.log(res.data);
      }
    });
  };

  render() {
    return (
      <Modal
        backDrop={true}
        theme={Themes.default}
        close={() => this.props.setOpenAddRequest()}
        backDropClose={true}
        widthSizeClass={ModalSize.extraExtraLarge}
        displayClose={false}
        padding={{
          title: undefined,
          body: undefined,
          footer: undefined,
        }}
      >
        <div className="flex flex-col gap-4 p-4 w-full">
          <div className="flex justify-between items-start gap-2 text-lg w-full">
            <div className="flex items-center gap-2">
              <BackButton
                onClick={() => this.props.setOpenAddRequest()}
                title="Back"
                className="bg-primary-50 hover:bg-primary-100 text-primary-800 text-sm font-normal rounded-md"
              />
              <div className="text-2xl font-bold">Add Request</div>
            </div>
            <div className="flex gap-2">
              <div className="text-center bg-primary-50 hover:bg-primary-100 text-primary-800 text-sm font-normal rounded-md">
                <TbSchool className="text-2xl m-4" />
              </div>
            </div>
          </div>
          <div className="">
            <div className="mb-3 flex flex-row items-center justify-between gap-4">
              <div className="relative w-full">
                <div
                  onClick={() => {
                    this.setState({
                      openSelectCategory: !this.state.openSelectCategory,
                      openSelectSubCategory: false,
                      openSelectNumber: false,
                    });
                  }}
                  className="flex flex-row items-center justify-between w-full rounded-lg p-4 border-2 border-blue-300 cursor-pointer text-gray-400 hover:border-primary-400 hover:text-primary-800"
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
                      close={() => this.setState({ openSelectCategory: false })}
                      data={this.props.categories ?? []}
                      click={(data: {
                        assets_categories_id: string;
                        assets_categories_name: string;
                      }) => {
                        const selected = this.props.categories?.find(
                          (itm) =>
                            itm.assets_categories_id.toString() ===
                            data.assets_categories_id.toString()
                        );
                        if (selected !== undefined) {
                          this.setState({
                            openSelectCategory: false,
                            selectedCategory: selected,
                            selectedSubCategory: null,
                          });
                          this.getSubCategories(selected.assets_categories_id);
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
                      openSelectCategory: false,
                      openSelectNumber: false,
                      openSelectSubCategory: !this.state.openSelectSubCategory,
                    });
                  }}
                  className="flex flex-row items-center justify-between w-full p-4 border-2 border-blue-300 rounded-lg cursor-pointer text-gray-400 hover:border-primary-400 hover:text-primary-800"
                >
                  {this.state.loading ? (
                    <div>Loading, please wait...</div>
                  ) : this.state.selectedSubCategory === null ? (
                    <div className="text-sm font-bold">Choose subcategory</div>
                  ) : (
                    <div className="flex flex-row items-center gap-2">
                      <div>
                        <BsCheckCircleFill className="text-xl text-green-600" />
                      </div>
                      <div className="font-bold text-sm text-black">
                        <label className="text-gray-400">Subcategory - </label>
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
                      openSelectSubCategory: false,
                      openSelectCategory: false,
                      openSelectUser: !this.state.openSelectUser,
                    });
                  }}
                  className="flex flex-row items-center justify-between w-full p-4 border-2 border-blue-300 rounded-lg cursor-pointer text-gray-400 hover:border-primary-400 hover:text-primary-800"
                >
                  {this.state.loading ? (
                    <div>Loading, please wait...</div>
                  ) : this.state.selectedAssetUser === null ? (
                    <div className="text-sm font-bold">Choose Asset User</div>
                  ) : (
                    <div className="flex flex-row items-center gap-2">
                      <div>
                        <BsCheckCircleFill className="text-xl text-green-600" />
                      </div>
                      <div className="font-bold text-sm text-black">
                        <label className="text-gray-400">Assets For - </label>
                        {this.state.selectedAssetUser}
                      </div>
                    </div>
                  )}
                  <div>
                    <MdKeyboardArrowDown className="text-xl" />
                  </div>
                </div>
                {this.state.openSelectUser && (
                  <div className="absolute left-0 right-0 z-10 pt-1  animate__animated animate__fadeInUp animate__faster">
                    <SelectCustom
                      loading={this.state.loading}
                      id={"id"}
                      title={"name"}
                      close={() => this.setState({ openSelectUser: false })}
                      data={this.getAssetUser() ?? []}
                      click={(data: { id: number; name: string }) => {
                        const selected = this.getAssetUser().find(
                          (itm) => itm.id === data.id
                        );
                        if (selected) {
                          this.setState({
                            openSelectUser: false,
                            selectedAssetUser: selected.name,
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
                      openSelectCategory: false,
                      openSelectSubCategory: false,
                      openSelectUser: false,
                      openSelectNumber: !this.state.openSelectNumber,
                    });
                  }}
                  className="flex flex-row items-center justify-between w-full p-4 border-2 border-blue-300 rounded-lg cursor-pointer text-gray-400 hover:border-primary-400 hover:text-primary-800"
                >
                  {this.state.loading ? (
                    <div>Loading, please wait...</div>
                  ) : this.state.assetNumber === null ? (
                    <div className="text-sm font-bold">Choose Number</div>
                  ) : (
                    <div className="flex flex-row items-center gap-2">
                      <div>
                        <BsCheckCircleFill className="text-xl text-green-600" />
                      </div>
                      <div className="font-bold text-sm text-black gap-2">
                        <label className="text-gray-400">Request - </label>
                        {this.state.assetNumber}
                      </div>
                    </div>
                  )}
                  <div>
                    <MdKeyboardArrowDown className="text-xl" />
                  </div>
                </div>
                {this.state.openSelectNumber && (
                  <div className="absolute left-0 right-0 z-10 pt-1  animate__animated animate__fadeInUp animate__faster">
                    <SelectCustom
                      loading={this.state.loading}
                      id={"id"}
                      title={"value"}
                      close={() => this.setState({ openSelectNumber: false })}
                      data={this.getAssetNumbers() ?? []}
                      click={(data: { id: number; value: string }) => {
                        const selected = this.getAssetNumbers()?.find(
                          (itm) => itm.id === data.id
                        );
                        if (selected !== undefined) {
                          this.setState({
                            openSelectNumber: false,
                            assetNumber: parseInt(selected.value),
                            formError: null,
                          });
                        }
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
            <div className="flex w-full gap-4">
              <div className="text-left text-sm text-black pt-3 w-1/4 h-min ">
                <label className="text-gray-400 font-semibold">
                  CheckList:{" "}
                </label>
                <ul className="h-full bg-primary-50 rounded-md p-4 flex flex-col gap-2">
                  {this.state.selectedCategory &&
                    this.getChecklist().map((item, index) => (
                      <li
                        key={index}
                        className="px-4 py-3 w-full bg-white shadow-sm gap-3 flex animate__animated animate__fadeIn animate_faster cursor-pointer hover:bg-green-100"
                      >
                        <BsCheckCircleFill className="text-xl text-green-600" />
                        {item}
                      </li>
                    ))}
                </ul>
              </div>
              <div className="text-left text-sm text-black pt-3 w-3/4 h-min">
                <label className="text-gray-400 font-semibold">
                  Request Reason:{" "}
                </label>
                <ReactQuill
                  theme="snow"
                  value={this.state.reason}
                  onChange={this.handleChange}
                  className="w-full bg-white rounded-lg overflow-hidden h-96 text-sm"
                  placeholder="Write message here"
                />
              </div>
            </div>
            <div
              onClick={() => {
                this.handleSubmit();
              }}
              className={`px-4 py-2 mt-4 text-center gap-2 rounded-lg bg-green-600 hover:bg-green-700 text-white cursor-pointer ${
                this.state.loading && "animate__animated animate-pulse"
              }`}
            >
              {this.state.loading ? "Please wait ..." : "Submit Request"}
            </div>
          </div>
        </div>
      </Modal>
    );
  }
}
