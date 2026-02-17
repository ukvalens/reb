import React, { Component } from "react";
import {
  AssignedTraineeInterface,
  Auth,
  CohortInterface,
  System,
} from "../../actions";
import { TrainingInterface } from "../TrainingItem/TrainingItem";
import { connect } from "react-redux";
import { StoreState } from "../../reducers";
import { SSLs } from "../CohortDetails/SSLs";

interface AssignedTraineesMonitoringDashboardProps {
  auth: Auth;
  training: TrainingInterface;
  cohort: CohortInterface;
  trainees: AssignedTraineeInterface[] | null;
  onGoBack: () => void;
}

interface AssignedTraineesMonitoringDashboardState {}

class _AssignedTraineesMonitoringDashboard extends Component<
  AssignedTraineesMonitoringDashboardProps,
  AssignedTraineesMonitoringDashboardState
> {
  constructor(props: AssignedTraineesMonitoringDashboardProps) {
    super(props);
    this.state = {};
  }
  render() {
    return (
      <div>
        <SSLs trainees={this.props.trainees} />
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

export const SchoolsSSLs = connect(
  mapStateToProps,
  {}
)(_AssignedTraineesMonitoringDashboard);
