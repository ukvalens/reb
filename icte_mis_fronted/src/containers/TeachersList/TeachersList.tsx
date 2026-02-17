import React, { Component, Fragment } from "react";
import { connect } from "react-redux";
import { StoreState } from "../../reducers";
import { Auth, System } from "../../actions";
import { HiMiniUsers } from "react-icons/hi2";
import Loading from "../../components/Loading/Loading";
import MainContainer from "../../components/MainContainer/MainContainer";

interface TeachersListProps {
  auth: Auth;
  system: System;
}
interface TeachersListState {
  teachers: any[];
  loading: boolean;
  uploadTeachers: boolean;
}

export class _TeachersList extends Component<
  TeachersListProps,
  TeachersListState
> {
  constructor(props: TeachersListProps) {
    super(props);
    this.state = {
      teachers: [],
      loading: false,
      uploadTeachers: true,
    };
  }
  render() {
    return (
      <Fragment>
        <div className="pt-3">
          <div className="flex flex-row items-center justify-between gap-3 mb-3">
            <div className="flex flex-row items-center gap-2 pl-3">
              <div>
                <HiMiniUsers className="text-4xl text-primary-700" />
              </div>
              <div>
                <div className="text-2xl font-bold">Users Validation</div>
                {/* <div className="text-xs font-light">
                  List of training offers assigned to your location
                </div> */}
              </div>
            </div>
          </div>
          {this.state.loading === true || this.state.teachers === null ? (
            <Loading />
          ) : (
            <MainContainer className="bg-gray-100">
              <div className="text-center flex flex-col items-center justify-center py-5">
                <div className="text-gray-400 mb-3 text-6xl">
                  COMING SOON...
                </div>
                {/* <div
                  onClick={() => this.setState({ uploadTeachers: true })}
                  className="px-4 py-2 text-sm pl-3 w-max bg-primary-800 hover:bg-primary-900 text-white cursor-pointer rounded-md flex items-center justify-center gap-2"
                >
                  <div>
                    <SiMicrosoftexcel className="text-xl" />
                  </div>
                  <span>Upload teachers list</span>
                </div> */}
              </div>
            </MainContainer>
          )}
        </div>
        {/* {this.state.uploadTeachers === true && (
          <UploadTeachers
            onBack={() => this.setState({ uploadTeachers: false })}
            onSuccess={(data: any[]) =>
              this.setState({ teachers: data, uploadTeachers: false })
            }
          />
        )} */}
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

export const TeachersList = connect(mapStateToProps, {})(_TeachersList);
