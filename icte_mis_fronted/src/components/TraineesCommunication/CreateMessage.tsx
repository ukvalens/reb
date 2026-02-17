import React, { Component } from "react";
import BackButton from "../Fragments/BackButton";
import Input from "../Fragments/Input";
import Textarea from "../Fragments/Textarea";
import { ImCheckboxUnchecked } from "react-icons/im";
import { BsFillCheckSquareFill } from "react-icons/bs";
import Alert, { AlertType } from "../Alert/Alert";
import { FC_CreateMessage } from "../../actions";

export enum MessageType {
  SMS = "SMS",
  WHATSAPP = "WhatsApp",
}

interface CreateMessageProps {
  onBack: () => void;
  onCreated: () => void;
}
interface CreateMessageState {
  loading: boolean;
  messages_title: string;
  messages_body: string;
  send_by: string;
  message_type: MessageType[];
  error: {
    target: "main" | "messages_title" | "messages_body" | "send_by";
    msg: string;
  } | null;
  success: string;
}

export class CreateMessage extends Component<
  CreateMessageProps,
  CreateMessageState
> {
  constructor(props: CreateMessageProps) {
    super(props);
    this.state = {
      loading: false,
      message_type: [MessageType.SMS],
      messages_body: "",
      messages_title: "",
      send_by: "",
      success: "",
      error: null,
    };
  }

  onCreateMessage = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (this.state.messages_title === "") {
      return this.setState({
        error: { target: "messages_title", msg: "Please type message title" },
      });
    }
    if (this.state.messages_body === "") {
      return this.setState({
        error: { target: "messages_body", msg: "Please type message body" },
      });
    }
    if (this.state.message_type.length === 0) {
      return this.setState({
        error: {
          target: "main",
          msg: "Please select at least one message type",
        },
      });
    }
    if (this.state.send_by === "") {
      return this.setState({
        error: { target: "send_by", msg: "Please type who created message" },
      });
    }
    this.setState({ loading: true });
    FC_CreateMessage(
      {
        message_type: this.state.message_type.map((itm) => itm).join(","),
        messages_body: this.state.messages_body,
        messages_title: this.state.messages_title,
        send_by: this.state.send_by,
      },
      (
        loading: boolean,
        res: { msg: string; type: "SUCCESS" | "ERROR" } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ success: res.msg, error: null, loading: true });
          setTimeout(() => {
            this.props.onCreated();
          }, 800);
        }
        if (res?.type === "ERROR") {
          this.setState({
            error: { target: "main", msg: res.msg },
            success: "",
            loading: false,
          });
        }
      }
    );
  };

  render() {
    return (
      <div className="rounded-md bg-primary-50 p-2 animate__animated animate__fadeIn animate__faster">
        <div className="flex flex-row items-center gap-2 justify-between w-full mb-3">
          <div className="flex flex-row items-center gap-2">
            <BackButton
              title={"Back"}
              className="bg-white hover:bg-primary-800 hover:text-white text-primary-800 text-sm rounded-md"
              onClick={this.props.onBack}
            />
            <div className="font-bold text-base">Create New Message</div>
          </div>
        </div>
        <div>
          <form onSubmit={this.onCreateMessage}>
            <Input
              title={"Message Title"}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                this.setState({ messages_title: e.target.value, error: null })
              }
              disabled={this.state.loading}
              value={this.state.messages_title}
              error={
                this.state.error?.target === "messages_title"
                  ? this.state.error.msg
                  : ""
              }
              type={"text"}
              className="bg-white mb-2 border-primary-300 font-bold"
            />
            <Textarea
              title={"Message Body"}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                this.setState({ messages_body: e.target.value, error: null })
              }
              disabled={this.state.loading}
              value={this.state.messages_body}
              error={
                this.state.error?.target === "messages_body"
                  ? this.state.error.msg
                  : ""
              }
              className="bg-white mb-2 border-primary-300 font-bold"
            />
            <div className="bg-white rounded-md p-3 mb-2">
              <div className="mb-3 font-bold text-sm">Message Type</div>
              {[MessageType.SMS, MessageType.WHATSAPP].map((item, i) => (
                <div
                  key={i + 1}
                  className="flex flex-row items-center gap-2 cursor-pointer group mb-2 text-sm"
                  onClick={() =>
                    this.setState({
                      message_type:
                        this.state.message_type.find((itm) => itm === item) ===
                        undefined
                          ? [...this.state.message_type, item]
                          : this.state.message_type.filter(
                              (itm) => itm !== item
                            ),
                    })
                  }
                >
                  <div>
                    {this.state.message_type.find((itm) => itm === item) ===
                    undefined ? (
                      <ImCheckboxUnchecked className="text-2xl text-gray-400" />
                    ) : (
                      <BsFillCheckSquareFill className="text-2xl text-green-600 animate__animated animate__bounceIn animate__faster" />
                    )}
                  </div>
                  <div
                    className={
                      this.state.message_type.find((itm) => itm === item) !==
                      undefined
                        ? "font-bold"
                        : ""
                    }
                  >
                    {item}
                  </div>
                </div>
              ))}
            </div>
            {this.state.error?.target === "main" && (
              <div className="pb-2">
                <Alert
                  alertType={AlertType.DANGER}
                  title={this.state.error.msg}
                  close={() => this.setState({ error: null, success: "" })}
                />
              </div>
            )}
            {this.state.success !== "" && (
              <div className="pb-2">
                <Alert
                  alertType={AlertType.SUCCESS}
                  title={this.state.success}
                  close={() => this.setState({ error: null, success: "" })}
                />
              </div>
            )}
            <div className="flex flex-row items-center justify-between gap-3">
              <Input
                title={"Created By"}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  this.setState({
                    send_by: e.target.value,
                    error: null,
                  })
                }
                disabled={this.state.loading}
                value={this.state.send_by}
                error={
                  this.state.error?.target === "send_by"
                    ? this.state.error.msg
                    : ""
                }
                type={"text"}
                className="bg-white border-primary-300 w-full font-bold"
              />
              <div>
                <button
                  type="submit"
                  disabled={this.state.loading}
                  className="bg-primary-700 hover:bg-primary-800 text-white rounded-md px-4 py-2 truncate text-sm mt-5"
                >
                  {this.state.loading === false ? (
                    <span>Create Message</span>
                  ) : (
                    <span className="animate__animated animate__fadeIn animate__infinite">
                      Creating, Please wait...
                    </span>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    );
  }
}
