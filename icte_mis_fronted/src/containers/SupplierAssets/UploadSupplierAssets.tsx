import React, { Component } from "react";
import { connect } from "react-redux";
import { StoreState } from "../../reducers";
import { Auth, System } from "../../actions";
import { UploadAssetStock } from "../../components/UploadAssetStock/UploadAssetStock";
import { Redirect } from "react-router";

interface UploadSupplierAssetsProps {
  auth: Auth;
  system: System;
}
interface UploadSupplierAssetsState {
  loading: boolean;
  redirect: boolean;
}

class _UploadSupplierAssets extends Component<
  UploadSupplierAssetsProps,
  UploadSupplierAssetsState
> {
  constructor(props: UploadSupplierAssetsProps) {
    super(props);
    this.state = {
      loading: false,
      redirect: false,
    };
  }
  render() {
    if (this.state.redirect === true) {
      return <Redirect to={"/supplier-assets"} />;
    }
    return (
      <div>
        {this.props.auth.user !== null && (
          <UploadAssetStock
            supplier_id={this.props.auth.user.user_info.user_id}
            onGoBack={() => this.setState({ redirect: true })}
            onSuccess={() => this.setState({ redirect: true })}
          />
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

export const UploadSupplierAssets = connect(
  mapStateToProps,
  {}
)(_UploadSupplierAssets);