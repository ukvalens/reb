import React, { Component } from "react";
import BackButton from "../Fragments/BackButton";
import { DragDropFile, RejectedFileInterface } from "../FileUpload/FileUpload";
import { LanguageEnum, errorToText } from "../../utils/functions";
import Modal, { ModalMarginTop, ModalSize, Themes } from "../Modal/Modal";
import { UploadedDataValidation } from "./UploadedDataValidation";
import DownloadCSV from "../GenerateReport/DownloadCSV";
import Alert, { AlertType } from "../Alert/Alert";
import { CohortInterface } from "../../actions";
import { UserAccessList } from "../../config/userAccess";

export interface UploadTeacherInterface {
  "Staff Code": string;
  "School Code": string;
  Name: string;
  NID: string;
  Email: string;
  "Phone Number": string;
  Qualification: string;
  Gender: string;
  Role: string;
  Grade: string;
  Subject: string;
  "Study Hierarchy Code": string;
}

interface UploadTeachersProps {
  cohort: CohortInterface;
  onSuccess: (data: any[]) => void;
  onBack: () => void;
}
interface UploadTeachersState {
  uploadedData: {
    file: File;
    preview: string;
  } | null;
  loading: boolean;
  error: string;
  dataForValidation: UploadTeacherInterface[];
}

export class UploadTeachers extends Component<
  UploadTeachersProps,
  UploadTeachersState
