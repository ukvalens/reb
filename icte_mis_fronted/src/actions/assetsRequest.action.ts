import axios from "axios";
import { setAxiosToken } from "../utils/AxiosToken";
import { API_URL } from "../utils/api";
import { errorToText } from "../utils/functions";
import { AssetUserEnum } from "./assets.action";

export interface Checklist {
  school_has_electricity?: boolean;
  school_has_smart_rooms?: boolean;
  school_has_compound_wall?: boolean;
  school_has_security_guard?: boolean;
}

export enum ACTION_TYPE {
  APPROVED = "APPROVED",
  PENDING = "PENDING",
  RETURNED = "RETURNED",
  REJECTED = "REJECTED",
  SERVED = "SERVED"
}

export interface AssetRequestInterface {
  assets_categories_name: string;
  assets_number: number;
  assets_request_id: string;
  assets_request_status: ACTION_TYPE;
  assets_sub_categories_name: string;
  category_id: string;
  checklist: Checklist;
  create_at: string;
  created_by: string;
  is_requesting_visit: string;
  reason: string;
  school_code: string;
  school_name: string;
  status: string;
  subcategory_id: string;
  updated_at: string;
  users: AssetUserEnum;
  assets_request_details_id: string;
  visit_time: string;
  school_is_visited: string;
  action_done: ACTION_TYPE | null;
  approved_checklist: string | null;
  created_at: string;
  return_time: string | null;
  visited_by: string | null;
  visited_date: string | null;
}

export interface SendAssetsRequestInterface {
  school_code: string;
  category_id: string;
  subcategory_id: string;
  assets_number: string;
  users: AssetUserEnum;
  reason: string;
  checklist: Checklist;
}

export interface AssetsRequestDetails {
  assets_request_details_id: string;
  assets_request_id: string;
  action_done: ACTION_TYPE;
  approved_checklist: Checklist;
  reason: string;
  return_time: string | null;
  school_is_visited?: string;
}

export interface AssetRequestDetailsResponse extends AssetsRequestDetails {
  created_at: string;
  created_by: string;
  visit_time: string;
  visited_by: string;
  visited_date: string;
  updated_at: string;
  status: number;
}

export interface VisitReportInterface {
  assets_request_id: string;
  school_code: string;
  category_id: string;
  subcategory_id: string;
  assets_number: number;
  users: AssetUserEnum;
  reason: string;
  checklist: Checklist;
  is_requesting_visit: number;
  assets_request_status: ACTION_TYPE;
  create_at: string;
  updated_at: string;
  created_by: string;
  status: number;
  school_name: string;
  assets_categories_name: string;
  assets_sub_categories_name: string;
  assets_request_details: AssetRequestDetailsResponse[];
}

export const FC_AssetsRequest = async (
  callback: (
    loading: boolean,
    res: {
      type: "SUCCESS" | "ERROR";
      msg: string;
      data: AssetRequestInterface[];
    } | null
  ) => void
) => {
  callback(true, null);
  setAxiosToken();
  try {
    const res = await axios.get<AssetRequestInterface[]>(
      `${API_URL}/school_assets_request`
    );
    console.log({ assetRequests: res.data });
    callback(false, { type: "SUCCESS", msg: "", data: res.data });
  } catch (error: any) {
    callback(false, { data: [], msg: errorToText(error), type: "ERROR" });
    console.log("err: ", { ...error });
  }
};

export const FC_SendAssetsRequest = async (
  data: SendAssetsRequestInterface,
  callback: (
    loading: boolean,
    res: {
      type: "SUCCESS" | "ERROR";
      msg: string;
      data: AssetRequestInterface[];
    } | null
  ) => void
) => {
  callback(true, null);
  setAxiosToken();
  try {
    const res = await axios.post<AssetRequestInterface[]>(
      `${API_URL}/school_assets_request`,
      data
    );
    callback(false, {
      type: "SUCCESS",
      msg: "Assets request submitted successfully!",
      data: res.data,
    });
  } catch (error: any) {
    callback(false, { data: [], msg: errorToText(error), type: "ERROR" });
    console.log("err: ", { ...error });
  }
};

export const FC_AssSchoolToVisitList = async (
  data: {
    assets_request_id: string;
    visit_time: string;
  },
  callback: (
    loading: boolean,
    res: {
      type: "SUCCESS" | "ERROR";
      msg: string;
    } | null
  ) => void
) => {
  callback(true, null);
  setAxiosToken();
  try {
    await axios.post<AssetRequestInterface[]>(
      `${API_URL}/school_assets_request/add_school_visit_list`,
      data
    );
    callback(false, {
      type: "SUCCESS",
      msg: "School added to visit list successfully!",
    });
  } catch (error: any) {
    callback(false, { msg: errorToText(error), type: "ERROR" });
    console.log("err: ", { ...error });
  }
};

export interface SchoolVisitInterface {
  assets_request_id: string;
  school_code: string;
  category_id: string;
  subcategory_id: string;
  assets_number: string;
  users: string;
  reason: string | null;
  checklist: {
    school_has_electricity: boolean;
    school_has_smart_rooms: boolean;
    school_has_compound_wall: boolean;
    school_has_security_guard: boolean;
  };
  is_requesting_visit: string;
  assets_request_status: string;
  create_at: string;
  updated_at: string;
  created_by: string;
  status: string;
  assets_request_details_id: string;
  visit_time: string;
  school_is_visited: string;
  action_done: string | null;
  approved_checklist: string | null;
  created_at: string;
  return_time: string | null;
  visited_by: string | null;
  visited_date: string | null;
  school_name: string;
  assets_categories_name: string;
  assets_sub_categories_name: string;
}

export const FC_GetSchoolsVisits = async (
  callback: (
    loading: boolean,
    res: {
      type: "SUCCESS" | "ERROR";
      msg: string;
      data: SchoolVisitInterface[];
    } | null
  ) => void
) => {
  callback(true, null);
  setAxiosToken();
  try {
    const res = await axios.get<SchoolVisitInterface[]>(
      `${API_URL}/school_assets_request/school_visiting_list`
    );
    callback(false, { type: "SUCCESS", msg: "", data: res.data });
  } catch (error: any) {
    callback(false, { data: [], msg: errorToText(error), type: "ERROR" });
    console.log("err: ", { ...error });
  }
};

export const FC_GetVisitReport = async (
  callback: (
    loading: boolean,
    res: {
      type: "SUCCESS" | "ERROR";
      msg: string;
      data: VisitReportInterface[];
    } | null
  ) => void
) => {
  callback(true, null);
  setAxiosToken();
  try {
    const res = await axios.get<VisitReportInterface[]>(
      `${API_URL}/school_assets_request/visit_report`
    );
    callback(false, { type: "SUCCESS", msg: "", data: res.data });
  } catch (error: any) {
    callback(false, { data: [], msg: errorToText(error), type: "ERROR" });
    console.log("err: ", { ...error });
  }
};

export const FC_ConfirmAssetRequest = async (
  data: AssetsRequestDetails,
  callback: (
    loading: boolean,
    res: {
      type: "SUCCESS" | "ERROR";
      msg: string;
      data: AssetRequestInterface[];
    } | null
  ) => void
) => {
  callback(true, null);
  setAxiosToken();
  try {
    const res = await axios.post<AssetRequestInterface[]>(
      `${API_URL}/school_assets_request/confirm_school_request`,
      data
    );
    callback(false, { type: "SUCCESS", msg: "", data: res.data });
  } catch (error: any) {
    callback(false, { data: [], msg: errorToText(error), type: "ERROR" });
    console.log("err: ", { ...error });
  }
};
