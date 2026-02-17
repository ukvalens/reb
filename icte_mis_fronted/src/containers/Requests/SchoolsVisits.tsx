import React, { Component, Fragment } from "react";
import { StoreState } from "../../reducers";
import {
  AssetRequestInterface,
  Auth,
  FC_GetSchoolsVisits,
  SchoolVisitInterface,
  System,
} from "../../actions";
import { connect } from "react-redux";
import { IoSchoolOutline } from "react-icons/io5";
import { capitalizeFirstLetters, commaFy, search } from "../../utils/functions";
import SearchInput from "../../components/Fragments/SearchInput";
import { Link } from "react-router-dom";
import { NoResultFound } from "../../components/Fragments/NoResultFound";
import { ViewDetails } from "./VisitDetails";

interface SchoolsVisitsProps {
  auth: Auth;
}
interface SchoolsVisitsState {
  loading: boolean;
  visits: SchoolVisitInterface[] | null;
  searchData: string;
  viewVisitDetails: boolean;
  selectedVisit: SchoolVisitInterface | null;
}

class _SchoolsVisits extends Component<SchoolsVisitsProps, SchoolsVisitsState> {
  constructor(props: SchoolsVisitsProps) {
    super(props);
    this.state = {
      loading: false,
      visits: null,
      searchData: "",
      viewVisitDetails: false,
      selectedVisit: null,
    };
  }
  loadSchoolsVisits = () => {
    FC_GetSchoolsVisits(
      (
        loading: boolean,
        res: {
          type: "SUCCESS" | "ERROR";
          msg: string;
          data: SchoolVisitInterface[];
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            visits: res.data,
            loading: false,
          });
        }
        if (res?.type === "ERROR") {
          this.setState({ loading: false, visits: [] });
        }
      }
    );
  };
  filteredData = () => {
    if (this.state.visits === null) {
      return [];
    }
    return search(
      this.state.visits,
      this.state.searchData
    ) as SchoolVisitInterface[];
  };
  componentDidMount(): void {
    this.loadSchoolsVisits();
  }
  render() {
    return (
      <Fragment>
        <div className="h-full w-full pt-2 flex flex-col overflow-hidden">
          <div className="flex flex-col bg-white rounded-t-lg">
            <div className="flex flex-row justify-between w-full h-18 items-start gap-2 p-4 pb-1 align-middle rounded-md">
              <span className="flex gap-3 justify-between items-center h-18">
                <IoSchoolOutline size={36} className="text-primary-700" />
                <h2 className="text-xl font-bold">Schools Visits</h2>
              </span>
              <div className="flex flex-row items-center justify-end gap-4">
                <div className="px-4">
                  <div className="text-xs text-gray-500">Total Visits</div>
                  <div className="text-2xl font-bold text-gray-500">
                    {commaFy((this.state.visits ?? []).length)}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="">
            <div className=" mt-2 bg-white rounded-md p-3 pt-2 w-full">
              <div className="flex flex-col gap-2">
                <div className="flex flow-row items-center justify-between w-full gap-3">
                  <div className="w-full">
                    <SearchInput
                      searchData={this.state.searchData}
                      onChange={(value: string) => {
                        this.setState({ searchData: value });
                      }}
                    />
                  </div>
                  <Link
                    to="/requests"
                    className="truncate bg-primary-700 hover:bg-primary-800 text-white flex flex-row items-center justify-center gap-2 rounded-md  cursor-pointer px-5 py-2 animate__animated animate__bounceIn animate__faster"
                  >
                    {/* <IoIosAddCircleOutline size={36} /> */}
                    <span className="text-sm">View requests</span>
                  </Link>
                </div>
                <div className="w-full overflow-x-auto">
                  {this.filteredData().length === 0 ? (
                    <NoResultFound
                      title="No Visits Found"
                      description={`No waiting or pending visits found`}
                    />
                  ) : (
                    <div className="flex flex-col gap-2">
                      <table className="min-w-full text-xs text-left">
                        <thead>
                          <tr>
                            <th className="p-2 border truncate text-center">
                              #
                            </th>
                            <th className="p-2 border truncate">Date</th>
                            <th className="p-2 border truncate">School Name</th>
                            <th className="p-2 border truncate">Category</th>
                            <th className="p-2 border truncate">
                              Sub Category
                            </th>
                            <th className="p-2 border truncate">Qty</th>
                            <th className="p-2 border truncate">
                              Request Status
                            </th>
                            <th className="p-2 border truncate">
                              Visit Status
                            </th>
                            <th className="p-2 border truncate">Action</th>
                          </tr>
                        </thead>
                        {this.filteredData().map((item, index) => (
                          <tbody key={index}>
                            {this.state.loading ? (
                              <tr>
                                <td colSpan={8}>Loading...</td>
                              </tr>
                            ) : (
                              <tr key={index + 1}>
                                <td className="p-2 border truncate text-center w-1">
                                  {index + 1}
                                </td>
                                <td className="p-2 border truncate">
                                  {new Date(
                                    item.visit_time
                                  ).toLocaleDateString()}
                                </td>
                                <td className="p-2 border truncate">
                                  {item.school_name}
                                </td>
                                <td className="p-2 border truncate">
                                  {capitalizeFirstLetters(
                                    item.assets_categories_name
                                  )}
                                </td>
                                <td className="p-2 border truncate">
                                  {capitalizeFirstLetters(
                                    item.assets_sub_categories_name
                                  )}
                                </td>
                                <td className="p-2 border truncate w-1">
                                  {item.assets_number}
                                </td>
                                <td className="p-2 border truncate w-1">
                                  {item.assets_request_status}
                                </td>
                                <td className="p-2 border truncate w-1">
                                  {item.school_is_visited}
                                </td>
                                <td className="p-1 border truncate w-1">
                                  <div className="flex flex-row items-center gap-2">
                                    <button
                                      onClick={() =>
                                        this.setState({
                                          viewVisitDetails: true,
                                          selectedVisit: item,
                                        })
                                      }
                                      type="button"
                                      className="w-max bg-white border border-gray-400 hover:bg-primary-800 hover:text-white hover:border-white rounded-md px-3 py-2 text-black cursor-pointer truncate"
                                    >
                                      Details
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </tbody>
                        ))}
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        {this.state.viewVisitDetails && this.state.selectedVisit && (
          <ViewDetails
            isRequestDetails={false}
            selectedVisit={
              this.state.selectedVisit as unknown as AssetRequestInterface
            }
            setOpenRequest={() => {
              this.setState({ viewVisitDetails: false });
              this.loadSchoolsVisits();
            }}
            onRequestVisit={() => {}}
            auth={this.props.auth}
          />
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

export const SchoolsVisits = connect(mapStateToProps, {})(_SchoolsVisits);
