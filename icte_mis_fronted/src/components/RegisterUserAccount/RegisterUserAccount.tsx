import React, { Component } from "react";
import BackButton from "../Fragments/BackButton";
import Input from "../Fragments/Input";
import {
  Auth,
  DistrictLocationItem,
  FC_AssignTrainingTrainer,
  FC_GetLocationsDetails,
  FC_GetSchoolsList,
  GenderEnum,
  LocationAPI,
  SchoolInterface,
  System,
  UserInfoData,
  UserRoleInterface,
} from "../../actions";
import Select from "../Fragments/Select";
import { IoIosArrowDown } from "react-icons/io";
import SelectCustom from "../SelectCustom/SelectCustom";
import { MdAdd } from "react-icons/md";
import LoaderComponent from "../Loading/LoaderComponent";
import Alert, { AlertType } from "../Alert/Alert";
import { validateEmail, validatePhoneNumber } from "../../utils/validation";
import { FC_RegisterUserAccount } from "../../actions/users.action";
import { connect } from "react-redux";
import { StoreState } from "../../reducers";

interface mainInfo {
  full_name: string;
  phone_number: string;
  email: string;
}
interface RegisterUserAccountProps {
  onBack: () => void;
  onSuccess: (data: { user_id: string; info: mainInfo }) => void;
  FC_RegisterUserAccount: (
    data: UserInfoData,
    callback: (
      loading: boolean,
      res: {
        user_id: string;
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
  roles: UserRoleInterface[];
  isComponent: boolean;
}
interface RegisterUserAccountState {
  loading: boolean;
  success: string;
  error: {
    target:
      | "main"
      | "first_name"
      | "last_name"
      | "nid"
      | "phone_number"
      | "email"
      | "role"
      | "gender"
      | "district";
    msg: string;
  } | null;
  first_name: string;
  last_name: string;
  gender: GenderEnum;
  nid: string;
  phone_number: string;
  role: UserRoleInterface | null;
  email: string;
  openSelectRole: boolean;
  openSelectDistrict: boolean;
  middle_name: string;
  districts: DistrictLocationItem[] | null;
  selectedDistrict: DistrictLocationItem | null;
  schoolsList: SchoolInterface[] | null;
  openSelectSchool: boolean;
  selectedSchool: SchoolInterface | null;
}
class _RegisterUserAccount extends Component<
  RegisterUserAccountProps,
  RegisterUserAccountState
> {
  constructor(props: RegisterUserAccountProps) {
    super(props);
    this.state = {
      loading: false,
      error: null,
      success: "",
      first_name: "",
      last_name: "",
      gender: GenderEnum.MALE,
      nid: "",
      phone_number: "",
      role: null,
      email: "",
      openSelectRole: false,
      middle_name: "",
      selectedDistrict: null,
      openSelectDistrict: false,
      districts: null,
      schoolsList: null,
      openSelectSchool: false,
      selectedSchool: null,
    };
  }

  GetLocations = () => {
    if (this.state.districts === null) {
      this.setState({ loading: true });
      FC_GetLocationsDetails(
        (
          loading: boolean,
          res: {
            data: LocationAPI | null;
            type: "Error" | "Success";
            msg: string;
          } | null
        ) => {
          this.setState({ loading: loading });
          if (res?.type === "Success") {
            this.setState({
              districts: res.data === null ? [] : res.data.districts,
              loading: false,
              error: null,
              success: "",
            });
          }
          if (res?.type === "Error") {
            this.setState({
              error: {
                target: "main",
                msg: res.msg,
              },
              success: "",
              loading: false,
            });
          }
        }
      );
    }
  };
  getSchoolsByDistrict = (selectedDistrict: DistrictLocationItem) => {
    this.setState({ loading: true });
    FC_GetSchoolsList(
      {
        province_code: selectedDistrict.district_code.slice(0, 1),
        district_code: selectedDistrict.district_code,
        sector_code: null,
        cell_code: null,
      },
      (
        loading: boolean,
        res: {
          msg: string;
          type: "SUCCESS" | "ERROR";
          data: SchoolInterface[];
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            schoolsList: res.data,
            loading: false,
            error: null,
          });
        }
        if (res?.type === "ERROR") {
          this.setState({
            error: {
              target: "main",
              msg: res.msg,
            },
            schoolsList: [],
            loading: false,
          });
        }
      }
    );
  };
  RegisterAccount = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // VALIDATION
    if (this.state.role === null) {
      return this.setState({
        error: { target: "role", msg: "Please select user role" },
      });
    }
    if (this.state.first_name === "" || this.state.first_name.length < 3) {
      return this.setState({
        error: { target: "first_name", msg: "Please fill the first name" },
      });
    }
    if (this.state.last_name === "" || this.state.last_name.length < 3) {
      return this.setState({
        error: { target: "last_name", msg: "Please fill the last name" },
      });
    }
    if ((this.state.gender as string) === "") {
      return this.setState({
        error: { target: "gender", msg: "Please select gender" },
      });
    }

    if (this.state.nid === "") {
      return this.setState({
        error: { target: "nid", msg: "Please fill the NID" },
      });
    } else if (this.state.nid.length !== 16) {
      return this.setState({
        error: { target: "nid", msg: "Please fill a valid NID" },
      });
    }

    if (this.state.phone_number === "") {
      return this.setState({
        error: { target: "phone_number", msg: "Please fill the phone number" },
      });
    } else if (!validatePhoneNumber(this.state.phone_number)) {
      return this.setState({
        error: {
          target: "phone_number",
          msg: "Please fill a valid phone number",
        },
      });
    }

    if (this.state.email === "") {
      return this.setState({
        error: { target: "email", msg: "Please fill the email" },
      });
    } else if (!validateEmail(this.state.email)) {
      return this.setState({
        error: { target: "email", msg: "Please fill a valid email" },
      });
    }

    // Verifying district
    if (
      (this.state.role.role_id.toString() === "1" || // Teacher
        this.state.role.role_id.toString() === "2" || // Headteacher
        this.state.role.role_id.toString() === "3") &&
      this.state.selectedDistrict === null
    ) {
      return this.setState({
        error: { target: "main", msg: "Please choose a district" },
      });
    }

    // Verifying school
    if (
      (this.state.role.role_id.toString() === "1" || // Teacher
        this.state.role.role_id.toString() === "2") && // Headteacher
      this.state.selectedSchool === null
    ) {
      return this.setState({
        error: { target: "main", msg: "Please choose a school" },
      });
    }

    // Action
    this.setState({ loading: true });
    this.props.FC_RegisterUserAccount(
      {
        email: this.state.email,
        first_name: this.state.first_name,
        middle_name: this.state.middle_name,
        last_name: this.state.last_name,
        nid: this.state.nid,
        phone_numbers: this.state.phone_number,
        role_id: this.state.role.role_id,
        gender: this.state.gender,
        resident_district_id: "1",
        username: this.state.phone_number,
        full_name: `${this.state.first_name} ${
          this.state.middle_name === "" ? "" : `${this.state.middle_name} `
        }${this.state.last_name}`,
        addToTraining: false,
        cohortconditionId: null,
        cohortId: null,
        district_code:
          this.state.selectedDistrict === null
            ? null
            : this.state.selectedDistrict.district_code,
        school_code:
          this.state.selectedSchool === null
            ? null
            : this.state.selectedSchool.school_code,
        sector_code:
          this.state.selectedSchool === null
            ? null
            : this.state.selectedSchool.sector_code,
        staff_code: "",
        trainingId: null,
      },
      (
        loading: boolean,
        res: { user_id: string; msg: string; type: "SUCCESS" | "ERROR" } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          console.log("User created successfully!!");

          if (
            this.state.role?.role_id === "28" ||
            this.state.role?.role_id === "4" ||
            this.state.role?.role_id === "29"
          ) {
            const data = {
              user_id: res.user_id,
              training_id: "",
              role_id: this.state.role?.role_id,
            };
            FC_AssignTrainingTrainer(data, (loading, res) => {
              this.setState({ loading: loading });
              if (res?.type === "SUCCESS") {
                this.setState({
                  loading: true,
                  error: null,
                  success: res.msg,
                  first_name: "",
                  last_name: "",
                  nid: "",
                  phone_number: "",
                  role: null,
                  email: "",
                });
              }
            });
          }

          setTimeout(() => {
            this.props.onSuccess({
              user_id: res.user_id,
              info: {
                full_name: this.state.first_name + this.state.last_name,
                phone_number: this.state.phone_number,
                email: this.state.email,
              },
            });
          }, 600);
        }
        if (res?.type === "ERROR") {
          this.setState({
            loading: false,
            success: "",
            error: { target: "main", msg: res.msg },
          });
        }
      }
    );
  };
  componentDidMount(): void {
    this.GetLocations();
  }
  render() {
    return (
      <div className="p-3">
        {this.props.isComponent === false && (
          <div className="flex flex-row items-center gap-2 w-full border-b pb-3 mb-3">
            {this.state.loading === false && (
              <div>
                <BackButton
                  title={"Back"}
                  onClick={this.props.onBack}
                  className="bg-accent-200 hover:bg-accent-400 text-accent-900"
                />
              </div>
            )}
            <div>
              <div className="text-xl font-bold">Register User Account</div>
              <div className="text-xs">
                Fill the following form to register user account
              </div>
            </div>
          </div>
        )}
        <form
          onSubmit={this.RegisterAccount}
          className="grid grid-cols-12 gap-3"
        >
          <div className="col-span-12">
            <div
              onClick={() =>
                this.state.loading === false &&
                this.setState({
                  openSelectRole: !this.state.openSelectRole,
                  error: null,
                })
              }
              className={`flex flex-row items-center justify-between gap-3 rounded-md px-3 py-2 w-full bg-white border ${
                this.state.error?.target === "role"
                  ? "border-red-500 animate__animated animate__shakeX"
                  : "border-primary-700"
              } cursor-pointer text-gray-600 hover:bg-primary-800 hover:text-white group`}
            >
              {this.state.role === null ? (
                <span className="">Select user role</span>
              ) : (
                <span className="text-primary-800 group-hover:text-white">
                  {this.state.role.role}
                </span>
              )}
              <div>
                <IoIosArrowDown className="text-xl" />
              </div>
            </div>
            {this.state.error?.target === "role" && (
              <Alert
                alertType={AlertType.DANGER}
                title={this.state.error.msg}
                close={() => this.setState({ error: null, success: "" })}
              />
            )}
            {this.state.openSelectRole === true && (
              <div className="relative z-10">
                <div className="absolute left-0 right-0 top-2 animate__animated animate__fadeIn animate__faster">
                  <SelectCustom
                    loading={this.state.loading}
                    id={"role_id"}
                    title={"role"}
                    close={() => this.setState({ openSelectRole: false })}
                    data={this.props.roles?.map((itm) => ({
                      role_id: itm.role_id,
                      role: itm.role,
                    }))}
                    click={(data: UserRoleInterface) => {
                      this.setState({
                        role: data,
                        openSelectRole: false,
                        selectedDistrict: null,
                        selectedSchool: null,
                        schoolsList: null,
                      });
                    }}
                  />
                </div>
              </div>
            )}
          </div>
          <div className="col-span-12 md:col-span-6 lg:col-span-4">
            <Input
              title={"First Name"}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                this.setState({ first_name: e.target.value, error: null })
              }
              disabled={this.state.loading}
              value={this.state.first_name}
              error={
                this.state.error?.target === "first_name"
                  ? this.state.error.msg
                  : ""
              }
              type={"text"}
              className="border-gray-300 bg-white font-bold"
            />
          </div>
          <div className="col-span-12 md:col-span-6 lg:col-span-4">
            <Input
              title={"Middle Name (Optional)"}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                this.setState({ middle_name: e.target.value, error: null })
              }
              disabled={this.state.loading}
              value={this.state.middle_name}
              error={""}
              type={"text"}
              className="border-gray-300 bg-white font-bold"
            />
          </div>
          <div className="col-span-12 md:col-span-6 lg:col-span-4">
            <Input
              title={"Last Name"}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                this.setState({ last_name: e.target.value, error: null })
              }
              disabled={this.state.loading}
              value={this.state.last_name}
              error={
                this.state.error?.target === "last_name"
                  ? this.state.error.msg
                  : ""
              }
              type={"text"}
              className="border-gray-300 bg-white font-bold"
            />
          </div>

          <div className="col-span-12 md:col-span-6">
            <Select
              className="border-gray-300 bg-white font-bold"
              title={"Gender"}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                this.setState({ gender: e.target.value as GenderEnum })
              }
              disabled={false}
              value={this.state.gender}
              error={
                this.state.error?.target === "gender"
                  ? this.state.error.msg
                  : ""
              }
              data={[
                {
                  value: GenderEnum.MALE,
                  caption: "Male",
                },
                {
                  value: GenderEnum.FEMALE,
                  caption: "Female",
                },
              ]}
            />
          </div>
          <div className="col-span-12 md:col-span-6">
            <Input
              title={"NID"}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                this.setState({ nid: e.target.value, error: null })
              }
              disabled={this.state.loading}
              value={this.state.nid}
              error={
                this.state.error?.target === "nid" ? this.state.error.msg : ""
              }
              type={"text"}
              className="border-gray-300 bg-white font-bold"
            />
          </div>
          <div className="col-span-12 md:col-span-6">
            <Input
              title={"Phone Number"}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                this.setState({ phone_number: e.target.value, error: null })
              }
              disabled={this.state.loading}
              value={this.state.phone_number}
              error={
                this.state.error?.target === "phone_number"
                  ? this.state.error.msg
                  : ""
              }
              type={"text"}
              className="border-gray-300 bg-white font-bold"
            />
          </div>
          <div className="col-span-12 md:col-span-6">
            <Input
              title={"Email"}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                this.setState({ email: e.target.value, error: null })
              }
              disabled={this.state.loading}
              value={this.state.email}
              error={
                this.state.error?.target === "email" ? this.state.error.msg : ""
              }
              type={"text"}
              className="border-gray-300 bg-white font-bold"
            />
          </div>
          {this.state.role !== null &&
            (this.state.role.role_id.toString() === "1" || // Teacher
              this.state.role.role_id.toString() === "2" || // Headteacher
              this.state.role.role_id.toString() === "3") && ( // DDE
              <div className="col-span-12 md:col-span-6">
                <div className="text-sm mb-1">Choose a district</div>
                <div
                  onClick={() =>
                    this.state.loading === false &&
                    this.setState({
                      openSelectDistrict: !this.state.openSelectDistrict,
                      error: null,
                    })
                  }
                  className={`flex flex-row items-center justify-between gap-3 rounded-md px-3 py-2 w-full bg-white border ${
                    this.state.error?.target === "role"
                      ? "border-red-500 animate__animated animate__shakeX"
                      : "border-primary-700"
                  } cursor-pointer text-gray-600 hover:bg-primary-800 hover:text-white group`}
                >
                  {this.state.selectedDistrict === null ? (
                    <span className="text-sm">Choose a district</span>
                  ) : (
                    <span className="text-primary-800 group-hover:text-white text-sm">
                      {this.state.selectedDistrict.district_name}
                    </span>
                  )}
                  <div>
                    <IoIosArrowDown className="text-xl" />
                  </div>
                </div>
                {this.state.error?.target === "role" && (
                  <Alert
                    alertType={AlertType.DANGER}
                    title={this.state.error.msg}
                    close={() => this.setState({ error: null, success: "" })}
                  />
                )}
                {this.state.openSelectDistrict === true && (
                  <div className="w-full pt-1">
                    <div className="w-full animate__animated animate__fadeIn animate__faster">
                      <SelectCustom
                        loading={this.state.loading}
                        id={"district_code"}
                        title={"district_name"}
                        close={() =>
                          this.setState({ openSelectDistrict: false })
                        }
                        data={this.state.districts ?? []}
                        click={(data: DistrictLocationItem) => {
                          this.setState({
                            selectedDistrict: data,
                            openSelectDistrict: false,
                            selectedSchool: null,
                            schoolsList: null,
                          });
                          if (this.state.role !== null) {
                            this.getSchoolsByDistrict(data);
                          }
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          {this.state.role !== null &&
            (this.state.role.role_id.toString() === "1" || // Teacher
              this.state.role.role_id.toString() === "2") && ( // Headteacher
              <div className="col-span-12 md:col-span-6">
                <div className="text-sm mb-1">Choose a school</div>
                <div
                  onClick={() =>
                    this.state.loading === false &&
                    this.setState({
                      openSelectSchool: !this.state.openSelectSchool,
                      error: null,
                    })
                  }
                  className={`flex flex-row items-center justify-between gap-3 rounded-md px-3 py-2 w-full bg-white border ${
                    this.state.error?.target === "role"
                      ? "border-red-500 animate__animated animate__shakeX"
                      : "border-primary-700"
                  } cursor-pointer text-gray-600 hover:bg-primary-800 hover:text-white group`}
                >
                  {this.state.selectedSchool === null ? (
                    <span className="text-sm">Click to Choose a school</span>
                  ) : (
                    <span className="text-primary-800 group-hover:text-white text-sm">
                      ({this.state.selectedSchool.school_code})
                      {this.state.selectedSchool.school_name}
                    </span>
                  )}
                  <div>
                    <IoIosArrowDown className="text-xl" />
                  </div>
                </div>
                {this.state.error?.target === "role" && (
                  <Alert
                    alertType={AlertType.DANGER}
                    title={this.state.error.msg}
                    close={() => this.setState({ error: null, success: "" })}
                  />
                )}
                {this.state.openSelectSchool === true && (
                  <div className="w-full pt-1">
                    <div className="w-full animate__animated animate__fadeIn animate__faster">
                      <SelectCustom
                        loading={this.state.loading}
                        id={"school_code"}
                        title={"school_name"}
                        close={() => this.setState({ openSelectSchool: false })}
                        data={this.state.schoolsList ?? []}
                        click={(data: SchoolInterface) => {
                          const selectedSchool = this.state.schoolsList?.find(
                            (itm) => itm.school_code === data.school_code
                          );
                          this.setState({
                            selectedSchool: selectedSchool ?? null,
                            openSelectSchool: false,
                          });
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          {this.state.loading === true && (
            <div className="col-span-12">
              <LoaderComponent />
            </div>
          )}
          {this.state.error?.target === "main" && (
            <div className="col-span-12">
              <Alert
                alertType={AlertType.DANGER}
                title={this.state.error.msg}
                close={() => this.setState({ error: null, success: "" })}
              />
            </div>
          )}
          {this.state.success && (
            <div className="col-span-12">
              <Alert
                alertType={AlertType.SUCCESS}
                title={this.state.success}
                close={() => this.setState({ error: null, success: "" })}
              />
            </div>
          )}
          {this.state.loading === false && (
            <div className="col-span-12 flex flex-row items-center justify-end">
              <button
                type="submit"
                className="bg-primary-700 hover:bg-primary-800 text-white px-5 py-2 rounded-md cursor-pointer w-full text-center flex flex-row items-center justify-center gap-2 animate__animated animate__bounceIn animate__faster"
              >
                <div>
                  <MdAdd className="text-2xl" />
                </div>
                <span className="truncate">Register User</span>
              </button>
            </div>
          )}
        </form>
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

export const RegisterUserAccount = connect(mapStateToProps, {
  FC_RegisterUserAccount,
})(_RegisterUserAccount);
