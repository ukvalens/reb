import React, { Component } from "react";
import BackButton from "../../Fragments/BackButton";
import {
  AssignedTraineeInterface,
  SSLReportInterface,
  UserRoleInterface,
} from "../../../actions";
import Loading from "../../Loading/Loading";
import { DATE } from "../../../utils/functions";
import { BsCheckCircle } from "react-icons/bs";

interface CoPReportDetailsProps {
  loading: boolean;
  selectedSchool: SSLReportInterface;
  roles: UserRoleInterface[] | null;
  onBack: () => void;
}

interface CoPReportDetailsState {}

export class CoPReportDetails extends Component<
  CoPReportDetailsProps,
  CoPReportDetailsState
> {
  constructor(props: CoPReportDetailsProps) {
    super(props);
    this.state = {};
  }
  getRoleName = (role_id: string) => {
    if (this.props.roles === null) {
      return "";
    }
    const res = this.props.roles.find(
      (itm) => itm.role_id.toString() === role_id.toString()
    );
    if (res !== undefined) {
      return res.role;
    } else {
      return "";
    }
  };
  render() {
    return (
      <div
        className="h-full overflow-y-auto"
        style={{ height: "calc(100vh - 86px)" }}
      >
        <div className="p-3 border-b flex flex-row items-center gap-2 w-full">
          <BackButton
            title="Back"
            className="text-sm bg-gray-100 hover:bg-gray-200 text-black rounded-lg"
            onClick={this.props.onBack}
          />
          <div>
            <div className="font-bold text-primary-800">
              {this.props.selectedSchool.school_code} -{" "}
              {this.props.selectedSchool.school_name} Report
            </div>
          </div>
        </div>
        <div
          className="w-full h-full p-3 overflow-x-auto overflow-y-auto bg-gray-100"
          style={{ height: "calc(100vh - 151px)" }}
        >
          {this.props.loading === true || this.props.roles === null ? (
            <div className="p-4 rounded-md bg-white pt-6">
              <Loading />
            </div>
          ) : (
            <div className="p-4 rounded-md bg-white">
              <div className="mb-2 pb-2 border-b">
                <div className="text-xs font-light">
                  Itariki igaragaza igihe inama y’ihuriro yabereyeho
                </div>
                <div className="font-bold text-sm mt-1">
                  {DATE(this.props.selectedSchool.meeting_date, "DD/MM/YYYY")}
                </div>
              </div>
              <div className="mb-2 pb-2 border-b">
                <div className="text-xs font-light">
                  Ibyagenze neza mu nama y’ihuriro
                </div>
                <div className="font-bold text-sm pt-1">
                  {(
                    JSON.parse(
                      this.props.selectedSchool.meeting_benefits
                    ) as string[]
                  ).map((item, i) => (
                    <div
                      className="bg-white flex flex-row items-center gap-1 rounded-md px-2 py-1 text-xs mb-1"
                      key={i + 1}
                    >
                      <div>
                        <BsCheckCircle className="text-base text-primary-700" />
                      </div>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mb-2 pb-2 border-b">
                <div className="text-xs font-light">
                  Ibikeneye kunozwa cyangwa n’imbogamizi zagaragaye
                </div>
                <div className="font-bold text-sm pt-1">
                  {(
                    JSON.parse(
                      this.props.selectedSchool.meeting_drawback
                    ) as string[]
                  ).map((item, i) => (
                    <div
                      className="bg-white flex flex-row items-center gap-1 rounded-md px-2 py-1 text-xs mb-1"
                      key={i + 1}
                    >
                      <div>
                        <BsCheckCircle className="text-base text-primary-700" />
                      </div>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mb-2 pb-2 border-b">
                <div className="text-xs font-light">
                  Ingamba zifashishijwe mu gukemura imbogamizi
                </div>
                <div className="font-bold text-sm pt-1">
                  {(
                    JSON.parse(
                      this.props.selectedSchool.meeting_strategy
                    ) as string[]
                  ).map((item, i) => (
                    <div
                      className="bg-white flex flex-row items-center gap-1 rounded-md px-2 py-1 text-xs mb-1"
                      key={i + 1}
                    >
                      <div>
                        <BsCheckCircle className="text-base text-primary-700" />
                      </div>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mb-2 pb-2 border-b">
                <div className="text-xs font-light">
                  Ibindi: Ibibazo bitashoboye gukemuka biza gushyikirizwa
                  umuyobozi w’ikigo k’ishuri
                </div>
                <div className="font-bold text-sm pt-1">
                  {(
                    JSON.parse(
                      this.props.selectedSchool.drawback_to_submit_at_school
                    ) as string[]
                  ).map((item, i) => (
                    <div
                      className="bg-white flex flex-row items-center gap-1 rounded-md px-2 py-1 text-xs mb-1"
                      key={i + 1}
                    >
                      <div>
                        <BsCheckCircle className="text-base text-primary-700" />
                      </div>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mb-2 pb-2 border-b">
                <div className="text-xs font-light">
                  Amazina y’uwayoboye inama n’icyo akora
                </div>
                <div className="font-bold text-sm mt-1">
                  {
                    (
                      JSON.parse(
                        this.props.selectedSchool.meeting_supervisor
                      ) as AssignedTraineeInterface
                    ).traineeName
                  }{" "}
                  (
                  {
                    (
                      JSON.parse(
                        this.props.selectedSchool.meeting_supervisor
                      ) as AssignedTraineeInterface
                    ).traineePhone
                  }
                  )
                  <span className="bg-primary-700 text-white rounded-full text-xs px-2 py-1 ml-1">
                    {this.getRoleName(
                      this.props.selectedSchool.meeting_supervisor_occupation
                    )}
                  </span>
                </div>
              </div>
              {/*  */}
              <div className="text-xs font-light mt-4 mb-1">
                Urutonde rw’abitabiriye inama y’ihuriro
              </div>
              <table className="text-xs min-w-full text-left bg-white">
                <thead>
                  <tr>
                    <th className="border p-2 text-center">#</th>
                    <th className="border p-2 truncate">Staff code</th>
                    <th className="border p-2 truncate">Full name</th>
                    <th className="border p-2 truncate">Gender</th>
                    <th className="border p-2 truncate">NID</th>
                    <th className="border p-2">Phone number</th>
                    <th className="border p-2">Email</th>
                  </tr>
                </thead>
                <tbody>
                  {this.props.selectedSchool?.meeting_attendance.map(
                    (participant, p) => (
                      <tr key={p + 1}>
                        <td className="border p-2 text-center">{p + 1}</td>
                        <td className="border p-2">{participant.staff_code}</td>
                        <td className="border p-2 truncate">
                          {participant.full_name}
                        </td>
                        <td className="border p-2">{participant.gender}</td>
                        <td className="border p-2">{participant.nid}</td>
                        <td className="border p-2">
                          {participant.phone_number}
                        </td>
                        <td className="border p-2">{participant.email}</td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
              <div className="mb-2 pb-2 border-b mt-4">
                <div className="text-xs font-light">
                  Itariki y’inama y’ubutaha
                </div>
                <div className="font-bold text-sm mt-1">
                  {DATE(
                    this.props.selectedSchool.next_meeting_date,
                    "DD/MM/YYYY"
                  )}
                </div>
              </div>
              <div className="mb-2 pb-2">
                <div className="text-xs font-light">
                  Umuyobozi w’inama y’ubutaha
                </div>
                <div className="font-bold text-sm mt-1">
                  {
                    (
                      JSON.parse(
                        this.props.selectedSchool.next_meeting_superviser
                      ) as AssignedTraineeInterface
                    ).traineeName
                  }{" "}
                  (
                  {
                    (
                      JSON.parse(
                        this.props.selectedSchool.next_meeting_superviser
                      ) as AssignedTraineeInterface
                    ).traineePhone
                  }
                  )
                  <span className="bg-white text-accent-900 border border-accent-800 font-light rounded-full text-xs px-2 py-1 ml-1">
                    {this.getRoleName(
                      (
                        JSON.parse(
                          this.props.selectedSchool.next_meeting_superviser
                        ) as AssignedTraineeInterface
                      ).role_id
                    )}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
}
