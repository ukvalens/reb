import React, { Component } from "react";
import BackButton from "../../components/Fragments/BackButton";
import { DATE_DATA } from "../../utils/functions";
import Input from "../../components/Fragments/Input";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { FC_DownloadAssetsReceivedNote } from "../../actions/suppliers.actions";
import PdfViewer from "../../components/PdfViewer/PdfViewer";
import Alert, { AlertType } from "../../components/Alert/Alert";
import Textarea from "../../components/Fragments/Textarea";

interface DownloadReceivedNoteProps {
  supplier_name: string;
  onBack: () => void;
  onSuccess: () => void;
}
interface DownloadReceivedNoteState {
  asset_date: string;
  loading: boolean;
  error: string;
  success: string;
  downloadUrl: string;
  note: string;
}

export class DownloadReceivedNote extends Component<
  DownloadReceivedNoteProps,
  DownloadReceivedNoteState
> {
  constructor(props: DownloadReceivedNoteProps) {
    super(props);
    this.state = {
      asset_date: new Date().toUTCString(),
      loading: false,
      error: "",
      success: "",
      downloadUrl: "",
      note: "",
    };
  }

  DownloadFunction = () => {
    this.setState({ loading: true, downloadUrl: "", success: "", error: "" });
    FC_DownloadAssetsReceivedNote(
      {
        date: DATE_DATA(this.state.asset_date, "YYYY-MM-DD"),
        note: this.state.note,
        supplier_name: this.props.supplier_name,
      },
      (
        loading: boolean,
        res: {
          type: "success" | "error";
          msg: string;
          downloadUrl: string;
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "success") {
          this.setState({ success: res.msg, downloadUrl: res.downloadUrl });
          setTimeout(() => {
            this.setState({ loading: false });
          }, 500);
        }
        if (res?.type === "error") {
          this.setState({ error: res.msg, loading: false });
        }
      }
    );
  };
  render() {
    return (
      <div>
        <div className="flex flex-row items-center justify-between gap-4">
          <div className="flex flex-row gap-2 p-3">
            <div>
              <BackButton
                className="text-sm bg-gray-50 hover:bg-gray-100 text-black rounded-md"
                title="Back"
                onClick={() => {
                  if (this.state.downloadUrl === "") {
                    this.state.loading === false && this.props.onBack();
                  } else {
                    this.setState({ downloadUrl: "" });
                  }
                }}
              />
            </div>
            <div>
              <div className="font-bold text-2xl">Download a Received Note</div>
              <div className="text-xs">
                Choose a date to download a received note
              </div>
            </div>
          </div>
        </div>
        {this.state.downloadUrl === "" && (
          <>
            <div className="text-sm font-bold px-3">Delivery Note</div>
            <div className="px-3">
              <Textarea
                title={""}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  this.setState({ note: e.target.value })
                }
                disabled={this.state.loading}
                value={this.state.note}
                error={""}
                className="border-none focus:outline-none bg-gray-50 text-black focus:border-primary-700 font-bold text-sm focus:bg-blue-50 focus:text-primary-800"
              />
            </div>
            <div className="rounded-lg p-3 pt-0 bg-white w-full flex flex-row items-center justify-between gap-2">
              <Input
                title={""}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  this.setState({
                    asset_date: e.target.value,
                    downloadUrl: "",
                  });
                }}
                disabled={this.state.loading}
                value={DATE_DATA(this.state.asset_date, "YYYY-MM-DD")}
                error={""}
                type={"date"}
                className="border-none focus:border focus:outline-none bg-gray-50 text-black focus:border-primary-700 font-bold text-sm focus:bg-blue-50 focus:text-primary-800"
                onCloseError={() => this.setState({ error: "" })}
              />
              <div>
                <div
                  onClick={() =>
                    this.state.loading === false && this.DownloadFunction()
                  }
                  className="pt-2"
                >
                  <div className="bg-green-500 flex flex-row items-center gap-2 justify-center font-normal truncate text-white hover:bg-green-600 px-5 py-2 rounded-lg w-full cursor-pointer text-base text-center animate__animated animate__bounceIn animate__faster">
                    {this.state.loading === true && (
                      <div>
                        <AiOutlineLoading3Quarters className="text-xl text-yellow-100 animate-spin" />
                      </div>
                    )}
                    <div>Download Received Note</div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
        {this.state.error !== "" && (
          <div className="py-2">
            <Alert
              alertType={AlertType.DANGER}
              title={this.state.error}
              close={() => this.setState({ error: "" })}
            />
          </div>
        )}
        {this.state.downloadUrl !== "" && (
          <div className="w-full h-full">
            <PdfViewer
              file_url={this.state.downloadUrl}
              class_name={"w-full"}
              frame_title={"Invitation letters"}
              setLoadingFile={(state: boolean) =>
                this.setState({ loading: state })
              }
              style={{ height: "70vh" }}
            />
          </div>
        )}
      </div>
    );
  }
}
