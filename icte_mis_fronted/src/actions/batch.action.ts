import { setAxiosToken } from "../utils/AxiosToken";
import axios from "axios";
import { API_URL } from "../utils/api";
import { BatchDefinitionInterface } from "../containers/Assets/DistributionDashboard";
import { BatchAssetsInterface } from "../containers/Assets/UploadDefAssets";
import { AssetUserEnum } from "./assets.action";

export enum BatchStatus {
  draft = "draft",
  pending = "pending",
  approved = "approved",
  rejected = "rejected",
  distribution = "distribution",
  completed = "completed",
}


export interface BatchInterface {
  id: string;
  title: string;
  batch_details: BatchDefinitionInterface[];
  batch_status: BatchStatus;
  created_by: string;
  created_at: string;
  updated_by: string | null;
  updated_at: string;
  status: string;
  total_limit: number;
  total_distributed: number;
  remaining: number;
}

export interface SchoolsInterface {
  current_assets?: number;
  request_id?: string;
  requested_assets?: number;
  assets_school_distribution_id: string;
  batch_id: string;
  level_code: string;
  school_code: string;
  batch_details_id: string;
  assets_number_limit: number;
  created_by?: string;
  created_at?: string;
  updated_by?: string | null;
  updated_at?: string;
  status?: string;
  level_name?: string;
  school_name: string;
  school_id?: string;
  school_category: string;
  total_distributed: number;
  assets_booked?: boolean;
}

export interface AddBatchDefinitonInterface {
  id?: string;
  batch_id: string;
  assets_categories_id: string;
  assets_number_limit: number;
  assets_sub_categories_id: string;
  brand_id: string;
  specification: any;
}

export interface RemainingAssetsInterface {
  assets_categories_id: string;
  assets_sub_categories_id: string;
  brand_id: string;
}

export interface RemainingAssetsResInterface {
  booked: number;
  available: number;
  assigned: number;
}

export interface SchoolDataInterface {
  school_code: string;
  level_code: string;
  assets_categories_id: string;
  assets_sub_categories_id: string;
  brand_id: string;
}

interface GetSchoolDataInterface {
  schools: SchoolDataInterface[];
}

export interface SchoolAssetsInterface {
  batch_id: string;
  level_code: string;
  school_code: string;
  batch_details_id: string;
  assets_number_limit: number;
}

export interface DistributeAssetInterface {
  school_distribution: SchoolAssetsInterface[];
}

export interface UpdateBatchStatus {
  title: string;
  batch_status: BatchStatus;
  status: number;
}

export const FC_GetRemainingAssets = async (
  data: RemainingAssetsInterface,
  callBack: (
    loading: boolean,
    res: {
      data: RemainingAssetsResInterface | null;
      msg: string;
      type: "SUCCESS" | "ERROR";
    } | null
  ) => void
) => {
  callBack(true, null);
  setAxiosToken();

  try {
    const res = await axios.post(`${API_URL}/batchdistribution/assets`, {
      assets_categories_id: data.assets_categories_id,
      assets_sub_categories_id: data.assets_sub_categories_id,
      brand_id: data.brand_id,
    });
    callBack(false, {
      data: res.data,
      msg: `Success ${res.data}`,
      type: "SUCCESS",
    });
  } catch (error: any) {
    callBack(false, {
      data: null,
      msg: error.message,
      type: "ERROR",
    });
  }
};

