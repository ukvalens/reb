import React, { Component } from "react";
import {
  IoIosArrowBack,
  IoIosArrowDown,
  IoIosArrowForward,
  IoIosMore,
  IoMdArrowDropup,
} from "react-icons/io";
import { commaFy } from "../../utils/functions";

interface PageNumberSectionProps {
  selectedPageNumber: number;
  limit: number;
  totalPages: number;
  onSetPageNumber: (page: number) => void;
}
interface PageNumberSectionState {
  viewPageNumbers: boolean;
}

export class PageNumberSection extends Component<
  PageNumberSectionProps,
  PageNumberSectionState
> {
  constructor(props: PageNumberSectionProps) {
    super(props);
    this.state = {
      viewPageNumbers: false,
    };
  }
  getPages = (): number[] => {
    var res: number[] = [];
    var i = 0;
    while (i < this.props.totalPages) {
      i += 1;
      res.push(i);
    }
    return res;
  };
  GetLeftPages = (currentPage: number) => {
    var res: number[] = [];
    var i = 0;
    while (currentPage - 3 < currentPage) {
      i += 1;
      res.push(i);
    }
    return res;
  };
  GetRightPages = () => {};
  render() {
    return (
      <div className="py-3 px-3 text-xs font-semibold relative">
        {this.state.viewPageNumbers === true && (
          <div className="absolute right-16 bottom-11">
            <div>
              <IoMdArrowDropup className="text-2xl text-gray-400" />
            </div>
          </div>
        )}
        <div className="flex flex-row items-center justify-between">
          <div
            onClick={() =>
              this.setState({ viewPageNumbers: !this.state.viewPageNumbers })
            }
            className="rounded-md p-2 px-3 pr-2 flex flex-row items-center justify-center gap-2 cursor-pointer bg-accent-200 text-accent-900"
          >
            <span>
              Page {commaFy(this.props.selectedPageNumber)} of{" "}
              {commaFy(this.props.totalPages)}
            </span>
            <div>
              <IoIosArrowDown className="text-lg" />
            </div>
          </div>
          <div className="rounded-md flex flex-row items-center gap-1">
            <div
              onClick={() =>
                this.props.selectedPageNumber > 1 &&
                this.props.onSetPageNumber(this.props.selectedPageNumber - 1)
              }
              className={`p-2 border border-gray-400 rounded-full hover:bg-accent-200 hover:text-accent-900 hover:border-accent-800 cursor-pointer`}
            >
              <IoIosArrowBack className="text-lg" />
            </div>
            {this.props.selectedPageNumber - 3 > 1 && (
              <div className="flex flex-row items-center text-sm font-normal text-gray-500 overflow-auto h-9">
                <IoIosMore className="text-2xl" />
              </div>
            )}
            {this.props.selectedPageNumber - 3 > 0 && (
              <div
                onClick={() =>
                  this.props.onSetPageNumber(this.props.selectedPageNumber - 3)
                }
                className={`flex flex-row items-center justify-center text-sm font-normal text-gray-500 overflow-auto border border-gray-400 h-9 w-9 cursor-pointer hover:bg-accent-900 hover:text-white hover:border-accent-900 rounded-full`}
              >
                {commaFy(this.props.selectedPageNumber - 3)}
              </div>
            )}
            {this.props.selectedPageNumber - 2 > 0 && (
              <div
                onClick={() =>
                  this.props.onSetPageNumber(this.props.selectedPageNumber - 2)
                }
                className={`flex flex-row items-center justify-center text-sm font-normal text-gray-500 overflow-auto border border-gray-400 h-9 w-9 cursor-pointer hover:bg-accent-900 hover:text-white hover:border-accent-900 rounded-full`}
              >
                {commaFy(this.props.selectedPageNumber - 2)}
              </div>
            )}
            {this.props.selectedPageNumber - 1 > 0 && (
              <div
                onClick={() =>
                  this.props.onSetPageNumber(this.props.selectedPageNumber - 1)
                }
                className={`flex flex-row items-center justify-center text-sm font-normal text-gray-500 overflow-auto border border-gray-400 h-9 w-9 cursor-pointer hover:bg-accent-900 hover:text-white hover:border-accent-900 rounded-full`}
              >
                {commaFy(this.props.selectedPageNumber - 1)}
              </div>
            )}
            <div
              onClick={() =>
                this.setState({ viewPageNumbers: !this.state.viewPageNumbers })
              }
              className={`flex flex-row items-center text-sm font-normal text-white overflow-auto border border-accent-900 h-9 w-9 justify-center cursor-pointer bg-accent-900 rounded-full`}
            >
              {commaFy(this.props.selectedPageNumber)}
            </div>
            {this.props.selectedPageNumber + 1 <= this.props.totalPages && (
              <div
                onClick={() =>
                  this.props.onSetPageNumber(this.props.selectedPageNumber + 1)
                }
                className={`flex flex-row items-center justify-center text-sm font-normal text-gray-500 overflow-auto border border-gray-400 h-9 w-9 cursor-pointer hover:bg-accent-900 hover:text-white hover:border-accent-900 rounded-full`}
              >
                {commaFy(this.props.selectedPageNumber + 1)}
              </div>
            )}
            {this.props.selectedPageNumber + 2 <= this.props.totalPages && (
              <div
                onClick={() =>
                  this.props.onSetPageNumber(this.props.selectedPageNumber + 2)
                }
                className={`flex flex-row items-center justify-center text-sm font-normal text-gray-500 overflow-auto border border-gray-400 h-9 w-9 cursor-pointer hover:bg-accent-900 hover:text-white hover:border-accent-900 rounded-full`}
              >
                {commaFy(this.props.selectedPageNumber + 2)}
              </div>
            )}
            {this.props.selectedPageNumber + 1 < this.props.totalPages && (
              <div className="flex flex-row items-center text-sm font-normal text-gray-500 overflow-auto h-9">
                <IoIosMore className="text-2xl" />
              </div>
            )}
            <div
              onClick={() =>
                this.props.selectedPageNumber < this.props.totalPages &&
                this.props.onSetPageNumber(this.props.selectedPageNumber + 1)
              }
              className={`p-2 border border-gray-400 rounded-full hover:bg-accent-200 hover:text-accent-900 hover:border-accent-800 cursor-pointer`}
            >
              <IoIosArrowForward className="text-lg" />
            </div>
          </div>
        </div>

        {this.state.viewPageNumbers === true && (
          <div
            className="absolute bottom-16 right-3 bg-white border w-32 z-50 rounded-md px-2 py-2 shadow-sm animate__animated animate__fadeInUp animate__faster"
            style={{ maxHeight: "350px", overflowY: "auto" }}
          >
            <div className="grid grid-cols-12 gap-0 w-full">
              {this.getPages().map((itm) => (
                <div
                  key={itm + 1}
                  className="col-span-12 md:col-span-6 flex items-center justify-center py-2"
                  onClick={() => {
                    this.props.onSetPageNumber(itm);
                    this.setState({ viewPageNumbers: false });
                  }}
                >
                  <div
                    className={`border ${
                      this.props.selectedPageNumber === itm
                        ? "bg-accent-900 text-white animate__animated animate__bounceIn animate__faster"
                        : "border-gray-300 bg-white text-gray-500 cursor-pointer hover:bg-accent-900 hover:text-white hover:border-accent-900"
                    } flex items-center justify-center h-10 w-10 rounded-full`}
                  >
                    {itm}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }
}
