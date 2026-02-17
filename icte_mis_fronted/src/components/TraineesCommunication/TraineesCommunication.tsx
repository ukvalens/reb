import React, { Component } from "react";
import { MdAdd, MdOutlineMessage } from "react-icons/md";
import { NoResultFound } from "../Fragments/NoResultFound";
import { CreateMessage } from "./CreateMessage";
import {
  AssignedTraineeInterface,
  CohortInterface,
  FC_GetMessagesList,
  MessageInterface,
} from "../../actions";
import LoaderComponent from "../Loading/LoaderComponent";
import { BiMessageAltDetail } from "react-icons/bi";
import { search } from "../../utils/functions";
import SearchInput from "../Fragments/SearchInput";
import { AddMessageReceivers } from "./AddMessageReceivers";

interface TraineesCommunicationProps {
  cohorts: CohortInterface[];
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
}
interface TraineesCommunicationState {
  onAddMessage: boolean;
  loading: boolean;
  messages: MessageInterface[] | null;
  error: string;
  searchData: string;
  selectedMessage: MessageInterface | null;
}

export class TraineesCommunication extends Component<
  TraineesCommunicationProps,
  TraineesCommunicationState
> {
  constructor(props: TraineesCommunicationProps) {
    super(props);
    this.state = {
      messages: null,
      onAddMessage: false,
      loading: false,
      error: "",
      searchData: "",
      selectedMessage: null,
    };
  }
  loadMessages = () => {
    this.setState({ loading: true });
    FC_GetMessagesList(
      (
        loading: boolean,
        res: {
          msg: string;
          type: "SUCCESS" | "ERROR";
          data: MessageInterface[];
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ messages: res.data, loading: false, error: "" });
        }
        if (res?.type === "ERROR") {
          this.setState({ error: res.msg, loading: false, messages: [] });
        }
      }
    );
  };
  FilteredData = () => {
    if (this.state.messages === null) {
      return [];
    }
    return search(
      this.state.messages,
      this.state.searchData
    ) as MessageInterface[];
  };
  componentDidMount(): void {
    this.loadMessages();
  }
  render() {
    if (this.state.onAddMessage === true) {
      return (
        <div className="pt-3">
          <CreateMessage
            onBack={() => this.setState({ onAddMessage: false })}
            onCreated={() => {
              this.setState({ onAddMessage: false });
              this.loadMessages();
            }}
          />
        </div>
      );
    }
    if (this.state.selectedMessage !== null) {
      return (
        <div className="pt-3">
          <AddMessageReceivers
            cohorts={this.props.cohorts}
            onBack={() => this.setState({ selectedMessage: null })}
            onCreated={() => this.setState({ selectedMessage: null })}
            FC_GetTrainingParticipantsByCohortId={
              this.props.FC_GetTrainingParticipantsByCohortId
            }
            selectedMessage={this.state.selectedMessage}
          />
        </div>
      );
    }
    return (
      <div className="pt-3">
        <div className="flex flex-row items-center justify-between gap-2 w-full mb-3">
          <div className="flex flex-row items-center gap-2 md:w-1/2">
            <div className="">
              <MdOutlineMessage className="text-2xl text-primary-700" />
            </div>
            <div className="font-bold text-base">Messages</div>
          </div>
          <SearchInput
            searchData={this.state.searchData}
            onChange={(value: string) => this.setState({ searchData: value })}
          />
          <div>
            <div
              onClick={() => this.setState({ onAddMessage: true })}
              className="bg-primary-700 text-white hover:bg-primary-800 text-sm rounded-md cursor-pointer w-max px-3 py-2 flex flex-row items-center justify-center gap-2"
            >
              <div>
                <MdAdd className="text-xl" />
              </div>
              <div>Create Message</div>
            </div>
          </div>
        </div>
        {this.state.messages === null || this.state.loading === true ? (
          <div>
            <LoaderComponent />
          </div>
        ) : this.state.messages.length === 0 ? (
          <div>
            <NoResultFound
              title="No Messages Found"
              description="No messages created, please create new message"
            />
          </div>
        ) : (
          <div className="grid grid-cols-12 gap-2">
            {this.FilteredData().length === 0 ? (
              <div className="col-span-12">
                <NoResultFound />
              </div>
            ) : (
              this.FilteredData().map((item, i) => (
                <div
                  key={i + 1}
                  className="col-span-12 md:col-span-6 lg:col-span-4"
                  onClick={() => this.setState({ selectedMessage: item })}
                >
                  <div className="bg-white border hover:border-primary-400 p-3 rounded-md cursor-pointer flex flex-row gap-3 group w-full h-full">
                    <div>
                      <BiMessageAltDetail className="text-6xl text-gray-300 group-hover:text-primary-700" />
                    </div>
                    <div>
                      <div className="text-sm font-bold">
                        {item.messages_title}
                      </div>
                      <div className="text-xs text-gray-500 mb-1">
                        {item.messages_body}
                      </div>
                      <div className="text-xs mt-2">
                        Sender:{" "}
                        <span className="font-semibold">{item.send_by}</span>
                      </div>
                      <div className="text-xs">
                        <span>Mode: </span>
                        <span className="text-primary-800">
                          {item.message_type}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    );
  }
}
