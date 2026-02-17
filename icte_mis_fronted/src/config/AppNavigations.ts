import { IconType } from "react-icons";
import {
  MdList,
  MdOutlineConnectedTv,
  MdOutlineDashboard,
  MdSchool,
} from "react-icons/md";
import { CiSquareQuestion } from "react-icons/ci";
import { UserAccessList } from "./userAccess";
import { FaChalkboardTeacher } from "react-icons/fa";
import { GiTeacher } from "react-icons/gi";
import { FiSettings } from "react-icons/fi";
import { BiGroup } from "react-icons/bi";
import { IoPricetagsOutline } from "react-icons/io5";
import { BsDatabase } from "react-icons/bs";

export enum MENU_TYPE {
  NONE = "NONE",
  ASSET = "ASSET",
  REQUESTS = "REQUEST",
  CONNECTIVITY = "CONNECTIVITY",
  TRAINING = "TRAINING",
  SUPPORT = "SUPPORT",
  PROFILE = "PROFILE",
  ACTIVITIES = "ACTIVITIES",
  REPORTS = "REPORTS",
  SETTINGS = "SETTINGS",
}

export interface NavigationInterface {
  title: string;
  url: string;
}

export interface SideNavigationSubmenuInterface {
  title: string;
  url: string;
  label: string;
  access: UserAccessList | "all";
}

export interface SideNavigationInterface {
  title: string;
  url: string;
  icon: IconType;
  label: string;
  menu_type: MENU_TYPE;
  access: UserAccessList | "all";
  subMenus: SideNavigationSubmenuInterface[];
}

/**
 * @description Appear allways
 * @done_by Emmy
 */
export const PUBLIC: NavigationInterface[] = [
  {
    title: "Login",
    url: "/login",
  },
];

/**
 * @description Appear once the user is not logged in
 * @done_by Emmy
 */
export const NON_AUTHENTICATED_MENUS: NavigationInterface[] = [
  {
    title: "About",
    url: "/about",
  },
  {
    title: "Login",
    url: "/login",
  },
];

/**
 * @description Appear once the user is logged in
 * @done_by Emmy
 */
