import React, { Component, Fragment } from "react";
import {
  Auth,
  FC_GetAllUsersByRole,
  FC_GetRoles,
  FC_RegisterUserAccount,
  GetUserInterface,
  System,
  UserInfoData,
  UserItemInterface,
  UserRoleInterface,
} from "../../actions";
import { StoreState } from "../../reducers";
import { connect } from "react-redux";
import { FaUsers } from "react-icons/fa";
import SelectCustom from "../../components/SelectCustom/SelectCustom";
import { IoIosArrowDown } from "react-icons/io";
import SearchInput from "../../components/Fragments/SearchInput";
import Modal, {
  ModalMarginTop,
  ModalSize,
  Themes,
} from "../../components/Modal/Modal";
import BackButton from "../../components/Fragments/BackButton";
import { search } from "../../utils/functions";
import LoaderComponent from "../../components/Loading/LoaderComponent";
import { NoResultFound } from "../../components/Fragments/NoResultFound";
import { PageNumberSection } from "../../components/PageNumberSection/PageNumberSection";
import { RegisterUserAccount } from "../../components/RegisterUserAccount/RegisterUserAccount";

interface UsersListProps {
  auth: Auth;
  system: System;
  FC_GetAllUsersByRole: (
    role_id: string,
    page: number,
    limit: number,
    callback: (
      loading: boolean,
      res: {
        data: GetUserInterface | null;
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
  FC_RegisterUserAccount: (
    data: UserInfoData,
    callback: (
      loading: boolean,
      res: {
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
  FC_GetRoles: (
    callback: (
      loading: boolean,
      res: {
        type: "SUCCESS" | "ERROR";
        msg: string;
      } | null
    ) => void
  ) => void;
}
interface UsersListState {
  loading: boolean;
  openSelectRole: boolean;
  searchData: string;
  selectedUser: any | null;
  selectedRole: UserRoleInterface | null;
  pageNumber: number;
  limit: number;
  totalPages: number;
  registerUser: boolean;
  users:
    | {
        pageNumber: number;
        data: UserItemInterface[];
      }[]
    | null;
}

class _UsersList extends Component<UsersListProps, UsersListState> {
  constructor(props: UsersListProps) {
    super(props);
    this.state = {
      loading: false,
      openSelectRole: false,
      searchData: "",
      selectedUser: null,
      selectedRole: { access: [], role_id: "4", role: "REB" },
      limit: 20,
      pageNumber: 1,
      users: null,
      totalPages: 1,
      registerUser: false,
    };
  }
  GetUsersList = (pageNumber: number, role: UserRoleInterface) => {
    this.props.FC_GetAllUsersByRole(
      role.role_id,
      pageNumber,
      this.state.limit,
      (
        loading: boolean,
        res: {
          data: GetUserInterface | null;
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            users: [
              ...(this.state.users ?? []),
              {
                data: res.data === null ? [] : res.data.users,
                pageNumber: pageNumber,
              },
            ],
            totalPages: res.data === null ? 1 : res.data.total_pages,
          });
        }
      }
    );
  };
  GetSelectedDataByPage = (pageNumber: number): UserItemInterface[] => {
    if (this.state.users === null) {
      return [];
    }
    const response = this.state.users.find(
      (itm) => itm.pageNumber === pageNumber
    );
    if (response === undefined) {
      return [];
    }
    return search(response.data, this.state.searchData) as UserItemInterface[];
  };
  GetSystemRoles = () => {
    this.setState({ loading: true });
    this.props.FC_GetRoles(
      (
        loading: boolean,
        res: { type: "SUCCESS" | "ERROR"; msg: string } | null
      ) => {
        this.setState({ loading: loading });
      }
    );
  };
  componentDidMount(): void {
    //   Load data
    this.state.selectedRole !== null &&
      this.GetUsersList(this.state.pageNumber, this.state.selectedRole);
    if (this.props.system.roles === null) {
      this.setState({ openSelectRole: true });
      this.GetSystemRoles();
    }
  }
  render() {
    return (
      <Fragment>
        <div className="pt-4">
          <div className="pb-3">
            <div className="flex flex-row items-center justify-between gap-3 w-full">
              <div className="flex flex-row items-center gap-3 pl-2">
                <div>
                  <FaUsers className="text-4xl text-gray-500" />
                </div>
                <div>
                  <div className="text-xl font-bold">
                    List of {this.state.selectedRole?.role} users{" "}
                  </div>
                  <div className="text-sm text-gray-500">
                    List of system users grouped in their roles
                  </div>
                </div>
              </div>
              <div className="flex flex-row items-center justify-end gap-2 w-1/3">
                <div
                  onClick={() =>
                    this.setState({
                      openSelectRole: !this.state.openSelectRole,
                    })
                  }
                  className={`flex flex-row items-center justify-between gap-3 rounded-md px-3 py-2 w-full bg-white border ${
                    this.state.selectedRole === null
                      ? "border-yellow-500 animate__animated animate__shakeX text-yellow-600"
                      : "border-primary-700"
                  } cursor-pointer text-gray-600 hover:bg-primary-800 hover:text-white group`}
                >
                  {this.state.selectedRole === null ? (
                    <span className="">Select user role</span>
                  ) : (
                    <span className="text-primary-800 group-hover:text-white">
                      {this.state.selectedRole.role}
                    </span>
                  )}
                  <div>
                    <IoIosArrowDown className="text-xl" />
                  </div>
                </div>
                {this.state.openSelectRole === true && (
                  <div className="relative z-10">
                    <div className="absolute right-2 top-6 animate__animated animate__fadeIn animate__faster">
                      <SelectCustom
                        loading={
                          this.props.system.roles === null ? true : false
                        }
                        id={"role_id"}
                        title={"role"}
                        close={() => this.setState({ openSelectRole: false })}
                        data={
                          this.props.system.roles === null
                            ? []
                            : this.props.system.roles.map((itm) => ({
                                role_id: itm.role_id,
                                role: itm.role,
                              }))
                        }
                        click={(data: UserRoleInterface) => {
                          this.setState({
                            selectedRole: data,
                            openSelectRole: false,
                            users: [],
                          });
                          this.GetUsersList(this.state.pageNumber, data);
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="bg-white rounded-md p-0 animate__animated animate__fadeIn">
            <div className="w-full">
              <div className="p-2 flex flex-row items-center justify-between gap-2 w-full">
                <div className="w-full">
                  <SearchInput
                    searchData={this.state.searchData}
                    onChange={(value: string) =>
                      this.setState({ searchData: value })
                    }
                  />
                </div>
                <div>
                  <div
                    onClick={() => this.setState({ registerUser: true })}
                    className="bg-primary-700 hover:bg-primary-800 text-white px-5 py-2 rounded-md cursor-pointer"
                  >
                    <span className="truncate">Register User</span>
                  </div>
                </div>
              </div>
              <div className="w-full overflow-x-auto">
                <div className="" style={{ minHeight: "calc(100vh - 400px)" }}>
                  <table className="min-w-full text-sm text-left">
                    <thead>
                      <tr>
                        <th className="p-2 border w-1 text-center">#</th>
                        <th className="p-2 border w-1 truncate">Full Name</th>
                        <th className="p-2 border w-1 truncate">Gender</th>
                        <th className="p-2 border w-1 truncate">NID</th>
                        <th className="p-2 border w-1 truncate">
                          Phone Number
                        </th>
                        <th className="p-2 border w-1">Role</th>
                      </tr>
                    </thead>
                    <tbody className="text-xs">
                      {this.state.loading === true ||
                      this.state.users === null ? (
                        <tr>
                          <td colSpan={7} className="px-3">
                            <LoaderComponent />
                          </td>
                        </tr>
                      ) : this.GetSelectedDataByPage(this.state.pageNumber)
                          .length === 0 ? (
                        <tr>
                          <td colSpan={7}>
                            <NoResultFound />
                          </td>
                        </tr>
                      ) : (
                        this.GetSelectedDataByPage(this.state.pageNumber).map(
                          (item, i) => (
                            <tr
                              title="Click to view profile"
                              key={i + 1}
                              className="hover:bg-accent-200 cursor-pointer hover:text-accent-900"
                              // onClick={() =>
                              //   this.setState({ selectedUser: "" })
                              // }
                            >
                              <td className="p-2 border truncate w-1 text-center">
                                {this.state.pageNumber === 1
                                  ? i + 1
                                  : parseInt(
                                      `${this.state.pageNumber - 1}${0}`
                                    ) +
                                    i +
                                    1}
                              </td>
                              <td className="p-2 border truncate">
                                {item.full_name}
                              </td>
                              <td className="p-2 border truncate">
                                {item.sex}
                              </td>
                              <td className="p-2 border truncate">
                                {item.nid}
                              </td>
                              <td className="p-2 border truncate">
                                {item.phone_numbers}
                              </td>
                              <td className="p-2 border truncate">
                                {this.state.selectedRole?.role}
                              </td>
                            </tr>
                          )
                        )
                      )}
                    </tbody>
                  </table>
                </div>
                <PageNumberSection
                  selectedPageNumber={this.state.pageNumber}
                  limit={this.state.limit}
                  totalPages={this.state.totalPages}
                  onSetPageNumber={(page: number) => {
                    this.setState({ pageNumber: page });
                    this.state.users === null ||
                      (this.state.users.find(
                        (itm) => itm.pageNumber === page
                      ) === undefined &&
                        this.state.selectedRole !== null &&
                        this.GetUsersList(page, this.state.selectedRole));
                  }}
                />
              </div>
            </div>
          </div>
        </div>
        {this.state.selectedUser !== null && (
          <Modal
            backDrop={true}
            theme={Themes.default}
            close={() => this.setState({ selectedUser: null })}
            backDropClose={true}
            widthSizeClass={ModalSize.maxWidth}
            marginTop={ModalMarginTop.small}
            displayClose={false}
            padding={{
              title: undefined,
              body: undefined,
              footer: undefined,
            }}
          >
            <div className="p-3">
              <div className="flex flex-row items-center gap-2 border-b pb-3 mb-3">
                <BackButton
                  title={"Back"}
                  className="bg-accent-200 text-accent-900"
                  onClick={() => this.setState({ selectedUser: null })}
                />
                <div>
                  <div className="font-bold text-xl">User Profile</div>
                  <div className="text-xs">Details for selected user</div>
                </div>
              </div>
              <div className="flex flex-col items-center justify-center">
                <div className="text-center text-6xl text-gray-400">
                  COMING SOON
                </div>
              </div>
            </div>
          </Modal>
        )}
        {this.state.registerUser === true && (
          <Modal
            backDrop={true}
            theme={Themes.default}
            close={() => this.setState({ registerUser: false })}
            backDropClose={false}
            widthSizeClass={ModalSize.large}
            displayClose={false}
            padding={{
              title: undefined,
              body: undefined,
              footer: undefined,
            }}
          >
            {this.props.system.roles === null ? (
              <LoaderComponent title="Getting system roles..." />
            ) : (
              <RegisterUserAccount
                onBack={() => this.setState({ registerUser: false })}
                onSuccess={() => {
                  this.setState({ registerUser: false });
                  this.state.selectedRole !== null &&
                    this.GetUsersList(
                      this.state.pageNumber,
                      this.state.selectedRole
                    );
                }}
                roles={this.props.system.roles}
                isComponent={false}
              />
            )}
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

export const UsersList = connect(mapStateToProps, {
  FC_GetAllUsersByRole,
  FC_RegisterUserAccount,
  FC_GetRoles,
})(_UsersList);
