import React, { Component } from "react";
import BackButton from "../Fragments/BackButton";
import Input from "../Fragments/Input";
import { MdClose } from "react-icons/md";
import Alert, { AlertType } from "../Alert/Alert";

interface CreateAttributeProps {
  category_name: string;
  onBack: () => void;
  onSubmitAttribute: (attribute_name: string, values: string[]) => void;
}
interface CreateAttributeState {
  attribute_name: string;
  values: string[];
  error: {
    target: "main" | "attribute_name";
    msg: string;
  } | null;
  valueAdded: string;
}

export class CreateAttribute extends Component<
  CreateAttributeProps,
  CreateAttributeState
> {
  constructor(props: CreateAttributeProps) {
    super(props);
    this.state = {
      attribute_name: "",
      error: null,
      values: [],
      valueAdded: "",
    };
  }
  onCreateAttribute = () => {
    if (this.state.attribute_name === "") {
      return this.setState({
        error: {
          target: "attribute_name",
          msg: "Please fill specification name",
        },
      });
    }
    if (this.state.values.length === 0) {
      return this.setState({
        error: { target: "main", msg: "Please add specification values" },
      });
    }
    this.props.onSubmitAttribute(this.state.attribute_name, this.state.values);
  };
  render() {
    return (
      <div className="animate__animated animate__fadeInUp animate__faster">
        <div className="flex flex-row items-center gap-2 px-3 py-2 mb-2 border-b">
          <BackButton
            title="Back"
            className="bg-accent-200 hover:bg-accent-400 text-accent-900 text-sm rounded-md"
            onClick={this.props.onBack}
          />
          <div>
            <div className="font-bold">Create Category Attribute</div>
            <div className="text-xs text-primary-800">
              {this.props.category_name}
            </div>
          </div>
        </div>
        <div className="p-3">
          <div className="text-xs">
            Specification name{" "}
            <span className="text-gray-400">
              (RAM, Processor, Screen size, etc)
            </span>
          </div>
          <Input
            title={""}
            onChange={(e) =>
              this.setState({ attribute_name: e.target.value, error: null })
            }
            disabled={false}
            value={this.state.attribute_name}
            error={
              this.state.error?.target === "attribute_name"
                ? this.state.error.msg
                : ""
            }
            type={"text"}
            className="w-full bg-white border-primary-400"
          />
          <div className="mt-2 w-full">
            <div className="text-xs">
              Specification values{" "}
              <span className="text-gray-400">
                (4GB, i3, i7, 13-inch, etc.)
              </span>
            </div>
            <form
              onSubmit={(e: React.FormEvent<HTMLFormElement>) => {
                e.preventDefault();
                this.state.valueAdded !== "" &&
                  this.setState({
                    values: [
                      ...this.state.values.filter(
                        (itm) => itm !== this.state.valueAdded
                      ),
                      this.state.valueAdded,
                    ],
                    valueAdded: "",
                  });
              }}
              className="flex flex-row items-center justify-between gap-2 bg-primary-50 py-3 px-2 w-full rounded-md"
            >
              <Input
                title={""}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  this.setState({
                    valueAdded: e.target.value,
                  })
                }
                disabled={false}
                value={this.state.valueAdded}
                error={""}
                type={"text"}
                className="w-full bg-white border-white focus:outline-none"
              />
              <button
                type="submit"
                className="px-6 py-2 rounded-md text-sm border border-accent-600 text-accent-900 bg-white hover:text-white hover:border-white hover:bg-primary-800 cursor-pointer"
              >
                <div className="truncate">Add value</div>
              </button>
            </form>
            {this.state.values.length > 0 && (
              <div className="grid grid-cols-12 gap-3 p-3 border rounded-lg border-primary-400 mt-3">
                {this.state.values.map((item, i) => (
                  <div
                    key={i + 1}
                    className="col-span-12 md:col-span-4 lg:col-span-3 bg-primary-50 text-primary-800 text-xs flex flex-row items-center justify-between gap-2 rounded-full p-2"
                  >
                    <div>{item}</div>
                    <div>
                      <MdClose
                        className="text-base cursor-pointer text-red-600"
                        onClick={() =>
                          window.confirm(
                            "Are you sure do you want to remove " + item + "?"
                          ) === true &&
                          this.setState({
                            values: this.state.values.filter(
                              (itm) => itm !== item
                            ),
                          })
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
            {this.state.error?.target === "main" && (
              <div>
                <Alert
                  alertType={AlertType.DANGER}
                  title={""}
                  description={this.state.error.msg}
                  close={() => this.setState({ error: null })}
                />
              </div>
            )}
            <div className="mt-3 w-full">
              <div
                onClick={() => this.onCreateAttribute()}
                className="w-full bg-primary-800 text-white hover:bg-primary-900 rounded-md px-5 py-2 text-sm font-normal text-center cursor-pointer"
              >
                Create{" "}
                {this.state.attribute_name !== "" && (
                  <span className="font-bold text-yellow-300">{`(${this.state.attribute_name})`}</span>
                )}{" "}
                specification
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
