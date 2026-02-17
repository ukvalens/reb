import React, { Component } from "react";
import { CreateTraining } from "../../components/CreateTraining/CreateTraining";
import { Redirect } from "react-router";

interface CreateTrainingPageProps {}
interface CreateTrainingPageState {
  redirect: boolean;
}

export class CreateTrainingPage extends Component<
  CreateTrainingPageProps,
  CreateTrainingPageState
> {
  constructor(props: CreateTrainingPageProps) {
    super(props);
    this.state = {
      redirect: false,
    };
  }
  render() {
    if (this.state.redirect === true) {
      return <Redirect to={`/trainings-list`} />;
    }
    return (
      <div className="bg-gray-500 h-full grid grid-cols-12">
        <div className="col-span-12 md:col-span-2"></div>
        <div className="col-span-12 md:col-span-8 pt-8">
          <CreateTraining
            onGoBack={() => this.setState({ redirect: true })}
            onCreatedTraining={() => this.setState({ redirect: true })}
          />
        </div>
      </div>
    );
  }
}
