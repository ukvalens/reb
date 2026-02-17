import React from "react";
import Alert, { AlertType } from "../Alert/Alert";

const FileInput = (props: {
  title: string;
  onChange: (file: File) => void;
  disabled: boolean;
  error: string;
  onCloseError?: () => void;
  accept?: string | undefined;
  className?: string;
  file?: File | null;
}) => {
  return (
    <div>
      <div
        className={`${
          props.file !== null && props.file !== undefined
            ? "text-sm"
            : "text-sm font-light"
        } mb-1`}
      >
        {props.title}
      </div>
      <input
        type={"file"}
        className={`px-3 py-2 text-sm w-full border ${
          props.error !== "" ? "border-red-600" : ""
        } rounded-md ${
          props.className === undefined ? "bg-gray-100" : props.className
        }`}
        disabled={props.disabled}
        onChange={(e) => {
          if (e.target.files !== null && e.target.files.length > 0) {
            props.onChange(e.target.files[0]);
          }
        }}
        accept={props.accept}
      />
      {props.error !== "" && (
        <div>
          <Alert
            alertType={AlertType.DANGER}
            title={props.error}
            close={() => {
              props.onCloseError !== undefined && props.onCloseError();
            }}
          />
        </div>
      )}
    </div>
  );
};

export default FileInput;
