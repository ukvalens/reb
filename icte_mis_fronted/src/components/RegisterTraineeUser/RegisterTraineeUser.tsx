import React, { Component } from "react";
import { CohortInterface } from "../../actions";
import BackButton from "../Fragments/BackButton";
import Alert, { AlertType } from "../Alert/Alert";
import { RegisterUserAccountPage } from "../RegisterUserAccountPage/RegisterUserAccountPage";

interface RegisterTraineeUserProps {
  cohort: CohortInterface;
  onBack: () => void;
  onSuccess: () => void;
}
interface RegisterTraineeUserState {
  loading: boolean;
  error: string;
  success: string;
}

export class RegisterTraineeUser extends Component<
  RegisterTraineeUserProps,
  RegisterTraineeUserState
> {
  constructor(props: RegisterTraineeUserProps) {
    super(props);
    this.state = {
      loading: false,
      error: "",
      success: "",
    };
  }

  render() {
    return (
      <div className="">
        <div className="border-b px-3 py-3 flex flex-row items-center justify-between w-full gap-2">
          <div className="flex flex-row items-center gap-2">
            <BackButton
              title="Back to List"
              className="bg-accent-200 text-accent-900 hover:bg-accent-400 text-sm rounded-md"
              onClick={this.props.onBack}
            />
            <div>
              <div className="font-bold text-lg">User Registration</div>
              <div className="text-xs text-primary-800">
                Selected cohort:{" "}
                <span className="font-bold">
                  {this.props.cohort.cohortName}
                </span>
              </div>
            </div>
          </div>
          {/* <div>
            <div className="flex flex-row items-center font-bold justify-center gap-2 rounded-md bg-green-500 hover:bg-green-600 text-white cursor-pointer px-3 py-2 text-sm">
              <div>
                <IoMdPersonAdd className="text-xl" />
              </div>
              <span className="truncate">Register User to cohort</span>
            </div>
          </div> */}
        </div>
        {this.state.error !== "" && (
          <div className="py-2">
            <Alert
              alertType={AlertType.DANGER}
              title={"Error Occurred"}
              description={this.state.error}
              close={() => this.setState({ error: "", success: "" })}
            />
          </div>
        )}
        {this.state.success !== "" && (
          <div className="py-2">
            <Alert
              alertType={AlertType.SUCCESS}
              title={"Action Succeeded"}
              description={this.state.success}
              close={() => this.setState({ error: "", success: "" })}
            />
          </div>
        )}
        {/* ------------------------CONTENT---------------------- */}
        <RegisterUserAccountPage
          onSuccess={(data: {
            staff_code: string;
            user_id: string;
            role_id: string;
          }) => {}}
          cohort={this.props.cohort}
        />
      </div>
    );
  }
}
