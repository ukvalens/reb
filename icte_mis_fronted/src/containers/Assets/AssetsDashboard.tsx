import React, { Component } from "react";

interface loadingProps {
  Loading: boolean;
}

export class AssetsDashboard extends Component<loadingProps> {
  constructor(props: loadingProps) {
    super(props);
    this.state = {
      loading: false,
    };
  }
  render() {
    return (
      <div className="bg-white m-4 h-full grid grid-cols-12">Dashboard</div>
    );
  }
}
