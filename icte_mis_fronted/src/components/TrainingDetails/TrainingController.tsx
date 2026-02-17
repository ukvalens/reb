/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from "react";
import { TrainingStatus } from "../../containers/TrainingsList/TrainingsList";

import { RegisterUserAccount } from "../../components/RegisterUserAccount/RegisterUserAccount";

import {
  DistrictLocationItem,
  FC_GetLocationsDetails,
  LocationAPI,
  FC_CreateTrainingCenter,
  FC_AssignTrainingCenter,
  FC_GetTrainingCenterByTraining,
  FC_RemoveTrainingCenterByTraining,
  TrainingCenter,
  FC_FindTrainers,
  TrainerData,
  FC_AssignTrainingTrainer,
  FC_GetTrainingTrainerTraining,
  UserRoleInterface,
  FC_RemoveTrainerToTraining,
} from "../../actions";
import Alert, { AlertType } from "../../components/Alert/Alert";
import { commaFy } from "../../utils/functions";
import Modal, {
  ModalMarginTop,
  ModalSize,
  Themes,
} from "../../components/Modal/Modal";
import BackButton from "../Fragments/BackButton";
import { AiFillCloseCircle } from "react-icons/ai";
import SelectCustom from "../SelectCustom/SelectCustom";
import { BsCheck2Circle } from "react-icons/bs";
import { AiOutlineCloseCircle } from "react-icons/ai";
import {
  TrainingInterface,
  TrainingOfferModeInterface,
} from "../TrainingItem/TrainingItem";
import { NoResultFound } from "../Fragments/NoResultFound";

interface mainInfo {
  full_name: string;
  phone_number: string;
  email: string;
}
interface TrainingControllerProps {
  trainingOfferMode: TrainingInterface["offerMode"];
  trainingId: string;
  trainingStatus: TrainingStatus;
  UpdateTrainingStatus: (id: string, newStatus: TrainingStatus) => void;
}

enum Display {
  Dashboard = "Dashboard",
  Centers = "Centers",
  Trainers = "Trainers",
}

interface FormError {
  target: string;
  msg: string;
}

