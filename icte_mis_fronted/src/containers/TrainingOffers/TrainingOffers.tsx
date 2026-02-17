import React, { Component, Fragment } from "react";
import { StoreState } from "../../reducers";
import {
  AssignedTraineeInterface,
  Auth,
  CohortInterface,
  FC_GetAllPositions,
  FC_GetAllTrainingCohorts,
  FC_GetAllTrainingsByDates,
  FC_GetRoles,
  FC_GetTrainingParticipantsByCohortId,
  System,
} from "../../actions";
import { connect } from "react-redux";
import { ImLaptop } from "react-icons/im";
import MainContainer from "../../components/MainContainer/MainContainer";
import SearchInput from "../../components/Fragments/SearchInput";
import {
  TrainingInterface,
  TrainingItem,
} from "../../components/TrainingItem/TrainingItem";
import LoaderComponent from "../../components/Loading/LoaderComponent";
import { NoResultFound } from "../../components/Fragments/NoResultFound";
import Modal, {
  ModalMarginTop,
  ModalSize,
  Themes,
} from "../../components/Modal/Modal";
import { TrainingParticipants } from "./TrainingParticipants";
import { search } from "../../utils/functions";
import { SCHOOL_LEVEL_ROLES } from "../../components/RegisterUserAccountPage/RegisterUserAccountPage";

interface TrainingOffersProps {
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
  FC_GetAllTrainingCohorts: (
    trainingId: string,
    callback: (
      loading: boolean,
      res: {
        data: CohortInterface[];
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
  FC_GetTrainingParticipantsByCohortId: (
    cohort_id: string,
    callback: (
      loading: boolean,
      res: {
        data: AssignedTraineeInterface[];
        msg: string;
        type: "SUCCESS" | "ERROR";
      } | null
    ) => void
  ) => void;
  FC_GetAllPositions: (callback: (loading: boolean) => void) => void;
  FC_GetRoles: (
    callback: (
      loading: boolean,
      res: {
        type: "SUCCESS" | "ERROR";
        msg: string;
      } | null
    ) => void
  ) => void;
}
interface TrainingOffersState {
  loading: boolean;
  trainings: TrainingInterface[] | null;
  selectedTraining: TrainingInterface | null;
  searchData: string;
}

class _TrainingOffers extends Component<
  TrainingOffersProps,
  TrainingOffersState
> {
  constructor(props: TrainingOffersProps) {
    super(props);
    this.state = {
      loading: false,
      trainings: null,
      selectedTraining: null,
      searchData: "",
    };
  }
  GetTrainingsList = (
    type: "district_code" | "sector_code" | "school_code",
    value: string,
    callBack: (loaded: boolean) => void
  ) => {
    callBack(false);
    this.setState({ loading: true });
    this.props.FC_GetAllTrainingsByDates(
      {
        startDate: "",
        endDate: "",
      },
      (
        loading: boolean,
        res: {
          data: TrainingInterface[];
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ trainings: res.data, loading: false });
          callBack(true);
        }
      }
    );
  };
  FilteredData = (): TrainingInterface[] => {
    if (this.state.trainings === null) {
      return [];
    }
    var response = this.state.trainings;
    return search(response, this.state.searchData) as TrainingInterface[];
  };
  componentDidMount(): void {
    this.GetTrainingsList("district_code", "", () => {});
  }
  render() {
    return (
      <Fragment>
        <div className="pt-2">
          <div className="flex flex-row items-center justify-between gap-3 rounded-t-md bg-white p-3 pb-2 -mb-1">
            <div className="flex flex-row items-center gap-2 pl-3">
              <div>
                <ImLaptop className="text-4xl text-primary-800" />
              </div>
              <div>
                <div className="text-2xl font-bold">Training Offers</div>
                {/* <div className="text-xs font-light">
                  List of training offers assigned to your location
                </div> */}
              </div>
            </div>
          </div>
          {this.state.loading === true || this.state.trainings === null ? (
            <LoaderComponent />
          ) : (
            <MainContainer className="rounded-t-0">
              <div>
                <SearchInput
                  searchData={this.state.searchData}
                  onChange={(value: string) =>
                    this.setState({ searchData: value })
                  }
                />
              </div>
              <div className="pt-3">
                {this.state.trainings.length === 0 ? (
                  <NoResultFound title="No training offers available" />
                ) : this.FilteredData().length === 0 ? (
                  <NoResultFound />
                ) : (
                  <div
                    className="w-full overflow-y-auto"
                    style={{ height: "calc(100vh - 198px)" }}
                  >
                    <div className="grid grid-cols-12 gap-3 w-full">
                      {this.FilteredData().map((item, i) => (
                        <div
                          key={i + 1}
                          className="col-span-12 md:col-span-6 lg:col-span-3"
                        >
                          <TrainingItem
                            key={i + 1}
                            training={item}
                            onClick={() =>
                              this.setState({ selectedTraining: item })
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              {this.state.selectedTraining !== null && (
                <Modal
                  backDrop={true}
                  theme={Themes.default}
                  close={() => this.setState({ selectedTraining: null })}
                  backDropClose={
                    SCHOOL_LEVEL_ROLES.find(
                      (itm) =>
                        itm.toString() ===
                        this.props.auth.user?.role?.role_id.toString()
                    ) !== undefined
                      ? false
                      : true
                  }
                  widthSizeClass={ModalSize.maxWidth}
                  marginTop={ModalMarginTop.small}
                  displayClose={false}
                  padding={{
                    title: undefined,
                    body: undefined,
                    footer: undefined,
                  }}
                >
                  <TrainingParticipants
                    selectedTraining={this.state.selectedTraining}
                    onGoBack={() => this.setState({ selectedTraining: null })}
                    FC_GetAllTrainingCohorts={
                      this.props.FC_GetAllTrainingCohorts
                    }
                    onReload={() => {
                      const temp = this.state.selectedTraining;
                      this.setState({ selectedTraining: null });
                      this.setState({ trainings: null });
                      this.GetTrainingsList(
                        "district_code",
                        "",
                        (loaded: boolean) => {
                          if (loaded === true) {
                            const res_data = this.state.trainings?.find(
                              (itm) => itm.trainingId === temp?.trainingId
                            );
                            if (res_data !== undefined) {
                              this.setState({ selectedTraining: res_data });
                            }
                          }
                        }
                      );
                    }}
                    FC_GetTrainingParticipantsByCohortId={
                      this.props.FC_GetTrainingParticipantsByCohortId
                    }
                    auth={this.props.auth}
                    FC_GetAllPositions={this.props.FC_GetAllPositions}
                    system={this.props.system}
                    FC_GetRoles={this.props.FC_GetRoles}
                    roles={this.props.system.roles}
                  />
                </Modal>
              )}
            </MainContainer>
          )}
        </div>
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

export const TrainingOffers = connect(mapStateToProps, {
  FC_GetAllTrainingsByDates,
  FC_GetAllTrainingCohorts,
  FC_GetTrainingParticipantsByCohortId,
  FC_GetAllPositions,
  FC_GetRoles,
})(_TrainingOffers);
