import React, { Component } from "react";
import {
  BatchInterface,
  BatchStatus,
  FC_UpdateBatchStatus,
  UpdateBatchStatus,
} from "../../actions";
import { AiFillCheckCircle } from "react-icons/ai";
import { BsCheck2Circle } from "react-icons/bs";
import { MdErrorOutline } from "react-icons/md";
import { BatchDefinitionInterface } from "./DistributionDashboard";
import { SchoolDistributionInterface } from "./CreateDistribution";

export enum RequestStatus {
  WAITING = "Waiting",
  PENDING = "Pending",
  APPROVED = "Approved",
}

interface CompleteBatchDistributionProps {
  batchDefinitions: BatchDefinitionInterface[];
  schoolDistribution: SchoolDistributionInterface[];
  currentBatch: BatchInterface;
  setCreateDistribution: () => void;
  setCurrent: (step: number) => void;
}

interface CompleteBatchDistributionState {
  loading: boolean;
  tab: string;
  batchCreationMode: boolean;
  defineBatchMode: boolean;
  newBatchName: string;
  currentBatch: BatchInterface | null;
  selectProvider: boolean;
  selectedProvider: string | null;
}

export class CompleteDistribution extends Component<
  CompleteBatchDistributionProps,
  CompleteBatchDistributionState
> {
  constructor(props: CompleteBatchDistributionProps) {
    super(props);
    this.state = {
      loading: true,
      tab: "DASHBOARD",
      batchCreationMode: false,
      defineBatchMode: false,
      newBatchName: new Date().toDateString(),
      currentBatch: null,
      selectProvider: false,
      selectedProvider: null,
    };
  }

  UpdateStatus = (newStatus: BatchStatus) => {
    if (!this.props.currentBatch) return;
    const data: UpdateBatchStatus = {
      title: this.props.currentBatch.title,
      batch_status: newStatus,
      status: 1,
    };
    const batch_id = this.props.currentBatch.id;

    FC_UpdateBatchStatus(batch_id, data, (loading, res) => {
      this.setState({ loading });
      if (res?.type === "SUCCESS") {
        this.props.setCreateDistribution();
      }
    });
  };

  getBookedAssets(definition_id: string) {
    const distribution = this.props.schoolDistribution.find(
      (distribution) => distribution.definition_id === definition_id
    );

    if (distribution) {
      return distribution.selectedSchools.reduce(
        (total, school) => total + (school.assets_number_limit || 0),
        0
      );
    } else {
      return 0;
    }
  }

  allDistributed = () =>
    this.props.schoolDistribution.length > 0 &&
    this.props.batchDefinitions.every((definition) => {
      console.log(
        "bookedAssets",
        this.getBookedAssets(definition.definition_id),
        "limit",
        definition.distributionLimit
      );
      return (
        this.getBookedAssets(definition.definition_id) ===
        definition.distributionLimit
      );
    });

  render() {
    if (!this.allDistributed()) {
      return (
        <div className="w-full h-full p-12 gap-6 flex flex-row items-center justify-center animate__animated animate__fadeInRight animate__faster">
          <div className="bg-white h-80 gap-4 flex flex-col w-full rounded-lg items-center justify-center text-center p-4">
            <MdErrorOutline size={60} className="text-accent-950" />
            <span className="font-bold text-xl">Please select definitionn</span>
            <span
              onClick={() => {
                this.props.setCurrent(1);
              }}
              className="text-base bg-accent-950 text-white flex flex-row items-center justify-center hover:bg-accent-950 px-8 py-2 rounded-xl"
            >
              Select definition
            </span>
          </div>
        </div>
      );
    }
    return (
      <div className="w-full h-full p-12 gap-6 flex flex-row items-center justify-center animate__animated animate__fadeInRight animate__faster">
        <div className="bg-white h-80 gap-4 flex flex-col w-full rounded-lg items-center justify-center text-center p-4">
          <AiFillCheckCircle size={80} className="text-accent-800" />
          <span className="font-bold text-xl">
            {this.props.currentBatch.status === "1"
              ? "Batch is already approved!"
              : "Batch Created successfully"}
          </span>
          {this.props.currentBatch.status !== "1" && (
            <span
              onClick={() => {
                this.UpdateStatus(BatchStatus.approved);
              }}
              className="text-base bg-primary-700 text-white flex flex-row items-center justify-center hover:bg-primary-800 px-8 py-2 gap-4 rounded-xl"
            >
              <BsCheck2Circle className="text-xl " />
              Approve
            </span>
          )}
        </div>
      </div>
    );
  }
}
