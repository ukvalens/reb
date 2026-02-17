import React, { useEffect, useState } from "react";
import SearchInput from "../../components/Fragments/SearchInput";
import {
  BrandInterface,
  CategoryInterface,
  FC_CreateBrand,
  FC_CreateCategory,
  FC_CreateSubCategory,
  FC_FindUserInfoById,
  FC_GetAllBrands,
  FC_GetAllCategories,
  FC_GetAllSubCategories,
  FC_UpdateBrand,
  FC_UpdateCategory,
  FC_UpdateSubCategory,
  NewCategoryInterface,
  SubCategoryInterface,
  UserInfoDataFoundInterface,
} from "../../actions";
import Modal, { ModalSize, Themes } from "../../components/Modal/Modal";
import BackButton from "../../components/Fragments/BackButton";
import { NoResultFound } from "../../components/Fragments/NoResultFound";
import { MdAdd, MdEdit, MdOutlineDisplaySettings } from "react-icons/md";
import { BsCheckCircle } from "react-icons/bs";
import { CreateAssetCategory } from "../../components/CreateAssetCategory/CreateAssetCategory";
import Alert, { AlertType } from "../../components/Alert/Alert";
import Loading from "../../components/Loading/Loading";
import {
  FC_GetAllSuppliers,
  SupplierInterface,
} from "../../actions/suppliers.actions";
import CreateSupplier from "../../components/Suppliers/CreateSupplier";
import { capitalizeFirstLetters } from "../../utils/functions";
import LoadingComponent from "../../components/Loading/LoadingComponent";

interface UpdateInterface {
  name: string;
  status: string;
  assets_categories_id?: string;
  sub_category_id?: string;
  brand_id?: string;
}

enum Selected {
  Category = "Category",
  SubCategory = "SubCategory",
  None = "",
}

enum Display {
  Category = "Category & Subcategories",
  Brands = "Brands",
  Suppliers = "Suppliers",
}

