import React, { Component } from "react";
import BackButton from "../Fragments/BackButton";
import Input from "../Fragments/Input";
import { RiLockPasswordLine } from "react-icons/ri";
import Alert, { AlertType } from "../Alert/Alert";
import { FC_ResetUserPassword } from "../../actions";
import Loading from "../Loading/Loading";

interface ResetPasswordProps {
  focal_teacher_staff_code: string;
  user_id: string;
  staff_code: string;
  full_names: string;
  onBack: () => void;
}
interface ResetPasswordState {
  password: string;
  confirmPassword: string;
  error: {
    target: "password" | "confirmPassword" | "main";
    msg: string;
  } | null;
  success: string;
  loading: boolean;
}

export class ResetPassword extends Component<
  ResetPasswordProps,
  ResetPasswordState
> {
  constructor(props: ResetPasswordProps) {
    super(props);
    this.state = {
      password: "Education@123",
      confirmPassword: "Education@123",
      error: null,
      success: "",
      loading: false,
    };
  }
  onRestPassword = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (this.state.password === "") {
      return this.setState({
        error: { target: "password", msg: "Please the Password is required" },
      });
    }
    if (this.state.confirmPassword === "") {
      return this.setState({
        error: { target: "confirmPassword", msg: "Please confirm password" },
      });
    }
    if (this.state.password !== this.state.confirmPassword) {
      return this.setState({
        error: {
          target: "confirmPassword",
          msg: "Please password does not match",
        },
      });
    }
    // Reset Password
    FC_ResetUserPassword(
      {
        focal_teacher_staff_code: this.props.focal_teacher_staff_code,
        teacher_staff_code: this.props.user_id, //Need to change to staff_code
        new_password: this.state.password,
      },
      (
        loading: boolean,
        res: { type: "SUCCESS" | "ERROR"; msg: string } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            loading: false,
            error: null,
            success: res.msg,
            password: "",
            confirmPassword: "",
          });
          setTimeout(() => {
            this.props.onBack();
          }, 2000);
        }
        if (res?.type === "ERROR") {
          this.setState({ error: { target: "main", msg: res.msg } });
        }
      }
    );
  };
  render() {
    return (
      <div className="font-normal">
        <div className="flex flex-row items-center gap-2">
          <BackButton
            title="Back"
            className="text-sm border border-accent-800 hover:bg-accent-200 hover:border-white hover:text-accent-900 rounded-md"
            onClick={this.props.onBack}
          />
          <div>
            <div className="font-bold mb-2 pr-32 text-lg">
              {this.props.full_names}
            </div>
            <div className="text-primary-800 pr-40 -mt-1 font-light">
              Reset Password
            </div>
          </div>
        </div>
        {this.state.password !== "" && (
          <div className="rounded-md my-3 bg-accent-200 text-accent-900 text-sm px-3 py-1 w-full">
            <div>Selected Password</div>
            <div className="font-bold text-base">{this.state.password}</div>
          </div>
        )}
        {this.state.loading === true ? (
          <div className="pt-4">
            <Loading />
          </div>
        ) : (
          <form onSubmit={this.onRestPassword} className="pt-5">
            <Input
              title={"New Password"}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                this.setState({ password: e.target.value, error: null })
              }
              disabled={this.state.loading}
              value={this.state.password}
              error={
                this.state.error?.target === "password"
                  ? this.state.error.msg
                  : ""
              }
              type={"password"}
              className="bg-white focus:outline-none border border-gray-300 focus:border-primary-800 mb-3 font-bold"
              onCloseError={() => this.setState({ error: null, success: "" })}
            />
            <Input
              title={"Confirm Password"}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                this.setState({ confirmPassword: e.target.value, error: null })
              }
              disabled={this.state.loading}
              value={this.state.confirmPassword}
              error={
                this.state.error?.target === "confirmPassword"
                  ? this.state.error.msg
                  : ""
              }
              type={"password"}
              className="bg-white focus:outline-none border border-gray-300 focus:border-primary-800 mb-3 font-bold"
              onCloseError={() => this.setState({ error: null, success: "" })}
            />
            {this.state.error?.target === "main" && (
              <div className="py-2">
                <Alert
                  alertType={AlertType.DANGER}
                  title={this.state.error.msg}
                  close={() => this.setState({ error: null, success: "" })}
                />
              </div>
            )}
            {this.state.success !== "" && (
              <div className="py-2">
                <Alert
                  alertType={AlertType.SUCCESS}
                  title={this.state.success}
                  close={() => this.setState({ error: null, success: "" })}
                />
              </div>
            )}
            <button
              type="submit"
              className="bg-primary-800 text-white rounded-md px-3 py-2 flex items-center justify-center gap-2 text-base w-full mt-4"
            >
              <div>
                <RiLockPasswordLine className="text-xl" />
              </div>
              <span>Rest Password</span>
            </button>
          </form>
        )}
      </div>
    );
  }
}
