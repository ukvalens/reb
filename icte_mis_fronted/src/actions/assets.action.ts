import axios from "axios";
import { setAxiosToken } from "../utils/AxiosToken";
import { API_URL } from "../utils/api";
import { errorToText } from "../utils/functions";
import { SupplierAssetReceivedStatus } from "./suppliers.actions";

export interface AssetInterface {
  assets_categories_id: string;
  assets_categories_name: string;
  assets_sub_categories_id: string;
  assets_sub_categories_name: string;
  brand_id: string;
  brand_name: string;
  id: string;
  name: string;
  serial_number: string;
  specification: any;
  batch_details_id: string | null;
  condition: AssetConditionEnum;
  confirm_status: SupplierAssetReceivedStatus;
  create_at: string;
  created_by: string;
  currency: string;
  delivery_date: string;
  price: string;
  short_description: string;
  status: string;
  supplied_assets_id: string;
  supplier_id: string;
  supplier_name: string;
  updated_at: string;
  updated_by: null;
  users: null;
  school_code: string;
  assets_tag: string;
}

export interface UploadedAssetsInterface {
  assets_id: string;
  name: string;
  serial_number: string;
  assets_tag: string;
  level_code: string;
  school_code: string;
  batch_details_id: string | null;
  brand_id: string;
  assets_categories_id: string;
  assets_sub_categories_id: string;
  specification: any;
  created_by: string;
  create_at: string;
  updated_by: string | null;
  updated_at: string;
  status: string;
  asset_is_scrap: string;
  asset_state: string;
  supplier_id: string | null;
  supplier_name: string;
  price: string;
  delivery_date: string;
  warrant_period: string;
  condition: AssetConditionEnum;
  distribution_date: string;
  users: AssetUserEnum;
  currency: string | null;
  school_name: string;
  school_level_name: assetLevelEnum;
  assets_categories_name: string;
  assets_sub_categories_name: string;
}

export interface UploadedAssetsResponseI {
  total_pages: number;
  current_page: number;
  assets: UploadedAssetsInterface[];
  total_assets: number;
}

export const FC_GetAssetsList = async (
  current_page: string,
  limit: string,
  callback: (
    loading: boolean,
    res: {
      type: "SUCCESS" | "ERROR";
      msg: string;
      data: {
        total_pages: string;
        current_page: string;
        total_assets: string;
        assets: AssetInterface[];
      };
    } | null
  ) => void
) => {
  callback(true, null);
  setAxiosToken();
  try {
    const res = await axios.get<{
      total_pages: string;
      current_page: string;
      total_assets: string;
      assets: AssetInterface[];
    }>(`${API_URL}/assets/${parseInt(current_page)}/${parseInt(limit)}`);
    callback(false, { type: "SUCCESS", msg: "", data: res.data });
  } catch (error: any) {
    callback(false, {
      data: {
        assets: [],
        current_page: current_page,
        total_assets: "0",
        total_pages: "0",
      },
      msg: errorToText(error),
      type: "ERROR",
    });
    console.log("err: ", { ...error });
  }
};

export interface CreateAssetsDataItemsInterface {
  name: string;
  brand_id: string;
  subcategory: string;
  supplier_id: string;
  assets_categories_id: string;
  assets_sub_categories_id: string;
  specification: any; //Object format
  asset_code: string | null;
  condition: AssetConditionEnum;
  level: assetLevelEnum | null;
  serial_number: string | null;
  users: AssetUserEnum | null;
  price: string;
  delivery_date: string;
  warrant_period: string;
  distribution_date: string | null;
  currency: string;
  batch_details_id: string | null;
  short_description: string;
}

export interface CreateAssetsDataInterface {
  assets: CreateAssetsDataItemsInterface[];
}

