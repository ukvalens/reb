import React, { Component } from "react";
import {
  Auth,
  FC_GetLocationsDetails,
  FC_UpdateProfileInfo,
  GenderEnum,
  LocationAPI,
  MartialStatusEnum,
  System,
  USER_QUALIFICATIONS,
  UpdateProfileData,
} from "../../actions";
import { connect } from "react-redux";
import { StoreState } from "../../reducers";
import BackButton from "../Fragments/BackButton";
import Input from "../Fragments/Input";
import Select from "../Fragments/Select";
import Loading from "../Loading/Loading";
import { MdOutlineEdit } from "react-icons/md";
import Alert, { AlertType } from "../Alert/Alert";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

interface UpdateProfileProps {
  auth: Auth;
  system: System;
  FC_UpdateProfileInfo: (
    data: UpdateProfileData,
    callback: (
      loading: boolean,
      res: { type: "SUCCESS" | "ERROR"; msg: string } | null
    ) => void
  ) => void;
  onBack: () => void;
  onSuccess: () => void;
}

interface UpdateProfileState {
  loading: boolean;
  staff_code: string;
  full_name: string;
  sex: GenderEnum;
  dob: string | null;
  marital_status: MartialStatusEnum | null;
  nid: string;
  email: string;
  phone_numbers: string;
  rssb_number: string | null;
  education_domain_id: string | null;
  education_sub_dommain_id: string | null;
  graduation_date: string | null;
  highest_qualification_id: string;
  hired_date: string | null;
  contract_type: string | null;
  bank_account: string | null;
  nationality_id: string;
  username: string;
  resident_district_id: string | null;
  resident_surpoting_document: string | null;
  photo_url: string | null;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  specialization_id: string | null;
  error: {
    target:
      | "main"
      | "staff_code"
      | "first_name"
      | "last_name"
      | "nid"
      | "sex"
      | "dob"
      | "marital_status"
      | "phone_numbers"
      | "username"
      | "email"
      | "highest_qualification_id"
      | "rssb_number"
      | "hired_date"
      | "graduation_date"
      | "contract_type"
      | "resident_district_id";
    msg: string;
  } | null;
  locations: LocationAPI | null;
  success: string;
  updatingData: boolean;
}

