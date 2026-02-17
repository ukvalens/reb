import React, { Component, ReactNode } from "react";
import { AiFillCheckCircle, AiOutlineAppstoreAdd } from "react-icons/ai";
import {
  Auth,
  BatchInterface,
  BatchStatus,
  BrandInterface,
  FC_GetBatchSchools,
  FC_UpdateBatchStatus,
  SchoolsInterface,
  UpdateBatchStatus,
} from "../../actions";
import { GrNext } from "react-icons/gr";
import Modal, { ModalSize, Themes } from "../../components/Modal/Modal";
import BackButton from "../../components/Fragments/BackButton";
import { BiCategoryAlt } from "react-icons/bi";
import { BatchDefinitionInterface } from "./DistributionDashboard";
import { DefinitionStep } from "./definitions";
import { SchoolDistribution } from "./Distribute";
import { UploadDefinitionAssets } from "./UploadDefAssets";
import { UserAccessList, isAccessAuthorized } from "../../config/userAccess";
import Alert, { AlertType } from "../../components/Alert/Alert";
import Loading from "../../components/Loading/Loading";
import { SchoolAssetCountInterface } from "../../actions/assets.action";

interface CreateDistributionProps {
  closeBatchCreationMode: () => void;
  currentBatch: BatchInterface;
  isDonor: boolean;
  auth: Auth;
  onSuccess: () => void;
  allSchoolAssetCount: SchoolAssetCountInterface[] | null;
}

interface CreateDistributionState {
  currentStep: number;
  selectedStep: number;
  loadingSchoolData: boolean;
  loading: boolean;
  batchDefinitions: BatchDefinitionInterface[];
  selectedDefinition: BatchDefinitionInterface | null;
  steps: StepsInterface[];
  values: valuesInterface[];
  schoolDistribution: SchoolDistributionInterface[];
  processedBatches: string[];
  onUploadAssets: BatchDefinitionInterface | null;
  success: string;
  error: string;
  brands: BrandInterface[];
}

export interface SchoolDistributionInterface {
  definition_id: string;
  selectedSchools: SchoolsInterface[];
  distributed?: boolean;
}

export interface valuesInterface {
  school_code: number;
  school_current_assets: number;
  new_assets: number;
  total_assets: number;
}

enum Steps {
  Definition = "Definition",
  SelectSchools = "SelectSchools",
  DistributeAssets = "DistributeAssets",
  UploadAssets = "UploadAssets",
  CompleteDistribution = "CompleteDistribution",
}

export interface BatchStatuses {
  Caption: string;
  Key: BatchStatus;
}

interface StepsInterface {
  order: number;
  caption: string;
  key: Steps;
  icon?: ReactNode;
  completed: boolean;
}

export class CreateDistribution extends Component<
  CreateDistributionProps,
  CreateDistributionState
