import React, { Component } from "react";
import { connect } from "react-redux";
import { StoreState } from "../../reducers";
import { Auth, System } from "../../actions";
import {
  FC_GetAllSuppliers,
  SupplierInterface,
  SupplierType,
} from "../../actions/suppliers.actions";
import { MdFormatListBulleted } from "react-icons/md";
import LoaderComponent from "../../components/Loading/LoaderComponent";
import { capitalizeFirstLetters } from "../../utils/functions";
import { BsArrowRight } from "react-icons/bs";
import { AssetsApproval } from "./AssetsApproval";

interface ViewSuppliersDonorsAssetsProps {
  auth: Auth;
  system: System;
}
interface ViewSuppliersDonorsAssetsState {
  loading: boolean;
  suppliers: SupplierInterface[] | null;
  error: string;
  selectedSupplier: SupplierInterface | null;
}

class _ViewSuppliersDonorsAssets extends Component<
  ViewSuppliersDonorsAssetsProps,
  ViewSuppliersDonorsAssetsState
> {
  constructor(props: ViewSuppliersDonorsAssetsProps) {
    super(props);
    this.state = {
      loading: false,
      suppliers: null,
      error: "",
      selectedSupplier: null,
    };
  }
  getSuppliers = () => {
    this.setState({ loading: true });
    FC_GetAllSuppliers((loading, res) => {
      this.setState({ loading: loading });
      if (res?.type === "SUCCESS") {
        this.setState({ suppliers: res.data, loading: false });
      }
    });
  };
  componentDidMount(): void {
    this.getSuppliers();
  }
  render() {
    if (this.state.selectedSupplier !== null) {
      return (
        <AssetsApproval
          supplierDonor={this.state.selectedSupplier}
          onSuccess={() => {
            this.setState({ suppliers: null, selectedSupplier: null });
            this.getSuppliers();
          }}
          onBack={() => this.setState({ selectedSupplier: null })}
        />
      );
    }
    return (
      <div>
        <div className="flex flex-row items-start justify-between gap-3 w-full pt-2">
          <div className="flex flex-row items-center gap-2 py-3 pl-2">
            <div>
              <MdFormatListBulleted className="text-4xl text-primary-700" />
            </div>
            <div>
              <div className="font-bold text-2xl uppercase -mb-1">
                Suppliers & Donors Assets
              </div>
              <div className="text-sm text-gray-500">
                Choose supplier & donor to view assets list
              </div>
            </div>
          </div>
        </div>
        {this.state.loading === true || this.state.suppliers === null ? (
          <LoaderComponent />
        ) : (
          <div className="">
            {this.state.suppliers.map((item, i) => (
              <div
                className="bg-gray-100 hover:bg-white cursor-pointer px-4 py-2 rounded-lg mb-2 flex flex-row items-center justify-between gap-3"
                key={i + 1}
                onClick={() => this.setState({ selectedSupplier: item })}
              >
                <div>
                  <div className="text-lg font-bold">
                    {capitalizeFirstLetters(item.name)}
                  </div>
                  <div
                    className={`text-xs ${
                      item.type === SupplierType.DONOR
                        ? "text-green-600"
                        : "text-accent-900"
                    }`}
                  >
                    {capitalizeFirstLetters(item.type.toLocaleLowerCase())}
                  </div>
                </div>
                <div>
                  <BsArrowRight className="text-xl" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }
}

const mapStateToProps = ({
  auth,
  system,
}: StoreState): {
  auth: Auth;
  system: System;
} => {
  return {
    auth,
    system,
  };
};

export const ViewSuppliersDonorsAssets = connect(
  mapStateToProps,
  {}
)(_ViewSuppliersDonorsAssets);