> {
  constructor(props: UploadTeachersProps) {
    super(props);
    this.state = {
      uploadedData: null,
      loading: false,
      error: "",
      dataForValidation: [],
    };
  }

  getDefaultTemplateFormat = (): UploadTeacherInterface[] => {
    return [
      {
        "Staff Code": "",
        "School Code": "",
        Name: "",
        NID: "",
        "Phone Number": "",
        Email: "",
        Qualification: "",
        Gender: "",
        Role: "",
        Grade: "",
        Subject: "",
        "Study Hierarchy Code": "",
      },
    ];
  };

  handleUploadedData = async (file: File) => {
    const responseData: UploadTeacherInterface[] = [];
    try {
      // 1. create url from the file
      const fileUrl = URL.createObjectURL(file);

      // 2. use fetch API to read the file
      const response = await fetch(fileUrl);

      // 3. get the text from the response
      const text = await response.text();

      // 4. split the text by newline
      const lines = text.split("\n");

      // 5. map through all the lines and split each line by comma.
      const _data = lines.map((line) => line.split(","));

      //   Handle received data
      for (const item of _data) {
        console.log("RES: ", item[1]);
        // Loop adding values on the response
        if (
          item[0] !== undefined &&
          item[1] !== undefined &&
          item[2] !== undefined &&
          item[3] !== undefined &&
          item[4] !== undefined &&
          item[5] !== undefined &&
          item[6] !== undefined &&
          item[7] !== undefined &&
          item[8] !== undefined &&
          item[9] !== undefined &&
          item[10] !== undefined &&
          item[11] !== undefined
        ) {
          var itemRes: UploadTeacherInterface = {
            "Staff Code": item[0],
            "School Code": item[1],
            Name: item[2],
            NID: item[3].replace(/\s/g, ""),
            "Phone Number": item[4],
            Email: item[5].replace(/\s/g, ""),
            Qualification: item[6].replace(/\s/g, ""),
            Gender: item[7].replace(/\s/g, ""),
            Role: item[8].replace(/\s/g, ""),
            Grade: item[9].replace(/\s/g, ""),
            Subject: item[10].replace(/\s/g, ""),
            "Study Hierarchy Code": item[11].replace(/\s/g, ""),
          };
          responseData.push(itemRes);
        }
      }

      console.log("TEST DATA: ", responseData);

      //   Validate columns
      if (responseData.length > 0) {
        var invalidColumnsTitle: string[] = [];
        if (responseData[0]["Staff Code"] !== "Staff Code") {
          invalidColumnsTitle.push("Staff Code");
        }
        if (responseData[0]["School Code"] !== "School Code") {
          invalidColumnsTitle.push("School Code");
        }
        if (responseData[0].Name !== "Name") {
          invalidColumnsTitle.push("Name");
        }
        if (responseData[0].NID !== "NID") {
          invalidColumnsTitle.push("NID");
        }
        if (responseData[0]["Phone Number"] !== "Phone Number") {
          invalidColumnsTitle.push("Phone Number");
        }
        if (responseData[0].Email !== "Email") {
          invalidColumnsTitle.push("Email");
        }
        if (responseData[0].Qualification !== "Qualification") {
          invalidColumnsTitle.push("Qualification");
        }
        if (responseData[0].Gender !== "Gender") {
          invalidColumnsTitle.push("Gender");
        }
        if (responseData[0].Role !== "Role") {
          invalidColumnsTitle.push("Role");
        }
        if (responseData[0].Grade !== "Grade") {
          invalidColumnsTitle.push("Grade");
        }
        if (responseData[0].Subject !== "Subject") {
          invalidColumnsTitle.push("Subject");
        }
        if (
          responseData[0]["Study Hierarchy Code"]
            .replace(/\s/g, "")
            .toLowerCase() !==
          "Study Hierarchy Code".replace(/\s/g, "").toLowerCase()
        ) {
          invalidColumnsTitle.push("Study Hierarchy Code");
        }
        if (invalidColumnsTitle.length > 0) {
          this.setState({
            error:
              "Missing or invalid columns: " +
              invalidColumnsTitle.map((itm) => itm).join(",") +
              ". Please verify your excel format",
          });
        } else {
          // 6. Store data
          this.setState({
            dataForValidation: responseData
              .filter((itm) => itm["Staff Code"] !== "Staff Code")
              .map((itm) => ({
                ...itm,
                Role:
                  itm.Role.toLowerCase().replace(/\s/g, "") ===
                  "ICT Focal Teacher".toLowerCase().replace(/\s/g, "")
                    ? UserAccessList.FOCAL_TEACHER
                    : itm.Role.toLowerCase().replace(/\s/g, "") ===
                      "SSL".toLowerCase().replace(/\s/g, "")
                    ? UserAccessList.SSL
                    : itm.Role,
              })),
          });
        }
      }
    } catch (error: any) {
      this.setState({ error: errorToText(error) });
      console.error(error);
    }
  };
  render() {
    if (this.state.dataForValidation.length > 0) {
      return (
        <Modal
          backDrop={true}
          theme={Themes.default}
          close={() => this.props.onBack()}
          backDropClose={false}
          widthSizeClass={ModalSize.maxWidth}
          marginTop={ModalMarginTop.none}
          displayClose={false}
          padding={{
            title: false,
            body: false,
            footer: undefined,
          }}
        >
          <UploadedDataValidation
            cohort={this.props.cohort}
            onCancel={() =>
              this.setState({ dataForValidation: [], uploadedData: null })
            }
            uploadedData={this.state.dataForValidation}
            onSubmitted={(data: UploadTeacherInterface[]) => {
              this.props.onSuccess(data);
            }}
          />
        </Modal>
      );
    }
    const allowedExtensions = ["csv"];
    return (
      <div className="p-3">
        <div className="flex flex-row items-center gap-2 mb-4 pb-2 border-b">
          <BackButton
            title="Back"
            onClick={this.props.onBack}
            className="text-sm bg-primary-50 hover:bg-primary-100 text-primary-800 rounded-md"
          />
          <div>
            <div className="font-bold text-lg">Upload Users</div>
            <div className="text-xs text-gray-500 font-light -mt-1">
              Download template to reduce mistakes during the upload
            </div>
          </div>
        </div>

        <DownloadCSV
          fileData={this.getDefaultTemplateFormat()}
          fileName={`Upload Users Template`}
          btnName="Download Template"
          className="bg-accent-200 mb-2 text-accent-900 text-sm p-2 px-3 cursor-pointer rounded-md flex flex-row items-center justify-center gap-2 border border-white hover:border-accent-800 hover:bg-white animate__animated animate__bounceIn animate__faster w-max pr-5"
        />
        <div className="pt-3">
          <DragDropFile
            className={
              "p-4 py-5 rounded-md border-2 border-dashed text-center cursor-pointer bg-gray-100 border-gray-400 hover:bg-primary-50 hover:text-primary-900 hover:border-primary-700 animate__animated animate__fadeIn animate__slow"
            }
            allowedFileTypes={{}}
            acceptedFiles={
              this.state.uploadedData === null ? [] : [this.state.uploadedData]
            }
            rejectedFiles={[]}
            setAcceptedFiles={(
              acceptedFiles: { file: File; preview: string }[]
            ) => {
              if (acceptedFiles.length > 0) {
                const fileExtension = acceptedFiles[0].file?.type.split("/")[1];
                if (!allowedExtensions.includes(fileExtension)) {
                  this.setState({
                    error: "Please upload CSV file format",
                  });
                  return;
                }
                this.handleUploadedData(acceptedFiles[0].file);
                this.setState({
                  uploadedData: acceptedFiles[0],
                  error: "",
                });
              }
            }}
            setRejectedFiles={(files: RejectedFileInterface[]) => {
              //   --------check------
            }}
            disabled={this.state.loading}
            multiple={false}
            language={LanguageEnum.ENG}
          />
        </div>
        {this.state.error !== "" && (
          <div className="pt-3">
            <Alert
              alertType={AlertType.DANGER}
              title={"Invalid data"}
              description={this.state.error}
              close={() => this.setState({ error: "" })}
            />
          </div>
        )}
      </div>
    );
  }
}
