import React, { Component } from "react";
import BackButton from "../Fragments/BackButton";
import Textarea from "../Fragments/Textarea";

interface AddItemComponentProps {
  title: string;
  value: string;
  onAdded: (value: string) => void;
  onClose: () => void;
}

interface AddItemComponentState {
  value: string;
  error: string;
}

export class AddItemComponent extends Component<
  AddItemComponentProps,
  AddItemComponentState
> {
  constructor(props: AddItemComponentProps) {
    super(props);
    this.state = {
      value: "",
      error: "",
    };
  }
  onSubmitData = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (this.state.value === "") {
      return this.setState({ error: "Please field is required" });
    }
    this.props.onAdded(this.state.value);
  };
  render() {
    return (
      <div>
        <div className="bg-primary-50 rounded-md p-4 w-full">
          <div className="flex flex-row items-center gap-2">
            <div className="font-bold text-sm">{this.props.title}</div>
          </div>
          <div>
            <form onSubmit={this.onSubmitData}>
              <Textarea
                title={""}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  this.setState({ value: e.target.value, error: "" })
                }
                disabled={false}
                value={this.state.value}
                error={this.state.error}
                className="bg-white border-primary-400 focus:outline-none focus:border-black mt-2 text-primary-800 font-bold"
              />
              <div className="flex flex-row items-center gap-2 pt-2">
                <BackButton
                  title="Back"
                  className="bg-white hover:bg-primary-100 hover:text-primary-800 text-sm rounded-xl"
                  onClick={this.props.onClose}
                />
                <button
                  type="submit"
                  className="bg-primary-700 text-white hover:bg-primary-800 rounded-xl text-sm cursor-pointer px-4 py-2"
                >
                  {this.props.title}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }
}