> {
  constructor(props: CreateDistributionProps) {
    super(props);
    this.state = {
      loadingSchoolData: false,
      currentStep: 1,
      selectedStep: 1,
      selectedDefinition: null,
      batchDefinitions: [],
      steps: [],
      processedBatches: [],
      loading: false,
      values: [],
      schoolDistribution: [],
      onUploadAssets: null,
      success: "",
      error: "",
      brands: [],
    };
  }

  componentDidMount(): void {
    if (this.state.batchDefinitions.length === 0) {
      this.updateBatchDefinitions();
    }
    this.getSteps();
  }

  getBatchSchools = (batch_id: string) => {
    FC_GetBatchSchools(batch_id, (loading, res) => {
      this.setState({ loading });
      if (res?.type === "SUCCESS") {
        this.setState({
          schoolDistribution: [
            ...this.state.schoolDistribution,
            {
              definition_id: batch_id,
              selectedSchools: res.data.map((school) => ({
                ...school,
                assets_booked: true,
              })),
            },
          ],
        });
      } else {
        return;
      }
    });
  };

  updateBatchDefinitions() {
    const batchDetails: BatchDefinitionInterface[] =
      this.props.currentBatch.batch_details.map((batch) => {
        if (batch.id) {
          if (!this.state.processedBatches.includes(batch.id)) {
            this.getBatchSchools(batch.id);
            this.setState({
              processedBatches: [...this.state.processedBatches, batch.id],
            });
          }
        }

        const allAttributes = Object.keys(batch.specification).map(
          (key: string) => ({
            name: key,
            selected: batch.specification[key] || "",
          })
        );

        return {
          batch_id: batch.batch_id || "",
          definition_id: batch.id || "",
          selectedCategory: {
            assets_categories_id: parseInt(batch.assets_categories_id || ""),
            assets_categories_name: batch.assets_categories_name || "",
          },
          selectedSubCategory: {
            name: batch.assets_sub_categories_name || "",
            assets_categories_id: parseInt(batch.assets_categories_id || ""),
            id: batch.assets_sub_categories_id || "",
          },
          selectedBrand: {
            id: batch.brand_id || "",
            name: batch.brand_name || "",
          },
          selectedAttributes: allAttributes,
          distributionLimit: batch.assets_number_limit || 0,
          schools: [],
          bookedAssets: 0,
        };
      });

    this.setState({ batchDefinitions: batchDetails });
  }

  getSteps() {
    const steps: StepsInterface[] = [
      {
        order: 1,
        caption: "Define distribution batch",
        key: Steps.Definition,
        icon: <BiCategoryAlt size={24} />,
        completed: false,
      },
      {
        order: 2,
        caption: "Distribute Assets",
        key: Steps.DistributeAssets,
        icon: <AiOutlineAppstoreAdd size={24} />,
        completed: false,
      },
    ];

    this.props.isDonor &&
      steps.push({
        order: 3,
        caption: "Upload assets",
        key: Steps.UploadAssets,
        icon: <GrNext size={24} />,
        completed: false,
      });

    this.setState({ steps });
  }

  checkSteps() {
    if (
      this.state.currentStep === 1 &&
      this.state.batchDefinitions.length > 0
    ) {
      const updatedSteps = this.state.steps.map((item) =>
        item.order === 1 ? { ...item, completed: true } : item
      );

      this.setState({
        currentStep: 2,
        steps: updatedSteps,
      });
    }
  }

  onChangeBatchStatus = (status: UpdateBatchStatus) => {
    this.setState({ loading: true });
    FC_UpdateBatchStatus(
      this.props.currentBatch.id,
      status,
      (
        loading: boolean,
        res: {
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({
            loading: true,
            success: "Status changed successfully!",
          });
          setTimeout(() => {
            this.props.onSuccess();
          }, 3000);
        }
        if (res?.type === "ERROR") {
          this.setState({ error: res.msg, loading: false, success: "" });
        }
      }
    );
  };

  render() {
    return (
      <Modal
        backDrop={true}
        theme={Themes.default}
        close={() => this.props.closeBatchCreationMode()}
        backDropClose={true}
        widthSizeClass={ModalSize.maxWidth}
        displayClose={false}
        padding={{
          title: undefined,
          body: undefined,
          footer: undefined,
        }}
      >
        <div className="flex flex-col gap-4 p-4 w-full h-full">
          <div className="flex justify-between items-start gap-2 text-lg w-full">
            <div className="flex items-center gap-2">
              <BackButton
                onClick={() => this.props.closeBatchCreationMode()}
                title="Back"
                className="bg-primary-50 hover:bg-primary-100 text-primary-800 text-sm font-normal rounded-md"
              />
              <div className="text-2xl font-bold">
                {this.props.currentBatch.title}
              </div>
            </div>
            {this.props.currentBatch.batch_status === BatchStatus.draft &&
              this.props.auth.user?.role?.role_id.toString() === "4" &&
              this.state.loading === false && (
                <div className="flex flex-row items-center justify-end gap-2">
                  <div
                    onClick={() =>
                      window.confirm("Are you sure do you want to approve?") ===
                        true &&
                      this.onChangeBatchStatus({
                        batch_status: BatchStatus.approved,
                        status: parseInt(this.props.currentBatch.status),
                        title: this.props.currentBatch.title,
                      })
                    }
                    className="bg-green-500 hover:bg-green-600 text-white px-5 py-2 rounded-md text-sm cursor-pointer"
                  >
                    Approve
                  </div>
                  <div
                    onClick={() =>
                      window.confirm("Are you sure do you want to reject?") ===
                        true &&
                      this.onChangeBatchStatus({
                        batch_status: BatchStatus.rejected,
                        status: parseInt(this.props.currentBatch.status),
                        title: this.props.currentBatch.title,
                      })
                    }
                    className="bg-red-50 text-red-600 hover:bg-red-500 hover:text-white px-5 py-2 rounded-md text-sm cursor-pointer"
                  >
                    Reject
                  </div>
                </div>
              )}
            {this.state.loading === true && <Loading />}
          </div>
          {this.state.error !== "" && (
            <div className="py-2">
              <Alert
                alertType={AlertType.DANGER}
                title={this.state.error}
                close={() => this.setState({ error: "", success: "" })}
                timeOut={10000}
              />
            </div>
          )}
          {this.state.success !== "" && (
            <div className="py-2">
              <Alert
                alertType={AlertType.SUCCESS}
                title={this.state.success}
                close={() => this.setState({ error: "", success: "" })}
                timeOut={10000}
              />
            </div>
          )}
          <div className="bg-gray-100 rounded-md h-min w-full flex">
            <div className="flex flex-col w-full bg-gray-50 h-full rounded-md relative">
              <ul className="flex flex-row items-center border border-gray-200 bg-gray-50 justify-start w-full p-0 rounded-lg">
                {this.state.steps.map((step) => (
                  <li
                    key={step.order}
                    onClick={() => {
                      this.setState({
                        currentStep: step.order,
                        selectedStep: step.order,
                      });
                    }}
                    className={`flex flex-row gap-2 text-black w-full cursor-pointer hover:font-bold p-4  ${
                      this.state.currentStep === step.order
                        ? "font-bold bg-accent-500 rounded-r-full"
                        : this.state.currentStep > step.order
                        ? "font-bold bg-accent-500 rounded-r-none"
                        : "font-normal"
                    }`}
                  >
                    <div className="flex flex-row items-center gap-2">
                      <AiFillCheckCircle
                        size={40}
                        className="text-accent-800"
                      />
                      <div className="flex flex-col">
                        <span className="text-xs ">Step {step.order}</span>
                        <span className="text-base">{step.caption}</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="w-full flex gap-2 bg-gray-50 p-2 h-1/2">
            {this.state.selectedStep === 1 && (
              <DefinitionStep
                batchDefinition={this.state.batchDefinitions}
                selectedDefinition={this.state.selectedDefinition}
                setBatchDefinitions={(def: BatchDefinitionInterface[]) =>
                  this.setState({ batchDefinitions: def })
                }
                setSelectedDefinition={(def: BatchDefinitionInterface) =>
                  this.setState({ selectedDefinition: def })
                }
                currentBatch={this.props.currentBatch}
                setCurrent={(step: number) =>
                  this.setState({ currentStep: step, selectedStep: step })
                }
                schoolDistribution={this.state.schoolDistribution}
                setBrands={(brands: BrandInterface[]) =>
                  this.setState({ brands: brands })
                }
                setSchoolDistribution={(
                  updated: SchoolDistributionInterface[]
                ) => this.setState({ schoolDistribution: updated })}
              />
            )}
            {this.state.selectedStep === 2 && (
              <SchoolDistribution
                setBatchDefinitions={(updated: BatchDefinitionInterface[]) =>
                  this.setState({ batchDefinitions: updated })
                }
                selectedDefinition={
                  this.state.selectedDefinition ||
                  this.state.batchDefinitions[0]
                }
                setSelectedDefinition={(def: BatchDefinitionInterface) =>
                  this.setState({ selectedDefinition: def })
                }
                batchDefinitions={this.state.batchDefinitions}
                schoolDistribution={this.state.schoolDistribution}
                setCurrent={(step: number) =>
                  this.setState({ currentStep: step, selectedStep: step })
                }
                setSchoolDistribution={(
                  updated: SchoolDistributionInterface[]
                ) => this.setState({ schoolDistribution: updated })}
                updateBatchDefinitions={() => this.updateBatchDefinitions}
                allSchoolAssetCount={this.props.allSchoolAssetCount}
                isDonor={this.props.isDonor}
              />
            )}
            {this.state.selectedStep === 3 && (
              <UploadDefinitionAssets
                selectedDefinition={
                  this.state.selectedDefinition ||
                  this.state.batchDefinitions[0]
                }
                setSelectedDefinition={(def: BatchDefinitionInterface) =>
                  this.setState({ selectedDefinition: def })
                }
                setCurrent={(step: number) =>
                  this.setState({ currentStep: step, selectedStep: step })
                }
                batchDefinitions={this.state.batchDefinitions}
                schoolDistribution={this.state.schoolDistribution}
                brands={this.state.brands}
                setCreateDistribution={() =>
                  this.props.closeBatchCreationMode()
                }
                onUploadNewAssets={() =>
                  this.setState({
                    onUploadAssets: this.state.selectedDefinition,
                  })
                }
                auth={this.props.auth}
              />
            )}

            {this.state.selectedStep === 4 &&
              isAccessAuthorized(
                this.props.auth,
                UserAccessList.RECEIVE_DONATIONS
              ) === true && (
                <UploadDefinitionAssets
                  selectedDefinition={
                    this.state.selectedDefinition ||
                    this.state.batchDefinitions[0]
                  }
                  setSelectedDefinition={(def: BatchDefinitionInterface) =>
                    this.setState({ selectedDefinition: def })
                  }
                  setCurrent={(step: number) =>
                    this.setState({ currentStep: step, selectedStep: step })
                  }
                  batchDefinitions={this.state.batchDefinitions}
                  schoolDistribution={this.state.schoolDistribution}
                  setCreateDistribution={() =>
                    this.props.closeBatchCreationMode()
                  }
                  onUploadNewAssets={() =>
                    this.setState({
                      onUploadAssets: this.state.selectedDefinition,
                    })
                  }
                  auth={this.props.auth}
                  brands={[]}
                />
              )}
          </div>
        </div>
      </Modal>
    );
  }
}