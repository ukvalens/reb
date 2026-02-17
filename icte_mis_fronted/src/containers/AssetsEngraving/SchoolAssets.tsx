import React, { Component, Fragment } from "react";
import BackButton from "../../components/Fragments/BackButton";
import SearchInput from "../../components/Fragments/SearchInput";
import AddSerialNumberEngravingCode from "./AddSerialNumberEngravingCode";
import {
  EngravingCodeInterface,
  FC_AssignToSchoolEngravingCode,
  FC_GenerateEngravingCode,
  FC_GetSchoolAssetsByCategory,
  SchoolAssetItemInterface,
  SchoolsInterface,
} from "../../actions";
import {
  commaFy,
  separateKeysAndValues,
  search,
  capitalizeFirstLetters,
} from "../../utils/functions";
import { BatchDefinitionInterface } from "../Assets/DistributionDashboard";
import Modal, { ModalSize, Themes } from "../../components/Modal/Modal";
import LoaderComponent from "../../components/Loading/LoaderComponent";
import Alert, { AlertType } from "../../components/Alert/Alert";
import DeliveryNote from "./DeliveryNotes";
import { getKeyValue } from "../AssetsList/AssetsList";
import { FaEdit, FaTrash, FaSave, FaTimes } from "react-icons/fa";

interface SchoolAssetsProps {
  selectedSchoolBatch: SchoolsInterface;
  selectedBatchDefinition: BatchDefinitionInterface;
  onBack: () => void;
}
interface SchoolAssetsState {
  loading: boolean;
  serialNumberResult: {
    serialNumber: string;
    engravingCode: string;
    asset_id: string;
  } | null;
  assetsList: SchoolAssetItemInterface[] | null;
  engravingCode: EngravingCodeInterface | null;
  generatingEngravingCode: boolean;
  searchData: string;
  success: string;
  error: string;
  openDelivery: boolean;
  filter: string;
  editingRow: SchoolAssetItemInterface | null;
  editedData: SchoolAssetItemInterface | null;
  showDeleteModal: boolean;
  assetToDelete: SchoolAssetItemInterface | null;
}

export class SchoolAssets extends Component<SchoolAssetsProps, SchoolAssetsState> {
  constructor(props: SchoolAssetsProps) {
    super(props);
    this.state = {
      loading: false,
      serialNumberResult: null,
      assetsList: null,
      engravingCode: null,
      generatingEngravingCode: false,
      searchData: "",
      error: "",
      success: "",
      openDelivery: false,
      filter: "",
      editingRow: null,
      editedData: null,
      showDeleteModal: false,
      assetToDelete: null,
    };
  }

