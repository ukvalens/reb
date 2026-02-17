import React, { Component } from "react";
import { connect } from "react-redux";
import {
  Auth,
  DistrictLocationItem,
  SchoolInterface,
  System,
} from "../../actions";
import { StoreState } from "../../reducers";
import { MdSchool } from "react-icons/md";
import { NoResultFound } from "../../components/Fragments/NoResultFound";
import { NationalNavigation } from "./NationalNavigation";
import { SchoolDetails } from "./SchoolDetails";
import Loading from "../../components/Loading/Loading";

interface SchoolProfileProps {
  auth: Auth;
  system: System;
}
interface SchoolProfileState {
  loading: boolean;
  selectedSchool: SchoolInterface | null;
  selectedDistrict: DistrictLocationItem | null;
  schoolsList: SchoolInterface[];
}

class _SchoolProfile extends Component<SchoolProfileProps, SchoolProfileState> {
  constructor(props: SchoolProfileProps) {
    super(props);
    this.state = {
      loading: false,
      selectedSchool: null,
      selectedDistrict: null,
      schoolsList: [],
    };
  }
  componentDidMount(): void {
    this.setState({ loading: true });
    if (this.props.auth.user !== null) {
      // Check for the selected school
      if (this.props.auth.user.school !== null) {
        this.setState({ selectedSchool: this.props.auth.user.school });
      }
      // Check for the selected district
      if (this.props.auth.user.district !== null) {
        this.setState({ selectedDistrict: this.props.auth.user.district });
      }
      this.setState({ loading: false });
    }
  }
  render() {
    if (this.props.auth.user === null) {
      return <NoResultFound />;
    }
    if (this.state.selectedSchool !== null) {
      return (
        <SchoolDetails
          auth={this.props.auth}
          selectedSchool={this.state.selectedSchool}
          setSelectedSchool={(selectedSchool: SchoolInterface | null) =>
            this.setState({ selectedSchool: selectedSchool })
          }
        />
      );
    }
    return (
      <div>
        <div className="flex flex-row items-center gap-2 bg-white rounded-lg p-3">
          <div>
            <MdSchool className="text-5xl text-primary-700" />
          </div>
          <div>
            <div className="font-bold text-2xl">School Profile</div>
            <div className="text-sm text-gray-500 -mt-1">
              View school assets summary and report
            </div>
          </div>
        </div>
        {this.state.loading === true ? (
          <div className="rounded-lg p-3 bg-white mt-2">
            <Loading />
          </div>
        ) : (
          this.props.auth.user.school === null && (
            <div className="pt-2">
              <NationalNavigation
                selectedSchool={this.state.selectedSchool}
                setSelectedSchool={(selectedSchool: SchoolInterface | null) =>
                  this.setState({ selectedSchool: selectedSchool })
                }
                selectedDistrict={this.state.selectedDistrict}
                onSetSelectedDistrict={(
                  selectedDistrict: DistrictLocationItem | null
                ) => this.setState({ selectedDistrict: selectedDistrict })}
                schoolsList={this.state.schoolsList}
                onSetSchoolsList={(schoolsList: SchoolInterface[]) =>
                  this.setState({ schoolsList: schoolsList })
                }
                auth={this.props.auth}
              />
            </div>
          )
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

export const SchoolProfile = connect(mapStateToProps, {})(_SchoolProfile);