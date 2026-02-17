import React, { ChangeEvent, Component } from "react";
import { CategoryInterface, SchoolInterface } from "../../actions";
import { BsCheckCircleFill } from "react-icons/bs";
import { MdKeyboardArrowDown } from "react-icons/md";
import SelectCustom from "../../components/SelectCustom/SelectCustom";
import { RiFileExcel2Line } from "react-icons/ri";
import { capitalizeFirstLetters } from "../../utils/functions";
import { DownloadTemplate } from "./DownloadTemplate";

interface DataMigrationFormProps {
  selectedSchool: SchoolInterface;
  onSelectFile: (file: File) => void;
  selectedFile: File | null;
  selectedCategory: CategoryInterface | null;
  setSelectedCategory: (selectedCategory: CategoryInterface) => void;
  onOpenValidationTable: (status: boolean) => void;
  categories: CategoryInterface[];
}
interface DataMigrationFormState {
  loading: boolean;
  openSelectCategory: boolean;
  openSelectSubCategory: boolean;
  openSelectBrand: boolean;
  error: string;
  loadingSubcategories: boolean;
  fileInput: HTMLInputElement | null;
}

export class DataMigrationForm extends Component<
  DataMigrationFormProps,
  DataMigrationFormState
> {
  constructor(props: DataMigrationFormProps) {
    super(props);
    this.state = {
      loading: false,
      openSelectCategory: this.props.selectedCategory === null ? true : false,
      openSelectSubCategory: false,
      openSelectBrand: false,
      error: "",
      loadingSubcategories: false,
      fileInput: null,
    };
  }

  setFileInputRef = (element: HTMLInputElement | null) => {
    this.setState({ fileInput: element });
  };

  handleClick = () => {
    if (this.state.fileInput) {
      this.state.fileInput.click();
    }
  };

  handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (
      event.target.files !== null &&
      event.target.files.length > 0 &&
      this.props.selectedCategory !== null
    ) {
      const validTypes = [
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
        "application/vnd.ms-excel", // .xls
      ];

      if (!validTypes.includes(event.target.files[0].type)) {
        this.setState({
          error: "Please upload a valid Excel file (.xlsx or .xls).",
        });
      } else {
        this.props.onSelectFile(event.target.files[0]);
      }
    }
  };

  componentDidUpdate(prevProps: DataMigrationFormProps) {
    if (
      prevProps.selectedFile !== this.props.selectedFile &&
      this.props.selectedFile === null &&
      this.state.fileInput
    ) {
      // eslint-disable-next-line
      this.state.fileInput.value = "";
    }
  }
  render() {
    return (
      <div className="col-span-12 md:col-span-4 pl-2">
        <div className="text-sm mb-4">
          <div>Selected School</div>
          <div className="font-bold text-accent-900">
            {this.props.selectedSchool.school_code} -{" "}
            {this.props.selectedSchool.school_name}
          </div>
        </div>

        <div className="mb-3 flex flex-col items-center justify-between gap-2">
          <div className="relative w-full">
            <div className="text-xs mb-1">Asset Category</div>
            <div
              onClick={() =>
                this.setState({
                  openSelectCategory: !this.state.openSelectCategory,
                  openSelectSubCategory: false,
                })
              }
              className={`flex flex-row items-center justify-between w-full border rounded-lg p-2 pl-3 cursor-pointer ${
                this.props.selectedCategory !== null
                  ? "bg-accent-400 text-accent-950 border-none"
                  : "text-gray-400 hover:border-primary-400 hover:text-primary-800"
              }`}
            >
              {this.props.selectedCategory === null ? (
                <div className="text-sm font-bold"></div>
              ) : (
                <div className="flex flex-row items-center gap-2">
                  <div>
                    <BsCheckCircleFill className="text-xl text-green-600" />
                  </div>
                  <div className="font-bold text-sm text-black">
                    {capitalizeFirstLetters(
                      this.props.selectedCategory.assets_categories_name
                    )}
                  </div>
                </div>
              )}
              <div>
                <MdKeyboardArrowDown className="text-xl" />
              </div>
            </div>
            {this.state.openSelectCategory === true && (
              <div className="absolute left-0 right-0 z-10 pt-1 animate__animated animate__fadeInRight animate__faster">
                <SelectCustom
                  loading={this.state.loading}
                  id={"assets_categories_id"}
                  title={"assets_categories_name"}
                  close={() => this.setState({ openSelectCategory: false })}
                  data={this.props.categories ?? []}
                  click={(data: {
                    assets_categories_id: string;
                    assets_categories_name: string;
                  }) => {
                    const selected = this.props.categories.find(
                      (itm) =>
                        itm.assets_categories_id.toString() ===
                        data.assets_categories_id.toString()
                    );
                    if (selected !== undefined) {
                      this.setState({
                        openSelectCategory: false,
                        error: "",
                      });
                      this.props.setSelectedCategory(selected);
                      this.props.onOpenValidationTable(true);
                    }
                  }}
                />
              </div>
            )}
          </div>

          {this.props.selectedCategory !== null && (
            <DownloadTemplate
              selectedCategory={this.props.selectedCategory}
              selectedSchool={this.props.selectedSchool}
            />
          )}
          <div className="flex flex-col items-center justify-center bg-gray-100 p-5 rounded-lg w-full">
            <div className="mb-3">
              <RiFileExcel2Line className="text-6xl text-gray-300" />
            </div>
            <div className="flex items-center justify-center w-full">
              <button
                type="button"
                onClick={this.handleClick}
                className="px-4 py-3 rounded-lg truncate w-full text-center shadow-sm uppercase text-sm font-medium text-white bg-primary-700 hover:bg-primary-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                {this.props.selectedFile === null
                  ? "Select Assets File (Excel)"
                  : this.props.selectedFile.name}
              </button>
              <input
                type="file"
                ref={this.setFileInputRef}
                onChange={this.handleFileChange}
                className="hidden"
              />
            </div>
          </div>
          <div
            onClick={() => this.props.onOpenValidationTable(true)}
            className="text-sm text-yellow-600 underline cursor-pointer hover:text-primary-700"
          >
            Open Validation Table
          </div>
          {/* {this.props.selectedCategory !== null && (
            <div
              onClick={() => this.props.onOpenValidationTable(true)}
              className="text-sm text-primary-700 hover:underline cursor-pointer hover:text-primary-800"
            >
              View school {this.props.selectedCategory.assets_categories_name}
            </div>
          )} */}
        </div>
      </div>
    );
  }
}