export const FC_GetAllBatches = async (
  callBack: (
    loading: boolean,
    res: {
      data: BatchInterface[];
      msg: string;
      type: "SUCCESS" | "ERROR";
    } | null
  ) => void
) => {
  callBack(true, null);
  setAxiosToken();

  try {
    const res = await axios.get(
      `${API_URL}/batchdistribution/remaining_assets`
    );
    callBack(false, {
      data: res.data,
      msg: `Success ${res.data}`,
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

export const FC_GetAllSchools = async (
  callBack: (
    loading: boolean,
    res: {
      data: SchoolsInterface[];
      msg: string;
      type: "SUCCESS" | "ERROR";
    } | null
  ) => void
) => {
  callBack(true, null);
  setAxiosToken();

  try {
    const res = await axios.get(`${API_URL}/locations/schools`);
    callBack(false, {
      data: res.data,
      msg: `Success ${res.data}`,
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

export const FC_CheckStock = async (
  batch_id: string,
  assets_categories_id: string,
  callBack: (
    loading: boolean,
    res: {
      data: SchoolsInterface[];
      msg: string;
      type: "SUCCESS" | "ERROR";
    } | null
  ) => void
) => {
  callBack(true, null);
  setAxiosToken();

  try {
    const res = await axios.get(`${API_URL}/locations/schools`);
    callBack(false, {
      data: res.data,
      msg: `Success ${res.data}`,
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

export const FC_CreateBatch = async (
  title: string,
  callBack: (
    loading: boolean,
    res: {
      data: BatchInterface | null;
      msg: string;
      type: "SUCCESS" | "ERROR";
    } | null
  ) => void
) => {
  callBack(true, null);
  setAxiosToken();

  try {
    const res = await axios.post(`${API_URL}/batchdistribution`, {
      title: title,
      batch_details: [],
    });
    callBack(false, {
      data: res.data,
      msg: `Success ${res.data}`,
      type: "SUCCESS",
    });
  } catch (error: any) {
    callBack(false, {
      data: null,
      msg: error.message,
      type: "ERROR",
    });
  }
};

export const FC_AddBatchDefinition = async (
  data: AddBatchDefinitonInterface,
  callBack: (
    loading: boolean,
    res: {
      data: AddBatchDefinitonInterface | null;
      msg: string;
      type: "SUCCESS" | "ERROR";
    } | null
  ) => void
) => {
  callBack(true, null);
  setAxiosToken();

  try {
    const res = await axios.post(
      `${API_URL}/batchdistribution/adddefinition/${data.batch_id}`,
      {
        assets_categories_id: data.assets_categories_id,
        assets_number_limit: data.assets_number_limit,
        assets_sub_categories_id: data.assets_sub_categories_id,
        brand_id: data.brand_id,
        specification: data.specification,
      }
    );
    callBack(false, {
      data: res.data,
      msg: `Success ${res.data}`,
      type: "SUCCESS",
    });
  } catch (error: any) {
    callBack(false, {
      data: null,
      msg: error.message,
      type: "ERROR",
    });
  }
};

export const FC_EditBatchDefinition = async (
  data: AddBatchDefinitonInterface,
  callBack: (
    loading: boolean,
    res: {
      data: AddBatchDefinitonInterface | null;
      msg: string;
      type: "SUCCESS" | "ERROR";
    } | null
  ) => void
) => {
  callBack(true, null);
  setAxiosToken();

  try {
    const res = await axios.put(
      `${API_URL}/batchdistribution/updatedefinition/${data.id}`,
      {
        batch_id: data.batch_id,
        assets_categories_id: data.assets_categories_id,
        assets_number_limit: data.assets_number_limit,
        assets_sub_categories_id: data.assets_sub_categories_id,
        brand_id: data.brand_id,
        specification: data.specification,
      }
    );
    callBack(false, {
      data: res.data,
      msg: `Success ${res.data}`,
      type: "SUCCESS",
    });
  } catch (error: any) {
    callBack(false, {
      data: null,
      msg: error.message,
      type: "ERROR",
    });
  }
};

export const FC_GetCurrentSchoolAssets = async (
  schools: GetSchoolDataInterface,
  // data: SchoolDataInterface[],
  callBack: (
    loading: boolean,
    res: {
      data: { school_code: string; school_current_assets: number }[] | null;
      msg: string;
      type: "SUCCESS" | "ERROR";
    } | null
  ) => void
) => {
  callBack(true, null);
  setAxiosToken();

  try {
    const res = await axios.post(`${API_URL}/assets/schoolassets`, schools);

    const extractedData = res.data.map((item: any) => ({
      school_code: item.school_code,
      school_current_assets: item.school_current_assets,
    }));

    callBack(false, {
      data: extractedData,
      msg: `Success ${res.data}`,
      type: "SUCCESS",
    });
  } catch (error: any) {
    callBack(false, {
      data: null,
      msg: error.message,
      type: "ERROR",
    });
  }
};

export const FC_DistributeAssets = async (
  data: DistributeAssetInterface,
  callBack: (
    loading: boolean,
    res: {
      data: { school_code: string; school_current_assets: number }[] | null;
      msg: string;
      type: "SUCCESS" | "ERROR";
    } | null
  ) => void
) => {
  callBack(true, null);
  setAxiosToken();

  try {
    const res = await axios.post(`${API_URL}/batchdistribution/school`, data);

    callBack(false, {
      data: res.data,
      msg: `Success ${res.data}`,
      type: "SUCCESS",
    });
  } catch (error: any) {
    callBack(false, {
      data: null,
      msg: error.message,
      type: "ERROR",
    });
  }
};

export const FC_UpdateBatchStatus = async (
  batch_id: string,
  data: UpdateBatchStatus,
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
    const res = await axios.put(
      `${API_URL}/batchdistribution/${batch_id}`,
      data
    );

    callBack(false, {
      msg: `Success ${res.data}`,
      type: "SUCCESS",
    });
  } catch (error: any) {
    callBack(false, {
      msg: error.message,
      type: "ERROR",
    });
  }
};

export const FC_GetBatchSchools = async (
  batch_id: string,
  callBack: (
    loading: boolean,
    res: {
      data: SchoolsInterface[];
      msg: string;
      type: "SUCCESS" | "ERROR";
    } | null
  ) => void
) => {
  callBack(true, null);
  setAxiosToken();

  try {
    const res = await axios.get<SchoolsInterface[]>(
      `${API_URL}/batchdistribution/school/${batch_id}`
    );
    const schools: SchoolsInterface[] = res.data.map((school) => ({
      ...school,
      school_id: school.school_code,
    }));

    callBack(false, {
      data: schools,
      msg: `Success ${res.data}`,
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

export type AssetSpecification = { [key: string]: string };

export interface SchoolAssetItemInterface {
  assets_id: string;
  name: string;
  serial_number: string;
  assets_tag: string;
  level_code: string;
  school_code: string;
  brand_id: string;
  assets_categories_id: string;
  assets_sub_categories_id: string;
  specification: AssetSpecification[];
  created_by: string;
  create_at: string;
  updated_by: string;
  updated_at: string;
  status: string;
  asset_is_scrap: string;
  asset_state: string;
  school_level_name: string;
  assets_categories_name: string;
}

export const FC_GetSchoolAssetsByCategory = async (
  data: {
    category_id: string;
    school_code: string;
  },
  callBack: (
    loading: boolean,
    res: {
      data: SchoolAssetItemInterface[];
      msg: string;
      type: "SUCCESS" | "ERROR";
    } | null
  ) => void
) => {
  callBack(true, null);
  setAxiosToken();

  try {
    const res = await axios.post<SchoolAssetItemInterface[]>(
      `${API_URL}/batchdistribution/school_current_assets`,
      data
    );

    callBack(false, {
      data: res.data,
      msg: ``,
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

export interface EngravingCodeInterface {
  engraving_code: string;
}

export const FC_GenerateEngravingCode = async (
  data: {
    assets_categories_id: string;
    assets_sub_categories_id: string;
    school_code: string;
  },
  callBack: (
    loading: boolean,
    res: {
      data: EngravingCodeInterface | null;
      msg: string;
      type: "SUCCESS" | "ERROR";
    } | null
  ) => void
) => {
  callBack(true, null);
  setAxiosToken();

  try {
    const res = await axios.post<EngravingCodeInterface | null>(
      `${API_URL}/batchdistribution/generate_engraving_code`,
      data
    );

    callBack(false, {
      data: res.data,
      msg: `E`,
      type: "SUCCESS",
    });
  } catch (error: any) {
    callBack(false, {
      data: null,
      msg: error.message,
      type: "ERROR",
    });
  }
};

export const FC_AssignToSchoolEngravingCode = async (
  data: {
    assets_id: string;
    assets_tag: string;
    level_code: string;
    school_code: string;
    batch_details_id: string;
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
    await axios.post(`${API_URL}/batchdistribution/school_assign_asset`, data);

    callBack(false, {
      msg: `Assigned Successfully`,
      type: "SUCCESS",
    });
  } catch (error: any) {
    callBack(false, {
      msg: error.message,
      type: "ERROR",
    });
  }
};

export const FC_GetUnAssignedAssetsList = async (
  data: {
    assets_sub_categories_id: string;
    brand_id: string;
  },
  callBack: (
    loading: boolean,
    res: {
      msg: string;
      type: "SUCCESS" | "ERROR";
      data: SchoolAssetItemInterface[];
    } | null
  ) => void
) => {
  callBack(true, null);
  setAxiosToken();

  try {
    const res = await axios.post(
      `${API_URL}/assets/get_unassigned_assets`,
      data
    );

    callBack(false, {
      msg: ``,
      type: "SUCCESS",
      data: res.data,
    });
  } catch (error: any) {
    callBack(false, {
      msg: error.message,
      type: "ERROR",
      data: [],
    });
  }
};

export interface BatchCompletionSummaryInterface {}

export const FC_GetBatchCompletionSummary = async (
  data: {
    assets_categories_id: string;
    assets_sub_categories_id: string;
    brand_id: string;
  },
  callBack: (
    loading: boolean,
    res: {
      msg: string;
      type: "SUCCESS" | "ERROR";
      data: BatchCompletionSummaryInterface[];
    } | null
  ) => void
) => {
  callBack(true, null);
  setAxiosToken();

  try {
    const res = await axios.post<BatchCompletionSummaryInterface[]>(
      `${API_URL}/batchdistribution/remaining_assets`,
      data
    );

    callBack(false, {
      msg: ``,
      type: "SUCCESS",
      data: res.data,
    });
  } catch (error: any) {
    callBack(false, {
      msg: error.message,
      type: "ERROR",
      data: [],
    });
  }
};

export const FC_GenerateDeliveryNote = async (
  data: {
    batch_id: string;
    school_code: string;
    note: string;
  },
  callBack: (
    loading: boolean,
    res: {
      data: Blob | null;
      msg: string;
      type: "SUCCESS" | "ERROR";
    } | null
  ) => void
) => {
  callBack(true, null);
  setAxiosToken();

  try {
    const response = await axios.post(
      `${API_URL}/download_delivery_note`,
      data,
      {
        responseType: "blob",
      }
    );

    if (response.status === 200) {
      callBack(false, {
        data: response.data,
        msg: "Success",
        type: "SUCCESS",
      });
    } else {
      callBack(false, {
        data: null,
        msg: "Failed to generate document",
        type: "ERROR",
      });
    }
  } catch (error: any) {
    callBack(false, {
      data: null,
      msg: error.message,
      type: "ERROR",
    });
  }
};
export const FC_GenerateReport = async (
  data: { batch_id: string },
  callback: (
    loading: boolean,
    res: {
      data: Blob | null;
      msg: string;
      type: "SUCCESS" | "ERROR";
    } | null
  ) => void
) => {
  callback(true, null);
  setAxiosToken();

  try {
    const response = await axios.get(
      `${API_URL}/assets?action=batch_report&id=${data.batch_id}`,
      {
        responseType: 'blob' // This is crucial for PDF responses
      }
    );

    if (response.status === 200) {
      callback(false, {
        data: response.data,
        msg: "Report generated successfully",
        type: "SUCCESS"
      });
    } else {
      // For non-200 status, try to get error message without reading the blob
      let errorMsg = `Server returned status ${response.status}`;
      try {
        // Clone the response and try to read as text
        const text = await response.data.text();
        const json = JSON.parse(text);
        errorMsg = json.msg || errorMsg;
      } catch (e) {
        // If parsing fails, use default message
      }
      callback(false, {
        data: null,
        msg: errorMsg,
        type: "ERROR"
      });
    }
  } catch (error: any) {
    let errorMsg = "Failed to generate report";
    if (error.response) {
      // The request was made and the server responded with a status code
      if (error.response.data instanceof Blob) {
        // If it's a blob, try to read it as text for error message
        errorMsg = await error.response.data.text();
        try {
          const json = JSON.parse(errorMsg);
          errorMsg = json.msg || errorMsg;
        } catch (e) {
          // If not JSON, use as-is
        }
      } else if (typeof error.response.data === 'object') {
        errorMsg = error.response.data.msg || errorMsg;
      }
    } else if (error.request) {
      // The request was made but no response was received
      errorMsg = "No response from server";
    } else {
      // Something happened in setting up the request
      errorMsg = error.message || errorMsg;
    }

    callback(false, {
      data: null,
      msg: errorMsg,
      type: "ERROR"
    });
  }
};
export const FC_GenerateEngravingReport = async (
  batch_id: string,
  callBack: (
    loading: boolean,
    res: {
      data: BatchAssetsInterface | null;
      msg: string;
      type: "SUCCESS" | "ERROR";
    } | null
  ) => void
) => {
  callBack(true, null);
  setAxiosToken();

  try {
    const response = await axios.get(
      `${API_URL}/batchdistribution/batch_assets/${batch_id}`
    );

    console.log(response.data[0]);
    callBack(false, {
      data: response.data[0],
      msg: "Success",
      type: "SUCCESS",
    });
  } catch (error: any) {
    callBack(false, {
      data: null,
      msg: error.message,
      type: "ERROR",
    });
  }
};

export interface servedInterface {
  assets_request_ids: string[];
  confirm_status: string;
}

export const FC_UpdateServedRequest = async (
  data: servedInterface,
  callBack: (
    loading: boolean,
    res: {
      data: any;
      msg: string;
      type: "SUCCESS" | "ERROR";
    } | null
  ) => void
) => {
  callBack(true, null);
  setAxiosToken();

  try {
    const res = await axios.post(
      `${API_URL}/school_assets_request/serve_request`,
      data
    );

    callBack(false, {
      data: res.data,
      msg: `Success ${res.data}`,
      type: "SUCCESS",
    });
  } catch (error: any) {
    callBack(false, {
      data: null,
      msg: error.message,
      type: "ERROR",
    });
  }
};

export interface SchoolBatchInterface {
  assets_school_distribution_id: string;
  batch_id: string;
  level_code: string;
  school_code: string;
  batch_details_id: string;
  assets_number_limit: string;
  created_by: string;
  created_at: string;
  updated_by: string | null;
  updated_at: string;
  status: string;
  Batch: {
    id: string;
    title: string;
    created_by: string;
    created_at: string;
    updated_by: string;
    updated_at: string;
    status: string;
    batch_status: BatchStatus;
  };
  Batch_details: {
    id: string;
    batch_id: string;
    assets_categories_id: string;
    assets_number_limit: string;
    assets_sub_categories_id: string;
    brand_id: string;
    specification: any;
    is_replacement: 0 | 1;
    users: AssetUserEnum;
    status: string;
    assets_categories_name: string;
    title: string;
    assets_sub_categories_name: string;
    brand_name: string;
  };
}

export const FC_GetSchoolBatches = async (
  school_code: string,
  callBack: (
    loading: boolean,
    res: {
      data: SchoolBatchInterface[];
      msg: string;
      type: "SUCCESS" | "ERROR";
    } | null
  ) => void
) => {
  callBack(true, null);
  setAxiosToken();

  try {
    const res = await axios.get(
      `${API_URL}/batchdistribution/batch_on_school/${school_code}`
    );
    callBack(false, {
      data: res.data,
      msg: `Success ${res.data}`,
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
export const FC_UpdateSchoolDistribution = async (
  data: SchoolsInterface,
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
    const res = await axios.put(
      `${API_URL}/assets?action=school_distribution&id=${data.assets_school_distribution_id}`,
      data
    );
    callBack(false, {
      msg: "School distribution updated successfully!",
      type: "SUCCESS",
    });
  } catch (error: any) {
    callBack(false, {
      msg: error.message,
      type: "ERROR",
    });
  }
};

export const FC_DeleteSchoolDistribution = async (
  distribution_id: string,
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
    const res = await axios.delete(
      `${API_URL}/assets?action=school_distribution&id=${distribution_id}`
    );
    
    // Handle both response formats for backward compatibility
    const responseData = res.data;
    const successMessage = responseData.message || responseData.msg || "School distribution deleted successfully";
    
    callBack(false, {
      msg: successMessage,
      type: "SUCCESS",
    });
  } catch (error: any) {
    let errorMsg = "Failed to delete school distribution";
    
    // Try to get the error message from different parts of the error response
    if (error.response) {
      errorMsg = error.response.data?.message || 
                error.response.data?.msg || 
                error.response.data?.error ||
                error.message;
    } else if (error.request) {
      errorMsg = "No response received from server";
    } else {
      errorMsg = error.message;
    }

    callBack(false, {
      msg: errorMsg,
      type: "ERROR",
    });
  }
};
