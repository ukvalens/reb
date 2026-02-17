import React, { Component, Fragment } from "react";
// import { StoreState } from "../../reducers";
// import { connect } from "react-redux"; 
import { FaUsers } from "react-icons/fa";
import SearchInput from "../../components/Fragments/SearchInput";
import Modal, {
  ModalMarginTop,
  ModalSize,
  Themes,
} from "../../components/Modal/Modal";
import BackButton from "../../components/Fragments/BackButton";
import { MdAdd } from "react-icons/md";
import { Link } from "react-router-dom";

interface TrainingProviderListProps {}
interface TrainingProviderListState {
  loading: boolean;
  openSelectRole: boolean;
  searchData: string;
  selected: any | null;
}

export class TrainingProviderDashboard extends Component<TrainingProviderListProps, TrainingProviderListState> {
  constructor(props: TrainingProviderListProps) {
    super(props);
    this.state = {
      loading: false,
      openSelectRole: false,
      searchData: "",
      selected: null,
    };
  }
  componentDidMount(): void {
    //   Load data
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
                    List of Training Providers{" "}
                    <span className="bg-white border border-primary-700 text-primary-800 text-xs px-2 py-1 rounded-full">
                      {0}
                    </span>
                  </div>
                  <div className="text-sm text-gray-500">
                    List of Training Providers
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-md p-0 animate__animated animate__fadeIn">
            <div className="w-full">
              <div className="p-2">
                <SearchInput
                  searchData={this.state.searchData}
                  onChange={(value: string) =>
                    this.setState({ searchData: value })
                  }
                />
              </div>
              
              <div className="w-full overflow-x-auto">
                <table className="min-w-full text-sm text-left">
                  <thead>
                    <tr>
                      <th className="p-2 border w-1 text-center">#</th>
                      <th className="p-2 border w-1 truncate">Training Provider</th>
                      <th className="p-2 border w-1 truncate">Category</th>
                      <th className="p-2 border w-1 truncate">Total Trainings</th>
                      <th className="p-2 border w-1 truncate">Total Trainees</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs">
                    {[1, 2, 3].map((item, i) => (
                      <tr
                        title="Click to view profile"
                        key={i + 1}
                        className="hover:bg-accent-200 cursor-pointer hover:text-accent-900"
                        onClick={() => this.setState({ selected: "" })}
                      >
                        <td className="p-2 border truncate w-1 text-center">
                          {i + 1}
                        </td>
                        <td className="p-2 border truncate w-1 text-center"></td>
                        <td className="p-2 border truncate w-1 text-center"></td>
                        <td className="p-2 border truncate w-1 text-center"></td>
                        <td className="p-2 border truncate w-1 text-center"></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
        {(  
          <Link to="/create-training-providers">
             <div
                className="fixed bottom-5 right-5 h-16 w-16 flex items-center justify-center rounded-full bg-primary-800 text-white cursor-pointer hover:bg-primary-900 shadow-lg animate__animated animate__bounceIn"
              >
                <MdAdd className="text-4xl" />
              </div>
          </Link>
            )}
        {this.state.selected !== null && (
          <Modal
            backDrop={true}
            theme={Themes.default}
            close={() => this.setState({ selected: null })}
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
                  onClick={() => this.setState({ selected: null })}
                />
                <div>
                  <div className="font-bold text-xl">User Profile</div>
                  <div className="text-xs">Details for selected user</div>
                </div>
              </div>
            </div>
          </Modal>
        )}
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
