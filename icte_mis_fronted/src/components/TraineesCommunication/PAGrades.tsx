import { Component } from "react";
import BackButton from "../Fragments/BackButton";
import { FC_GetPAGrades, PAGradeInterface } from "../../actions";
import LoaderComponent from "../Loading/LoaderComponent";
import { commaFy, search } from "../../utils/functions";
import Alert, { AlertType } from "../Alert/Alert";
import { TrainingDataInterface } from "./TrainingFlow";
import SearchInput from "../Fragments/SearchInput";
import Chart from "react-apexcharts";
import { NoResultFound } from "../Fragments/NoResultFound";

interface PAGradesProps {
  training: TrainingDataInterface;
  onBack: () => void;
}
interface PAGradesState {
  trainees: PAGradeInterface[];
  loading: boolean;
  error: string;
  success: string;
  searchData: string;
  options: {
    chart: {
      id: string;
    };
    xaxis: {
      categories: string[];
    };
  };
  series: {
    name: string;
    data: number[];
  }[];
  labels: string[];
  pass: number[];
}

export class PAGrades extends Component<PAGradesProps, PAGradesState> {
  constructor(props: PAGradesProps) {
    super(props);
    this.state = {
      trainees: [],
      loading: false,
      error: "",
      success: "",
      searchData: "",
      options: {
        chart: {
          id: "basic-bar",
        },
        xaxis: {
          categories: [
            "0-20",
            "21-40",
            "41-60",
            "61-80",
            "81-100",
            "101-110",
            "111-120",
          ],
        },
      },
      pass: [44, 55],
      series: [
        {
          name: "series-1",
          data: [30, 40, 45, 50, 49, 60, 70],
        },
      ],
      labels: ["A", "B"],
    };
  }

  getPAGrades = () => {
    this.setState({ loading: true });
    FC_GetPAGrades(
      this.props.training.courseId,
      (
        loading: boolean,
        res: {
          data: PAGradeInterface[];
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        this.setState({ loading: loading });
        if (res?.type === "SUCCESS") {
          this.setState({ trainees: res.data, loading: false, error: "" });
        }
        if (res?.type === "ERROR") {
          this.setState({ error: res.msg, trainees: [], loading: false });
        }
      }
    );
  };

  componentDidMount(): void {
    this.getPAGrades();
  }

  FilteredData = () => {
    if (this.state.searchData === "") {
      return this.state.trainees;
    }

    return this.state.trainees.filter((trainee) =>
      Object.values(trainee).some((value) =>
        value
          .toString()
          .toLowerCase()
          .includes(this.state.searchData.toLowerCase())
      )
    );
  };

  render() {
    if (this.state.trainees.length === 0 && this.state.loading === false) {
      return (
        <NoResultFound
          title="No Trainees Found"
          description="No Trainees Found"
          button={
            <BackButton
              title={"Back"}
              className="bg-white hover:bg-primary-800 hover:text-white text-primary-800 text-sm rounded-md"
              onClick={this.props.onBack}
            />
          }
        />
      );
    }

    return (
      <div className="rounded-md bg-primary-50 p-2 animate__animated animate__fadeIn animate__faster">
        <div className="flex flex-row items-center gap-2 justify-between w-full mb-3">
          <div className="flex flex-row items-center gap-2">
            <BackButton
              title={"Back"}
              className="bg-white hover:bg-primary-800 hover:text-white text-primary-800 text-sm rounded-md"
              onClick={this.props.onBack}
            />
            <div>
              <div className="font-bold text-base">
                {this.state.trainees.length > 0
                  ? this.state.trainees[0].fullname
                  : this.props.training.enrolled}
              </div>
              <div className="text-xs">
                <span className="font-semibold">
                  {this.props.training.enrolled}
                </span>
              </div>
            </div>
          </div>
        </div>
        {this.state.loading === true ? (
          <LoaderComponent />
        ) : (
          <div>
            {this.state.error !== "" && (
              <div className="py-2">
                <Alert
                  alertType={AlertType.DANGER}
                  title={this.state.error}
                  close={() => this.setState({ error: "", success: "" })}
                />
              </div>
            )}
            {this.state.success !== "" && (
              <div className="py-2">
                <Alert
                  alertType={AlertType.SUCCESS}
                  title={this.state.success}
                  close={() => this.setState({ error: "", success: "" })}
                />
              </div>
            )}
            <div className="w-full flex pt-2 justify-between gap-4">
              <div className="app">
                <div className="row">
                  <div className="mixed-chart">
                    <Chart
                      options={this.state.options}
                      series={this.state.series}
                      type="bar"
                      width={500}
                      height={150}
                    />
                  </div>
                </div>
              </div>
              <div className="donut">
                <Chart
                  options={{
                    labels: ["MALE", "FEMALE"],
                    chart: {
                      type: "donut",
                      background: "transparent",
                    },
                    responsive: [
                      {
                        breakpoint: 480,
                        options: {
                          chart: {
                            width: 100,
                          },
                          legend: {
                            position: "bottom",
                          },
                        },
                      },
                    ],
                    theme: {
                      mode: "light",
                    },
                    colors: ["#1999d1", "#ff9a2f"],
                    fill: {
                      colors: ["#1999d1", "#ff9a2f"],
                    },
                    dataLabels: {
                      style: {
                        colors: ["#fff", "#fff"],
                      },
                    },
                  }}
                  series={this.state.pass}
                  type="donut"
                  width="380"
                  height={150}
                />
              </div>
            </div>
            <div className="w-full flex pt-2 justify-between gap-4">
              <div className="text-base font-bold mb-2 pl-2">
                List of Trainees
              </div>
              <div className="flex flex-row items-center justify-end">
                <SearchInput
                  searchData={this.state.searchData}
                  onChange={(value: string) =>
                    this.setState({ searchData: value })
                  }
                />
              </div>
            </div>
            <div
              className="w-full overflow-x-auto pt-2 overflow-y-auto"
              style={{ height: "calc(100vh - 333px)" }}
            >
              <div className="w-full overflow-x-auto">
                {this.state.loading === null ? (
                  <LoaderComponent />
                ) : this.FilteredData().length > 0 ? (
                  <table className="min-w-full text-left text-xs bg-white">
                    <thead>
                      <tr>
                        <th className="border border-primary-300 p-2 text-center">
                          #
                        </th>
                        <th className="border border-primary-300 p-2 truncate">
                          Names
                        </th>
                        <th className="border border-primary-300 p-2 truncate">
                          Email
                        </th>
                        <th className="border border-primary-300 p-2 truncate">
                          Grade
                        </th>
                        <th className="border border-primary-300 p-2 truncate">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {this.FilteredData().map((item, i) => (
                        <tr className="cursor-pointer" key={i}>
                          <td className="border border-primary-300 p-2 text-center w-1">
                            {commaFy(i + 1)}
                          </td>
                          <td className="border border-primary-300 p-2 truncate">
                            {item.firstname} {item.lastname}
                          </td>
                          <td className="border border-primary-300 p-2 truncate w-1">
                            {item.email}
                          </td>
                          <td className="border border-primary-300 p-2 truncate w-1">
                            {item.finalgrade}
                          </td>
                          <td className="border border-primary-300 p-2 truncate w-1">
                            {item.finalgrade === "0.00" ? "" : "PASS"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <NoResultFound
                    title="No Trainees Found"
                    description="No Trainees Found"
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
}