  getSchoolAssetsList = () => {
    this.setState({ loading: true, engravingCode: null });
    FC_GetSchoolAssetsByCategory(
      {
        category_id: this.props.selectedBatchDefinition.assets_categories_id ?? "",
        school_code: this.props.selectedSchoolBatch.school_code,
      },
      (
        loading: boolean,
        res: {
          data: SchoolAssetItemInterface[];
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            loading: false,
            assetsList: res.data.map((item, i) => {
              const newItem: any = {
                ...item,
                i: i + 1,
                assets_sub_categories_name: capitalizeFirstLetters(item.assets_categories_name),
              };

              if (this.props.selectedBatchDefinition.assets_categories_id !== null) {
                const attributes = getKeyValue(item.specification, {
                  assets_categories_id: parseInt(
                    this.props.selectedBatchDefinition.assets_categories_id ?? ""
                  ),
                  assets_categories_name:
                    this.props.selectedBatchDefinition.assets_categories_name ?? "",
                  attributes: this.props.selectedBatchDefinition.selectedAttributes,
                  created_at: "",
                  created_by: "",
                  status: undefined,
                });
                attributes.forEach((attribute: any) => {
                  newItem[attribute.key] = attribute.value;
                });
              }

              return newItem;
            }),
          });
        }
        if (res?.type === "ERROR") {
          this.setState({ loading: false, assetsList: [] });
        }
      }
    );
  };

  generateEngravingCode = (data: { serialNumber: string; asset_id: string }) => {
    this.setState({ generatingEngravingCode: true });
    FC_GenerateEngravingCode(
      {
        assets_categories_id: this.props.selectedBatchDefinition.assets_categories_id ?? "",
        assets_sub_categories_id: this.props.selectedBatchDefinition.assets_sub_categories_id ?? "",
        school_code: this.props.selectedSchoolBatch.school_code,
      },
      (
        loading: boolean,
        res: {
          data: EngravingCodeInterface | null;
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ generatingEngravingCode: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            loading: false,
            engravingCode: res.data,
            serialNumberResult:
              res.data === null
                ? null
                : {
                    engravingCode: res.data.engraving_code,
                    serialNumber: data.serialNumber,
                    asset_id: data.asset_id,
                  },
          });
        }
        if (res?.type === "ERROR") {
          this.setState({
            loading: false,
            engravingCode: null,
            serialNumberResult: null,
          });
        }
      }
    );
  };

  submitEngravingCode = (assets_id: string, assets_tag: string) => {
    this.setState({ generatingEngravingCode: true });
    FC_AssignToSchoolEngravingCode(
      {
        assets_id: assets_id,
        assets_tag: assets_tag,
        level_code: this.props.selectedSchoolBatch.level_code,
        school_code: this.props.selectedSchoolBatch.school_code,
        batch_details_id: this.props.selectedBatchDefinition.id ?? "",
      },
      (
        loading: boolean,
        res: {
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ generatingEngravingCode: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            generatingEngravingCode: false,
            error: "",
            success: res.msg,
            loading: false,
          });
          setTimeout(() => {
            this.getSchoolAssetsList();
          }, 900);
        }
        if (res?.type === "ERROR") {
          this.setState({
            error: res.msg,
            loading: false,
            success: "",
            generatingEngravingCode: false,
          });
        }
      }
    );
  };

  handleEdit = (asset: SchoolAssetItemInterface) => {
    this.setState({ editingRow: asset, editedData: { ...asset } });
  };

  handleSave = () => {
    const { editedData, assetsList } = this.state;
    if (editedData && assetsList) {
      const updatedAssets = assetsList.map((asset) =>
        asset.assets_id === editedData.assets_id ? editedData : asset
      );
      this.setState({
        assetsList: updatedAssets,
        editingRow: null,
        editedData: null,
      });

      // Send updated data to the backend
      this.updateAssetData(editedData);
    }
  };

  handleCancel = () => {
    this.setState({ editingRow: null, editedData: null });
  };

  handleChange = (field: keyof SchoolAssetItemInterface, value: string) => {
    this.setState((prevState) => ({
      editedData: {
        ...prevState.editedData!,
        [field]: value,
      },
    }));
  };

  updateAssetData = async (asset: SchoolAssetItemInterface) => {
    try {
      const response = await fetch(`/update-asset`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(asset),
      });

      if (!response.ok) {
        throw new Error("Failed to update asset data");
      }

      console.log("Asset data updated successfully");
    } catch (error) {
      console.error("Error updating asset data:", error);
    }
  };

  handleDelete = (asset: SchoolAssetItemInterface) => {
    this.setState({ showDeleteModal: true, assetToDelete: asset });
  };

  confirmDelete = () => {
    const { assetToDelete, assetsList } = this.state;
    if (assetToDelete && assetsList) {
      const updatedAssets = assetsList.filter(
        (asset) => asset.assets_id !== assetToDelete.assets_id
      );
      this.setState({
        assetsList: updatedAssets,
        showDeleteModal: false,
        assetToDelete: null,
      });
    }
  };

  cancelDelete = () => {
    this.setState({ showDeleteModal: false, assetToDelete: null });
  };

  componentDidMount(): void {
    this.getSchoolAssetsList();
  }

  render() {
    const filteredAssets = this.state.assetsList
      ? this.state.assetsList.filter((asset) =>
          Object.values(asset).some((value) =>
            value.toString().toLowerCase().includes(this.state.filter.toLowerCase())
          )
        )
      : [];

    return (
      <Fragment>
        <div>
          <div className="bg-white rounded-b-lg p-3 pl-4 mb-3 shadow-sm">
            <div className="flex flex-row items-center justify-between gap-3 w-full">
              <div className="flex flex-row items-center gap-3">
                <BackButton
                  title="Back"
                  className="bg-blue-200 text-blue-900 rounded-md hover:bg-blue-300"
                  onClick={this.props.onBack}
                />
                <div>
                  <div className="font-bold text-xl text-blue-900">
                    {this.props.selectedSchoolBatch.school_code} -{" "}
                    {this.props.selectedSchoolBatch.school_name}
                  </div>
                  <div className="text-xs text-gray-500">
                    {capitalizeFirstLetters(
                      this.props.selectedBatchDefinition.assets_sub_categories_name ?? ""
                    )}{" "}
                    -{" "}
                    {capitalizeFirstLetters(
                      this.props.selectedBatchDefinition.brand_name ?? ""
                    )}
                  </div>
                </div>
              </div>
              <div className="flex flex-row items-center justify-end gap-5">
                <div>
                  <div className="text-xs text-gray-500">Engraved</div>
                  <div className="text-xl font-bold text-blue-900">
                    {commaFy((this.state.assetsList ?? []).length)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">Total Assets</div>
                  <div className="text-xl font-bold text-blue-900">
                    {commaFy(this.props.selectedSchoolBatch.assets_number_limit ?? 0)}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="gap-3 bg-white rounded-lg p-2 w-full animate__animated animate__fadeInUp animate__faster relative shadow-sm">
            <div className="flex flex-row items-center gap-3 mb-3">
              <SearchInput
                searchData={this.state.searchData}
                onChange={(value: string) => this.setState({ searchData: value })}
                className="bg-gray-100"
              />
              <input
                type="text"
                placeholder="Filter by any attribute..."
                value={this.state.filter}
                onChange={(e) => this.setState({ filter: e.target.value })}
                className="p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="w-full overflow-x-auto">
              {this.state.assetsList === null || this.state.loading === true ? (
                <LoaderComponent />
              ) : (
                <table className="min-w-full text-sm text-left">
                  {this.state.assetsList.length > 0 && (
                    <thead>
                      <tr>
                        <th className="border-gray-200 border p-2 truncate w-1">Actions</th>
                        <th className="border-gray-200 border p-2 truncate w-1">#</th>
                        <th className="border-gray-200 border p-2 truncate w-1">Tag</th>
                        <th className="border-gray-200 border p-2 truncate w-1">Serial Number</th>
                        <th className="border-gray-200 border p-2 truncate w-1">Name</th>
                        {separateKeysAndValues(
                          getKeyValue(this.state.assetsList[0].specification, {
                            assets_categories_id: parseInt(
                              this.props.selectedBatchDefinition.assets_categories_id ?? ""
                            ),
                            assets_categories_name:
                              this.props.selectedBatchDefinition.assets_categories_name ?? "",
                            attributes: this.props.selectedBatchDefinition.selectedAttributes,
                            created_at: "",
                            created_by: "",
                            status: undefined,
                            updated_at: "",
                            updated_by: "",
                          })
                        )[0].map((item, i) => (
                          <th key={i + 1} className="border-gray-200 border p-2 truncate">
                            {item}
                          </th>
                        ))}
                        <th className="border-gray-200 border p-2 truncate w-1">Asset State</th>
                      </tr>
                    </thead>
                  )}
                  <tbody className="">
                    <AddSerialNumberEngravingCode
                      onSetSelectedSerialNumberDetails={(data: {
                        serialNumber: string;
                        asset_id: string;
                      }) => this.generateEngravingCode(data)}
                      selectedBatchDefinition={this.props.selectedBatchDefinition}
                    />
                    {(search(filteredAssets, this.state.searchData) as SchoolAssetItemInterface[]).map((item, i) => (
                      <tr
                        key={i + 1}
                        className="cursor-pointer text-gray-500 hover:bg-blue-50 hover:text-blue-900 group"
                      >
                        <td className="border-gray-200 border p-2 truncate w-1">
                          <div className="flex flex-row items-center gap-2">
                            {this.state.editingRow?.assets_id === item.assets_id ? (
                              <>
                                <button
                                  onClick={this.handleSave}
                                  className="text-green-700 hover:text-green-900"
                                >
                                  <FaSave />
                                </button>
                                <button
                                  onClick={this.handleCancel}
                                  className="text-red-700 hover:text-red-900"
                                >
                                  <FaTimes />
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  onClick={() => this.handleEdit(item)}
                                  className="text-blue-700 hover:text-blue-900"
                                >
                                  <FaEdit />
                                </button>
                                <button
                                  onClick={() => this.handleDelete(item)}
                                  className="text-red-700 hover:text-red-900"
                                >
                                  <FaTrash />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="border-gray-200 border p-2 truncate w-1">{i + 1}</td>
                        <td className="border-gray-200 text-black group-hover:text-blue-700 border p-2 truncate">
                          {this.state.editingRow?.assets_id === item.assets_id ? (
                            <input
                              type="text"
                              value={this.state.editedData?.assets_tag ?? ""}
                              onChange={(e) => this.handleChange("assets_tag", e.target.value)}
                              className="w-full p-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          ) : (
                            item.assets_tag
                          )}
                        </td>
                        <td className="border-gray-200 border p-2 truncate">
                          {this.state.editingRow?.assets_id === item.assets_id ? (
                            <input
                              type="text"
                              value={this.state.editedData?.serial_number ?? ""}
                              onChange={(e) => this.handleChange("serial_number", e.target.value)}
                              className="w-full p-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          ) : (
                            item.serial_number
                          )}
                        </td>
                        <td className="border-gray-200 border p-2 truncate">
                          {capitalizeFirstLetters(item.name)}
                        </td>
                        {separateKeysAndValues(
                          getKeyValue(item.specification, {
                            assets_categories_id: parseInt(
                              this.props.selectedBatchDefinition.assets_categories_id ?? ""
                            ),
                            assets_categories_name:
                              this.props.selectedBatchDefinition.assets_categories_name ?? "",
                            attributes: this.props.selectedBatchDefinition.selectedAttributes,
                            created_at: "",
                            created_by: "",
                            status: undefined,
                            updated_at: "",
                            updated_by: "",
                          })
                        )[1].map((spec, s) => (
                          <td key={s + 1} className="border-gray-200 border p-2 truncate">
                            {spec}
                          </td>
                        ))}
                        <td className="border-gray-200 border p-2 truncate w-1">
                          <div className="rounded-full bg-green-100 text-green-700 text-xs px-2 py-1 w-max">
                            {item.asset_state}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
        {this.state.serialNumberResult !== null && this.state.engravingCode !== null && (
          <Modal
            backDrop={true}
            theme={Themes.default}
            close={() => {}}
            backDropClose={false}
            widthSizeClass={ModalSize.medium}
            displayClose={false}
            padding={{
              title: undefined,
              body: undefined,
              footer: undefined,
            }}
          >
            <div className="p-6 pt-4">
              <div className="text-left font-bold text-2xl uppercase text-blue-900">
                {capitalizeFirstLetters(
                  this.props.selectedBatchDefinition.assets_categories_name ?? ""
                )}{" "}
                -{" "}
                {capitalizeFirstLetters(
                  this.props.selectedBatchDefinition.brand_name ?? ""
                )}
              </div>
              {this.state.generatingEngravingCode === true ? (
                <LoaderComponent />
              ) : (
                <>
                  <div className="text-sm text-left text-gray-500 font-light mb-4">
                    Check for generated engraving code to be attached to the asset, after completing engraving, click continue
                  </div>
                  <div className="flex flex-col gap-3 w-full mb-3">
                    <div className="px-4 py-3 font-bold border-2 rounded-xl border-blue-200 text-blue-900 w-full">
                      <div className="font-light text-black text-sm">Serial Number</div>
                      <div className="text-xl font-extrabold">
                        {this.state.serialNumberResult.serialNumber}
                      </div>
                    </div>
                    <div className="px-5 py-4 font-bold bg-blue-100 rounded-xl text-blue-900 w-full">
                      <div className="text-blue-900 pl-1 text-sm mb-1 font-bold">
                        Attach this Engraving Code
                      </div>
                      <div className="text-xl font-extrabold px-4 py-1 rounded-full bg-blue-600 text-white w-max">
                        {this.state.serialNumberResult.engravingCode}
                      </div>
                    </div>
                  </div>
                  {this.state.success !== "" && (
                    <div className="pb-2">
                      <Alert
                        alertType={AlertType.SUCCESS}
                        title={this.state.success}
                        close={() => this.setState({ success: "", error: "" })}
                      />
                    </div>
                  )}
                  {this.state.error !== "" && (
                    <div className="pb-2">
                      <Alert
                        alertType={AlertType.DANGER}
                        title={this.state.error}
                        close={() => this.setState({ success: "", error: "" })}
                      />
                    </div>
                  )}
                  <div className="flex flex-row items-center justify-end gap-3">
                    <div
                      onClick={() =>
                        this.state.generatingEngravingCode === false &&
                        this.setState({ serialNumberResult: null })
                      }
                      className="px-5 py-2 rounded-lg bg-gray-100 hover:bg-gray-500 hover:text-white text-sm w-max cursor-pointer"
                    >
                      No, Cancel
                    </div>
                    <div
                      onClick={() =>
                        this.state.generatingEngravingCode === false &&
                        this.state.serialNumberResult !== null &&
                        this.submitEngravingCode(
                          this.state.serialNumberResult.asset_id,
                          this.state.serialNumberResult.engravingCode
                        )
                      }
                      className="px-5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm w-max cursor-pointer truncate"
                    >
                      I completed engraving this code
                    </div>
                  </div>
                </>
              )}
            </div>
          </Modal>
        )}
        {this.state.assetsList && this.state.assetsList.length > 0 && (
          <div
            onClick={() => this.setState({ openDelivery: true })}
            className="bg-blue-700 text-white text-base px-4 p-2 rounded-md hover:bg-blue-800 absolute bottom-3 right-3 font-normal cursor-pointer shadow-md"
          >
            Generate Delivery Note
          </div>
        )}

        {this.state.openDelivery && (
          <Modal
            backDrop={true}
            theme={Themes.default}
            close={() => this.setState({ openDelivery: false })}
            backDropClose={true}
            widthSizeClass={ModalSize.large}
            displayClose={false}
            padding={{
              title: undefined,
              body: undefined,
              footer: undefined,
            }}
          >
            <DeliveryNote
              batch_id={this.props.selectedSchoolBatch.batch_id}
              onClose={() => this.setState({ openDelivery: false })}
              school_code={this.props.selectedSchoolBatch.school_code}
            />
          </Modal>
        )}

        {/* Delete Confirmation Modal */}
        {this.state.showDeleteModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <h2 className="text-xl font-bold mb-4 text-blue-900">Confirm Delete</h2>
              <p className="mb-4 text-gray-700">
                Are you sure you want to delete this asset?
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={this.cancelDelete}
                  className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  onClick={this.confirmDelete}
                  className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                >
                  Yes, Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </Fragment>
    );
  }
}