export const FC_CreateAssets = async (
  idDonor: boolean,
  isSupplier: boolean,
  data: CreateAssetsDataInterface,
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
    const res = await axios.post(
      `${API_URL}/${
        isSupplier === true || idDonor === true // For donors and suppliers
          ? "supplier_donor/add_assets"
          : "assets" //Normal Upload
      }`,
      data
    );
    console.log({ assets_list: res.data });
    callback(false, { type: "SUCCESS", msg: "Assets Uploaded Successfully!" });
  } catch (error: any) {
    callback(false, { msg: errorToText(error), type: "ERROR" });
    console.log("err: ", { ...error });
  }
};

export interface DataMigrationDataInterface {
  name: string;
  serial_number: string;
  assets_tag: string;
  level_code: string;
  school_code: string;
  brand_id: string;
  assets_categories_id: string;
  assets_sub_categories_id: string;
  specification: any;
  price: string;
  delivery_date: string;
  warrant_period: string;
  condition: string;
  distribution_date: string;
  users: string;
  currency: string; // To be defined later
  supplier_name: string;
}

export const FC_UploadAssetsMigration = async (
  data: DataMigrationDataInterface[],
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
    const res = await axios.post(`${API_URL}/migration`, {
      assets: data,
    });
    console.log({ assets_list: res.data });
    callback(false, {
      type: "SUCCESS",
      msg: "Assets Migration Completed Successfully! Navigate school to view its assets",
    });
  } catch (error: any) {
    callback(false, { msg: errorToText(error), type: "ERROR" });
    console.log("err: ", { ...error });
  }
};

export const FC_GetUploadedAssetsMigration = async (
  school_code: string,
  page: number,
  callback: (
    loading: boolean,
    res: {
      type: "SUCCESS" | "ERROR";
      msg: string;
      data: UploadedAssetsResponseI | null;
    } | null
  ) => void
) => {
  callback(true, null);
  setAxiosToken();
  try {
    const res = await axios.get(`${API_URL}/migration/${school_code}/${page}`);
    callback(false, {
      type: "SUCCESS",
      msg: "Assets Migration Completed Successfully! Navigate school to view its assets",
      data: res.data,
    });
  } catch (error: any) {
    callback(false, { msg: errorToText(error), type: "ERROR", data: null });
    console.log("err: ", { ...error });
  }
};

export const FC_GetSchoolAssets = async (
  school_code: string,
  callback: (
    loading: boolean,
    res: {
      type: "SUCCESS" | "ERROR";
      msg: string;
      data: AssetInterface[];
    } | null
  ) => void
) => {
  callback(true, null);
  setAxiosToken();
  try {
    const res = await axios.get<AssetInterface[]>(
      `${API_URL}/assets/school/${school_code}`
    );
    callback(false, {
      type: "SUCCESS",
      msg: "",
      data: res.data,
    });
  } catch (error: any) {
    callback(false, { msg: errorToText(error), type: "ERROR", data: [] });
    console.log("err: ", { ...error });
  }
};

export enum AssetConditionEnum {
  GOOD = "GOOD",
  OBSOLETE = "OBSOLETE",
  BAD = "BAD",
}

export enum AssetUserEnum {
  SCHOOL = "SCHOOL",
  TEACHER = "TEACHER",
  STUDENT = "STUDENT",
  STAFF = "STAFF",
  HEAD_TEACHER = "HEAD_TEACHER",
}

export enum assetLevelEnum {
  PRE_PRIMARY = "PRE_PRIMARY",
  PRIMARY = "PRIMARY",
  SECONDARY = "SECONDARY",
}

export const DataMigrationSchoolLevels: assetLevelEnum[] = [
  assetLevelEnum.PRE_PRIMARY,
  assetLevelEnum.PRIMARY,
  assetLevelEnum.SECONDARY,
];

export const DataMigrationUsers: AssetUserEnum[] = [
  AssetUserEnum.SCHOOL,
  AssetUserEnum.STAFF,
  AssetUserEnum.HEAD_TEACHER,
  AssetUserEnum.STUDENT,
  AssetUserEnum.TEACHER,
];

export const DataMigrationConditions: AssetConditionEnum[] = [
  AssetConditionEnum.GOOD,
  AssetConditionEnum.OBSOLETE,
  AssetConditionEnum.BAD,
];

