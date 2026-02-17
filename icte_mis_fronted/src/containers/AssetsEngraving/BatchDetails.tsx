import React, { Component } from "react";
import BackButton from "../../components/Fragments/BackButton";
import SearchInput from "../../components/Fragments/SearchInput";
import { SchoolAssets } from "./SchoolAssets";
import { FC_GenerateReport } from "../../actions";
import {
  BatchInterface,
  FC_GenerateEngravingReport,
  FC_GetBatchSchools,
  SchoolsInterface,
  FC_GenerateDeliveryNote,
} from "../../actions";
import LoaderComponent from "../../components/Loading/LoaderComponent";
import { MdArrowForward, MdOutlineKeyboardArrowRight } from "react-icons/md";
import { capitalizeFirstLetters, commaFy, search } from "../../utils/functions";
import SelectCustom from "../../components/SelectCustom/SelectCustom";
import { RiFileExcel2Fill } from "react-icons/ri";
import { FaEdit, FaTrash, FaPrint } from "react-icons/fa";
import {
  FC_UpdateSchoolDistribution,
  FC_DeleteSchoolDistribution,
} from "../../actions";

interface BatchDetailsProps {
  selectedBatch: BatchInterface;
  onBack: () => void;
  getTotalAssets: (batch_id: string) => number;
}
 BatchDetailsState {
  selectedSchoolBatch: SchoolsInterface | null;
  loading: boolean;
  batchSchools: SchoolsInterface[] | null;
  selectedBatchDefinitionId: string;
  openSelectBatchDefinition: boolean;
  searchData: string;
  generatingDocument: boolean;
  selectedSchools: string[]; // Array of selected school codes
  showDeleteModal: boolean;
  showEditModal: boolean;
  editingSchool: SchoolsInterface | null;
}

export class BatchDetails extends Component<BatchDetailsProps, BatchDetailsState> {
  constructor(props: BatchDetailsProps) {
    super(props);
    this.state = {
      selectedSchoolBatch: null,
      loading: false,
      batchSchools: null,
      selectedBatchDefinitionId:
        this.props.selectedBatch.batch_details.length > 0
          ? this.props.selectedBatch.batch_details[0].id ?? ""
          : "",
      openSelectBatchDefinition:
        this.props.selectedBatch.batch_details.length > 1 ? true : false,
      searchData: "",
      generatingDocument: false,
      selectedSchools: [],
      showDeleteModal: false,
      showEditModal: false,
      editingSchool: null,
    };
  }

