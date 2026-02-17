import React, { useEffect, useCallback, useState } from "react";

import "reactflow/dist/style.css";
import axios from "axios";
import { PAGrades } from "./PAGrades";
import LoaderComponent from "../Loading/LoaderComponent";
import { MdAdd, MdVerifiedUser } from "react-icons/md";
import { PiCertificateFill } from "react-icons/pi";
import { FC_GetEnrollments } from "../../actions/training.action";

export interface TrainingDataInterface {
  id: string;
  courseId: string;
  enrolled: string;
}

const OverviewFlow = () => {
  const [TrainingData, setTrainingData] = useState<TrainingDataInterface[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedTraining, setSelectedTraining] = useState<string>("");
  useEffect(() => {
    if (TrainingData.length === 0) {
      setLoading(true);

      FC_GetEnrollments(
        (
          loading: boolean,
          res: {
            data: TrainingDataInterface[];
            msg: string;
            type: "SUCCESS" | "ERROR";
          } | null
        ) => {
          setLoading(loading);
          if (res?.type === "SUCCESS") {
            setTrainingData(res.data);
          }
          if (res?.type === "ERROR") {
            console.log(res.msg);
          }
        }
      );
    }
  }, []);

  const getValues = (
    value: string
  ):
    | {
        class: string;
        level: string;
        count: string;
      }
    | undefined => {
    if (value.includes("PA Test")) {
      return {
        class: "Test",
        level: "PA",
        count: value.split(" ")[2],
      };
    }

    if (value.includes("BL")) {
      return {
        class: "Beginner",
        level: value.slice(2, 3),
        count: value.split(" ")[1],
      };
    }

    if (value.includes("IL")) {
      return {
        class: "Intermediate",
        level: value.slice(2, 3),
        count: value.split(" ")[1],
      };
    }

    if (value.includes("Certified")) {
      return {
        class: "Certified",
        level: "Certified",
        count: value.split(" ")[1],
      };
    }
  };

  if (selectedTraining != "") {
    const selected = TrainingData.find((data) => data.id === selectedTraining);

    if (selected) {
      return (
        <PAGrades onBack={() => setSelectedTraining("")} training={selected} />
      );
    }
  }

  if (loading) {
    return <LoaderComponent />;
  }

  return (
    <div className="w-full h-full gap-4 flex flex-col items-center justify-center bg-gray-100 p-6">
      <div className="w-1/3 min-h-[120px] ">
        <div
          onClick={() =>
            setSelectedTraining(
              TrainingData?.find((data) => data.enrolled.includes("PA Test"))
                ?.id || ""
            )
          }
          className={`px-3 py-3 cursor-pointer rounded-lg h-full flex flex-col gap-2 items-center justify-between ${
            selectedTraining ===
            TrainingData?.find((data) => data.enrolled.includes("PA Test"))?.id
              ? "border bg-white border-accent-800 text-black animate__animated animate__bounceIn animate__faster"
              : "bg-white hover:text-black border border-white hover:border-gray-300"
          } flex flex-col items-center justify-center gap-1 text-center group  w-full`}
        >
          <div className={`text-l  text-primary-700 font-bold`}>
            Preliminary Test
          </div>
          <p className="text-sm bg-primary-100 p-1 px-4 rounded-lg items-center flex">
            Enrolled
            <span className="text-sm font-bold ml-2">
              {
                getValues(
                  TrainingData?.find((data) =>
                    data.enrolled.includes("PA Test")
                  )?.enrolled ?? ""
                )?.count
              }
            </span>
          </p>
        </div>
      </div>
      <div className="w-1/2 min-h-fit flex items-start justify-between gap-4">
        <div className="w-1/2 h-full flex flex-col gap-4 items-center justify-center ">
          {TrainingData?.filter((data) => data.enrolled.includes("BL")).map(
            (data) => (
              <div
                key={data.id}
                onClick={() => setSelectedTraining(data.id)}
                className={`px-3 py-3 cursor-pointer rounded-lg min-h-[120px] ${
                  selectedTraining === data.id
                    ? "border bg-white border-accent-800 text-black animate__animated animate__bounceIn animate__faster"
                    : "bg-white hover:text-black border border-white hover:border-gray-300"
                } flex flex-col items-center justify-center gap-2 text-center group  w-full`}
              >
                <div className={`text-sm font-medium`}>
                  {getValues(data.enrolled)?.class}{" "}
                  {getValues(data.enrolled)?.level}
                </div>

                <p className="text-xs bg-primary-100 p-1 px-4 rounded-lg items-center flex">
                  Enrolled
                  <span className="text-sm font-bold ml-2">
                    {getValues(data.enrolled)?.count}
                  </span>
                </p>
              </div>
            )
          )}
        </div>
        <div className="w-1/2 h-full flex flex-col gap-4 items-center justify-center">
          {TrainingData?.filter((data) => data.enrolled.includes("IL")).map(
            (data) => (
              <div
                key={data.id}
                onClick={() => setSelectedTraining(data.id)}
                className={`px-3 py-3 cursor-pointer rounded-lg h-full ${
                  selectedTraining === data.id
                    ? "border bg-white border-accent-800 text-black animate__animated animate__bounceIn animate__faster"
                    : "bg-white hover:text-black border border-white hover:border-gray-300"
                } flex flex-col items-center justify-center gap-2 text-center group  w-full`}
              >
                <div className={`text-sm font-medium`}>
                  {getValues(data.enrolled)?.class}{" "}
                  {getValues(data.enrolled)?.level}
                </div>

                <p className="text-xs bg-primary-100 p-1 px-4 rounded-lg items-center flex">
                  Enrolled
                  <span className="text-sm font-bold ml-2">
                    {getValues(data.enrolled)?.count}
                  </span>
                </p>
              </div>
            )
          )}
        </div>
      </div>
      <div className="w-1/3 min-h-[80px] flex flex-col items-center justify-center">
        <div
          className={`px-3 py-3 cursor-pointer rounded-lg h-full ${
            selectedTraining ===
            TrainingData?.find((data) => data.enrolled.includes("Certified"))
              ?.id
              ? "border bg-white border-accent-400 text-black animate__animated animate__bounceIn animate__faster"
              : "bg-primary-100 hover:text-black border border-white hover:border-gray-300"
          } flex flex-col items-center justify-center  gap-1 text-center group  w-full`}
        >
          <div
            className={`text-2xl text-center ${
              selectedTraining ===
              TrainingData?.find((data) => data.enrolled.includes("PA Test"))
                ?.id
                ? "font-bold group-hover:text-gray-400 "
                : "text-black font-bold"
            }`}
          >
            <span className="text-center flex flex-col items-center justify-center ">
              <PiCertificateFill size={34} />
              Certified
            </span>
          </div>
          <span className="text-xs  font-bold">
            {
              getValues(
                TrainingData?.find((data) =>
                  data.enrolled.includes("Certified")
                )?.enrolled ?? ""
              )?.count
            }
          </span>
        </div>
      </div>
      <div
          title="Create a new training"
          className="fixed bottom-5 right-5 h-16 w-16 flex items-center justify-center rounded-full bg-primary-800 text-white cursor-pointer hover:bg-primary-900 shadow-lg animate__animated animate__bounceIn"
        >
          <MdAdd className="text-4xl" />
        </div>
    </div>
  );
};

export default OverviewFlow;
