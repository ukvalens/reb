import React, { Component } from "react";
import { connect } from "react-redux";
import { StoreState } from "../../reducers";
import { Auth, FC_SetError, FC_SetSuccess, System } from "../../actions";
import Alert, { AlertType } from "../../components/Alert/Alert";
import DashboardLoading from "../../components/DashboardLoading/DashboardLoading";
import { FaUserCircle } from "react-icons/fa";
import { RiComputerLine } from "react-icons/ri";

interface AppProps {
  auth: Auth;
  system: System;
  FC_SetSuccess: (msg: string) => void;
  FC_SetError: (msg: string) => void;
}

interface AppState {
  loading: boolean;
  success: string;
  error: string;
  redirectToTrainings: boolean;
}
class App extends Component<AppProps, AppState> {
  constructor(props: AppProps) {
    super(props);

    this.state = {
      loading: false,
      success: "",
      error: "",
      redirectToTrainings: false,
    };
  }

  render() {
    if (this.state.loading === true || this.props.auth.user === null) {
      return <DashboardLoading />;
    }

    return (
      <div className="mt-0">
        <div className="flex flex-row items-center gap-3 mb-2 bg-white rounded-b-lg p-3">
          <div className="pl-1">
            <FaUserCircle className="text-4xl text-gray-300" />
          </div>
          <div className="flex flex-row items-center gap-2">
            <div className="font-bold text-base text-gray-600">
              {this.props.auth.user?.user_info.first_name}{" "}
              {this.props.auth.user?.user_info.last_name}
            </div>
            <div className="px-2 rounded-md bg-primary-700 text-white w-max font-bold">
              Profile Dashboard
            </div>
          </div>
        </div>
        {this.state.error !== null && (
          <div className="w-full my-3">
            {this.state.error !== "" && (
              <Alert
                alertType={AlertType.WARNING}
                title={"Not found!"}
                description={this.state.error}
                close={() => {
                  this.setState({
                    error: "",
                  });
                }}
                className={"border-2 border-white"}
              />
            )}
          </div>
        )}
        <div className="p-4 rounded-lg bg-white py-10 pb-16">
          <div className="flex items-center justify-center w-full">
            <RiComputerLine className="text-9xl text-gray-300" />
          </div>
          <div className="text-center text-4xl font-bold text-gray-400">
            {this.props.auth.user !== null &&
            this.props.auth.user.trainingProvider !== undefined &&
            this.props.auth.user.trainingProvider !== null ? (
              <span className="text-primary-800">
                {this.props.auth.user.trainingProvider.trainingProviderName}
              </span>
            ) : (
              <span>ICT in Education</span>
            )}
          </div>
          <div className="text-center text-lg text-black font-bold">
            {this.props.auth.user !== null &&
            this.props.auth.user.trainingProvider !== undefined &&
            this.props.auth.user.trainingProvider !== null ? (
              <div className="flex flex-row items-center justify-center text-center mt-2">
                <div className="text-sm w-full md:w-2/3">
                  {this.props.auth.user.trainingProvider.description}
                </div>
              </div>
            ) : (
              "Rwanda Basic Education Board"
            )}
          </div>
        </div>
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

export const Dashboard = connect(mapStateToProps, {
  FC_SetSuccess,
  FC_SetError,
})(App);