  getBatchSchoolsDetails = (selectedDetailsId: string) => {
    this.setState({ loading: true });
    FC_GetBatchSchools(
      selectedDetailsId,
      (
        loading: boolean,
        res: {
          data: SchoolsInterface[];
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            batchSchools: res.data,
            loading: false,
            selectedBatchDefinitionId: selectedDetailsId,
            selectedSchools: [], // Reset selections when data changes
          });
        }
        if (res?.type === "ERROR") {
          this.setState({ batchSchools: [], loading: false });
        }
      }
    );
  };

  getSelectedBatchDefinition = (batchDefinitionId: string) => {
    const selected = this.props.selectedBatch.batch_details.find(
      (itm) => itm.id === batchDefinitionId
    );
    return selected === undefined ? null : selected;
  };

  getTotalDistributed = () => {
    var total: number = 0;
    for (const item of (this.state.batchSchools ?? []).filter(
      (itm) => parseFloat(itm.total_distributed.toString()) > 0
    )) {
      total += parseInt(item.total_distributed.toString());
    }
    return total;
  };

  componentDidMount(): void {
    this.getBatchSchoolsDetails(this.state.selectedBatchDefinitionId);
  }

  GenerateReport = async () => {
    if (this.state.generatingDocument) return;
    
    this.setState({ generatingDocument: true });
  
    FC_GenerateReport(
      {
        batch_id: this.props.selectedBatch.id,
      },
      (
        loading: boolean,
        res: {
          data: Blob | null;
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ generatingDocument: loading });
        if (res?.type === "SUCCESS" && res.data) {
          const pdfBlob = new Blob([res.data], { type: 'application/pdf' });
          const pdfUrl = URL.createObjectURL(pdfBlob);
          window.open(pdfUrl, '_blank');
        }
        if (res?.type === "ERROR") {
          console.error(res.msg);
          alert("Failed to generate report: " + res.msg);
        }
      }
    );
  };

  handleCheckboxChange = (schoolCode: string) => {
    this.setState((prevState) => {
      if (prevState.selectedSchools.includes(schoolCode)) {
        return {
          selectedSchools: prevState.selectedSchools.filter(
            (code) => code !== schoolCode
          ),
        };
      } else {
        return {
          selectedSchools: [...prevState.selectedSchools, schoolCode],
        };
      }
    });
  };

  handleDeleteSelected = () => {
    if (this.state.selectedSchools.length === 0) return;
    this.setState({ showDeleteModal: true });
  };

  confirmDelete = async () => {
    const { selectedSchools, batchSchools } = this.state;
    if (!batchSchools) return;
  
    const schoolsToDelete = batchSchools.filter((school) =>
      selectedSchools.includes(school.school_code)
    );
  
    try {
      const results = await Promise.all(
        schoolsToDelete.map(
          (school) =>
            new Promise((resolve) => {
              FC_DeleteSchoolDistribution(
                school.assets_school_distribution_id,
                (loading, res) => {
                  if (res?.type === "SUCCESS") {
                    resolve({ 
                      success: true, 
                      school,
                      msg: res.msg || "School deleted successfully" // Add this line
                    });
                  } else {
                    resolve({ 
                      success: false,
                      msg: res?.msg || ` ${school.school_name} deleted successfully!` // Add this line
                    });
                  }
                }
              );
            })
        )
      );
  
      interface DeleteResult {
        success: boolean;
        school?: SchoolsInterface;
        msg?: string;
      }
  
      const successfulDeletions = (results as DeleteResult[])
        .filter((r) => r.success && r.school)
        .map((r) => r.school!.school_code);
  
      // Show success message for successful deletions
      const successMessages = (results as DeleteResult[])
        .filter(r => r.success)
        .map(r => r.msg)
        .join("\n");
  
      if (successMessages) {
        alert(successMessages);
      }
  
      // Show error messages for failed deletions
      const errorMessages = (results as DeleteResult[])
        .filter(r => !r.success)
        .map(r => r.msg)
        .join("\n");
  
      if (errorMessages) {
        alert(errorMessages);
      }
  
      const updated = batchSchools.filter(
        (s) => !successfulDeletions.includes(s.school_code)
      );
  
      this.setState({
        batchSchools: updated,
        selectedSchools: [],
        showDeleteModal: false,
      });
    } catch (error) {
      alert("An unexpected error occurred during deletion.");
    }
  };

  handleEditSelected = () => {
    const { selectedSchools, batchSchools } = this.state;
    if (selectedSchools.length !== 1 || !batchSchools) return;
    
    const schoolToEdit = batchSchools.find(
      (school) => school.school_code === selectedSchools[0]
    );
    
    if (schoolToEdit) {
      this.setState({
        showEditModal: true,
        editingSchool: { ...schoolToEdit },
      });
    }
  };

  handleSaveEdit = () => {
    const { editingSchool, batchSchools } = this.state;
    if (!editingSchool || !batchSchools) return;
  
    FC_UpdateSchoolDistribution(editingSchool, (loading, res) => {
      if (res && res.type === "SUCCESS") {
        const updatedSchools = batchSchools.map((school) =>
          school.assets_school_distribution_id === editingSchool.assets_school_distribution_id
            ? editingSchool
            : school
        );
  
        this.setState({
          batchSchools: updatedSchools,
          showEditModal: false,
          editingSchool: null,
          selectedSchools: [],
        });
      } else if (res && res.type === "ERROR") {
        alert("Failed to update: " + res.msg);
      }
    });
  };
  

  handlePrintDeliveryNotes = () => {
    const { selectedSchools, batchSchools } = this.state;
    if (selectedSchools.length === 0 || !batchSchools) return;

    selectedSchools.forEach((schoolCode) => {
      const school = batchSchools.find((s) => s.school_code === schoolCode);
      if (school) {
        FC_GenerateDeliveryNote(
          {
            batch_id: this.state.selectedBatchDefinitionId,
            school_code: school.school_code,
            note: `Delivery note for ${school.school_name}`,
          },
          (
            loading: boolean,
            res: {
              data: Blob | null;
              msg: string;
              type: "SUCCESS" | "ERROR";
            } | null
          ) => {
            if (res?.type === "SUCCESS" && res.data) {
              const pdfBlob = new Blob([res.data], { type: 'application/pdf' });
              const pdfUrl = URL.createObjectURL(pdfBlob);
              window.open(pdfUrl, '_blank');
            }
            if (res?.type === "ERROR") {
              console.error(res.msg);
              alert(`Failed to generate delivery note for ${school.school_name}: ${res.msg}`);
            }
          }
        );
      }
    });
  };

  render() {
    if (
      this.state.selectedSchoolBatch !== null &&
      this.getSelectedBatchDefinition(this.state.selectedBatchDefinitionId) !==
        null
    ) {
      return (
        <SchoolAssets
          selectedBatchDefinition={
            this.getSelectedBatchDefinition(
              this.state.selectedBatchDefinitionId
            )!
          }
          selectedSchoolBatch={this.state.selectedSchoolBatch}
          onBack={() => this.setState({ selectedSchoolBatch: null })}
        />
      );
    }
    return (
      <div>
        <div className="bg-white rounded-b-lg p-3 pl-4 mb-3">
          <div className="flex flex-row items-center justify-between gap-3 w-full">
            <div className="flex flex-row items-center gap-3">
              <BackButton
                title="Back"
                className="bg-blue-200 text-blue-900 rounded-md"
                onClick={this.props.onBack}
              />
              <div>
                <div className="font-bold text-xl">
                  {this.props.selectedBatch.title}
                </div>
                <div className="text-xs text-gray-500">
                  List of schools assigned to selected batch
                </div>
              </div>
            </div>
            <div className="flex flex-row items-center justify-end gap-4">
              <div className="border-r border-gray-200 pr-3">
                <div className="text-xs text-gray-500">Distributed</div>
                <div className="text-xl font-bold text-green-600">
                  {commaFy(this.getTotalDistributed())}
                </div>
              </div>
              <div className="border-r border-gray-200 pr-3">
                <div className="text-xs text-gray-500">Remaining</div>
                <div className="text-xl font-bold text-red-700">
                  {commaFy(
                    this.props.getTotalAssets(this.props.selectedBatch.id) -
                      this.getTotalDistributed()
                  )}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Total Assets</div>
                <div className="text-xl font-bold">
                  {commaFy(
                    this.props.getTotalAssets(this.props.selectedBatch.id)
                  )}
                </div>
              </div>
              <div
                onClick={() => this.GenerateReport()}
                className={`bg-blue-700 text-white text-sm flex items-center px-4 py-2 gap-2 rounded-md hover:bg-blue-800 font-normal cursor-pointer ${
                  this.state.generatingDocument ? "opacity-70" : ""
                }`}
              >
                <RiFileExcel2Fill size={24} />
                {this.state.generatingDocument ? "Generating..." : "Generate Report"}
              </div>
            </div>
          </div>
        </div>
        
        {/* Action buttons for selected schools */}
        <div className="bg-white rounded-lg p-3 mb-3 flex flex-row items-center gap-3">
          <button
            onClick={this.handleEditSelected}
            disabled={this.state.selectedSchools.length !== 1}
            className={`px-4 py-2 rounded-md flex items-center gap-2 ${
              this.state.selectedSchools.length !== 1
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            <FaEdit /> Edit Selected
          </button>
          <button
            onClick={this.handleDeleteSelected}
            disabled={this.state.selectedSchools.length === 0}
            className={`px-4 py-2 rounded-md flex items-center gap-2 ${
              this.state.selectedSchools.length === 0
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-red-600 text-white hover:bg-red-700"
            }`}
          >
            <FaTrash /> Delete Selected
          </button>
          <button
            onClick={this.handlePrintDeliveryNotes}
            disabled={this.state.selectedSchools.length === 0}
            className={`px-4 py-2 rounded-md flex items-center gap-2 ${
              this.state.selectedSchools.length === 0
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-green-600 text-white hover:bg-green-700"
            }`}
          >
            <FaPrint /> Print Delivery Notes
          </button>
          <div className="ml-auto text-sm text-gray-600">
            {this.state.selectedSchools.length} school(s) selected
          </div>
        </div>

        <div className="gap-3 bg-white rounded-lg p-2 w-full animate__animated animate__fadeInUp animate__faster">
          <div className="flex flex-row items-center justify-between gap-2 w-full mb-3">
            <div className="w-full relative">
              <div
                onClick={() =>
                  this.setState({
                    openSelectBatchDefinition:
                      !this.state.openSelectBatchDefinition,
                  })
                }
                className="w-full rounded-lg bg-blue-200 px-3 py-2 cursor-pointer hover:bg-blue-400"
              >
                {this.getSelectedBatchDefinition(
                  this.state.selectedBatchDefinitionId
                ) === null ? (
                  <div className="flex flex-row items-center gap-2">
                    <div>
                      <MdOutlineKeyboardArrowRight className="text-xl text-blue-900" />
                    </div>
                    <div>Choose batch definition</div>
                  </div>
                ) : (
                  <div className="flex flex-row items-center gap-2">
                    <div>
                      <MdOutlineKeyboardArrowRight className="text-xl text-blue-900" />
                    </div>
                    <div className="font-bold flex flex-row items-center justify-between w-full">
                      <div className="text-sm flex flex-row items-center gap-2">
                        <span>Batch:: </span>
                        <span>
                          {capitalizeFirstLetters(
                            this.getSelectedBatchDefinition(
                              this.state.selectedBatchDefinitionId
                            )?.assets_categories_name ?? ""
                          )}
                        </span>
                        <span>
                          <MdArrowForward />
                        </span>
                        <span>
                          {capitalizeFirstLetters(
                            this.getSelectedBatchDefinition(
                              this.state.selectedBatchDefinitionId
                            )?.assets_sub_categories_name ?? ""
                          )}
                        </span>
                        <span className="text-xs bg-blue-700 text-white px-2 py-1 rounded-full">
                          {capitalizeFirstLetters(
                            this.getSelectedBatchDefinition(
                              this.state.selectedBatchDefinitionId
                            )?.brand_name ?? ""
                          )}
                        </span>
                      </div>
                      <span>
                        {commaFy(
                          this.getSelectedBatchDefinition(
                            this.state.selectedBatchDefinitionId
                          )!.assets_number_limit!
                        )}
                      </span>
                    </div>
                  </div>
                )}
              </div>
              {this.state.openSelectBatchDefinition === true && (
                <div className="absolute left-0 right-0 pt-1 animate__animated animate__fadeInUp animate__faster">
                  <SelectCustom
                    loading={this.state.loading}
                    id={"id"}
                    title={"name"}
                    close={() =>
                      this.setState({ openSelectBatchDefinition: false })
                    }
                    data={this.props.selectedBatch.batch_details.map(
                      (item) => ({
                        id: item.id,
                        name: `${capitalizeFirstLetters(
                          item.assets_sub_categories_name ?? ""
                        )}: ${capitalizeFirstLetters(
                          item.brand_name ?? ""
                        )} with total assets of ${item.assets_number_limit}`,
                      })
                    )}
                    click={(data: { id: string; name: string }) => {
                      this.getBatchSchoolsDetails(data.id);
                      this.setState({ openSelectBatchDefinition: false });
                    }}
                  />
                </div>
              )}
            </div>
            <div className="w-1/2">
              <SearchInput
                searchData={this.state.searchData}
                onChange={(value: string) =>
                  this.setState({ searchData: value })
                }
                className="bg-gray-100 w-1/2"
              />
            </div>
          </div>
          <div className="w-full overflow-x-auto">
            {this.state.batchSchools === null ? (
              <LoaderComponent />
            ) : (
              <table className="min-w-full text-sm text-left">
                <thead>
                  <tr>
                  <th className="border-gray-200 border p-2 truncate w-1">
                      <input
                        type="checkbox"
                        checked={
                          this.state.batchSchools !== null &&
                          this.state.batchSchools.length > 0 &&
                          this.state.selectedSchools.length === this.state.batchSchools.length
                        }
                        onChange={(e) => {
                          if (e.target.checked) {
                            this.setState({
                              selectedSchools: this.state.batchSchools
                                ? this.state.batchSchools.map((s) => s.school_code)
                                : [],
                            });
                          } else {
                            this.setState({ selectedSchools: [] });
                          }
                        }}
                        className="h-4 w-4 text-blue-600 rounded"
                      />
                    </th>
                    <th className="border-gray-200 border p-2 truncate">
                      School Code
                    </th>
                    <th className="border-gray-200 border p-2 truncate">
                      School Name
                    </th>
                    <th className="border-gray-200 border p-2 truncate">
                      Distributed
                    </th>
                    <th className="border-gray-200 border p-2 truncate">
                      Total Limit
                    </th>
                    <th className="border-gray-200 border p-2 truncate">
                      Remaining
                    </th>
                  </tr>
                </thead>
                <tbody className="">
                  {(
                    search(
                      this.state.batchSchools,
                      this.state.searchData
                    ) as SchoolsInterface[]
                  ).map((item, i) => (
                    <tr
                      key={i + 1}
                      className={`text-gray-500 hover:bg-blue-50 ${
                        this.state.selectedSchools.includes(item.school_code)
                          ? "bg-blue-100"
                          : ""
                      }`}
                    >
                      <td className="border-gray-200 border p-2 truncate w-1">
                        <input
                          type="checkbox"
                          checked={this.state.selectedSchools.includes(
                            item.school_code
                          )}
                          onChange={() =>
                            this.handleCheckboxChange(item.school_code)
                          }
                          className="h-4 w-4 text-blue-600 rounded"
                        />
                      </td>
                      <td
                        className="border-gray-200 border p-2 truncate cursor-pointer"
                        onClick={() =>
                          this.setState({ selectedSchoolBatch: item })
                        }
                      >
                        {item.school_code}
                      </td>
                      <td
                        className="border-gray-200 border p-2 truncate cursor-pointer"
                        onClick={() =>
                          this.setState({ selectedSchoolBatch: item })
                        }
                      >
                        {item.school_name}
                      </td>
                      <td
                        className={`border-gray-200 border p-2 truncate cursor-pointer ${
                          parseFloat(item.total_distributed.toString()) === 0
                            ? "bg-red-50 text-red-700"
                            : parseFloat(item.total_distributed.toString()) ===
                              parseFloat(item.assets_number_limit.toString())
                            ? ""
                            : "bg-blue-50 text-blue-700"
                        }`}
                        onClick={() =>
                          this.setState({ selectedSchoolBatch: item })
                        }
                      >
                        {commaFy(parseFloat(item.total_distributed.toString()))}
                      </td>
                      <td
                        className="border-gray-200 border p-2 truncate cursor-pointer"
                        onClick={() =>
                          this.setState({ selectedSchoolBatch: item })
                        }
                      >
                        {commaFy(item.assets_number_limit)}
                      </td>
                      <td
                        className={`border-gray-200 border p-2 truncate cursor-pointer ${
                          parseFloat(item.assets_number_limit.toString()) -
                            parseFloat(item.total_distributed.toString()) <=
                          0
                            ? "bg-gray-100"
                            : parseFloat(item.assets_number_limit.toString()) <
                              parseFloat(item.total_distributed.toString())
                            ? "bg-red-100 text-red-800"
                            : ""
                        }`}
                        onClick={() =>
                          this.setState({ selectedSchoolBatch: item })
                        }
                      >
                        {commaFy(
                          parseFloat(item.assets_number_limit.toString()) -
                            parseFloat(item.total_distributed.toString())
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {this.state.showDeleteModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <h2 className="text-xl font-bold mb-4">Confirm Delete</h2>
              <p className="mb-4">
                Are you sure you want to delete {this.state.selectedSchools.length} selected school(s)?
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => this.setState({ showDeleteModal: false })}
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

        {/* Edit Modal */}
        {this.state.showEditModal && this.state.editingSchool && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Edit School</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    School Code
                  </label>
                  <input
                    type="text"
                    value={this.state.editingSchool.school_code}
                    onChange={(e) =>
                      this.setState({
                        editingSchool: {
                          ...this.state.editingSchool!,
                          school_code: e.target.value,
                        },
                      })
                    }
                    className="w-full p-2 border border-gray-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    School Name
                  </label>
                  <input
                    type="text"
                    value={this.state.editingSchool.school_name}
                    onChange={(e) =>
                      this.setState({
                        editingSchool: {
                          ...this.state.editingSchool!,
                          school_name: e.target.value,
                        },
                      })
                    }
                    className="w-full p-2 border border-gray-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Distributed Count
                  </label>
                  <input
                    type="number"
                    value={this.state.editingSchool.total_distributed}
                    onChange={(e) =>
                      this.setState({
                        editingSchool: {
                          ...this.state.editingSchool!,
                          total_distributed: parseInt(e.target.value) || 0,
                        },
                      })
                    }
                    className="w-full p-2 border border-gray-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Total Limit
                  </label>
                  <input
                    type="number"
                    value={this.state.editingSchool.assets_number_limit}
                    onChange={(e) =>
                      this.setState({
                        editingSchool: {
                          ...this.state.editingSchool!,
                          assets_number_limit: parseInt(e.target.value) || 0,
                        },
                      })
                    }
                    className="w-full p-2 border border-gray-300 rounded"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-4">
                <button
                  onClick={() => this.setState({ showEditModal: false })}
                  className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  onClick={this.handleSaveEdit}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
}
