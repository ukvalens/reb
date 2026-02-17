import React from "react";
import Alert, { AlertType } from "../Alert/Alert";

const Textarea = (props: {
  title: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  disabled: boolean;
  value: string;
  error: string;
  onCloseError?: () => void;
  className?: string;
}) => {
  return (
    <div>
      <div
        className={`${
          props.value === "" ? "text-sm" : "text-sm font-light"
        } mb-1`}
      >
        {props.title}
      </div>
      <textarea
        className={`px-3 py-2 text-sm w-full border  ${
          props.error !== "" ? "border-red-600" : ""
        } rounded-md ${
          props.className !== undefined ? props.className : "bg-gray-100"
        }`}
        disabled={props.disabled}
        value={props.value}
        onChange={props.onChange}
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

export default Textarea;