export const AUTHENTICATED_MENUS: SideNavigationInterface[] = [
  {
    icon: MdOutlineDashboard,
    title: "Dashboard",
    label: "Dashboard",
    url: "/dashboard",
    menu_type: MENU_TYPE.NONE,
    access: "all",
    subMenus: [],
  },
  {
    icon: MdSchool,
    title: "School Profile",
    label: "School Profile",
    url: "/school-profile",
    menu_type: MENU_TYPE.NONE,
    access: UserAccessList.VIEW_SCHOOL_PROFILE,
    subMenus: [],
  },
  {
    icon: MdList,
    title: "Assets",
    label: "Assets",
    url: "/suppliers-donors-assets",
    menu_type: MENU_TYPE.ASSET,
    access: UserAccessList.VIEW_ASSET_LIST,
    subMenus: [
      {
        title: "Distribution Dashboard",
        label: "Distribution Dashboard",
        url: "/distribution-dashboard",
        access: UserAccessList.VIEW_ASSET_LIST,
      },
      {
        title: "REB Assets",
        label: "REB Assets",
        url: "/assets-list",
        access: UserAccessList.VIEW_ASSET_LIST,
      },
      {
        title: "Suppliers Assets",
        label: "Suppliers Assets",
        url: "/suppliers-donors-assets",
        access: UserAccessList.VIEW_SUPPLIERS_DONORS_LIST,
      },
      {
        title: "Assets settings",
        label: "Assets settings",
        url: "/Assets-settings",
        access: UserAccessList.ASSETS_SETTINGS,
      },
    ],
  },
  {
    icon: CiSquareQuestion,
    title: "Asset Requests",
    label: "Asset Requests",
    url: "/requests",
    menu_type: MENU_TYPE.ASSET,
    access: UserAccessList.VIEW_ASSET_REQUESTS,
    subMenus: [
      {
        title: "Submit Request",
        label: "Submit Request",
        url: "/create-asset-request",
        access: UserAccessList.CREATE_ASSET_REQUEST,
      },
      {
        title: "View Requests",
        label: "View Requests",
        url: "/requests",
        access: UserAccessList.VIEW_ASSET_REQUESTS,
      },
      // {
      //   title: "Assets Requests",
      //   label: "Assets Requests",
      //   url: "/assets-requests",
      //   access: UserAccessList.VIEW_ASSET_REQUESTS,
      // },
      {
        title: "School Visits",
        label: "School Visits",
        url: "/schools-visits",
        access: UserAccessList.VIEW_SCHOOL_VISITS,
      },
      {
        title: "Receive Pending Assets",
        label: "Receive Pending Assets",
        url: "/school-receive-assets",
        access: UserAccessList.SCHOOL_RECEIVE_ASSETS,
      },
    ],
  },
  {
    icon: IoPricetagsOutline,
    title: "Assets Engraving",
    label: "Assets Engraving",
    url: "/assets-engraving",
    menu_type: MENU_TYPE.ASSET,
    access: UserAccessList.ASSETS_ENGRAVING,
    subMenus: [],
  },
  {
    icon: BsDatabase,
    title: "Data Migration",
    label: "Data Migration",
    url: "/data-migration",
    menu_type: MENU_TYPE.ASSET,
    access: UserAccessList.DATA_MIGRATION,
    subMenus: [],
  },
  {
    icon: MdOutlineConnectedTv,
    title: "Connectivity",
    label: "Connectivity",
    url: "/networks",
    menu_type: MENU_TYPE.CONNECTIVITY,
    access: UserAccessList.VIEW_ASSET_LIST,
    subMenus: [],
  },
  {
    icon: FaChalkboardTeacher,
    title: "Training Offers",
    label: "Training Offers",
    url: "/training-offers",
    menu_type: MENU_TYPE.TRAINING,
    access: UserAccessList.TRAINING_OFFERS,
    subMenus: [
      {
        title: "Training Offers",
        label: "Training Offers",
        url: "/training-offers",
        access: UserAccessList.TRAINING_OFFERS,
      },
    ],
  },
  {
    icon: FaChalkboardTeacher,
    title: "Trainings",
    label: "Trainings",
    url: "/trainings-list",
    menu_type: MENU_TYPE.TRAINING,
    access: UserAccessList.REB_VIEW_TRAININGS_LIST,
    subMenus: [
      {
        title: "My Trainings",
        label: "My Trainings",
        url: "/trainings-list",
        access: UserAccessList.REB_VIEW_TRAININGS_LIST,
      },
      {
        title: "Training Centers",
        label: "Training Centers",
        url: "/training-centers",
        access: UserAccessList.CREATE_TRAINING,
      },
      {
        title: "Users Validation",
        label: "Users Validation",
        url: "/teachers-list",
        access: UserAccessList.REB_VIEW_TRAININGS_LIST,
      },
    ],
  },
  {
    icon: GiTeacher,
    title: "Trainings Providers",
    label: "Trainings Providers",
    url: "/training-providers",
    menu_type: MENU_TYPE.TRAINING,
    access: UserAccessList.VIEW_TRAINING_PROVIDERS,
    subMenus: [
      {
        title: "Trainining Providers",
        label: "Trainining Providers",
        url: "/training-providers",
        access: UserAccessList.VIEW_TRAINING_PROVIDERS,
      },
      {
        title: "Create Training Provider",
        label: "Create Training Provider",
        url: "/create-training-providers",
        access: UserAccessList.VIEW_TRAINING_PROVIDERS,
      },
    ],
  },
  {
    icon: FiSettings,
    title: "Settings",
    label: "Settings",
    url: "/settings",
    menu_type: MENU_TYPE.PROFILE,
    access: UserAccessList.VIEW_SYSTEM_USERS_LIST,
    subMenus: [],
  },
  {
    icon: BiGroup,
    title: "User Management",
    label: "User Management",
    url: "/users-list",
    menu_type: MENU_TYPE.PROFILE,
    access: UserAccessList.VIEW_SYSTEM_USERS_LIST,
    subMenus: [],
  },
  {
    icon: MdList,
    title: "Assets",
    label: "Assets",
    url: "/supplier-assets",
    menu_type: MENU_TYPE.ASSET,
    access: UserAccessList.VIEW_SUPPLIER_ASSETS,
    subMenus: [
      {
        title: "Upload Assets",
        label: "Upload Assets",
        url: "/upload-supplier-assets",
        access: UserAccessList.UPLOAD_SUPPLIER_ASSETS,
      },
      {
        title: "Upload Donations",
        label: "Upload Donations",
        url: "/donations",
        access: UserAccessList.DONATE_ASSETS,
      },
      {
        title: "View Assets",
        label: "View Assets",
        url: "/supplier-assets",
        access: UserAccessList.VIEW_SUPPLIER_ASSETS,
      },
    ],
  },
];

export const menus_categories = (): { key: MENU_TYPE; title: string }[] => {
  const response: { key: MENU_TYPE; title: string }[] = [];
  for (const menu in MENU_TYPE) {
    response.push({
      key: menu as MENU_TYPE,
      title: menu === MENU_TYPE.PROFILE ? "Others" : "",
    });
  }
  return response.filter((element) =>
    response.find((itm) => itm.key === element.key)
  );
};