export const TrainingController: React.FC<TrainingControllerProps> = (
  Props
) => {
  const [response, setResponse] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [display, setDisplay] = useState<Display>(Display.Trainers);
  const [trainingCenter, setTrainingCenter] = useState<TrainingCenter>({
    training_centers_name: "",
    district_code: -1,
    district_name: "",
    training_centers_id: "",
  });
  const [registerNewTrainer, setRegisterNewTrainer] = useState<boolean>(false);
  const [removeCenter, setRemovedCenter] = useState<string>("");
  const [trainerWin, setTrainerWin] = useState<boolean>(false);
  const [centers, setCenters] = useState<TrainingCenter[]>([]);
  const [trainerInput, setTrainerInput] = useState<string>("");
  const [trainerInfo, setTrainerInfo] = useState<TrainerData | null>();
  const [trainers, setTrainers] = useState<TrainerData[]>([]);
  const [modal, setModal] = useState<boolean>(false);
  const [searchDistrict, setSearchDistrict] = useState<boolean>(false);
  const [districts, setDistricts] = useState<
    DistrictLocationItem[] | undefined
  >([]);
  const [confirmWin, setConfirmWin] = useState<boolean>(false);
  const [confirmed, setConfirmed] = useState<boolean>(false);
  const [formError, setFormError] = useState<FormError | null>(null);
  const [removedTrainer, setRemovedTrainer] = useState<string>("");

  const trainerRoler: UserRoleInterface = {
    access: [],
    role_id: "27",
    role: "Trainer",
  };

  const trainingTables: {
    key: Display;
    caption: string;
  }[] =
    Props.trainingOfferMode === TrainingOfferModeInterface.Online
      ? [
          {
            caption: "Trainers",
            key: Display.Trainers,
          },
        ]
      : [
          {
            caption: "Trainers",
            key: Display.Trainers,
          },
          {
            caption: "Centers",
            key: Display.Centers,
          },
        ];

  const FetchTraingCenters = () => {
    FC_GetTrainingCenterByTraining(Props.trainingId, (loading, res) => {
      setLoading(loading);
      if (res?.type === "SUCCESS") {
        console.log("training centers by ID:", res.data);
        setCenters(res.data);
      } else {
        console.error("Error:", res?.data);
      }
    });
  };
  useEffect(() => {
    FetchTraingCenters();
    FetchTrainers();
  }, [Props.trainingId]);

  const FindTrainer = () => {
    if (!trainerInput) return;
    FC_FindTrainers(trainerInput, (loading, res) => {
      setLoading(loading);
      if (res?.type === "SUCCESS") {
        console.log("trainer by ID:", res.data);
        setResponse("SUCCESS");
        setTrainerInfo(res.data);
      }
      if (res?.type === "ERROR") {
        setResponse("Not Found");
        console.log("trainerInfo:" + trainerInfo);
        console.error("res.data");
      }

      console.log(Response);
    });
  };

  const AddCenter = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setFormError(null);
    if (trainingCenter.training_centers_name === "") {
      return setFormError({
        target: "training_centers_name",
        msg: "Please fill the Training Center Name!",
      });
    }
    if (trainingCenter.district_name === "") {
      return setFormError({
        target: "Training_center_location",
        msg: "Please fill the training center location!",
      });
    }

    if (formError === null) {
      FC_CreateTrainingCenter(trainingCenter, (loading, res) => {
        setLoading(loading);
        if (res?.type === "SUCCESS") {
          console.log("training center id:", res.id);
          setTrainingCenter({ ...trainingCenter, training_centers_id: res.id });
          const data = {
            trainingId: Props.trainingId,
            trainingCenterId: res.id,
          };

          FC_AssignTrainingCenter(data, (loading, response) => {
            setLoading(loading);
            if (response?.type === "SUCCESS") {
              console.log("training center assigned Successfully:");
              setResponse("success");
              setCenters([...centers, trainingCenter]);
              setTrainingCenter({
                training_centers_name: "",
                district_code: -1,
                district_name: "",
                training_centers_id: "",
              });
              FetchTraingCenters();
            } else {
              setResponse("error");
              console.log(response);
            }
          });
        } else {
          console.error("Error:", res?.msg);
          setResponse("error");
        }
      });

      setModal(false);
    }
  };

  const FetchTrainers = () => {
    FC_GetTrainingTrainerTraining(Props.trainingId, (loading, res) => {
      setLoading(loading);
      if (res?.type === "SUCCESS") {
        console.log("trainers by training ID:", res.data);
        setTrainers(res.data);
      } else {
        console.error("Error:", res?.data);
      }
    });
  };

  const AddTrainer = (id?: string) => {
    if (trainerInfo || id) {
      console.log("added trainer " + id);
      const data = {
        user_id: id || trainerInfo?.user_id,
        training_id: Props.trainingId,
        role_id: "27",
      };
      if (!data.user_id) return;
      FC_AssignTrainingTrainer(data, (loading, res) => {
        setLoading(loading);
        if (res?.type === "SUCCESS") {
          console.log("training center assigned Successfully:");
          setResponse("success");
          setTrainerInfo(null);
          setTrainerInput("");
          FetchTrainers();
        } else {
          console.error("Error:", res?.msg);
          setResponse("error");
        }
      });

      setModal(false);
    }
  };

  const handleLocationDetails = (
    loading: boolean,
    res: {
      data: LocationAPI | null;
      type: "Error" | "Success";
      msg: string;
    } | null
  ): void => {
    if (loading) {
      console.log("Loading...");
    } else {
      if (res && res.type === "Success") {
        setDistricts(res.data?.districts);
      } else if (res && res.type === "Error") {
        console.error("Error:", res.msg);
      }
    }
  };

  useEffect(() => {
    if (removeCenter === "" || !confirmed) return;
    const data = {
      training_centers_id: removeCenter,
      training_id: Props.trainingId,
    };

    FC_RemoveTrainingCenterByTraining(data, (loading, res) => {
      setLoading(loading);
      if (res?.type === "SUCCESS") {
        console.log("training center removed Successfully:", res.msg);
        setResponse("success");
        const newCenters = centers.filter(
          (center) => center.training_centers_id !== removeCenter
        );
        setCenters(newCenters);
        setRemovedCenter("");
        setConfirmed(false);
      } else {
        setResponse("error");
        console.log(res?.msg);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confirmed, removeCenter]);

  useEffect(() => {
    if (removedTrainer === "" || !confirmed) return;
    const data = {
      trainers_id: removedTrainer,
      training_id: Props.trainingId,
    };

    FC_RemoveTrainerToTraining(data, (loading, res) => {
      setLoading(loading);
      if (res?.type === "SUCCESS") {
        console.log("trainer removed Successfully:", res.msg);
        const newTrainers = trainers.filter(
          (trainer) => trainer.trainers_id !== removedTrainer
        );
        setTrainers(newTrainers);
        setRemovedTrainer("");
        setConfirmed(false);
      } else {
        console.log(res?.msg);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confirmed, removedTrainer]);

  return (
    <>
      <div className="w-full sr-onlyflex flex-col gap-6 mt-3 pl-3 relative">
        {/* <div className="flex flex-row items-center gap-2 pt-4 my-5 w-full">
          <div className=" w-full">
            <div className="w-max">
              <div className="text-xs font-bold pl-1 pb-1">Training Status</div>
              {GetTrainingStatusComponent(Props.trainingStatus)}
            </div>
          </div>
        </div> */}

        {Props.trainingStatus !== "Rejected" && (
          <div className="w-full overflow-x-auto">
            <div className="mb-3 border-b w-full flex flex-row justify-between items-center">
              <div className="flex gap-3 text-sm">
                {[
                  { key: Display.Dashboard, caption: "Dashboard" },
                  ...trainingTables,
                ].map((show, s) => (
                  <div
                    key={s + 1}
                    className={`${
                      display === show.key
                        ? "border-b-2 border-primary-700 text-black cursor-pointer font-bold"
                        : "cursor-pointer hover:text-primary-800 text-black"
                    } px-6 py-2 flex flex-row items-center gap-1 pb-3`}
                    onClick={() => setDisplay(show.key)}
                  >
                    <span>{show.caption}</span>
                    {show.key !== Display.Dashboard && (
                      <span
                        className={`rounded-full ${
                          display === show.key
                            ? "bg-primary-50 border border-primary-100 text-primary-800"
                            : "bg-primary-50 border border-primary-100 text-primary-800"
                        } text-xs px-1`}
                      >
                        {show.caption === "Centers"
                          ? commaFy(centers.length)
                          : commaFy(trainers.length)}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {Props.trainingStatus !== TrainingStatus.Ended &&
                display !== Display.Dashboard && (
                  <button
                    onClick={() => {
                      setTrainerInfo(null);
                      setTrainerInput("");
                      setTrainingCenter({
                        training_centers_name: "",
                        district_code: -1,
                        district_name: "",
                        training_centers_id: "",
                      });
                      setModal(true);
                    }}
                    disabled={modal}
                    className={`px-6 py-2 rounded-md ${
                      modal === true
                        ? "bg-gray-300 font-bold cursor-not-allowed"
                        : "bg-primary-700 hover:bg-primary-900 text-white cursor-pointer"
                    } w-max`}
                  >
                    Add {display}
                  </button>
                )}
            </div>

            {display === Display.Dashboard && (
              <div className="col-span-12 md:col-span-6 lg:col-span-4 mt-2 gap-2 h-40 w-full">
                <div className="flex flex-row gap-2 mb-2">
                  <div className="col-span-12 md:col-span-6 lg:col-span-4 border rounded-md px-3 py-2 flex flex-col justify-center truncate w-28">
                    <div className="text-xs text-gray-500">Total trainees</div>
                    <div className="font-bold text-base">
                      {/* {commaFy(parseInt(props.training.trainees))} */}0
                    </div>
                  </div>
                  <div className="col-span-12 md:col-span-6 lg:col-span-4 border rounded-md px-2 py-2 flex flex-col justify-center truncate w-28">
                    <div className="text-xs text-gray-500">Total cohorts</div>
                    <div className="font-bold text-base">
                      {/* {commaFy(
                          props.cohorts === null
                            ? 0
                            : this.props.cohorts.length
                        )} */}
                      0
                    </div>
                  </div>
                </div>
                <div className="flex flex-row gap-2">
                  <div className="col-span-12 md:col-span-6 lg:col-span-4 border rounded-md px-3 py-2 flex flex-col justify-center truncate w-28">
                    <div className="text-xs text-gray-500">Total trainers</div>
                    <div className="font-bold text-base">{commaFy(0)}</div>
                  </div>
                  <div className="col-span-12 md:col-span-6 lg:col-span-4 border rounded-md px-3 py-2 flex flex-col justify-center truncate w-28">
                    <div className="text-xs text-gray-500">Total centers</div>
                    <div className="font-bold text-base">{commaFy(0)}</div>
                  </div>
                </div>
              </div>
            )}

            {display === "Centers" &&
            Props.trainingOfferMode !== TrainingOfferModeInterface.Online &&
            centers.length === 0 ? (
              <NoResultFound
                title="No training center available"
                description="Click the above button to add training centers"
              />
            ) : (
              display === "Centers" &&
              Props.trainingOfferMode !== TrainingOfferModeInterface.Online && (
                <table className="min-w-full text-xs text-left">
                  <thead>
                    <tr>
                      <th className="p-2 border w-1 text-center">#</th>
                      <th className="p-2 border w-1 truncate">
                        Training Center
                      </th>
                      <th className="p-2 border w-1 truncate">Address</th>
                      <th className="p-2 border w-1/12 truncate">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs">
                    {centers.map((item, i) => (
                      <tr
                        title="Click to view"
                        key={i + 1}
                        className="p-2 hover:bg-accent-200 cursor-pointer hover:text-accent-900"
                      >
                        <td className="p-2 border truncate w-1 text-xs text-center">
                          {i + 1}
                        </td>
                        <td className="p-2 border truncate w-1 text-left">
                          {item.training_centers_name}
                        </td>
                        <td className="p-2 border truncate w-1 text-left">
                          {item.district_name}
                        </td>
                        <td className="p-2 border truncate flex justify-center cursor-pointer text-accent-900">
                          <AiFillCloseCircle
                            size={18}
                            onClick={() => {
                              setConfirmWin(true);
                              setRemovedCenter(item.training_centers_id);
                            }}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
            )}

            {display === "Trainers" && trainers.length === 0 ? (
              <NoResultFound
                title="No trainers available"
                description="Click add trainer button to assign trainer to the training"
              />
            ) : (
              display === "Trainers" && (
                <table className="min-w-full text-xs text-left">
                  <thead>
                    <tr>
                      <th className="p-2 border w-1 text-center">#</th>
                      <th className="p-2 border w-1 truncate">Trainer Name</th>
                      <th className="p-2 border w-1 truncate">Gender</th>
                      <th className="p-2 border w-1 truncate">Email</th>
                      <th className="p-2 border w-1 truncate">Phone</th>
                      <th className="p-2 border w-1/12 truncate">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs">
                    {trainers.map((item, i) => (
                      <tr
                        title="Click to view"
                        key={i + 1}
                        className="hover:bg-accent-200 cursor-pointer hover:text-accent-900"
                      >
                        <td className="px-2 border truncate w-1 text-center">
                          {i + 1}
                        </td>
                        <td className="px-2 border truncate w-1 text-left">
                          {item.full_name}
                        </td>
                        <td className="px-2 border truncate w-1 text-left">
                          {item.sex}
                        </td>
                        <td className="px-2 border truncate w-1 text-left">
                          {item.email}
                        </td>
                        <td className="px-2 border truncate w-1 text-left">
                          {item.phone_numbers}
                        </td>
                        <td className="p-2 border truncate flex justify-center cursor-pointer text-accent-900">
                          <AiFillCloseCircle
                            size={18}
                            onClick={() => {
                              setConfirmWin(true);
                              setRemovedTrainer(item.trainers_id);
                            }}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
            )}
          </div>
        )}
      </div>

      {confirmWin && (
        <Modal
          backDrop={true}
          theme={Themes.default}
          close={() => setModal(false)}
          backDropClose={true}
          widthSizeClass={ModalSize.small}
          marginTop={ModalMarginTop.none}
          displayClose={false}
          padding={{
            title: undefined,
            body: undefined,
            footer: undefined,
          }}
        >
          <div className="flex flex-col p-3 relative">
            <div className="flex flex-row items-center gap-2 border-b pb-3 mb-4">
              <div>
                <div className="font-bold text-xl">Remove training center</div>
                <div className="text-xs">
                  Are you sure you want to remove this training center?
                </div>
              </div>
            </div>
            <div className="flex flex-row justify-center gap-2">
              <span
                onClick={() => {
                  setConfirmed(false);
                  setConfirmWin(false);
                  setRemovedCenter("");
                }}
                className="px-3 py-2 w-32 rounded-md bg-gray-100 hover:bg-gray-500 hover:text-white cursor-pointer text-center"
              >
                No
              </span>
              <span
                onClick={() => {
                  setConfirmed(true);
                  setConfirmWin(false);
                }}
                className="px-3 py-2 w-32 rounded-md bg-primary-700 hover:bg-primary-900 text-white cursor-pointer text-center"
              >
                Yes
              </span>
            </div>
          </div>
        </Modal>
      )}
      {modal && (
        <Modal
          backDrop={true}
          theme={Themes.default}
          close={() => setModal(false)}
          backDropClose={true}
          widthSizeClass={ModalSize.medium}
          marginTop={ModalMarginTop.none}
          displayClose={false}
          padding={{
            title: undefined,
            body: undefined,
            footer: undefined,
          }}
        >
          <div className="flex flex-col p-3 relative">
            <div className="flex flex-row items-center gap-2 border-b pb-3 mb-4">
              <BackButton
                title={"Back"}
                className="bg-accent-200 text-accent-900"
                onClick={() => setModal(false)}
              />
              <div>
                <div className="font-bold text-xl">Add {display}</div>
                <div className="text-xs">
                  Add{" "}
                  {display === Display.Centers ? "training center" : "trainers"}
                </div>
              </div>
            </div>
            {display === Display.Centers && (
              <form onSubmit={(e) => AddCenter(e)} className="text-right">
                <div className="flex flex-row items-center justify-between gap-3 text-left">
                  <div className="w-full flex-1 flex flex-col">
                    <label className="font-light text-sm">Center Name</label>
                    <input
                      type="text"
                      value={trainingCenter.training_centers_name}
                      disabled={!modal}
                      onChange={(e) => {
                        setFormError(null);
                        setSearchDistrict(false);
                        setTrainingCenter({
                          ...trainingCenter,
                          training_centers_name: e.target.value,
                        });
                      }}
                      className="border border-primary-500 bg-white rounded-md px-3 py-2 w-full"
                    />
                  </div>

                  <div className="w-full flex-1 flex flex-col">
                    <label className="font-light text-sm w-full">
                      District
                    </label>
                    <span
                      onClick={() => {
                        FC_GetLocationsDetails(handleLocationDetails);
                        setSearchDistrict(!searchDistrict);
                      }}
                      className="border border-primary-500 bg-white rounded-md px-3 py-2 w-full"
                    >
                      {trainingCenter.district_name === ""
                        ? "Select District"
                        : trainingCenter.district_name}
                    </span>

                    {searchDistrict && (
                      <div className="absolute z-10 right-3 top-3 h-44 animate__animated animate__fadeIn animate__faster">
                        <SelectCustom
                          loading={false}
                          id={"id"}
                          title={"name"}
                          close={() => setSearchDistrict(false)}
                          data={districts?.map((itm) => ({
                            name: itm.district_name,
                            id: itm.district_code,
                          }))}
                          click={(itm: any) => {
                            setSearchDistrict(false);
                            setTrainingCenter({
                              ...trainingCenter,
                              district_name: itm.name,
                              district_code: itm.id,
                            });
                          }}
                          height={48}
                        />
                      </div>
                    )}
                  </div>
                </div>
                <div className="absolute text-left bottom-3 left-3 w-3/4">
                  {formError?.target === "training_centers_name" && (
                    <Alert
                      alertType={AlertType.DANGER}
                      title={"Error Occurred"}
                      description={formError.msg}
                      close={() => setFormError(null)}
                    />
                  )}
                  {formError?.target === "Training_center_location" && (
                    <Alert
                      alertType={AlertType.DANGER}
                      title={"Error Occurred"}
                      description={formError.msg}
                      close={() => setFormError(null)}
                    />
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`mt-4 px-3 py-2 rounded ${
                    loading === true
                      ? "bg-gray-300 font-bold cursor-not-allowed"
                      : "bg-primary-700 hover:bg-primary-900 text-white cursor-pointer"
                  } w-max`}
                >
                  {loading === true ? (
                    <span className="animate__animated animate__fadeIn animate__faster animate__infinite">
                      Loading, please wait...
                    </span>
                  ) : (
                    "Confirm"
                  )}
                </button>
              </form>
            )}

            {display === Display.Trainers && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setTrainerInfo(null);
                  FindTrainer();
                }}
                className="text-right"
              >
                <div className="flex flex-row items-end justify-center gap-3 text-left w-full">
                  <div className="w-full flex-1 flex flex-col">
                    <label className="font-light text-sm">
                      Trainer NID, Phone or Email
                    </label>
                    <input
                      type="text"
                      value={trainerInput}
                      disabled={!modal}
                      onChange={(e) => {
                        setFormError(null);
                        setTrainerInfo(null);
                        setResponse("");
                        setTrainerInput(e.target.value);
                      }}
                      className="border border-primary-500 bg-white rounded-md px-3 py-2 w-full"
                    />
                  </div>

                  <div className="w-full flex-1 flex flex-col">
                    <button
                      type="submit"
                      disabled={loading}
                      className={`px-3 py-2 rounded ${
                        loading === true
                          ? "bg-gray-300 font-bold cursor-not-allowed"
                          : trainerInfo
                          ? "bg-green-100 text-green-600 "
                          : response === "Not Found"
                          ? "bg-green-500 text-white hover:bg-green-600 hover:text-white rounded-md h-max"
                          : "bg-primary-700 hover:bg-primary-900 text-white cursor-pointer"
                      } w-max flex align-middle`}
                    >
                      {loading === true ? (
                        <span className="animate__animated animate__fadeIn animate__faster animate__infinite">
                          Loading, please wait...
                        </span>
                      ) : trainerInfo ? (
                        <span className="animate__animated animate__fadeIn animate__faster flex items-center gap-2 ">
                          <BsCheck2Circle className="text-xl" />
                          <span>Trainer found</span>
                        </span>
                      ) : response === "Not Found" ? (
                        <span
                          onClick={() => {
                            setRegisterNewTrainer(true);
                          }}
                          className="flex items-center gap-2 cursor-pointer hover:bg-green-600 hover:text-white rounded-md h-max"
                        >
                          <AiOutlineCloseCircle className="text-xl" />
                          <span>User Not Found Click to register</span>
                        </span>
                      ) : (
                        "Find Trainer"
                      )}
                    </button>
                  </div>
                </div>

                {trainerInfo && (
                  <>
                    <div className="font-medium text-xl mt-4 text-center w-full">
                      Trainer Information
                    </div>
                    <table className="mt-2 min-w-full text-xs text-left my-5">
                      <thead>
                        <tr>
                          <th className="p-2 border w-1 truncate">
                            Trainer Name
                          </th>
                          <th className="p-2 border w-1 truncate">Gender</th>
                          <th className="p-2 border w-1 truncate">Email</th>
                          <th className="p-2 border w-1 truncate">Phone</th>
                        </tr>
                      </thead>

                      <tbody className="text-xs">
                        <tr
                          title="Click to view"
                          className="hover:bg-accent-200 cursor-pointer hover:text-accent-900 p-2"
                        >
                          <td className="p-2 border text-xs truncate w-1 text-left">
                            {trainerInfo?.full_name}
                          </td>
                          <td className="p-2 border text-xs truncate w-1 text-left">
                            {trainerInfo?.sex}
                          </td>
                          <td className="p-2 border text-xs truncate w-1 text-left">
                            {trainerInfo?.email}
                          </td>
                          <td className="p-2 border text-xs truncate w-1 text-left">
                            {trainerInfo?.phone_numbers}
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    <span
                      onClick={() => {
                        AddTrainer();
                      }}
                      className="text-center flex align-middle justify-center px-3 py-2 rounded bg-primary-700 hover:bg-primary-900 text-white cursor-pointer"
                    >
                      <span>
                        {trainerInfo ? "Confirm" : "Register Trainer"}
                      </span>
                    </span>
                  </>
                )}
              </form>
            )}
          </div>
        </Modal>
      )}

      {trainerWin && (
        <Modal
          backDrop={true}
          theme={Themes.default}
          close={() => setTrainerWin(false)}
          backDropClose={true}
          widthSizeClass={ModalSize.medium}
          marginTop={ModalMarginTop.small}
          displayClose={false}
          padding={{
            title: undefined,
            body: undefined,
            footer: undefined,
          }}
        >
          <div className="p-3">
            <div className="flex flex-row items-center gap-2 border-b pb-3 mb-3">
              <BackButton
                title={"Back"}
                className="bg-accent-200 text-accent-900"
                onClick={() => setTrainerWin(false)}
              />
              <div>
                <div className="font-bold text-xl">Trainer Profile</div>
                <div className="text-xs">Details for selected Trainer</div>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center">
              <div className="text-center text-6xl text-gray-400">
                COMING SOON
              </div>
            </div>
          </div>
        </Modal>
      )}

      {registerNewTrainer === true && (
        <Modal
          backDrop={true}
          theme={Themes.default}
          close={() => setRegisterNewTrainer(false)}
          backDropClose={false}
          widthSizeClass={ModalSize.large}
          displayClose={false}
          padding={{
            title: undefined,
            body: undefined,
            footer: undefined,
          }}
        >
          <RegisterUserAccount
            onBack={() => setRegisterNewTrainer(false)}
            onSuccess={(data: { user_id: string; info: mainInfo }) => {
              setRegisterNewTrainer(false);
              console.log("this data " + data.user_id);
              AddTrainer(data.user_id);
              setModal(false);
            }}
            roles={[trainerRoler]}
            isComponent={false}
          />
        </Modal>
      )}
    </>
  );
};
