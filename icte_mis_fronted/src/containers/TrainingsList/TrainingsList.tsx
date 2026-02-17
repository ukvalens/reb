import React, { Component, Fragment } from "react";
import { connect } from "react-redux";
import { StoreState } from "../../reducers";
import { Auth, FC_GetAllTrainingsByDates, System } from "../../actions";
import { FaChalkboardTeacher } from "react-icons/fa";
import { commaFy, getDateFromToday, search } from "../../utils/functions";
import {
  TrainingInterface,
  TrainingItem,
} from "../../components/TrainingItem/TrainingItem";
import { NoResultFound } from "../../components/Fragments/NoResultFound";
import SearchInput from "../../components/Fragments/SearchInput";
import { TrainingDetails } from "../../components/TrainingDetails/TrainingDetails";
import { MdAdd, MdClose, MdOutlineEditCalendar } from "react-icons/md";
import { CreateTraining } from "../../components/CreateTraining/CreateTraining";
import Modal, { ModalSize, Themes } from "../../components/Modal/Modal";
import { UserAccessList, isAccessAuthorized } from "../../config/userAccess";
import { BiLoaderCircle, BiTimeFive } from "react-icons/bi";
import { BsFolderCheck } from "react-icons/bs";
import { IoIosArrowDown } from "react-icons/io";
import SelectCustom from "../../components/SelectCustom/SelectCustom";
import Loading from "../../components/Loading/Loading";

export interface TrainingProviderInterface {
  trainingProviderId: string;
  trainingProviderName: string;
}