export const AssetSettings: React.FC = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [searchCategory, setSearchCategory] = useState<string>("");
  const [searchSubCategory, setSearchSubCategory] = useState<string>("");
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryInterface | null>(null);
  const [categories, setCategories] = useState<CategoryInterface[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<
    CategoryInterface[]
  >([]);
  const [subCategories, setSubCategories] = useState<SubCategoryInterface[]>(
    []
  );
  const [filteredSubCategories, setFilteredSubCategories] = useState<
    SubCategoryInterface[]
  >([]);
  const [newSubCategory, setNewSubCategory] = useState<string>("");
  const [updateModal, setUpdateModal] = useState<boolean>(false);
  const [selected, setSelected] = useState<Selected>(Selected.None);
  const [display, setDisplay] = useState<Display>(Display.Category);
  const [brands, setBrands] = useState<BrandInterface[]>([]);
  const [filteredBrands, setFilteredBrands] = useState<BrandInterface[]>([]);
  const [searchBrand, setSearchBrand] = useState<string>("");
  const [searchSuppliers, setSearchSuppliers] = useState<string>("");
  const [supplierUser, setSupplierUser] =
    useState<UserInfoDataFoundInterface | null>(null);
  const [selectedSupplier, setSelectedSupplier] =
    useState<SupplierInterface | null>(null);
  const [suppliers, setSuppliers] = useState<SupplierInterface[] | null>([]);
  const [createSupplierWindow, setCreateSupplierWindow] =
    useState<boolean>(false);
  const [newBrand, setNewBrand] = useState<string>("");
  const [formError, setFormError] = useState<any>("");
  const [updateCategory, setUpdateCategory] = useState<UpdateInterface>({
    name: "",
    status: "",
    assets_categories_id: "",
    sub_category_id: "",
    brand_id: "",
  });

  const [newCategory, setNewCategory] = useState<NewCategoryInterface>({
    name: "",
    attributes: [],
    status: "",
  });

  const [createCategoryWindow, setCreateCategoryWindow] =
    useState<boolean>(false);

  const getCategories = () => {
    FC_GetAllCategories((loading, res) => {
      setLoading(loading);
      if (res?.type === "SUCCESS") {
        setCategories(res.data);
        setFilteredCategories(res.data);
      }
    });
  };

  useEffect(() => {
    getCategories();
    selectedCategory !== null && getSubCategories(selectedCategory);
  }, [selectedCategory]);

  useEffect(() => {
    display === Display.Brands && getBrands();
    display === Display.Suppliers && getSuppliers();
  }, [display]);

  useEffect(() => {
    if (selectedSupplier !== null) {
      getUserInfo(selectedSupplier.user_id);
    }
  }, [selectedSupplier]);

  const getUserInfo = (user_id: string | null) => {
    if (user_id == null) return setSupplierUser(null);
    FC_FindUserInfoById(user_id, (loading, res) => {
      setLoading(loading);
      if (res?.type === "SUCCESS") {
        setSupplierUser(res?.data);
      } else {
        setSupplierUser(null);
      }
    });
  };

  const getSubCategories = (category: CategoryInterface) => {
    FC_GetAllSubCategories(category.assets_categories_id, (loading, res) => {
      setLoading(loading);
      if (res?.type === "SUCCESS") {
        setSubCategories(res.data);
        setFilteredSubCategories(res.data);
      } else {
        console.error("Error:", res);
      }
    });
  };

  const CreateCategory = (data: NewCategoryInterface) => {
    setNewCategory({ ...newCategory, attributes: [] });
    FC_CreateCategory(data, (loading, res) => {
      setLoading(loading);
      if (res?.type === "SUCCESS") {
        getCategories();
        setCreateCategoryWindow(false);
        setNewCategory({
          name: "",
          attributes: [],
          status: "",
        });
      } else {
        setFormError(res?.msg);
        console.error("Error:");
      }
    });
  };

  const CreateBrand = () => {
    if (!newBrand) return;
    FC_CreateBrand(newBrand, (loading, res) => {
      setLoading(loading);
      if (res?.type === "SUCCESS") {
        getBrands();
        setNewBrand("");
      } else {
        console.error("Error:");
      }
    });
  };

  const UpdateCategory = () => {
    if (!selectedCategory) return;
    const data = {
      name: updateCategory.name,
      status: updateCategory.status,
      id: selectedCategory.assets_categories_id,
    };
    FC_UpdateCategory(data, (loading, res) => {
      setLoading(loading);
      if (res?.type === "SUCCESS") {
        getCategories();
        setUpdateModal(false);
        setUpdateCategory({
          name: "",
          status: "",
        });
      } else {
        console.error("here Error:");
      }
    });
  };

  const UpdateBrand = () => {
    if (display !== Display.Brands || !updateCategory.brand_id) return;
    const data = {
      name: updateCategory.name,
      status: updateCategory.status,
      id: updateCategory.brand_id,
    };

    FC_UpdateBrand(data, (loading, res) => {
      setLoading(loading);
      if (res?.type === "SUCCESS") {
        getBrands();
        setUpdateModal(false);
        setUpdateCategory({
          name: "",
          status: "",
          brand_id: "",
        });
      } else {
        console.error("here Error:");
      }
    });
  };

  const UpdateSubCategory = () => {
    if (!selectedCategory || !updateCategory.sub_category_id) return;
    const data = {
      name: updateCategory.name,
      status: updateCategory.status,
      sub_categories_id: updateCategory.sub_category_id,
      assets_categories_id: ~~selectedCategory.assets_categories_id,
    };

    FC_UpdateSubCategory(data, (loading, res) => {
      setLoading(loading);
      if (res?.type === "SUCCESS") {
        getSubCategories(selectedCategory);
        setUpdateModal(false);
        setUpdateCategory({
          name: "",
          status: "",
          assets_categories_id: "",
          sub_category_id: "",
        });
      } else {
        console.error("here Error:");
      }
    });
  };

  const CreateSubCategory = () => {
    if (!newSubCategory || !selectedCategory) return;
    FC_CreateSubCategory(
      newSubCategory,
      selectedCategory.assets_categories_id + "",
      (loading, res) => {
        setLoading(loading);
        if (res?.type === "SUCCESS") {
          getSubCategories(selectedCategory);
          setNewSubCategory("");
        } else {
          console.error("Error:");
        }
      }
    );
  };

  const getBrands = () => {
    FC_GetAllBrands((loading, res) => {
      setLoading(loading);
      if (res?.type === "SUCCESS") {
        setBrands(res.data);
        setFilteredBrands(res.data);
      } else {
        console.error("Error:", res);
      }
    });
  };

  const getSuppliers = () => {
    FC_GetAllSuppliers((loading, res) => {
      setLoading(loading);
      if (res?.type === "SUCCESS") {
        setSuppliers(res.data);
      }
    });
  };

  const filteredSuppliers = () => {
    return suppliers?.filter((supply) =>
      supply.name.includes(searchSuppliers.trim().toLocaleLowerCase())
    );
  };

  const menu = [Display.Category, Display.Brands, Display.Suppliers];

  return (
    <div className="h-full w-full gap-0 pt-2 flex flex-col">
      <div className="flex flex-col justify-end w-full bg-white items-start gap-2 p-4 pb-0 align-middle rounded-t-md border-b">
        <div className="flex flex-row items-center gap-2">
          <div>
            <MdOutlineDisplaySettings className="text-3xl text-primary-700" />
          </div>
          <h2 className="text-xl font-bold">Asset settings</h2>
        </div>
        <ul className="flex flex-row gap-4">
          {menu.map((item, index) => (
            <li
              key={index}
              onClick={() => {
                setDisplay(item);
              }}
              className={`flex flex-row items-center gap-2 cursor-pointer text-xs text-gray-900 truncate
                            ${
                              display === item
                                ? "font-normal border-b-2 border-primary-700"
                                : "text-gray-500 font-light"
                            } px-6 pb-2`}
            >
              {item}
            </li>
          ))}
        </ul>
      </div>

      {formError !== "" && (
        <div className="py-2">
          <Alert
            alertType={AlertType.DANGER}
            title=""
            description={formError}
            close={() => setFormError("")}
          />
        </div>
      )}

      {display === Display.Category && (
        <div className="flex flex-row w-full h-5/6 bg-white items-center justify-between rounded-b-md">
          <div className="flex flex-col p-2 w-1/2 h-full gap-4 align-middle justify-center">
            <SearchInput
              searchData={searchCategory}
              onChange={(value: string) => {
                setSearchCategory(value);
                setFilteredCategories(
                  categories.filter((category) =>
                    category.assets_categories_name
                      .toLowerCase()
                      .includes(value.toLowerCase())
                  )
                );
              }}
              placeholder="Search category name"
            />
            <ul className="w-full h-full overflow-y-auto bg-white">
              {filteredCategories.length > 0 &&
                filteredCategories.map((category: any, index) => (
                  <li
                    key={category.assets_categories_id}
                    onClick={() => {
                      setSelectedCategory(category);
                      getSubCategories(category);
                    }}
                    className={`flex flex-row justify-between items-center p-2 pl-2 cursor-pointer text-sm border rounded-lg truncate ${
                      selectedCategory?.assets_categories_id ===
                      category.assets_categories_id
                        ? "bg-accent-200 text-accent-900 border-accent-500"
                        : "hover:bg-accent-200 hover:text-accent-900 cursor-pointer hover:border-accent-600"
                    } group mb-2`}
                  >
                    <div className="rounded-full flex items-center justify-center pr-2">
                      <div
                        className={`h-8 w-8 border ${
                          selectedCategory?.assets_categories_id ===
                          category.assets_categories_id
                            ? "bg-white border-accent-500"
                            : "border-white group-hover:border-accent-600 group-hover:bg-white bg-accent-200 text-accent-900"
                        } rounded-full flex items-center justify-center font-bold`}
                      >
                        {index + 1}
                      </div>
                    </div>
                    <h3 className="font-normal rounded-md flex-1 capitalize">
                      {category.assets_categories_name}
                    </h3>
                    <div
                      onClick={() => {
                        setUpdateModal(true);
                        setSelected(Selected.Category);
                        setUpdateCategory({
                          name: category.assets_categories_name,
                          status: category.status,
                        });
                      }}
                      className={`px-3 border group-hover:border-accent-500 py-1 rounded-full text-xs flex items-center justify-center gap-1 pl-2 group-hover:bg-white ${
                        selectedCategory?.assets_categories_id ===
                        category.assets_categories_id
                          ? "text-accent-900 border-accent-500 bg-white"
                          : "text-gray-500 border-white"
                      } hover:text-accent-900`}
                    >
                      <div>
                        <MdEdit />
                      </div>
                      <span>Update</span>
                    </div>
                  </li>
                ))}
              {filteredCategories.length === 0 && (
                <NoResultFound title="No category Found" />
              )}
            </ul>
            <form
              onSubmit={(e) => {
                e.preventDefault();
              }}
              className="flex justify-between align-middle w-full gap-1"
            >
              <button
                onClick={() => setCreateCategoryWindow(true)}
                className=" w-full h-10 bg-primary-700 rounded-md font-normal flex flex-row items-center justify-center gap-2 hover:bg-primary-800 text-white"
              >
                <div>
                  <MdAdd className="text-xl" />
                </div>
                <span>Add new category</span>
              </button>
            </form>
          </div>
          {selectedCategory && (
            <div className="flex flex-col w-1/2 h-full gap-2 align-middle justify-center bg-gray-50 border-l">
              <div className="w-full bg-white p-3">
                <div className="font-bold flex flex-row items-center gap-2 mb-2">
                  <div>
                    <BsCheckCircle className="text-lg text-primary-700" />
                  </div>
                  <span>
                    <span className="capitalize">
                      {" "}
                      {selectedCategory.assets_categories_name}
                    </span>{" "}
                    categories
                  </span>
                </div>
                <SearchInput
                  searchData={searchSubCategory}
                  onChange={(value: string) => {
                    setSearchSubCategory(value);
                    setFilteredSubCategories(
                      subCategories.filter((category) =>
                        category.name
                          .toLowerCase()
                          .includes(value.toLowerCase())
                      )
                    );
                  }}
                />
              </div>
              <div className="w-full h-full overflow-y-scroll px-2">
                {loading === true ? (
                  <Loading />
                ) : (
                  filteredSubCategories.length > 0 && (
                    <table className="text-xs text-left min-w-full bg-white">
                      <thead>
                        <tr>
                          <th className="border p-2 text-center">#</th>
                          <th className="border p-2">Name</th>
                          <th className="border p-2"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredSubCategories.map((category: any, index) => (
                          <tr key={index} className="group">
                            <td className="border p-2 w-1 text-center">
                              {index + 1}
                            </td>
                            <td className="border p-2 capitalize">
                              {category.name}
                            </td>
                            <td className="w-1 border p-0 px-1">
                              <div
                                onClick={() => {
                                  setUpdateModal(true);
                                  setSelected(Selected.SubCategory);
                                  setUpdateCategory({
                                    name: category.name,
                                    status: category.status,
                                    assets_categories_id:
                                      selectedCategory.assets_categories_id +
                                      "",
                                    sub_category_id: category.id,
                                  });
                                }}
                                className="px-2 py-1 rounded bg-accent-200 text-accent-900 group-hover:bg-primary-800 group-hover:text-white cursor-pointer flex flex-row items-center justify-center gap-1"
                              >
                                <div>
                                  <MdEdit />
                                </div>
                                <span>Update</span>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )
                )}

                {loading === false && filteredSubCategories.length === 0 && (
                  <NoResultFound title="No subcategory Found" description="" />
                )}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  CreateSubCategory();
                }}
                className="flex justify-between align-middle w-full gap-2 p-2"
              >
                <input
                  value={newSubCategory}
                  onChange={(e) => setNewSubCategory(e.target.value)}
                  className="w-4/5 h-10 rounded-md border border-primary-400 p-2 pl-3"
                  type="text"
                  placeholder="New subcategory name"
                />
                <button className="w-1/5 h-10 bg-primary-700 rounded-md font-normal text-white hover:bg-primary-800 flex flex-row items-center justify-center gap-2">
                  <div>
                    <MdAdd className="text-xl" />
                  </div>
                  <div>Add</div>
                </button>
              </form>
            </div>
          )}
        </div>
      )}
      {display === Display.Brands && (
        <div className="flex flex-row w-full h-5/6 bg-white items-center justify-between rounded-b-md">
          <div className="flex flex-col p-2 w-1/2 h-full gap-4 align-middle justify-center">
            <div className="w-full top-4 gap-4">
              <h3 className="text-lg font-medium">Brands</h3>
              <SearchInput
                searchData={searchBrand}
                onChange={(value: string) => {
                  setSearchBrand(value);
                  setFilteredBrands(
                    brands.filter((brand) =>
                      brand.name.toLowerCase().includes(value.toLowerCase())
                    )
                  );
                }}
              />
            </div>
            <ul className="w-full h-full overflow-y-scroll border rounded-md border-primary-400 ">
              {filteredBrands.length > 0 &&
                filteredBrands.map((brand: BrandInterface, index) => (
                  <li
                    key={brand.id}
                    className={`flex flex-row justify-between items-center p-1 cursor-pointer text-sm border-b truncate hover:text-primary-800`}
                  >
                    <div className="w-12 rounded-full flex items-center justify-center text-sm">
                      {index + 1}
                    </div>
                    <h3 className="text-sm font-normal rounded-md flex-1 capitalize">
                      {brand.name}
                    </h3>
                    <div
                      onClick={() => {
                        setUpdateModal(true);
                        setUpdateCategory({
                          name: brand.name,
                          status: brand.status ?? "Active",
                          brand_id: brand.id,
                        });
                      }}
                      className="px-3 pl-2 bg-accent-200 text-accent-900 rounded-full text-xs py-1 flex items-center justify-center gap-1 hover:bg-primary-800 hover:text-white"
                    >
                      <div>
                        <MdEdit />
                      </div>
                      <span>Update</span>
                    </div>
                  </li>
                ))}
              {filteredBrands.length === 0 && (
                <NoResultFound title="No Brand Found" />
              )}
            </ul>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                CreateBrand();
              }}
              className="flex justify-between align-middle w-full gap-4"
            >
              <input
                value={newBrand}
                onChange={(e) => setNewBrand(e.target.value)}
                className="w-4/5 h-10 rounded-md border border-primary-400 p-2 pl-3"
                type="text"
                placeholder="New Brand name"
              />
              <button className=" w-1/5 h-10 bg-primary-700 rounded-md font-bold hover:bg-primary-800 text-white">
                Add
              </button>
            </form>
          </div>
        </div>
      )}

      {display === Display.Suppliers && (
        <div className="flex flex-row w-full h-5/6 bg-white items-center justify-between rounded-b-md">
          <div className="flex flex-col p-2 w-1/2 h-full gap-4 align-middle justify-center">
            <div className="w-full top-4 gap-4">
              <SearchInput
                searchData={searchSuppliers}
                onChange={(value: string) => {
                  setSearchSuppliers(value);
                }}
              />
            </div>
            <ul className="w-full h-full overflow-y-auto rounded-md ">
              {suppliers &&
                filteredSuppliers()?.map(
                  (supplier: SupplierInterface, index) => (
                    <li
                      key={index}
                      onClick={() => {
                        setSelectedSupplier(supplier);
                      }}
                      className={`flex flex-row justify-between items-center p-2 pl-2 cursor-pointer text-sm border rounded-lg truncate ${
                        selectedSupplier?.id === supplier.id
                          ? "bg-accent-200 text-accent-900 border-accent-500"
                          : "hover:bg-accent-200 hover:text-accent-900 cursor-pointer hover:border-accent-600"
                      } group mb-2`}
                    >
                      <div className="rounded-full flex items-center justify-center pr-2">
                        <div
                          className={`h-8 w-8 border ${
                            selectedSupplier?.id === supplier.id
                              ? "bg-white border-accent-500"
                              : "border-white group-hover:border-accent-600 group-hover:bg-white bg-accent-200 text-accent-900"
                          } rounded-full flex items-center justify-center font-bold`}
                        >
                          {index + 1}
                        </div>
                      </div>
                      <h3 className="font-normal rounded-md flex-1 capitalize">
                        {supplier.name}
                      </h3>
                    </li>
                  )
                )}
              {filteredSuppliers()?.length === 0 && (
                <NoResultFound title="No Supplier Found" />
              )}
            </ul>
            <form
              onSubmit={(e) => {
                e.preventDefault();
              }}
              className="flex justify-between align-middle w-full gap-1"
            >
              <button
                onClick={() => setCreateSupplierWindow(true)}
                className=" w-full h-10 bg-primary-700 rounded-md font-normal flex flex-row items-center justify-center gap-2 hover:bg-primary-800 text-white"
              >
                <div>
                  <MdAdd className="text-xl" />
                </div>
                <span>Add new supplier</span>
              </button>
            </form>
          </div>
          {selectedSupplier && (
            <div className="flex flex-col w-1/2 h-full gap-2 align-middle justify-center bg-gray-50 border-l">
              <div className="w-full bg-white p-3">
                <div className="font-bold flex flex-row items-center gap-2 mb-2">
                  <div>
                    <BsCheckCircle className="text-lg text-primary-700" />
                  </div>
                  <span>
                    <span className="capitalize"> {selectedSupplier.name}</span>{" "}
                    {capitalizeFirstLetters(
                      selectedSupplier.type.toLocaleLowerCase()
                    )}
                  </span>
                </div>
              </div>
              <div className="w-full h-full overflow-y-scroll px-2 flex flex-col gap-4">
                {supplierUser !== null && (
                  <div className="w-2/3 h-max px-4 py-2 gap-2 bg-gray-50 flex flex-col">
                    <span className="text-md font-bold border-b">User</span>
                    <span className="text-sm">
                      <span className="text-gray-400 font-light">Name: </span>
                      {supplierUser?.full_name}
                    </span>
                    <span className="text-sm">
                      <span className="text-gray-400 font-light">Email: </span>
                      {supplierUser?.email}
                    </span>
                    <span className="text-sm">
                      <span className="text-gray-400 font-light">Phone: </span>
                      {supplierUser?.phone_numbers}
                    </span>
                  </div>
                )}

                {supplierUser === null && loading && <LoadingComponent />}
                <div className="flex flex-col bg-white p-4 justify-between w-full items-center gap-2">
                  <div className="w-full ">
                    <div className="w-full flex flex-col mb-2">
                      <label className="font-light text-sm">
                        Supplier Name
                      </label>
                      <span className="border border-primary-400 h-10 bg-white rounded-md px-3 py-2 w-full text-sm text-primary-800">
                        {selectedSupplier.name}
                      </span>
                    </div>
                  </div>
                  <div className="w-full">
                    <div className="w-full flex flex-col mb-2">
                      <label className="font-light text-sm">Institution</label>
                      <span className="border border-primary-400 h-10 bg-white rounded-md px-3 py-2 w-full text-sm text-primary-800">
                        {selectedSupplier.institution}
                      </span>
                    </div>
                  </div>
                  <div className="w-full">
                    <div className="w-full flex flex-col mb-2">
                      <label className="font-light text-sm">
                        Supplier Type
                      </label>
                      <span className="border border-primary-400 h-10 bg-white rounded-md px-3 py-2 w-full text-sm text-primary-800">
                        {selectedSupplier.type}
                      </span>
                    </div>
                  </div>
                  <div className="w-full">
                    <div className="w-full flex flex-col mb-2">
                      <label className="font-light text-sm">
                        Supplier Description
                      </label>
                      <span className="border border-primary-400 h-10 bg-white rounded-md px-3 py-2 w-full text-sm text-primary-800">
                        {selectedSupplier.description}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {createCategoryWindow === true && (
        <Modal
          backDrop={true}
          theme={Themes.default}
          close={() => setCreateCategoryWindow(false)}
          backDropClose={true}
          widthSizeClass={ModalSize.large}
          displayClose={false}
          padding={{
            title: undefined,
            body: undefined,
            footer: undefined,
          }}
        >
          <CreateAssetCategory
            onBack={() => setCreateCategoryWindow(false)}
            onCreated={CreateCategory}
          />
        </Modal>
      )}

      {createSupplierWindow === true && (
        <Modal
          backDrop={true}
          theme={Themes.default}
          close={() => setCreateCategoryWindow(false)}
          backDropClose={true}
          widthSizeClass={ModalSize.extraLarge}
          displayClose={false}
          padding={{
            title: undefined,
            body: undefined,
            footer: undefined,
          }}
        >
          <CreateSupplier
            onClose={() => setCreateSupplierWindow(false)}
            getSuppliers={getSuppliers}
          />
        </Modal>
      )}

      {updateModal === true && (
        <Modal
          backDrop={true}
          theme={Themes.default}
          close={() => setUpdateModal(false)}
          backDropClose={true}
          widthSizeClass={ModalSize.large}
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
                className="bg-gray-200"
                onClick={() => setUpdateModal(false)}
              />
              <div>
                <div className="font-bold text-xl">
                  Update{" "}
                  {selected === Selected.Category ? "Category" : "Sub Category"}
                </div>
              </div>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                display === Display.Brands
                  ? UpdateBrand()
                  : selected === Selected.Category
                  ? UpdateCategory()
                  : UpdateSubCategory();
              }}
              className="text-right"
            >
              <div className="flex flex-row items-center justify-between gap-3 text-left">
                <div className="w-full flex-1 flex flex-col">
                  <label className="font-light text-sm">Name</label>
                  <input
                    type="text"
                    value={updateCategory.name}
                    disabled={!updateModal}
                    onChange={(e) =>
                      setUpdateCategory({
                        ...updateCategory,
                        name: e.target.value,
                      })
                    }
                    className="border border-primary-400 bg-white rounded-md px-3 py-2 w-full"
                  />
                </div>
                <div className="w-full flex-1 flex flex-col">
                  <label className="font-light text-sm">Status</label>
                  <select
                    onChange={(e) =>
                      setUpdateCategory({
                        ...updateCategory,
                        status: e.target.value,
                      })
                    }
                    className="border border-primary-400 bg-white rounded-md px-3 py-2 w-full"
                  >
                    <option value="1" selected={updateCategory.status === "1"}>
                      Active
                    </option>
                    <option value="0" selected={updateCategory.status === "0"}>
                      Inactive
                    </option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className={`mt-4 px-3 py-2 rounded ${
                  loading === true
                    ? "bg-primary-400 font-bold cursor-not-allowed"
                    : "bg-primary-700 hover:bg-primary-800 text-white cursor-pointer"
                } w-max`}
              >
                {loading === true ? (
                  <span className="animate__animated animate__fadeIn animate__faster animate__infinite">
                    Loading, please wait...
                  </span>
                ) : (
                  "Update"
                )}
              </button>
            </form>
          </div>
        </Modal>
      )}
    </div>
  );
};