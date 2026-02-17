import React, { Component } from "react";
import { StoreState } from "../../reducers";
import {
  AssignedTraineeInterface,
  Auth,
  CohortInterface,
  FC_GetAllPositions,
  FC_GetCohortConditions,
  FC_GetRoles,
  FC_GetTrainingParticipantsByCohortId,
  System,
} from "../../actions";
import { connect } from "react-redux";
import { DATE, GetCohortCounts, commaFy } from "../../utils/functions";
import BackButton from "../Fragments/BackButton";
import { TrainingInterface } from "../TrainingItem/TrainingItem";
import { CohortConditions } from "./CohortConditions";
import { ListAssignedTrainees } from "./ListAssignedTrainees";
import { ELearningConnection } from "./ELearningConnection";

enum TabsEnum {
  "CONDITIONS",
  "TRAINEES",
  "E-LEARNING",
}

interface CohortDetailsProps {
  auth: Auth;
  system: System;
  training: TrainingInterface;
  cohort: CohortInterface;
  onSelectCohort: (cohort: CohortInterface | null) => void;
  onGoBack: () => void;
  GetTrainingCohorts: (cohort_id: string) => void;
  onReload: () => void;
  onHideSideNav: (status: boolean) => void;
  backIsHidden: boolean;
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
  isComponent?: boolean;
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
interface CohortDetailsState {
  tab: TabsEnum;
  loading: boolean;
  error: string;
}

class _CohortDetails extends Component<CohortDetailsProps, CohortDetailsState> {
  constructor(props: CohortDetailsProps) {
    super(props);
    this.state = {
      tab: TabsEnum.CONDITIONS,
      loading: false,
      error: "",
    };
  }

  render() {
    const tabs: { key: TabsEnum; caption: string }[] =
      this.props.training.offerMode === "Offline"
        ? [
            { key: TabsEnum.CONDITIONS, caption: "Conditions" },
            { key: TabsEnum.TRAINEES, caption: "Trainees" },
          ]
        : [
            { key: TabsEnum.CONDITIONS, caption: "Conditions" },
            { key: TabsEnum.TRAINEES, caption: "Trainees" },
            { key: TabsEnum["E-LEARNING"], caption: "E-learning" },
          ];
    return (
      <div className="animate__animated animate__fadeIn">
        {this.props.isComponent !== true && (
          <div className="flex flex-row items-start justify-between gap-3 w-full">
            <div className="flex flex-row items-center gap-2 mb-3">
              <div>
                {this.props.backIsHidden === false && (
                  <BackButton
                    title="Back"
                    className="bg-primary-50 border border-white hover:border-primary-400 hover:bg-white text-primary-900 rounded-md text-sm"
                    onClick={this.props.onGoBack}
                  />
                )}
              </div>
              <div>
                <div className="font-bold">{this.props.cohort.cohortName}</div>
                <div className="text-xs text-gray-500">
                  From {DATE(this.props.cohort.cohortStart, "DD/MM/YYYY")} to{" "}
                  {DATE(this.props.cohort.cohortEnd, "DD/MM/YYYY")}
                </div>
              </div>
            </div>
            <div className="pt-1">
              <div className="border-b flex flex-row items-center gap-0">
                {tabs.map((tab, t) => (
                  <div
                    key={t + 1}
                    className={`px-5 py-3 text-sm w-max cursor-pointer ${
                      this.state.tab === tab.key
                        ? "font-bold border-b-2 border-yellow-500"
                        : "px-5 py-3 text-sm w-max cursor-pointer hover:text-accent-900"
                    }`}
                    onClick={() => {
                      this.setState({ tab: tab.key });
                      this.props.onHideSideNav(false);
                    }}
                  >
                    {tab.caption}{" "}
                    {tab.key === TabsEnum.TRAINEES && (
                      <span className="bg-white border border-primary-700 text-black text-xs p-1 px-2 rounded-full font-bold">
                        {commaFy(
                          GetCohortCounts(this.props.cohort).providedTrainees
                        )}{" "}
                        of{" "}
                        {commaFy(GetCohortCounts(this.props.cohort).totalLimit)}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        {/* Details */}
        {this.state.tab === TabsEnum.CONDITIONS && (
          <CohortConditions
            cohort={this.props.cohort}
            onGoBack={this.props.onGoBack}
            GetTrainingCohorts={() =>
              this.props.GetTrainingCohorts(this.props.cohort.cohortId)
            }
            training={this.props.training}
            onHideSideNav={this.props.onHideSideNav}
            onReload={this.props.onReload}
          />
        )}
        {this.state.tab === TabsEnum.TRAINEES && (
          <ListAssignedTrainees
            auth={this.props.auth}
            training={this.props.training}
            cohort={this.props.cohort}
            onGoBack={() => {}}
            onReload={() => {}}
            FC_GetTrainingParticipantsByCohortId={
              this.props.FC_GetTrainingParticipantsByCohortId
            }
            allowResetPassword={false}
            onAddNewUser={() => {}}
            FC_GetAllPositions={this.props.FC_GetAllPositions}
            system={this.props.system}
          />
        )}
        {this.state.tab === TabsEnum["E-LEARNING"] && (
          <ELearningConnection
            cohort={this.props.cohort}
            FC_GetTrainingParticipantsByCohortId={
              this.props.FC_GetTrainingParticipantsByCohortId
            }
          />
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

export const CohortDetails = connect(mapStateToProps, {
  FC_GetCohortConditions,
  FC_GetTrainingParticipantsByCohortId,
  FC_GetAllPositions,
  FC_GetRoles,
})(_CohortDetails);
