import React, { useState } from "react";
import { MdOutlineKeyboardArrowDown } from "react-icons/md";
import SelectCustom from "../../components/SelectCustom/SelectCustom";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import {
  FC_GetUnAssignedAssetsList,
  SchoolAssetItemInterface,
} from "../../actions";
import { BatchDefinitionInterface } from "../Assets/DistributionDashboard";
import Alert, { AlertType } from "../../components/Alert/Alert";

interface AddSerialNumberEngravingCodeProps {
  selectedBatchDefinition: BatchDefinitionInterface;
  onSetSelectedSerialNumberDetails: (data: {
    serialNumber: string;
    asset_id: string;
  }) => void;
}

const AddSerialNumberEngravingCode = (
  props: AddSerialNumberEngravingCodeProps
) => {
  const [openSelectSerialNumber, setOpenSelectSerialNumber] =
    useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedSerialNumber, setSelectedSerialNumber] =
    useState<SchoolAssetItemInterface | null>(null);
  const [pendingAssets, setPendingAssets] = useState<
    SchoolAssetItemInterface[]
  >([]);
  const [error, setError] = useState<string>("");

  const getUnAssignedAssets = () => {
    setLoading(true);
    FC_GetUnAssignedAssetsList(
      {
        assets_sub_categories_id:
          props.selectedBatchDefinition.assets_sub_categories_id ?? "",
        brand_id: props.selectedBatchDefinition.brand_id ?? "",
      },
      (
        loading: boolean,
        res: {
          msg: string;
          type: "SUCCESS" | "ERROR";
          data: SchoolAssetItemInterface[];
        } | null
      ) => {
        setLoading(loading);
        if (res?.type === "SUCCESS") {
          setPendingAssets(res.data);
          setLoading(false);
          setError("");
        }
        if (res?.type === "ERROR") {
          setPendingAssets([]);
          setLoading(false);
          setError(res.msg);
        }
      }
    );
  };
  return (
    <tr className="bg-gray-100">
      <td colSpan={9} className="border-gray-100 border p-2 truncate w-1">
        <div className="flex flex-row items-center gap-3 w-full">
          <div>
            <div
              onClick={() => {
                if (loading === false) {
                  setOpenSelectSerialNumber(!openSelectSerialNumber);
                  openSelectSerialNumber === false && getUnAssignedAssets();
                }
              }}
              className="w-80 border cursor-pointer group bg-white border-primary-700 hover:bg-primary-700 hover:text-white rounded-lg text-sm font-bold px-3 py-2 flex flex-row items-center justify-between"
            >
              {loading === true ? (
                <div className="flex flex-row items-center gap-2">
                  <div>
                    <AiOutlineLoading3Quarters className="text-2xl text-yellow-500 animate-spin" />
                  </div>
                  <div className="animate__animated animate__fadeIn animate__infinite text-sm">
                    Loading, please wait...
                  </div>
                </div>
              ) : error !== "" ? (
                <Alert
                  alertType={AlertType.DANGER}
                  title={error}
                  close={() => setError("")}
                />
              ) : (
                <>
                  {selectedSerialNumber === null ? (
                    <span>Add New Serial Number</span>
                  ) : (
                    <span className="text-primary-700 group-hover:text-white">
                      {selectedSerialNumber.serial_number}
                    </span>
                  )}
                  <div>
                    <MdOutlineKeyboardArrowDown className="text-lg" />
                  </div>
                </>
              )}
            </div>
            {openSelectSerialNumber === true && (
              <div className="absolute left-5 w-96 pt-1 animate__animated animate__fadeInUp animate__faster">
                <SelectCustom
                  loading={loading}
                  id={"assets_id"}
                  title={"serial_number"}
                  close={() => setOpenSelectSerialNumber(false)}
                  data={pendingAssets}
                  click={(data: {
                    assets_id: string;
                    serial_number: string;
                  }) => {
                    setOpenSelectSerialNumber(false);
                    const selected = pendingAssets.find(
                      (itm) => itm.assets_id === data.assets_id
                    );
                    setSelectedSerialNumber(
                      selected === undefined ? null : selected
                    );
                  }}
                />
              </div>
            )}
          </div>
          <div>
            {selectedSerialNumber !== null && (
              <div
                onClick={() =>
                  props.onSetSelectedSerialNumberDetails({
                    serialNumber: selectedSerialNumber.serial_number,
                    asset_id: selectedSerialNumber.assets_id,
                  })
                }
                className="bg-primary-700 font-bold text-white px-3 py-2 rounded-lg cursor-pointer w-max animate__animated animate__bounceIn animate__faster"
              >
                Generate Code
              </div>
            )}
          </div>
        </div>
      </td>
    </tr>
  );
};

export default AddSerialNumberEngravingCode;
