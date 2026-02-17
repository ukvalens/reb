import React, { Component, Fragment } from "react";
import { FaUserCircle } from "react-icons/fa";
import { RiLockPasswordLine } from "react-icons/ri";
import { connect } from "react-redux";
import { Link } from "react-router-dom";
import { Auth, FC_Logout, System, USER_QUALIFICATIONS } from "../../actions";
import LoaderComponent from "../../components/Loading/LoaderComponent";
import Modal, { ModalSize, Themes } from "../../components/Modal/Modal";
import { StoreState } from "../../reducers";
import { IoLocationOutline } from "react-icons/io5";
import { BiSolidSchool } from "react-icons/bi";
import { MdOutlineEdit, MdOutlineLocalPhone } from "react-icons/md";
import { UpdateProfile } from "../../components/UpdateProfile/UpdateProfile";

interface ProfileProps {
  auth: Auth;
  system: System;
  FC_Logout: () => void;
  FC_GetAllUnits: (callback: (loading: boolean, error: string) => void) => void;
}
interface ProfileState {
  loading: boolean;
  error: string;
  updateProfile: boolean;
}

class _Profile extends Component<ProfileProps, ProfileState> {
  constructor(props: ProfileProps) {
    super(props);

    this.state = {
      loading: false,
      error: "",
      updateProfile: false,
    };
  }
  LoadEmployeeDetails = () => {};
  componentDidMount = () => {
    this.LoadEmployeeDetails();
  };
  render() {
    if (this.props.auth.user === null) {
      return <LoaderComponent />;
    }
    return (
      <Fragment>
        <div className="relative">
          <div
            className="bg-primary-800 rounded-b-3xl -mt-2"
            style={{ height: "300px" }}
          >
            <div
              className="bg-hero-pattern-profile w-full"
              style={{ height: "240px" }}
            ></div>
          </div>
          <div className="absolute top-1/3 left-10 right-10">
            <div className="grid grid-cols-12 gap-6 h-full">
              <div className="col-span-12 md:col-span-4 h-full pb-5">
                <div className="bg-white rounded-lg p-4 h-max">
                  <div className="flex flex-col items-center justify-center">
                    <div className="mt-4">
                      <FaUserCircle className="text-8xl text-gray-400" />
                    </div>
                  </div>
                  <div className="flex flex-col pb-2 mb-4 text-sm mt-3 text-center items-center justify-center">
                    {/* <span className="text-gray-500">Full names</span> */}
                    <span className="font-bold text-base">
                      {this.props.auth.user.user_info.first_name}{" "}
                      {this.props.auth.user.user_info.middle_name !== null
                        ? this.props.auth.user.user_info.middle_name + " "
                        : ""}
                      {this.props.auth.user.user_info.last_name}
                    </span>
                    <span className="text-sm bg-primary-800 text-white rounded-full w-max px-2">
                      {this.props.auth.user.role?.role}
                    </span>
                  </div>

                  <div
                    className={`flex flex-row items-center justify-between gap-2 mb-2 ${
                      this.props.auth.user.sector !== null ||
                      this.props.auth.user.school !== null ||
                      this.props.auth.user.district !== null
                        ? "border-b"
                        : ""
                    } pb-2`}
                  >
                    <div className="text-xs">
                      <div className="font-light">Phone number / Username</div>
                      <div className="font-semibold">
                        {this.props.auth.user.user_info.phone_numbers}
                      </div>
                    </div>
                    <div>
                      <MdOutlineLocalPhone className="text-xl text-primary-700" />
                    </div>
                  </div>

                  {this.props.auth.user.district !== null && (
                    <div
                      className={`flex flex-row items-center justify-between gap-2 mb-2 ${
                        this.props.auth.user.sector !== null ||
                        this.props.auth.user.school !== null
                          ? "border-b"
                          : ""
                      } pb-2`}
                    >
                      <div className="text-xs">
                        <div className="font-light">District</div>
                        <div className="font-semibold">
                          {this.props.auth.user.district.district_name}
                        </div>
                      </div>
                      <div>
                        <IoLocationOutline className="text-xl text-primary-700" />
                      </div>
                    </div>
                  )}
                  {this.props.auth.user.sector !== null && (
                    <div
                      className={`flex flex-row items-center justify-between gap-2 mb-2 ${
                        this.props.auth.user.school !== null ? "border-b" : ""
                      } pb-2`}
                    >
                      <div className="text-xs">
                        <div className="font-light">Sector</div>
                        <div className="font-semibold">
                          {this.props.auth.user.sector.sector_name}
                        </div>
                      </div>
                      <div>
                        <IoLocationOutline className="text-xl text-primary-700" />
                      </div>
                    </div>
                  )}
                  {this.props.auth.user.school !== null && (
                    <div
                      className={`flex flex-row items-center justify-between gap-2 mb-2 pb-2`}
                    >
                      <div className="text-xs">
                        <div className="font-light">School</div>
                        <div className="font-semibold">
                          {this.props.auth.user.school.school_name}
                        </div>
                      </div>
                      <div>
                        <BiSolidSchool className="text-xl text-primary-700" />
                      </div>
                    </div>
                  )}

                  <Link
                    to={"/change-password"}
                    className="flex flex-row items-center gap-2 px-3 py-2 pl-2 rounded-md border border-accent-600 hover:border-white hover:bg-accent-200 hover:text-accent-900 text-sm cursor-pointer mb-2 mt-3"
                  >
                    <div>
                      <RiLockPasswordLine className="text-accent-800 text-xl" />
                    </div>
                    <div>Change Password</div>
                  </Link>

                  <div className="mt-2 flex flex-row items-center justify-center gap-2 text-sm">
                    <Link
                      to={"/dashboard"}
                      className="bg-primary-50 hover:bg-primary-100 text-primary-800 hover:text-primary-900 rounded-md px-3 py-2 font-normal w-full text-center"
                    >
                      Back to Home
                    </Link>
                    <div
                      className="bg-accent-200 text-accent-900 hover:bg-accent-400 rounded-md px-3 py-2 font-normal w-full text-center cursor-pointer"
                      onClick={this.props.FC_Logout}
                    >
                      Logout
                    </div>
                  </div>
                </div>
              </div>
              <div
                className="col-span-12 md:col-span-8 pb-5"
                style={{ minHeight: "calc(100vh - 160px)" }}
              >
                <div className="bg-white rounded-lg h-full p-2">
                  <div className="flex flex-row items-center gap-3 justify-between mb-6">
                    <div className="font-bold text-xl uppercase text-primary-800 pl-3">
                      Personal Information
                    </div>
                    <div>
                      <div
                        onClick={() => this.setState({ updateProfile: true })}
                        className="flex flex-row items-center justify-center gap-2 bg-white border border-accent-800 text-accent-900 hover:border-white hover:bg-accent-200 cursor-pointer px-6 py-2 pl-2 font-normal rounded-md group text-sm"
                      >
                        <div>
                          <MdOutlineEdit className="text-xl text-accent-900" />
                        </div>
                        <span className="text-black group-hover:text-accent-900">
                          Update Info
                        </span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="grid grid-cols-12 w-full">
                      {this.props.auth.user.user_info.staff_code && (
                        <div className={`col-span-12 md:col-span-6 px-3`}>
                          <div className="border-b flex flex-col pb-2 mb-2 text-xs">
                            <span className="text-gray-500">Staff Code</span>
                            {this.props.auth.user.user_info.staff_code !==
                            null ? (
                              <span className="font-semibold">
                                {this.props.auth.user.user_info.staff_code}
                              </span>
                            ) : (
                              <span className="text-xs italic text-gray-400 font-light">
                                Not found!
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                      <div
                        className={`col-span-12 md:col-span-${
                          this.props.auth.user.user_info.middle_name === null ||
                          this.props.auth.user.user_info.middle_name === ""
                            ? "6"
                            : "4"
                        } px-3`}
                      >
                        <div className="border-b flex flex-col pb-2 mb-2 text-xs">
                          <span className="text-gray-500">First name</span>
                          <span className="font-semibold">
                            {this.props.auth.user.user_info.first_name}
                          </span>
                        </div>
                      </div>
                      {this.props.auth.user.user_info.middle_name !== null &&
                        this.props.auth.user.user_info.middle_name !== "" && (
                          <div className={`col-span-12 md:col-span-4 px-3`}>
                            <div className="border-b flex flex-col pb-2 mb-2 text-xs">
                              <span className="text-gray-500">Middle name</span>
                              <span className="font-semibold">
                                {this.props.auth.user.user_info.middle_name}
                              </span>
                            </div>
                          </div>
                        )}
                      <div
                        className={`col-span-12 md:col-span-${
                          this.props.auth.user.user_info.middle_name === null ||
                          this.props.auth.user.user_info.middle_name === ""
                            ? "6"
                            : "4"
                        } px-3`}
                      >
                        <div className="border-b flex flex-col pb-2 mb-2 text-xs">
                          <span className="text-gray-500">Last name</span>
                          <span className="font-semibold">
                            {this.props.auth.user.user_info.first_name}
                          </span>
                        </div>
                      </div>
                      <div className={`col-span-12 md:col-span-6 px-3`}>
                        <div className="border-b flex flex-col pb-2 mb-2 text-xs">
                          <span className="text-gray-500">Gender</span>
                          <span className="font-semibold">
                            {this.props.auth.user.user_info.sex}
                          </span>
                        </div>
                      </div>
                      <div className={`col-span-12 md:col-span-6 px-3`}>
                        <div className="border-b flex flex-col pb-2 mb-2 text-xs">
                          <span className="text-gray-500">National ID</span>
                          <span className="font-semibold">
                            {this.props.auth.user.user_info.nid}
                          </span>
                        </div>
                      </div>

                      <div className={`col-span-12 md:col-span-6 px-3`}>
                        <div className="border-b flex flex-col pb-2 mb-2 text-xs">
                          <span className="text-gray-500">Date of birth</span>
                          <span className="font-semibold">
                            {this.props.auth.user.user_info.dob !== null ? (
                              this.props.auth.user.user_info.dob
                            ) : (
                              <span className="text-xs italic text-gray-400 font-light">
                                Not found!
                              </span>
                            )}
                          </span>
                        </div>
                      </div>
                      <div className={`col-span-12 md:col-span-6 px-3`}>
                        <div className="border-b flex flex-col pb-2 mb-2 text-xs">
                          <span className="text-gray-500">Martial Status</span>
                          <span className="font-semibold">
                            {this.props.auth.user.user_info.marital_status ?? (
                              <span className="text-xs italic text-gray-400 font-light">
                                Not found!
                              </span>
                            )}
                          </span>
                        </div>
                      </div>
                      <div className={`col-span-12 md:col-span-6 px-3`}>
                        <div className="border-b flex flex-col pb-2 mb-2 text-xs">
                          <span className="text-gray-500">Phone number</span>
                          <span className="font-semibold">
                            {this.props.auth.user.user_info.phone_numbers}
                          </span>
                        </div>
                      </div>
                      <div className={`col-span-12 md:col-span-6 px-3`}>
                        <div className="border-b flex flex-col pb-2 mb-2 text-xs">
                          <span className="text-gray-500">Email</span>
                          <span className="font-semibold">
                            {this.props.auth.user.user_info.email}
                          </span>
                        </div>
                      </div>
                      <div className={`col-span-12 md:col-span-6 px-3`}>
                        <div className="border-b flex flex-col pb-2 mb-2 text-xs">
                          <span className="text-gray-500">
                            Highest Qualification
                          </span>
                          {this.props.auth.user.user_info
                            .highest_qualification_id !== null ? (
                            <span className="font-semibold">
                              {
                                USER_QUALIFICATIONS.find(
                                  (itm) =>
                                    itm.qualification_id.toString() ===
                                    this.props.auth.user?.user_info.highest_qualification_id.toString()
                                )?.qualification_name
                              }
                            </span>
                          ) : (
                            <span className="text-xs italic text-gray-400 font-light">
                              Not found!
                            </span>
                          )}
                        </div>
                      </div>
                      <div className={`col-span-12 md:col-span-6 px-3`}>
                        <div className="border-b flex flex-col pb-2 mb-2 text-xs">
                          <span className="text-gray-500">RSSB Number</span>
                          {this.props.auth.user.user_info.rssb_number !==
                          null ? (
                            <span className="font-semibold">
                              {this.props.auth.user.user_info.rssb_number}
                            </span>
                          ) : (
                            <span className="text-xs italic text-gray-400 font-light">
                              Not found!
                            </span>
                          )}
                        </div>
                      </div>
                      <div className={`col-span-12 md:col-span-6 px-3`}>
                        <div className="border-b flex flex-col pb-2 mb-2 text-xs">
                          <span className="text-gray-500">Hired Date</span>
                          {this.props.auth.user.user_info.hired_date !==
                          null ? (
                            <span className="font-semibold">
                              {this.props.auth.user.user_info.hired_date}
                            </span>
                          ) : (
                            <span className="text-xs italic text-gray-400 font-light">
                              Not found!
                            </span>
                          )}
                        </div>
                      </div>
                      <div className={`col-span-12 md:col-span-6 px-3`}>
                        <div className="border-b flex flex-col pb-2 mb-2 text-xs">
                          <span className="text-gray-500">Username</span>
                          {this.props.auth.user.user_info.username !== null ? (
                            <span className="font-semibold">
                              {this.props.auth.user.user_info.username}
                            </span>
                          ) : (
                            <span className="text-xs italic text-gray-400 font-light">
                              Not found!
                            </span>
                          )}
                        </div>
                      </div>
                      <div className={`col-span-12 md:col-span-6 px-3`}>
                        <div className="border-b flex flex-col pb-2 mb-2 text-xs">
                          <span className="text-gray-500">Bank Account</span>
                          {this.props.auth.user.user_info.bank_account !==
                          null ? (
                            <span className="font-semibold">
                              {this.props.auth.user.user_info.bank_account}
                            </span>
                          ) : (
                            <span className="text-xs italic text-gray-400 font-light">
                              Not found!
                            </span>
                          )}
                        </div>
                      </div>
                      <div className={`col-span-12 md:col-span-6 px-3`}>
                        <div className="border-b flex flex-col pb-2 mb-2 text-xs">
                          <span className="text-gray-500">Disability</span>
                          {this.props.auth.user.user_info.disability !==
                          null ? (
                            <span className="font-semibold">
                              {this.props.auth.user.user_info.disability ===
                              true
                                ? "Yes"
                                : "No"}
                            </span>
                          ) : (
                            <span className="text-xs italic text-gray-400 font-light">
                              Not found!
                            </span>
                          )}
                        </div>
                      </div>
                      <div className={`col-span-12 md:col-span-6 px-3`}>
                        <div className="border-b flex flex-col pb-2 mb-2 text-xs">
                          <span className="text-gray-500">Graduation Date</span>
                          {this.props.auth.user.user_info.graduation_date !==
                          null ? (
                            <span className="font-semibold">
                              {this.props.auth.user.user_info.graduation_date}
                            </span>
                          ) : (
                            <span className="text-xs italic text-gray-400 font-light">
                              Not found!
                            </span>
                          )}
                        </div>
                      </div>
                      <div className={`col-span-12 md:col-span-6 px-3`}>
                        <div className="flex flex-col pb-2 mb-2 text-xs">
                          <span className="text-gray-500">Contract Type</span>
                          {this.props.auth.user.user_info.contract_type !==
                          null ? (
                            <span className="font-semibold">
                              {this.props.auth.user.user_info.contract_type}
                            </span>
                          ) : (
                            <span className="text-xs italic text-gray-400 font-light">
                              Not found!
                            </span>
                          )}
                        </div>
                      </div>
                      <div className={`col-span-12 md:col-span-6 px-3`}>
                        <div className="flex flex-col pb-2 mb-2 text-xs">
                          <span className="text-gray-500">
                            Residence District
                          </span>
                          {this.props.auth.user.user_info
                            .resident_district_name !== null ? (
                            <span className="font-semibold">
                              {
                                this.props.auth.user.user_info
                                  .resident_district_name
                              }
                            </span>
                          ) : (
                            <span className="text-xs italic text-gray-400 font-light">
                              Not found!
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {this.state.updateProfile === true && (
          <Modal
            backDrop={true}
            theme={Themes.default}
            close={() => this.setState({ updateProfile: false })}
            backDropClose={true}
            widthSizeClass={ModalSize.extraLarge}
            displayClose={false}
            padding={{
              title: false,
              body: true,
              footer: undefined,
            }}
          >
            <UpdateProfile
              onBack={() => this.setState({ updateProfile: false })}
              onSuccess={() => this.setState({ updateProfile: false })}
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

export const Profile = connect(mapStateToProps, {
  FC_Logout,
})(_Profile);
