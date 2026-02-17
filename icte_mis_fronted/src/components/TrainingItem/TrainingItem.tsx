import React, { Component } from "react";
import {
  GetTrainingStatusComponent,
  TrainingStatus,
} from "../../containers/TrainingsList/TrainingsList";
import { BiChalkboard, BiTimeFive } from "react-icons/bi";
import {
  GetDaysFromTwoDates,
  calculateTimingFromDays,
  commaFy,
  shortString,
} from "../../utils/functions";

export enum TrainingOfferModeInterface {
  Online = "Online",
  Offline = "Offline",
  Hybrid = "Hybrid",
}

export interface TrainingInterface {
  trainingId: string;
  trainingProviderId: string;
  trainingProviderName: string;
  trainingName: string;
  trainingDescription: string;
  startDate: string;
  endDate: string;
  status: TrainingStatus;
  trainees: string;
  TrainingProviderlogo: string;
  offerMode: TrainingOfferModeInterface;
}

interface TrainingItemProps {
  training: TrainingInterface;
  onClick: () => void;
}
interface TrainingItemState {}

export class TrainingItem extends Component<
  TrainingItemProps,
  TrainingItemState
> {
  constructor(props: TrainingItemProps) {
    super(props);
    this.state = {};
  }
  render() {
    return (
      <div
        onClick={this.props.onClick}
        className="border border-gray-300 rounded-lg p-3 cursor-pointer hover:border-accent-800 animate__animated animate__fadeIn animate__faster h-full group flex flex-col justify-between"
      >
        <div>
          <div className="flex flex-row justify-between gap-3">
            <div>
              <div className="flex items-center justify-center h-16 w-20 rounded-lg bg-gray-100 group-hover:bg-accent-400 group-hover:text-accent-900">
                <BiChalkboard className="text-4xl text-gray-500 group-hover:text-accent-900" />
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-400">Trainees</div>
              <div className="font-bold">
                {commaFy(parseInt(this.props.training.trainees))}
              </div>
            </div>
          </div>
          <div className="pt-2">
            <div className="text-primary-800 text-sm">
              {this.props.training.trainingProviderName}
            </div>
            <div className="font-bold text-sm mb-0">
              {this.props.training.trainingName}
            </div>
            <div className="text-xs font-bold text-gray-500 mb-3">
              {this.props.training.offerMode ===
              TrainingOfferModeInterface.Hybrid
                ? "Physical & Online"
                : this.props.training.offerMode}
            </div>
            <div className="text-xs text-gray-500">
              {shortString(this.props.training.trainingDescription, 80)}
            </div>
          </div>
        </div>
        <div className="pt-2">
          <div className="text-xs mt-3 mb-2 flex flex-row items-center gap-1 font-semibold text-gray-400">
            <div>
              <BiTimeFive className="text-lg text-accent-800" />
            </div>
            <div>
              Duration:{" "}
              {calculateTimingFromDays(
                GetDaysFromTwoDates(
                  this.props.training.startDate,
                  this.props.training.endDate
                )
              )}
            </div>
          </div>
          {GetTrainingStatusComponent(this.props.training.status)}
        </div>
      </div>
    );
  }
}
