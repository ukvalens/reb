import React from "react";
import Alert, { AlertType } from "../Alert/Alert";

const Select = (props: {
  title: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  disabled: boolean;
  value: string;
  error: string;
  onCloseError?: () => void;
  className?: string;
  data: { value: string; caption: string }[];
}) => {
  return (
    <div className="">
      <div
        className={`${
          props.value === "" ? "text-sm" : "text-sm font-light"
        } mb-1`}
      >
        {props.title}
      </div>
      <select
        className={`px-3 py-2 text-sm border ${
          props.error !== "" ? "border-red-600" : ""
        } rounded-md ${
          props.className === undefined ? "bg-gray-100 w-full" : props.className
        }`}
        disabled={props.disabled}
        value={props.value}
        onChange={props.onChange}
      >
        {props.data.find((itm) => itm.value === "") === undefined && (
          <option value=""></option>
        )}
        {props.data.map((item, i) => (
          <option key={i + 1} value={item.value}>
            {item.caption}
          </option>
        ))}
      </select>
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

export default Select;
