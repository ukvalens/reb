import React, { Component, Fragment } from "react";
// import { StoreState } from "../../reducers";
// import { connect } from "react-redux";
import{ IoPersonAddSharp } from "react-icons/io5";
import Alert, { AlertType } from "../../components/Alert/Alert";
import { validateEmail, validatePhoneNumber } from '../../utils/validation';

interface CreateTrainingProviderProps {}

interface CreateTrainingProviderState {
  loading: boolean;
  trainingProviderName: string;
  email: string;
  description: string;
  address: string;
  phone_number: string;
  supporting_documents: FileList | null;
  formError: {
    target: string;
    msg: string;
  } | null;
  
}

export class CreateTrainingProvider extends Component<CreateTrainingProviderProps, CreateTrainingProviderState> {
  constructor(props: CreateTrainingProviderProps) {
    super(props);
    this.state = {
      loading: false,
      trainingProviderName: "",
      email: "",
      description: "",
      address: "",
      phone_number: "",
      supporting_documents: null,
      formError: null, 
    };
  }

  HandleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    this.setState({ formError: null });
    if (this.state.trainingProviderName === "") {
      return this.setState({
        formError: {
          target: "trainingProviderName",
          msg: "Please fill the Training Provider Name!",
        },
      });
    }
    if (!validateEmail(this.state.email)) {
      return this.setState({
        formError: {
          target: "email",
          msg: "Please Enter a valid email",
        },
      });
    }
    if (!validatePhoneNumber(this.state.phone_number)) {
        return this.setState({
          formError: {
            target: "phone_number",
            msg: "Please Enter valid Phone number!",
          },
        });
      }
    if (this.state.address === "") {
      return this.setState({
        formError: {
          target: "address",
          msg: "Please fill address!",
        },
      });
    }
    if (this.state.description === "") {
        return this.setState({
          formError: {
            target: "description",
            msg: "Please fill description!",
          },
        });
      }
    if (this.state.supporting_documents === null) {
      return this.setState({
        formError: {
          target: "supporting_documents",
          msg: "Please add a supporting document",
        },
      });
    }

  }

  render() {
    return (
      <Fragment>
        <div className="relative">
          <div className="bg-primary-800" style={{ height: "200px" }}>
            <div
              className="bg-hero-pattern-profile w-full"
              style={{ height: "200px" }}
            >                
          <div className="absolute bg-white rounded-lg p-0 animate__animated animate__fadeIn" style={{ margin: "30px 3%", width:"94%"}}>
                <div className="font-extrabold text-2xl text-black flex flex-row items-center gap-2 p-4">
                    <div>
                        <IoPersonAddSharp className="text-3xl" />
                    </div>
                    <span>Create Training Provider</span>
                </div>              
              <form className="w-full p-2 pt-0" onSubmit={this.HandleSubmit}>
                <div className="flex flex-col gap-5 p-4">
                    <div className="flex flex-col items-center justify-between gap-3">
                        <div className="w-full">
                            <label className="font-light text-sm">
                               Training Provider Name
                            </label>
                            <input
                                type="text"
                                value={this.state.trainingProviderName}
                                disabled={this.state.loading}
                                onChange={(e) => {
                                this.setState({
                                  trainingProviderName: e.target.value
                                    });
                                }}
                                className="border border-primary-600 bg-white rounded-md px-3 py-2 w-full"
                            />
                        </div>
                        {this.state.formError?.target === "trainingProviderName" && (
                            <Alert
                                alertType={AlertType.DANGER}
                                title={"Error Occurred"}
                                description={this.state.formError.msg}
                                close={() => this.setState({ formError: null })}
                            />
                        )}
                    </div>
                    <div className="flex flex-col items-center justify-between gap-3">
                        <div className="w-full">
                            <label className="font-light text-sm">
                                Email
                            </label>
                            <input
                                type="email"
                                value={this.state.email}
                                disabled={this.state.loading}
                                onChange={(e) => {
                                this.setState({
                                    email: e.target.value
                                    });
                                }}
                                className="border border-primary-600 bg-white rounded-md px-3 py-2 w-full"
                            />
                        </div>
                            {this.state.formError?.target === "email" && (
                                <Alert
                                    alertType={AlertType.DANGER}
                                    title={"Error Occurred"}
                                    description={this.state.formError.msg}
                                    close={() => this.setState({ formError: null })}
                                />
                            )}
                    </div>
                    <div className="flex flex-col items-center justify-between gap-3">
                        <div className="w-full">
                            <label className="font-light text-sm">
                                Phone
                            </label>
                            <input
                                type="text"
                                value={this.state.phone_number}
                                disabled={this.state.loading}
                                onChange={(e) => {
                                this.setState({
                                      phone_number: e.target.value
                                    });
                                }}
                                className="border border-primary-500 bg-white rounded-md px-3 py-2 w-full"
                            />
                        </div>
                        {this.state.formError?.target === "phone_number" && (
                                <Alert
                                    alertType={AlertType.DANGER}
                                    title={"Error Occurred"}
                                    description={this.state.formError.msg}
                                    close={() => this.setState({ formError: null })}
                                />
                            )}
                    </div>
                    <div className="flex flex-col items-center justify-between gap-3">
                        <div className="w-full">
                            <label className="font-light text-sm">
                                Address
                            </label>
                            <input
                                type="text"
                                value={this.state.address}
                                disabled={this.state.loading}
                                onChange={(e) => {
                                this.setState({
                                    address: e.target.value
                                    });
                                }}
                                className="border border-primary-500 bg-white rounded-md px-3 py-2 w-full"
                            />
                        </div>
                        {this.state.formError?.target === "address" && (
                                <Alert
                                    alertType={AlertType.DANGER}
                                    title={"Error Occurred"}
                                    description={this.state.formError.msg}
                                    close={() => this.setState({ formError: null })}
                                />
                            )}
                    </div>
                    <div className="flex flex-col items-center justify-between gap-3">
                        <div className="w-full">
                            <label className="font-light text-sm">
                                Description
                            </label>
                            <textarea
                                value={this.state.description}
                                disabled={this.state.loading}
                                onChange={(e) => {
                                this.setState({
                                    description: e.target.value
                                    });
                                }}
                                className="border border-primary-500 bg-white rounded-md px-3 py-2 w-full"
                            />
                        </div>
                        {this.state.formError?.target === "description" && (
                                <Alert
                                    alertType={AlertType.DANGER}
                                    title={"Error Occurred"}
                                    description={this.state.formError.msg}
                                    close={() => this.setState({ formError: null })}
                                />
                            )}
                    </div>
                    <div className="flex flex-col items-center justify-between gap-3">
                        <div className="flex flex-col w-full">
                            <label className="font-light text-sm">
                                Supporting Document
                            </label>
                            
                            <input
                                type="file"
                                className="border border-primary-500 px-3 py-2 rounded cursor-pointer"
                                accept=".pdf, .jpg, .jpeg"
                                placeholder="Supporting Document"
                                multiple
                                onChange={(e) => {
                                    this.setState((prevState) => ({
                                        ...prevState,
                                        supporting_documents: e.target.files,
                                    }));
                                }}
                            />
                        </div>
                        {this.state.formError?.target === "supporting_documents" && (
                                <Alert
                                    alertType={AlertType.DANGER}
                                    title={"Error Occurred"}
                                    description={this.state.formError.msg}
                                    close={() => this.setState({ formError: null })}
                                />
                            )}
                    </div>

                    <button
                        type="submit"
                        disabled={this.state.loading}
                        className={`px-3 py-2 rounded ${
                            this.state.loading === true
                            ? "bg-gray-300 font-bold cursor-not-allowed"
                            : "bg-primary-700 hover:bg-primary-900 text-white cursor-pointer"
                        } w-max`}
                        >
                        {this.state.loading === true ? (
                            <span className="animate__animated animate__fadeIn animate__faster animate__infinite">
                            Loading, please wait...
                            </span>
                        ) : (
                            "Submit"
                        )}
                    </button>
                </div>
              </form>
              </div>
          </div>
            </div>
        </div>
        
      </Fragment>
    );
  }
}

// const mapStateToProps = ({
//   auth,
//   system,
// }: StoreState): {
//   auth: Auth;
//   system: System;
// } => {
//   return {
//     auth,
//     system,
//   };
// };

// export const UsersList = connect(mapStateToProps, {})(_UsersList);
