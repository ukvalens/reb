import { setAxiosToken } from "../utils/AxiosToken";
import axios from "axios";
import { API_URL } from "../utils/api";
import FileSaver from "file-saver";
import { errorToText } from "../utils/functions";

export enum SupplierAssetReceivedStatus {
  PENDING = "PENDING",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
}

export interface SupplierInterface {
  id: string;
  name: string;
  institution?: string;
  description?: string;
  type: SupplierType;
  user_id: string | null;
}

export enum SupplierType {
  SUPPLIER = "SUPPLIER",
  DONOR = "DONOR",
}

export const FC_CreateSupplier = async (
  data: {
    user_id: string;
    name: string;
    institution?: string;
    description?: string;
    type: string;
  },
  callBack: (
    loading: boolean,
    res: {
      msg: string;
      type: "SUCCESS" | "ERROR";
    } | null
  ) => void
) => {
  callBack(true, null);
  setAxiosToken();

  try {
    const res = await axios.post(`${API_URL}/supplier_donor`, data);

    console.log("data", data);

    callBack(false, {
      msg: `Updated ${res.data}`,
      type: "SUCCESS",
    });
  } catch (error: any) {
    callBack(false, {
      msg: error.message,
      type: "ERROR",
    });
  }
};

export const FC_GetAllSuppliers = async (
  callBack: (
    loading: boolean,
    res: {
      data: SupplierInterface[];
      msg: string;
      type: "SUCCESS" | "ERROR";
    } | null
  ) => void
) => {
  callBack(true, null);
  setAxiosToken();

  try {
    const res = await axios.get(`${API_URL}/supplier_donor`);
    callBack(false, {
      data: res.data,
      msg: `Updated ${res.data}`,
      type: "SUCCESS",
    });
  } catch (error: any) {
    callBack(false, {
      data: [],
      msg: error.message,
      type: "ERROR",
    });
  }
};

export const FC_ConfirmSupplierDonorAssets = async (
  data: {
    supplied_assets_ids: string[];
    confirm_status: SupplierAssetReceivedStatus;
  },
  callBack: (
    loading: boolean,
    res: {
      msg: string;
      type: "SUCCESS" | "ERROR";
    } | null
  ) => void
) => {
  callBack(true, null);
  setAxiosToken();

  try {
    const res = await axios.post(
      `${API_URL}/supplier_donor/confirm_supplied_asset`,
      data
    );

    callBack(false, {
      msg: `Updated ${res.data}`,
      type: "SUCCESS",
    });
  } catch (error: any) {
    callBack(false, {
      msg: error.message,
      type: "ERROR",
    });
  }
};

export const FC_DownloadAssetsReceivedNote = async (
  data: {
    date: string;
    supplier_name: string;
    note: string;
  },
  callBack: (
    loading: boolean,
    res: {
      type: "success" | "error";
      msg: string;
      downloadUrl: string;
    } | null
  ) => void
) => {
  callBack(true, null);
  setAxiosToken();
  try {
    const resp = await axios.post(
      `${API_URL}/download_delivery_note/received`,
      data,
      {
        responseType: "blob",
      }
    );

    // create temp download url
    const downloadUrl = window.URL.createObjectURL(resp.data);

    // Download the PDF file
    FileSaver.saveAs(downloadUrl, "Invitation letters.pdf");

    // open pdf file on new tab
    // window.open(downloadUrl, "__blank");

    // remove temp url
    // window.URL.revokeObjectURL(downloadUrl);

    callBack(false, {
      type: "success",
      msg: "Invitation letter has been downloaded!",
      downloadUrl: downloadUrl,
    });

    // return resp;
  } catch (e: any) {
    console.log("ERROR CATCH: ", e.response);
    callBack(false, {
      type: "error",
      msg:
        e.response?.status !== undefined && e.response?.status === 404
          ? "No training invitations found! It means that the training is missing some contents"
          : errorToText(e),
      downloadUrl: "",
    });
  }
};
