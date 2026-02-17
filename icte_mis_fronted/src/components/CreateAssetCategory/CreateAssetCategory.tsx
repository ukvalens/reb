import React, { Component } from "react";
import BackButton from "../Fragments/BackButton";
import Alert, { AlertType } from "../Alert/Alert";
import { NoResultFound } from "../Fragments/NoResultFound";
import { MdAdd, MdClose } from "react-icons/md";
import { CreateAttribute } from "./CreateAttribute";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";
import { BsTrash } from "react-icons/bs";
import { NewCategoryInterface } from "../../actions";

interface CreateAssetCategoryProps {
  onBack: () => void;
  onCreated: (data: NewCategoryInterface) => void;
}
interface CreateAssetCategoryState {
  category_name: string;
  loading: boolean;
  error: {
    target: "main" | "category_name";
    msg: string;
  } | null;
  attributes: {
    name: string;
    values: string[];
  }[];
  createAttribute: boolean;
  selectedAttributeName: string;
}

export class CreateAssetCategory extends Component<
  CreateAssetCategoryProps,
  CreateAssetCategoryState
> {
  constructor(props: CreateAssetCategoryProps) {
    super(props);
    this.state = {
      category_name: "",
      loading: false,
      error: null,
      attributes: [],
      createAttribute: false,
      selectedAttributeName: "",
    };
  }
  onCreateCategory = () => {
    if (this.state.category_name === "") {
      return this.setState({
        error: { target: "category_name", msg: "Please add category name" },
      });
    }
    if (this.state.attributes.length === 0) {
      return this.setState({
        error: { target: "main", msg: "Please add category specifications" },
      });
    }
    this.props.onCreated({
      attributes: this.state.attributes.map((itm) => ({
        ...itm,
        required: true,
      })),
      name: this.state.category_name,
      status: "1",
    });
  };
  render() {
    if (this.state.createAttribute === true) {
      return (
        <CreateAttribute
          category_name={this.state.category_name}
          onBack={() => this.setState({ createAttribute: false })}
          onSubmitAttribute={(attribute_name: string, values: string[]) => {
            this.setState({
              attributes: [
                ...this.state.attributes.filter(
                  (itm) => itm.name !== attribute_name
                ),
                { name: attribute_name, values: values },
              ],
              createAttribute: false,
            });
          }}
        />
      );
    }
    return (
      <div className="flex flex-col p-3 relative">
        <div className="flex flex-row items-center gap-2 pb-3 mb-5 border-b border-gray-200">
          <BackButton
            title={"Back"}
            className="bg-accent-200 hover:bg-accent-400 text-accent-900 text-sm rounded-md"
            onClick={this.props.onBack}
          />
          <div>
            <div className="font-bold text-xl">Create Asset Category</div>
          </div>
        </div>
        <div className="">
          <div className="w-full flex flex-col mb-2">
            <label className="font-light text-sm">Category Name</label>
            <input
              type="text"
              value={this.state.category_name}
              disabled={this.state.loading}
              onChange={(e) =>
                this.setState({ category_name: e.target.value, error: null })
              }
              className="border border-primary-400 h-10 bg-white rounded-md px-3 py-2 w-full text-sm text-primary-800"
              placeholder="Computer, Scanner, Printer, ..."
            />
          </div>
          {/* Category attributes */}
          {this.state.error?.target === "category_name" && (
            <Alert
              alertType={AlertType.DANGER}
              title={"Invalid input"}
              description={this.state.error.msg}
              close={() => this.setState({ error: null })}
            />
          )}
        </div>

        <div className="my-4">
          <label className="font-light text-sm mb-2">
            Category Specifications{" "}
            <span className="text-xs text-gray-400">
              (e.g RAM, Processor, Screen size, ...)
            </span>
          </label>
          <div className="grid grid-cols-12 gap-2">
            {this.state.attributes.length === 0 ? (
              <div className="col-span-12">
                <NoResultFound
                  title="No Attributes found"
                  description="Please create new asset category specifications"
                />
              </div>
            ) : (
              this.state.attributes.map((attr, a) => (
                <div
                  className="col-span-12 bg-primary-50 text-primary-800 w-full text-xs cursor-pointer rounded-md"
                  key={a + 1}
                >
                  <div className="flex flex-row items-center justify-between gap-0 w-full">
                    <div
                      className="flex flex-row items-center justify-between gap-3 w-full p-2 pl-3 truncate"
                      onClick={() =>
                        this.setState({
                          selectedAttributeName:
                            this.state.selectedAttributeName === attr.name
                              ? ""
                              : attr.name,
                        })
                      }
                    >
                      <div
                        className={`${
                          this.state.selectedAttributeName === attr.name
                            ? "font-bold"
                            : ""
                        } truncate flex flex-row items-center justify-between gap-4 w-full`}
                      >
                        {attr.name}{" "}
                        <span className="font-light text-black">
                          {attr.values.map((attrval) => attrval).join(", ")}
                        </span>
                      </div>

                      <div>
                        {this.state.selectedAttributeName === attr.name ? (
                          <IoIosArrowUp className="text-lg" />
                        ) : (
                          <IoIosArrowDown className="text-lg" />
                        )}
                      </div>
                    </div>
                    <div className="flex flex-row items-center justify-end gap-2 pr-1">
                      <div className="h-7 w-7 rounded-full bg-white border border-white hover:border-red-400 flex items-center justify-center">
                        <BsTrash
                          className="text-lg text-red-600"
                          onClick={() => {
                            if (
                              window.confirm(
                                "Are you sure do you want to remove " +
                                  attr.name +
                                  "?"
                              ) === true
                            ) {
                              this.setState({
                                attributes: this.state.attributes.filter(
                                  (itm) => itm.name !== attr.name
                                ),
                              });
                            }
                          }}
                        />
                      </div>
                    </div>
                  </div>
                  {this.state.selectedAttributeName === attr.name && (
                    <div className="border-t border-primary-300 pt-2 grid grid-cols-12 gap-3 pb-2 px-2">
                      {attr.values.map((val, v) => (
                        <div
                          key={v + 1}
                          className="col-span-12 md:col-span-4 lg:col-span-3 bg-white text-primary-800 text-xs flex flex-row items-center justify-between gap-2 rounded-full p-2"
                        >
                          <div title={val} className="truncate">
                            {val}
                          </div>
                          <div>
                            <MdClose
                              className="text-base cursor-pointer text-red-600"
                              onClick={() => {
                                if (
                                  window.confirm(
                                    "Are you sure do you want to remove " +
                                      val +
                                      "?"
                                  ) === true
                                ) {
                                  if (attr.values.length <= 1) {
                                    return this.setState({
                                      error: {
                                        target: "main",
                                        msg: "Specification should have at least one value. If you insist to remove this value, please remove the specification",
                                      },
                                    });
                                  }
                                  this.setState({
                                    attributes: this.state.attributes.map(
                                      (item) => ({
                                        ...item,
                                        values:
                                          item.name === attr.name &&
                                          item.values.length > 1
                                            ? item.values.filter(
                                                (itm) => itm !== val
                                              )
                                            : item.values,
                                      })
                                    ),
                                  });
                                }
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
            <div className="col-span-12 md:col-span-12">
              <div
                onClick={() => this.setState({ createAttribute: true })}
                className="flex flex-row items-center gap-2 border border-accent-600 rounded-md px-4 py-2 text-sm text-black hover:text-accent-900 cursor-pointer"
              >
                <div>
                  <MdAdd className="text-xl text-accent-900" />
                </div>
                <div>Define Specification</div>
              </div>
            </div>
          </div>
        </div>
        {this.state.error?.target === "main" && (
          <Alert
            alertType={AlertType.DANGER}
            title={"Error Occurred"}
            description={this.state.error.msg}
            close={() => this.setState({ error: null })}
          />
        )}

        <button
          className="mt-2 px-3 py-2 rounded bg-primary-700 hover:bg-primary-800 font-bold text-white cursor-point w-full"
          onClick={() => this.onCreateCategory()}
        >
          {this.state.loading === true ? (
            <span className="animate__animated animate__fadeIn animate__faster animate__infinite">
              Loading, please wait...
            </span>
          ) : (
            "Create category"
          )}
        </button>
      </div>
    );
  }
}
