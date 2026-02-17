import React, { Component } from "react";
import { CategoryInterface, SchoolInterface } from "../../actions";
import ExportToExcel from "../../components/GenerateReport/ExportToExcel";

interface DownloadTemplateProps {
  selectedCategory: CategoryInterface;
  selectedSchool: SchoolInterface;
}
interface DownloadTemplateState {}

export class DownloadTemplate extends Component<
  DownloadTemplateProps,
  DownloadTemplateState
> {
  constructor(props: DownloadTemplateProps) {
    super(props);
    this.state = {};
  }

  getExcelTemplate = () => {
    var tempData: {
      asset_code: string;
      serial_number: string;
      subcategory: string;
      brand: string;
      condition: string;
      level: string;
      user: string;
      price: string;
      delivery_date: string;
      warranty_period: string;
      distribution_date: string;
      currency: string;
      supplier: string;
    } = {
      asset_code: "",
      serial_number: "",
      subcategory: "",
      brand: "",
      condition: "",
      level: "",
      user: "",
      price: "",
      delivery_date: "",
      warranty_period: "",
      distribution_date: "",
      currency: "",
      supplier: "",
    };

    var response: any = {
      asset_code: tempData.asset_code,
      serial_number: tempData.serial_number,
    };
    for (const attribute of this.props.selectedCategory.attributes ?? []) {
      response = {
        [attribute.name]: "",
        ...response,
      };
    }

    return [
      {
        asset_code: "",
        serial_number: "",
        subcategory: "",
        brand: "",
        ...response,
        condition: "",
        level: "",
        user: "",
        price: "",
        delivery_date: "",
        warranty_period: "",
        distribution_date: "",
        currency: "",
        supplier: "",
      },
    ];
  };

  render() {
    return (
      <div className="w-full">
        <ExportToExcel
          fileData={this.getExcelTemplate()}
          fileName={`${this.props.selectedCategory.assets_categories_name} ${this.props.selectedSchool.school_name} ASSETS`}
          className="border border-primary-700 text-primary-700 font-bold hover:text-white hover:bg-primary-700 w-full text-center rounded-lg flex flex-row items-center justify-center gap-2 px-4 py-2"
          btnName={`Download Excel Template`}
        />
      </div>
    );
  }
}
