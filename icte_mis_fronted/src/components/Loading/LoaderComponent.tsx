import React from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

const LoaderComponent = (props: { className?: string; title?: string }) => {
  return (
    <div
      className={`flex flex-col items-center gap-2 justify-center w-full border border-gray-50 rounded-md py-6 text-center px-4 mt-3 ${
        props.className ?? "bg-gray-100"
      }`}
    >
      <div>
        <AiOutlineLoading3Quarters className="text-3xl text-yellow-600 animate-spin font-bold" />
      </div>
      <div className="text-lg font-light animate__animated animate__fadeIn animate__infinite">
        {props.title ?? "Loading, please wait..."}
      </div>
    </div>
  );
};

export default LoaderComponent;