class _UpdateProfile extends Component<UpdateProfileProps, UpdateProfileState> {
  constructor(props: UpdateProfileProps) {
    super(props);
    this.state = {
      loading: false,
      bank_account:
        this.props.auth.user !== null
          ? this.props.auth.user.user_info.bank_account
          : "",
      contract_type:
        this.props.auth.user !== null
          ? this.props.auth.user.user_info.contract_type
          : "",
      dob:
        this.props.auth.user !== null ? this.props.auth.user.user_info.dob : "",
      education_domain_id:
        this.props.auth.user !== null
          ? this.props.auth.user.user_info.education_domain_id
          : "",
      education_sub_dommain_id:
        this.props.auth.user !== null
          ? this.props.auth.user.user_info.education_sub_dommain_id
          : "",
      email:
        this.props.auth.user !== null
          ? this.props.auth.user.user_info.email
          : "",
      first_name:
        this.props.auth.user !== null
          ? this.props.auth.user.user_info.first_name
          : "",
      full_name:
        this.props.auth.user !== null
          ? this.props.auth.user.user_info.full_name
          : "",
      graduation_date:
        this.props.auth.user !== null
          ? this.props.auth.user.user_info.graduation_date
          : "",
      highest_qualification_id:
        this.props.auth.user !== null
          ? this.props.auth.user.user_info.highest_qualification_id
          : "",
      hired_date:
        this.props.auth.user !== null
          ? this.props.auth.user.user_info.hired_date
          : "",
      last_name:
        this.props.auth.user !== null
          ? this.props.auth.user.user_info.last_name
          : "",
      marital_status:
        this.props.auth.user !== null
          ? this.props.auth.user.user_info.marital_status
          : null,
      middle_name:
        this.props.auth.user !== null
          ? this.props.auth.user.user_info.middle_name
          : "",
      nationality_id:
        this.props.auth.user !== null
          ? this.props.auth.user.user_info.nationality_id
          : "",
      nid:
        this.props.auth.user !== null ? this.props.auth.user.user_info.nid : "",
      phone_numbers:
        this.props.auth.user !== null
          ? this.props.auth.user.user_info.phone_numbers
          : "",
      photo_url:
        this.props.auth.user !== null
          ? this.props.auth.user.user_info.photo_url
          : "",
      resident_district_id:
        this.props.auth.user !== null
          ? this.props.auth.user.user_info.resident_district_id
          : "",
      resident_surpoting_document:
        this.props.auth.user !== null
          ? this.props.auth.user.user_info.resident_surpoting_document
          : "",
      rssb_number:
        this.props.auth.user !== null
          ? this.props.auth.user.user_info.rssb_number
          : "",
      sex:
        this.props.auth.user !== null
          ? this.props.auth.user.user_info.sex
          : GenderEnum.MALE,
      specialization_id:
        this.props.auth.user !== null
          ? this.props.auth.user.user_info.specialization_id
          : "",
      staff_code:
        this.props.auth.user !== null
          ? this.props.auth.user.user_info.staff_code
          : "",
      username:
        this.props.auth.user !== null
          ? this.props.auth.user.user_info.username
          : "",
      error: null,
      success: "",
      locations: null,
      updatingData: false,
    };
  }
  GetLocations = () => {
    if (this.state.locations === null) {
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
              locations: res.data,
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
  onSubmitData = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Validation
    if (this.state.first_name === "") {
      return this.setState({
        error: { target: "first_name", msg: "First name is required" },
      });
    }
    if (this.state.last_name === "") {
      return this.setState({
        error: { target: "last_name", msg: "Last name is required" },
      });
    }
    if (this.state.staff_code === "") {
      return this.setState({
        error: { target: "staff_code", msg: "Staff code is required" },
      });
    }
    if (this.state.nid === "") {
      return this.setState({
        error: { target: "nid", msg: "NID is required" },
      });
    }
    if (this.state.sex === null) {
      return this.setState({
        error: { target: "sex", msg: "Gender is required" },
      });
    }
    if (this.state.dob === "" || this.state.dob === null) {
      return this.setState({
        error: { target: "dob", msg: "Date of birth is required" },
      });
    }
    if (this.state.marital_status === null) {
      return this.setState({
        error: { target: "marital_status", msg: "Marital status is required" },
      });
    }
    if (this.state.phone_numbers === "") {
      return this.setState({
        error: { target: "phone_numbers", msg: "Phone number is required" },
      });
    }
    if (this.state.email === "") {
      return this.setState({
        error: { target: "email", msg: "Email is required" },
      });
    }
    if (this.state.username === "") {
      return this.setState({
        error: { target: "username", msg: "Username is required" },
      });
    }
    if (
      this.state.highest_qualification_id === null ||
      this.state.highest_qualification_id === ""
    ) {
      return this.setState({
        error: {
          target: "highest_qualification_id",
          msg: "Qualification is required",
        },
      });
    }
    if (this.state.rssb_number === "") {
      return this.setState({
        error: { target: "rssb_number", msg: "RSSB Number is required" },
      });
    }
    if (this.state.hired_date === "" || this.state.hired_date === null) {
      return this.setState({
        error: { target: "hired_date", msg: "Hired date is required" },
      });
    }
    if (
      this.state.graduation_date === null ||
      this.state.graduation_date === ""
    ) {
      return this.setState({
        error: {
          target: "graduation_date",
          msg: "Graduation date is required",
        },
      });
    }
    if (this.state.contract_type === "") {
      return this.setState({
        error: { target: "contract_type", msg: "Contract type is required" },
      });
    }
    if (
      this.state.resident_district_id === "" ||
      this.state.resident_district_id === null
    ) {
      return this.setState({
        error: {
          target: "resident_district_id",
          msg: "Resident district is required",
        },
      });
    }
    this.setState({ updatingData: true });
    this.props.auth.user !== null &&
      this.props.FC_UpdateProfileInfo(
        {
          bank_account: this.props.auth.user.user_info.bank_account,
          bank_id: this.props.auth.user.user_info.bank_id,
          cell_code: this.props.auth.user.user_info.cell_code,
          disability: this.props.auth.user.user_info.disability,
          disability_surpoting_document:
            this.props.auth.user.user_info.disability_surpoting_document,
          district_code: this.props.auth.user.user_info.district_code,
          dob: this.state.dob,
          education_domain_id:
            this.props.auth.user.user_info.education_domain_id,
          education_sub_dommain_id:
            this.props.auth.user.user_info.education_sub_dommain_id,
          email: this.state.email,
          first_name: this.state.first_name,
          full_name: `${this.state.first_name} ${
            this.state.middle_name !== null && this.state.middle_name !== ""
              ? `${this.state.middle_name} `
              : ""
          }${this.state.last_name}`,
          graduation_date: this.state.graduation_date,
          highest_qualification_id: this.state.highest_qualification_id,
          hired_date: this.state.hired_date,
          last_name: this.state.last_name,
          marital_status: this.state.marital_status,
          middle_name: this.state.middle_name ?? "",
          nid: this.state.nid,
          phone_numbers: this.state.phone_numbers,
          photo_url: this.props.auth.user.user_info.photo_url,
          province_code: this.props.auth.user.user_info.province_code,
          resident_district_id: this.state.resident_district_id,
          resident_district_name:
            this.state.locations === null
              ? ""
              : `${
                  this.state.locations.districts.find(
                    (itm) =>
                      itm.district_code.toString() ===
                      this.state.resident_district_id?.toString()
                  )?.district_name
                }`,
          resident_surpoting_document:
            this.props.auth.user.user_info.resident_surpoting_document,
          rssb_number: this.state.rssb_number,
          school_code: this.props.auth.user.user_info.school_code,
          school_name: this.props.auth.user.user_info.school_name,
          sector_code: this.props.auth.user.user_info.sector_code,
          sex: this.state.sex,
          staff_code: this.state.staff_code,
          user_id: this.props.auth.user.user_info.user_id,
          username: this.state.username,
          village: this.props.auth.user.user_info.village,
          village_code: this.props.auth.user.user_info.village_code,
          village_id: this.props.auth.user.user_info.village_id,
        },
        (
          loading: boolean,
          res: { type: "SUCCESS" | "ERROR"; msg: string } | null
        ) => {
          this.setState({ updatingData: loading });
          if (res?.type === "SUCCESS") {
            this.setState({
              success: res.msg,
              updatingData: false,
              error: null,
            });
            setTimeout(() => {
              this.props.onSuccess();
            }, 2000);
          }
          if (res?.type === "ERROR") {
            this.setState({
              error: { target: "main", msg: res.msg },
              updatingData: false,
              success: "",
            });
          }
        }
      );
  };
  componentDidMount(): void {
    this.GetLocations();
  }
  render() {
    if (this.props.auth.user === null) {
      return (
        <div className=" p-8 rounded-md mt-10 text-center bg-white text-red-700 text-7xl font-bold">
          No Profile Found
        </div>
      );
    }
    return (
      <div>
        <div className="flex flex-row items-center gap-2 pb-3 mb-3 border-b">
          <BackButton
            title="Back"
            className="bg-accent-200 text-accent-900 hover:bg-accent-400 text-sm rounded-md"
            onClick={this.props.onBack}
          />
          <div className="font-bold uppercase">Update Profile Info</div>
        </div>
        {this.state.loading === false && this.state.locations !== null ? (
          <div>
            <form
              onSubmit={this.onSubmitData}
              className="grid grid-cols-12 gap-3 w-full"
            >
              <div className="col-span-12 md:col-span-6 lg:col-span-4">
                <Input
                  title={"First Name"}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    this.setState({ first_name: e.target.value })
                  }
                  disabled={false}
                  value={this.state.first_name}
                  error={
                    this.state.error?.target === "first_name"
                      ? this.state.error.msg
                      : ""
                  }
                  type={"text"}
                  className="bg-gray-100 border-white focus:outline-none focus:bg-white focus:border-primary-700 rounded-md font-bold focus:text-primary-900"
                  onCloseError={() =>
                    this.setState({ error: null, success: "" })
                  }
                />
              </div>
              <div className="col-span-12 md:col-span-6 lg:col-span-4">
                <Input
                  title={"Middle Name (Optional)"}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    this.setState({ middle_name: e.target.value })
                  }
                  disabled={false}
                  value={this.state.middle_name ?? ""}
                  error={""}
                  type={"text"}
                  className="bg-gray-100 border-white focus:outline-none focus:bg-white focus:border-primary-700 rounded-md font-bold focus:text-primary-900"
                  onCloseError={() =>
                    this.setState({ error: null, success: "" })
                  }
                />
              </div>
              <div className="col-span-12 md:col-span-6 lg:col-span-4">
                <Input
                  title={"Last Name"}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    this.setState({ last_name: e.target.value })
                  }
                  disabled={false}
                  value={this.state.last_name}
                  error={
                    this.state.error?.target === "last_name"
                      ? this.state.error.msg
                      : ""
                  }
                  type={"text"}
                  className="bg-gray-100 border-white focus:outline-none focus:bg-white focus:border-primary-700 rounded-md font-bold focus:text-primary-900"
                  onCloseError={() =>
                    this.setState({ error: null, success: "" })
                  }
                />
              </div>
              <div className="col-span-12 md:col-span-6 lg:col-span-4">
                <Input
                  title={"Staff Code"}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    this.setState({ staff_code: e.target.value })
                  }
                  disabled={false}
                  value={this.state.staff_code}
                  error={
                    this.state.error?.target === "staff_code"
                      ? this.state.error.msg
                      : ""
                  }
                  type={"text"}
                  className="bg-gray-100 border-white focus:outline-none focus:bg-white focus:border-primary-700 rounded-md font-bold focus:text-primary-900"
                  onCloseError={() =>
                    this.setState({ error: null, success: "" })
                  }
                />
              </div>
              <div className="col-span-12 md:col-span-6 lg:col-span-4">
                <Input
                  title={"NID"}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    this.setState({ nid: e.target.value })
                  }
                  disabled={false}
                  value={this.state.nid}
                  error={
                    this.state.error?.target === "nid"
                      ? this.state.error.msg
                      : ""
                  }
                  type={"text"}
                  className="bg-gray-100 border-white focus:outline-none focus:bg-white focus:border-primary-700 rounded-md font-bold focus:text-primary-900"
                  onCloseError={() =>
                    this.setState({ error: null, success: "" })
                  }
                />
              </div>
              <div className="col-span-12 md:col-span-6 lg:col-span-4">
                <Select
                  title={"Gender"}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                    e.target.value !== "" &&
                      this.setState({ sex: e.target.value as GenderEnum });
                  }}
                  disabled={false}
                  value={this.state.sex}
                  error={
                    this.state.error?.target === "sex"
                      ? this.state.error.msg
                      : ""
                  }
                  data={[
                    {
                      caption: "Male",
                      value: GenderEnum.MALE,
                    },
                    {
                      caption: "Female",
                      value: GenderEnum.FEMALE,
                    },
                  ]}
                  className="bg-gray-100 border-white focus:outline-none focus:bg-white focus:border-primary-700 rounded-md font-bold focus:text-primary-900"
                  onCloseError={() =>
                    this.setState({ error: null, success: "" })
                  }
                />
              </div>
              <div className="col-span-12 md:col-span-6 lg:col-span-4">
                <Input
                  title={"Date of Birth"}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    this.setState({ dob: e.target.value })
                  }
                  disabled={false}
                  value={this.state.dob === null ? "" : this.state.dob}
                  error={
                    this.state.error?.target === "dob"
                      ? this.state.error.msg
                      : ""
                  }
                  type={"date"}
                  className="bg-gray-100 border-white focus:outline-none focus:bg-white focus:border-primary-700 rounded-md font-bold focus:text-primary-900"
                  onCloseError={() =>
                    this.setState({ error: null, success: "" })
                  }
                />
              </div>
              <div className="col-span-12 md:col-span-6 lg:col-span-4">
                <Select
                  title={"Martial Status"}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                    e.target.value !== "" &&
                      this.setState({
                        marital_status: e.target.value as MartialStatusEnum,
                      });
                  }}
                  disabled={false}
                  value={this.state.marital_status ?? ""}
                  error={
                    this.state.error?.target === "marital_status"
                      ? this.state.error.msg
                      : ""
                  }
                  data={[
                    {
                      caption: "Single",
                      value: MartialStatusEnum.SINGLE,
                    },
                    {
                      caption: "Married",
                      value: MartialStatusEnum.MARRIED,
                    },
                    {
                      caption: "Divorced",
                      value: MartialStatusEnum.DIVORCED,
                    },
                  ]}
                  className="bg-gray-100 border-white focus:outline-none focus:bg-white focus:border-primary-700 rounded-md font-bold focus:text-primary-900"
                  onCloseError={() =>
                    this.setState({ error: null, success: "" })
                  }
                />
              </div>
              <div className="col-span-12 md:col-span-6 lg:col-span-4">
                <Input
                  title={"Phone Number"}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    this.setState({ phone_numbers: e.target.value })
                  }
                  disabled={false}
                  value={this.state.phone_numbers ?? ""}
                  error={
                    this.state.error?.target === "phone_numbers"
                      ? this.state.error.msg
                      : ""
                  }
                  type={"text"}
                  className="bg-gray-100 border-white focus:outline-none focus:bg-white focus:border-primary-700 rounded-md font-bold focus:text-primary-900"
                  onCloseError={() =>
                    this.setState({ error: null, success: "" })
                  }
                />
              </div>
              <div className="col-span-12 md:col-span-6 lg:col-span-4">
                <Input
                  title={"Email"}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    this.setState({ email: e.target.value })
                  }
                  disabled={false}
                  value={this.state.email ?? ""}
                  error={
                    this.state.error?.target === "email"
                      ? this.state.error.msg
                      : ""
                  }
                  type={"email"}
                  className="bg-gray-100 border-white focus:outline-none focus:bg-white focus:border-primary-700 rounded-md font-bold focus:text-primary-900"
                  onCloseError={() =>
                    this.setState({ error: null, success: "" })
                  }
                />
              </div>
              <div className="col-span-12 md:col-span-6 lg:col-span-4">
                <Input
                  title={"Username"}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    this.setState({ username: e.target.value })
                  }
                  disabled={false}
                  value={this.state.username ?? ""}
                  error={
                    this.state.error?.target === "username"
                      ? this.state.error.msg
                      : ""
                  }
                  type={"text"}
                  className="bg-gray-100 border-white focus:outline-none focus:bg-white focus:border-primary-700 rounded-md font-bold focus:text-primary-900"
                  onCloseError={() =>
                    this.setState({ error: null, success: "" })
                  }
                />
              </div>
              <div className="col-span-12 md:col-span-6 lg:col-span-4">
                <Select
                  title={"Highest Qualification"}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                    this.setState({ highest_qualification_id: e.target.value })
                  }
                  disabled={false}
                  value={this.state.highest_qualification_id ?? ""}
                  error={
                    this.state.error?.target === "highest_qualification_id"
                      ? this.state.error.msg
                      : ""
                  }
                  data={USER_QUALIFICATIONS.map((item) => ({
                    caption: item.qualification_name,
                    value: item.qualification_id,
                  }))}
                  className="bg-gray-100 border-white focus:outline-none focus:bg-white focus:border-primary-700 rounded-md font-bold focus:text-primary-900"
                  onCloseError={() =>
                    this.setState({ error: null, success: "" })
                  }
                />
              </div>
              <div className="col-span-12 md:col-span-6 lg:col-span-4">
                <Input
                  title={"RSSB Number"}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    this.setState({ rssb_number: e.target.value })
                  }
                  disabled={false}
                  value={this.state.rssb_number ?? ""}
                  error={
                    this.state.error?.target === "rssb_number"
                      ? this.state.error.msg
                      : ""
                  }
                  type={"text"}
                  className="bg-gray-100 border-white focus:outline-none focus:bg-white focus:border-primary-700 rounded-md font-bold focus:text-primary-900"
                  onCloseError={() =>
                    this.setState({ error: null, success: "" })
                  }
                />
              </div>
              <div className="col-span-12 md:col-span-6 lg:col-span-4">
                <Input
                  title={"Hired Date"}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    this.setState({ hired_date: e.target.value })
                  }
                  disabled={false}
                  value={this.state.hired_date ?? ""}
                  error={
                    this.state.error?.target === "hired_date"
                      ? this.state.error.msg
                      : ""
                  }
                  type={"date"}
                  className="bg-gray-100 border-white focus:outline-none focus:bg-white focus:border-primary-700 rounded-md font-bold focus:text-primary-900"
                  onCloseError={() =>
                    this.setState({ error: null, success: "" })
                  }
                />
              </div>
              <div className="col-span-12 md:col-span-6 lg:col-span-4">
                <Input
                  title={"Graduation Date"}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    this.setState({ graduation_date: e.target.value })
                  }
                  disabled={false}
                  value={this.state.graduation_date ?? ""}
                  error={
                    this.state.error?.target === "graduation_date"
                      ? this.state.error.msg
                      : ""
                  }
                  type={"date"}
                  className="bg-gray-100 border-white focus:outline-none focus:bg-white focus:border-primary-700 rounded-md font-bold focus:text-primary-900"
                  onCloseError={() =>
                    this.setState({ error: null, success: "" })
                  }
                />
              </div>
              <div className="col-span-12 md:col-span-6 lg:col-span-4">
                <Input
                  title={"Contract Type"}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    this.setState({ contract_type: e.target.value })
                  }
                  disabled={false}
                  value={this.state.contract_type ?? ""}
                  error={
                    this.state.error?.target === "contract_type"
                      ? this.state.error.msg
                      : ""
                  }
                  type={"text"}
                  className="bg-gray-100 border-white focus:outline-none focus:bg-white focus:border-primary-700 rounded-md font-bold focus:text-primary-900"
                  onCloseError={() =>
                    this.setState({ error: null, success: "" })
                  }
                />
              </div>
              <div className="col-span-12 md:col-span-6 lg:col-span-4">
                <Select
                  title={"Resident District"}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                    this.setState({ resident_district_id: e.target.value })
                  }
                  disabled={false}
                  value={this.state.resident_district_id ?? ""}
                  error={
                    this.state.error?.target === "resident_district_id"
                      ? this.state.error.msg
                      : ""
                  }
                  data={this.state.locations.districts.map((item) => ({
                    caption: item.district_name,
                    value: item.district_code,
                  }))}
                  className="bg-gray-100 border-white focus:outline-none focus:bg-white focus:border-primary-700 rounded-md font-bold focus:text-primary-900"
                  onCloseError={() =>
                    this.setState({ error: null, success: "" })
                  }
                />
              </div>
              {this.state.error?.target === "main" && (
                <div className="col-span-12">
                  <Alert
                    alertType={AlertType.DANGER}
                    title={this.state.error.msg}
                    close={() =>
                      this.setState({
                        error: null,
                        success: "",
                      })
                    }
                  />
                </div>
              )}
              {this.state.success !== "" && (
                <div className="col-span-12">
                  <Alert
                    alertType={AlertType.SUCCESS}
                    title={this.state.success}
                    close={() =>
                      this.setState({
                        error: null,
                        success: "",
                      })
                    }
                  />
                </div>
              )}
              <div className="col-span-12 md:col-span-6 lg:col-span-4 pt-5 flex flex-row items-center justify-end">
                <button
                  type="submit"
                  disabled={this.state.updatingData}
                  className="bg-primary-700 hover:bg-primary-800 text-white rounded-md text-sm px-6 pl-2 py-2 flex flex-row items-center justify-center gap-2"
                >
                  <div>
                    {this.state.updatingData === false ? (
                      <MdOutlineEdit className="text-xl" />
                    ) : (
                      <AiOutlineLoading3Quarters className="text-xl text-yellow-200 animate-spin" />
                    )}
                  </div>
                  {this.state.updatingData === false ? (
                    <span>Update Info</span>
                  ) : (
                    <span className="animate__animated animate__fadeIn animate__infinite">
                      Updating data...
                    </span>
                  )}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div>
            <Loading />
          </div>
        )}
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

export const UpdateProfile = connect(mapStateToProps, { FC_UpdateProfileInfo })(
  _UpdateProfile
);