interface TrainingsListProps {
  auth: Auth;
  system: System;
  FC_GetAllTrainingsByDates: (
    data: { startDate: string; endDate: string },
    callback: (
      loading: boolean,
      res: {
        data: TrainingInterface[];
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
}

export enum TrainingStatus {
  Waiting = "Waiting",
  Pending = "Pending",
  Ongoing = "Ongoing",
  Ended = "Ended",
  Rejected = "Rejected",
}

export const getAvailableStatus = (currentStatus: TrainingStatus) => {
  switch (currentStatus) {
    case TrainingStatus.Waiting:
      return [TrainingStatus.Pending, TrainingStatus.Rejected];
    case TrainingStatus.Pending:
      return [TrainingStatus.Ongoing];
    case TrainingStatus.Rejected:
    case TrainingStatus.Ended:
      return [];
    case TrainingStatus.Ongoing:
      return [TrainingStatus.Ended];
    default:
      return [];
  }
};

export const GetTrainingStatusComponent = (
  status: TrainingStatus
): JSX.Element => {
  switch (status) {
    case TrainingStatus.Pending:
      return (
        <div className="flex flex-row items-center gap-2 rounded-full bg-yellow-100 text-yellow-700 text-xs px-2 pr-4 py-1 w-max">
          <span>
            <BiTimeFive className="text-xl" />
          </span>
          <span>Pending to start</span>
        </div>
      );
    case TrainingStatus.Ongoing:
      return (
        <div className="flex flex-row items-center gap-2 rounded-full bg-blue-50 text-primary-800 text-xs px-2 pr-4 py-1 w-max">
          <span>
            <BiLoaderCircle className="text-xl animate-spin" />
          </span>
          <span>Ongoing</span>
        </div>
      );
    case TrainingStatus.Ended:
      return (
        <div className="flex flex-row items-center gap-2 rounded-full bg-green-50 text-green-600 text-xs px-2 pr-4 py-1 w-max">
          <span>
            <BsFolderCheck className="text-xl" />
          </span>
          <span>Completed</span>
        </div>
      );
    case TrainingStatus.Rejected:
      return (
        <div className="flex flex-row items-center gap-2 rounded-full bg-red-50 text-red-600 text-xs px-2 pr-4 py-1 w-max">
          <span>
            <MdClose className="text-xl" />
          </span>
          <span>Rejected</span>
        </div>
      );
    case TrainingStatus.Waiting:
      return (
        <div className="flex flex-row items-center gap-2 rounded-full bg-accent-200 text-accent-900 text-xs px-2 pr-4 py-1 w-max">
          <span>
            <MdOutlineEditCalendar className="text-xl animate__animated animate__tada animate__infinite" />
          </span>
          <span>Waiting for approval</span>
        </div>
      );
    default:
      return (
        <div className="flex flex-row items-center gap-2 rounded-full bg-yellow-100 text-yellow-700 text-xs px-2 pr-4 py-1 w-max">
          <span>
            <BiTimeFive className="text-xl" />
          </span>
          <span>Pending</span>
        </div>
      );
  }
};
interface TrainingsListState {
  selectedStatus: TrainingStatus | null;
  start_date: string;
  ending_date: string;
  searchData: string;
  selectedTraining: TrainingInterface | null;
  addTraining: boolean;
  loading: boolean;
  trainingsList: TrainingInterface[] | null;
  onSelectTrainingProvider: boolean;
  selectedTrainingProvider: TrainingProviderInterface | null;
}

class _TrainingsList extends Component<TrainingsListProps, TrainingsListState> {
  constructor(props: TrainingsListProps) {
    super(props);
    this.state = {
      selectedStatus: null,
      start_date: getDateFromToday(7).toUTCString(),
      ending_date: new Date().toUTCString(),
      searchData: "",
      selectedTraining: null,
      addTraining: false,
      loading: false,
      trainingsList: null,
      onSelectTrainingProvider: false,
      selectedTrainingProvider: null,
    };
  }
  TotalNumbers = (numbers: number[]) => {
    var sum: number = 0;
    for (const item of numbers) {
      sum += item;
    }
    return sum;
  };
  GetTrainingsByStatus = (
    data: TrainingInterface[],
    status: TrainingStatus
  ) => {
    return data.filter((itm) => itm.status === status);
  };

  GetAllTrainingsByDates = (startDate: string, endDate: string) => {
    this.setState({ loading: true });
    this.props.FC_GetAllTrainingsByDates(
      { startDate: startDate, endDate: endDate },
      (
        loading: boolean,
        res: {
          data: TrainingInterface[];
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        this.setState({
          trainingsList: res?.type === "SUCCESS" ? res.data : [],
        });
      }
    );
  };

  componentDidMount(): void {
    this.GetAllTrainingsByDates(this.state.start_date, this.state.ending_date);
  }

  UpdateTrainingStatus = (id: string, newStatus: TrainingStatus) => {
    this.setState((prevState) => {
      if (prevState.trainingsList === null) {
        return null;
      }
      const updatedTrainings = prevState.trainingsList.map((item) => {
        if (item.trainingId === id) {
          return { ...item, status: newStatus };
        }
        return item;
      });

      return { trainingsList: updatedTrainings };
    });
  };

  GetTrainingProvider = () => {
    if (this.state.trainingsList === null) {
      return [];
    }
    var response: TrainingProviderInterface[] = [];
    for (const item of this.state.trainingsList) {
      response.find(
        (itm) => itm.trainingProviderId === item.trainingProviderId
      ) === undefined &&
        response.push({
          trainingProviderId: item.trainingProviderId,
          trainingProviderName: item.trainingProviderName,
        });
    }
    return response;
  };

  render() {
    const trainingStatuses: {
      key: TrainingStatus;
      caption: string;
    }[] = [
      {
        caption: "Ongoing",
        key: TrainingStatus.Ongoing,
      },
      {
        caption: "Pending to start",
        key: TrainingStatus.Pending,
      },
      {
        caption: "Completed",
        key: TrainingStatus.Ended,
      },
      {
        caption: "Requested & waiting for approval",
        key: TrainingStatus.Waiting,
      },
      {
        caption: "Rejected",
        key: TrainingStatus.Rejected,
      },
    ];

    const FilteredData = search(
      this.state.trainingsList === null
        ? []
        : this.state.trainingsList.filter(
            (itm) =>
              (itm.status === this.state.selectedStatus ||
                this.state.selectedStatus === null) &&
              (this.state.selectedTrainingProvider === null ||
                itm.trainingProviderId ===
                  this.state.selectedTrainingProvider.trainingProviderId)
          ),
      this.state.searchData
    ) as TrainingInterface[];

    if (this.state.selectedTraining !== null) {
      return (
        <TrainingDetails
          training={this.state.selectedTraining}
          UpdateTrainingStatus={this.UpdateTrainingStatus}
          onGoBack={() => this.setState({ selectedTraining: null })}
          onGetTotalTrainees={(trainingId: string, count: number) => {
            this.state.trainingsList !== null &&
              this.state.trainingsList.length > 0 &&
              this.setState({
                trainingsList: this.state.trainingsList.map((item) => ({
                  ...item,
                  trainees:
                    item.trainingId === trainingId
                      ? count.toString()
                      : item.trainees,
                })),
              });
          }}
        />
      );
    }

    return (
      <Fragment>
        <div className="pt-3">
          <div className="pb-0">
            <div className="flex flex-row items-center justify-between gap-3 w-full bg-white rounded-t-md p-2">
              <div className="flex flex-row items-center gap-3 pl-2 w-1/2">
                <div>
                  <FaChalkboardTeacher className="text-3xl text-primary-800" />
                </div>
                <div>
                  <div className="text-xl font-bold text-black">
                    Training list
                  </div>
                </div>
              </div>
              {this.state.loading === false && (
                <div className="w-1/2 relative">
                  <div
                    onClick={() =>
                      this.setState({
                        onSelectTrainingProvider:
                          !this.state.onSelectTrainingProvider,
                      })
                    }
                    className="flex flex-row items-center justify-between gap-3 px-3 py-3 pl-4 rounded-md bg-gray-100 hover:bg-accent-200 text-black hover:text-accent-900 cursor-pointer text-sm group"
                  >
                    {this.state.selectedTrainingProvider === null ? (
                      <div className="font-normal text-sm">
                        Choose a training provider
                      </div>
                    ) : (
                      <div>
                        <div className="text-xs">Training Provider</div>
                        <div className="text-primary-800 font-bold">
                          {
                            this.state.selectedTrainingProvider
                              .trainingProviderName
                          }
                        </div>
                      </div>
                    )}
                    <div>
                      <IoIosArrowDown className="text-xl" />
                    </div>
                  </div>
                  {this.state.onSelectTrainingProvider === true && (
                    <div className="absolute left-0 right-0 z-10 pt-1 animate__animated animate__fadeIn animate__faster">
                      <SelectCustom
                        loading={false}
                        id={"trainingProviderId"}
                        title={"trainingProviderName"}
                        close={() =>
                          this.setState({ onSelectTrainingProvider: false })
                        }
                        data={[
                          {
                            trainingProviderId: null,
                            trainingProviderName: "For all providers",
                          },
                          ...this.GetTrainingProvider(),
                        ]}
                        click={(data: TrainingProviderInterface) => {
                          this.setState({
                            selectedTrainingProvider:
                              data.trainingProviderId === null ? null : data,
                            onSelectTrainingProvider: false,
                          });
                        }}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          <div>
            <div className="bg-white rounded-b-md">
              <div className="px-3 py-3 flex flex-row items-center w-full text-sm">
                <div className="border-b w-full flex flex-row items-center">
                  <div
                    onClick={() => this.setState({ selectedStatus: null })}
                    className={`${
                      this.state.selectedStatus === null
                        ? "border-b-2 border-primary-700 text-black cursor-pointer font-bold"
                        : "cursor-pointer hover:text-primary-800 text-gray-700"
                    } px-4 py-2 flex flex-row items-center gap-1`}
                  >
                    <span>All</span>
                    <span
                      className={`rounded-full ${
                        this.state.selectedStatus === null
                          ? "bg-primary-50 border border-primary-100 text-primary-800"
                          : "bg-primary-50 border border-primary-100 text-primary-800"
                      } text-xs px-1`}
                    >
                      {this.state.trainingsList === null
                        ? 0
                        : commaFy(this.state.trainingsList.length)}
                    </span>
                  </div>
                  {trainingStatuses.map((status, s) => (
                    <div
                      key={s + 1}
                      className={`${
                        this.state.selectedStatus === status.key
                          ? "border-b-2 border-primary-700 text-black cursor-pointer font-bold"
                          : "cursor-pointer hover:text-primary-800 text-black"
                      } px-4 py-2 flex flex-row items-center gap-1`}
                      onClick={() =>
                        this.setState({ selectedStatus: status.key })
                      }
                    >
                      <span>{status.caption}</span>
                      <span
                        className={`rounded-full ${
                          this.state.selectedStatus === status.key
                            ? "bg-primary-50 border border-primary-100 text-primary-800"
                            : "bg-primary-50 border border-primary-100 text-primary-800"
                        } text-xs px-1`}
                      >
                        {commaFy(
                          this.GetTrainingsByStatus(
                            this.state.trainingsList ?? [],
                            status.key
                          ).length
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="px-3">
                <SearchInput
                  searchData={this.state.searchData}
                  onChange={(value: string) =>
                    this.setState({ searchData: value })
                  }
                  placeholder="Search training"
                />
              </div>
              <div className="pt-3 px-3 pb-3">
                {this.state.loading === true ||
                this.state.trainingsList === null ? (
                  <Loading />
                ) : (
                  <div
                    className="w-full overflow-y-auto"
                    style={{ height: "calc(100vh - 270px)" }}
                  >
                    <div className="grid grid-cols-12 gap-4">
                      {FilteredData.length === 0 ? (
                        <div className="col-span-12">
                          <NoResultFound
                            title="No Trainings Available"
                            description="No available trainings for the selected status"
                          />
                        </div>
                      ) : (
                        FilteredData.map((item, i) => (
                          <div
                            key={i + 1}
                            className="col-span-12 md:col-span-4 lg:col-span-3 h-full"
                          >
                            <TrainingItem
                              training={item}
                              onClick={() =>
                                this.setState({ selectedTraining: item })
                              }
                            />
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          {this.state.addTraining === false &&
            isAccessAuthorized(
              this.props.auth,
              UserAccessList.CREATE_TRAINING
            ) === true && (
              <div
                title="Create a new training"
                className="fixed bottom-5 right-5 h-16 w-16 flex items-center justify-center rounded-full bg-primary-800 text-white cursor-pointer hover:bg-primary-900 shadow-lg animate__animated animate__bounceIn"
                onClick={() => this.setState({ addTraining: true })}
              >
                <MdAdd className="text-4xl" />
              </div>
            )}
        </div>
        {this.state.addTraining === true && (
          <Modal
            backDrop={true}
            theme={Themes.default}
            close={() => this.setState({ addTraining: false })}
            backDropClose={false}
            widthSizeClass={ModalSize.large}
            displayClose={false}
            padding={{
              title: undefined,
              body: undefined,
              footer: undefined,
            }}
          >
            <CreateTraining
              onGoBack={() => this.setState({ addTraining: false })}
              onCreatedTraining={() => {
                setTimeout(() => {
                  this.setState({ addTraining: false });
                }, 1000);
                this.GetAllTrainingsByDates(
                  this.state.start_date,
                  this.state.ending_date
                );
              }}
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

export const TrainingsList = connect(mapStateToProps, {
  FC_GetAllTrainingsByDates,
})(_TrainingsList);