export interface SupplierInterface {
  supplier_id: string;
  name: string;
  institution: string | null;
  description: string | null;
  type: "SUPPLIER" | "DONOR";
}

export const FC_GetSupplierDonorAssetsList = async (
  current_page: number,
  data: {
    start_date: string; // format Y-m-d
    end_date: string;
    supplier_id: string | null;
    status: SupplierAssetReceivedStatus; // PENDING, APPROVED or REJECTED
    page: number;
  },
  callback: (
    loading: boolean,
    res: {
      type: "SUCCESS" | "ERROR";
      msg: string;
      data: {
        total_pages: string;
        current_page: string;
        total_assets: string;
        assets: AssetInterface[];
      } | null;
    } | null
  ) => void
) => {
  callback(true, null);
  setAxiosToken();
  try {
    console.log({ current_page: current_page });
    const res = await axios.post<{
      total_pages: string;
      current_page: string;
      total_assets: string;
      assets: AssetInterface[];
    }>(`${API_URL}/supplier_donor/get_supplier_assets`, data);
    console.log({ supplier_donor_assets_list: res.data });
    callback(false, { type: "SUCCESS", msg: "", data: res.data });
  } catch (error: any) {
    callback(false, { data: null, msg: errorToText(error), type: "ERROR" });
    console.log("err: ", { ...error });
  }
};

export const FC_GetSupplierDonorPendingAssets = async (
  data: {
    supplier_id: string;
    date: string;
  },
  callback: (
    loading: boolean,
    res: {
      type: "SUCCESS" | "ERROR";
      msg: string;
      data: AssetInterface[];
    } | null
  ) => void
) => {
  callback(true, null);
  setAxiosToken();
  try {
    const res = await axios.post<AssetInterface[]>(
      `${API_URL}/supplier_donor/pending_supplied_asset`,
      data
    );
    console.log({ supplier_donor_assets_list: res.data });
    callback(false, { type: "SUCCESS", msg: "", data: res.data });
  } catch (error: any) {
    callback(false, { data: [], msg: errorToText(error), type: "ERROR" });
    console.log("err: ", { ...error });
  }
};

export const FC_GetSchoolBatchDistributedAssets = async (
  batch_id: string,
  data: {
    school_code: string;
    status: "NOT RECEIVED" | "RECEIVED"; //'RECEIVED', 'NOT RECEIVED'
  },
  callback: (
    loading: boolean,
    res: {
      type: "SUCCESS" | "ERROR";
      msg: string;
      data: AssetInterface[];
    } | null
  ) => void
) => {
  callback(true, null);
  setAxiosToken();
  try {
    const res = await axios.post<AssetInterface[]>(
      `${API_URL}/batchdistribution/assets_distributed_on_school/${batch_id}`,
      data
    );
    console.log({ school_assets_list: res.data });
    callback(false, { type: "SUCCESS", msg: "", data: res.data });
  } catch (error: any) {
    callback(false, { data: [], msg: errorToText(error), type: "ERROR" });
    console.log("err: ", { ...error });
  }
};

export interface SchoolAssetCountInterface {
  assets_categories_id: number;
  assets_categories_name: string;
  school_code: string;
  school_name: string;
  count: number;
}

export const FC_GetAllSchoolAssetCount = async (
  callback: (
    loading: boolean,
    res: {
      type: "SUCCESS" | "ERROR";
      msg: string;
      data: SchoolAssetCountInterface[];
    } | null
  ) => void
) => {
  callback(true, null);
  setAxiosToken();
  try {
    const res = await axios.get<SchoolAssetCountInterface[]>(
      `${API_URL}/assets/assets_school_category_count`,
    );

    callback(false, { type: "SUCCESS", msg: "", data: res.data });
  } catch (error: any) {
    callback(false, { data: [], msg: errorToText(error), type: "ERROR" });
    console.log("err: ", { ...error });
  }
};
