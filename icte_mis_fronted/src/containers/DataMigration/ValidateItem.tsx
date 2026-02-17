import React, { Component, Fragment } from "react";
import SearchInput from "../../components/Fragments/SearchInput";
import { BsCheckCircleFill } from "react-icons/bs";
import { MdClose } from "react-icons/md";
import { search } from "../../utils/functions";

interface ValidateItemProps {
  itemType: "SUBCATEGORY" | "BRAND" | "LEVEL" | "USER" | "CONDITION";
  validData: string[];
  currentData: string; // Invalid data
  onClose: () => void;
  onSuccess: (data: { oldData: string; validData: string }) => void;
}
interface ValidateItemState {
  searchValue: string;
}

export class ValidateItem extends Component<
  ValidateItemProps,
  ValidateItemState
> {
  constructor(props: ValidateItemProps) {
    super(props);
    this.state = {
      searchValue: "",
    };
  }
  render() {
    return (
      <div
        className={`absolute ${
          this.props.itemType === "LEVEL"
            ? "left-0 lg:right-0 lg:left-auto"
            : this.props.itemType === "USER" ||
              this.props.itemType === "CONDITION"
            ? "lg:-bottom-36"
            : "lg:left-0"
        } z-10 -mt-1 pb-6`}
      >
        <div
          className="bg-green-50 rounded-xl p-1 border-4 border-green-600 animate__animated animate__fadeInUp animate__faster"
          style={{ minWidth: "600px" }}
        >
          <div className="mb-2 text-green-600 pl-2 pt-1 w-full flex flex-row items-center justify-between gap-2">
            <div>
              <div className="text-base text-black uppercase font-bold">
                Wrong value:{" "}
                <span className="line-through text-red-600 font-bold">
                  {this.props.currentData}
                </span>
              </div>
              <div className="text-black text-sm">Choose correct value</div>
            </div>
            <div>
              <div
                onClick={this.props.onClose}
                className="h-10 w-10 rounded-full bg-red-50 text-red-600 hover:bg-red-600 hover:text-white cursor-pointer flex items-center justify-center"
              >
                <MdClose className="text-2xl" />
              </div>
            </div>
          </div>
          <div className="bg-white p-3 w-full rounded-b-lg">
            <SearchInput
              searchData={this.state.searchValue}
              onChange={(value: string) =>
                this.setState({ searchValue: value })
              }
            />
            <div className="text-sm pt-2">
              {(
                search(
                  this.props.validData.map((item) => ({ data: item })),
                  this.state.searchValue
                ) as { data: string }[]
              ).map((item, i) => (
                <Fragment>
                  <div
                    key={i + 1}
                    className="flex flex-row items-center justify-between gap-2 w-full p-2 px-3 rounded-md cursor-pointer group hover:bg-green-500 hover:text-white"
                    onClick={() =>
                      this.props.onSuccess({
                        oldData: this.props.currentData,
                        validData: item.data,
                      })
                    }
                  >
                    <div className="w-full flex flex-row items-center gap-2">
                      <div>
                        <MdClose className="text-base text-red-600 group-hover:text-white" />
                      </div>
                      <div className="line-through text-gray-400 group-hover:text-white">
                        {this.props.currentData}
                      </div>
                    </div>
                    <div className="text-green-600 group-hover:text-white w-full flex flex-row items-center gap-2">
                      <div>
                        <BsCheckCircleFill className="text-lg" />
                      </div>
                      <div className="uppercase text-black group-hover:text-white font-semibold">
                        {item.data}
                      </div>
                    </div>
                  </div>
                  <div className="border-b w-full border-gray-100"></div>
                </Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }
}
