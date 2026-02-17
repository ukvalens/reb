import { useEffect, useState } from "react";
import {
  FC_CreateSupplier,
  SupplierType,
} from "../../actions/suppliers.actions";
import BackButton from "../Fragments/BackButton";
import Alert, { AlertType } from "../Alert/Alert";
import { FC_FindUserInfo, UserInfoDataFoundInterface } from "../../actions";
import { RiSearchLine } from "react-icons/ri";
import { capitalizeFirstLetters } from "../../utils/functions";

interface CreateSupplierProps {
  onClose: () => void;
  getSuppliers: () => void;
}

const CreateSupplier: React.FC<CreateSupplierProps> = ({
  onClose,
  getSuppliers,
}) => {
  const [name, setName] = useState("");
  const [institution, setInstitution] = useState("");
  const [description, setDescription] = useState("");
  const [selectedType, setSelectedType] = useState<SupplierType>(
    SupplierType.SUPPLIER
  );
  const [searchUserData, setSearchUserData] = useState("");
  const [searchError, setSearchError] = useState<string>("");
  const [searching, setSearching] = useState<boolean>(false);
  const [searchProcessCompleted, setSearchProcessCompleted] =
    useState<boolean>(false);
  const [currentData, setCurrentData] =
    useState<UserInfoDataFoundInterface | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<{
    target: "main" | "name";
    msg: string;
  } | null>(null);

  const createSupplier = async () => {
    if (loading) return;
    if (name === "") {
      return setError({ target: "name", msg: "Please add Supplier name" });
    }

    if (currentData === null) {
      return setSearchError("Please selecter the user");
    }

    FC_CreateSupplier(
      {
        user_id: currentData.user_id,
        name,
        institution,
        description,
        type: selectedType,
      },
      async (
        loading: boolean,
        res: {
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        setLoading(loading);
        if (res?.type === "SUCCESS") {
          getSuppliers();
          onClose();
        }
      }
    );
  };

  const SearchUserData = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (searchUserData === "") {
      return setSearchError("Invalid input");
    }

    setSearching(true);

    FC_FindUserInfo(
      searchUserData,
      (
        loading: boolean,
        res: {
          data: UserInfoDataFoundInterface | null;
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        setSearching(loading);
        if (res?.type === "SUCCESS") {
          if (res.data?.role !== "Supplier" && res.data?.role !== "Donor") {
            setCurrentData(null);
            setSearching(false);
            setSearchError("User should be Supplier or Donor!");
            setSearchUserData("");
            setSearchProcessCompleted(false);
          } else {
            setCurrentData(res.data);
            setSearching(false);
            setSearchError("");
            setSearchUserData("");
            setSearchProcessCompleted(true);
          }
        }
        if (res?.type === "ERROR") {
          setCurrentData(null);
          setSearching(false);
          setSearchError(res.msg);
          setSearchUserData("");
          setSearchProcessCompleted(false);
        }
      }
    );
  };

  useEffect(() => {
    if (searchError !== "") {
      setTimeout(() => {
        setSearchError("");
      }, 2500);
    }
  }, [searchError]);

  return (
    <div className="flex flex-col p-3 gap-2 relative">
      <div className="flex flex-row items-center gap-2 pb-3 border-b border-gray-200">
        <BackButton
          title={"Back"}
          className="bg-accent-200 hover:bg-accent-400 text-accent-900 text-sm rounded-md"
          onClick={() => onClose()}
        />
        <div>
          <div className="font-bold text-xl">
            Create {capitalizeFirstLetters(selectedType.toLocaleLowerCase())}
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <div className="flex-col gap-4 p-2 bg-primary-50 items-center rounded-md">
          <label className="font-light text-sm">User</label>
          {!searchProcessCompleted && searchError === "" ? (
            <form
              className="w-full relative mt-2 animate__animated animate__fadeIn animate__faster"
              onSubmit={(e: React.FormEvent<HTMLFormElement>) =>
                SearchUserData(e)
              }
            >
              <input
                title={"Search by NID, Email, or Phone Number"}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setSearchUserData(e.target.value)
                }
                disabled={searching}
                value={searchUserData}
                type={"text"}
                placeholder="Search by NID, Email, or Phone Number"
                className={`border border-primary-400 bg-white text-gray-700 ${
                  searchUserData === "" ? "" : "font-bold"
                } text-sm w-full px-3 py-2 pl-10 pr-60 rounded-md focus:outline-none focus:border-black focus:bg-white`}
                autoFocus={true}
              />
              <div
                className="absolute top-0 bottom-0 pl-3"
                style={{ paddingTop: "0.6rem" }}
              >
                <RiSearchLine className="text-lg" />
              </div>
              <button
                type="submit"
                disabled={searching}
                className={` rounded-r-md absolute right-0 top-0 text-white text-sm w-60 h-full ${
                  searching
                    ? "bg-gray-500 animate__animated animate__fadeIn animate__ infinite"
                    : "bg-gray-600"
                } `}
              >
                {searching ? "searching..." : "Search"}
              </button>
            </form>
          ) : searchError !== "" ? (
            <div
              onClick={() => setSearchProcessCompleted(false)}
              className="flex justify-between border border-primary-400 bg-gray-50 rounded-md mt-2 px-3 py-2 w-full animate__animated animate__fadeIn animate__faster"
            >
              <span className="text-sm">
                <span className="text-gray-400 font-light">Error-</span>
                {searchError}
              </span>
            </div>
          ) : (
            <div
              onClick={() => setSearchProcessCompleted(false)}
              className="flex justify-between border border-primary-400 bg-white rounded-md mt-2 px-3 py-2 w-full animate__animated animate__fadeIn animate__faster"
            >
              <span className="text-sm">
                <span className="text-gray-400 font-light">Name-</span>
                {currentData?.full_name}
              </span>
              <span className="text-sm">
                <span className="text-gray-400 font-light">Email-</span>
                {currentData?.email}
              </span>
              <span className="text-sm">
                <span className="text-gray-400 font-light">Phone-</span>
                {currentData?.phone_numbers}
              </span>
            </div>
          )}
        </div>

        <div className="flex justify-between w-full items-center gap-2">
          <div className="w-full ">
            <div className="w-full flex flex-col mb-2">
              <label className="font-light text-sm">Supplier Name</label>
              <input
                type="text"
                value={name}
                disabled={loading}
                onChange={(e) => setName(e.target.value)}
                className="border border-primary-400 h-10 bg-white rounded-md px-3 py-2 w-full text-sm text-primary-800"
                placeholder="Dimension, ..."
              />
            </div>
          </div>
          <div className="w-full">
            <div className="w-full flex flex-col mb-2">
              <label className="font-light text-sm">Institution</label>
              <input
                type="text"
                value={institution}
                disabled={loading}
                onChange={(e) => setInstitution(e.target.value)}
                className="border border-primary-400 h-10 bg-white rounded-md px-3 py-2 w-full text-sm text-primary-800"
                placeholder="Private, ..."
              />
            </div>
          </div>
          <div className="w-full">
            <div className="w-full flex flex-col mb-2">
              <label className="font-light text-sm">Supplier Type</label>
              <select
                disabled={loading}
                onChange={(e) =>
                  setSelectedType(e.target.value as SupplierType)
                }
                className="border border-primary-400 h-10 bg-white rounded-md px-3 py-2 w-full text-sm text-primary-800"
              >
                <option value={SupplierType.SUPPLIER} selected>
                  Supplier
                </option>
                <option value={SupplierType.DONOR}>Donor</option>
              </select>
            </div>
          </div>
        </div>
        {error !== null && (
          <Alert
            alertType={AlertType.DANGER}
            title={"Invalid input"}
            description={error.msg}
            close={() => setError(null)}
          />
        )}

        <div className="w-full flex flex-col mb-2">
          <label className="font-light text-sm">Description</label>
          <textarea
            value={description}
            disabled={loading}
            onChange={(e) => setDescription(e.target.value)}
            className="border border-primary-400 h-60 bg-white rounded-md px-3 py-2 w-full text-sm text-primary-800"
            placeholder="Description, ..."
          />
        </div>
      </div>
      <button
        className="mt-2 px-3 py-2 rounded bg-primary-700 hover:bg-primary-800 font-bold text-white cursor-point w-full"
        onClick={() => createSupplier()}
      >
        {loading === true ? (
          <span className="animate__animated animate__fadeIn animate__faster animate__infinite">
            Loading, please wait...
          </span>
        ) : (
          <span className="">
            Add {capitalizeFirstLetters(selectedType.toLocaleLowerCase())}
          </span>
        )}
      </button>
    </div>
  );
};

export default CreateSupplier;
