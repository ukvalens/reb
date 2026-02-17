import { Component } from "react";
import Papa from "papaparse";
import { FC_DistributeAssets, SchoolAssetsInterface } from "../../actions";

interface CsvData {
  [key: string]: string; // Dynamic interface for CSV data
}

interface DistributionDataCsvToJsonProps {}

interface DistributionDataCsvToJsonState {
  jsonData: SchoolAssetsInterface[];
  error: string | null;
  loading: boolean;
}

export class DistributionDataCsvToJson extends Component<
  DistributionDataCsvToJsonProps,
  DistributionDataCsvToJsonState
> {
  constructor(props: DistributionDataCsvToJsonProps) {
    super(props);
    this.state = {
      jsonData: [],
      error: null,
      loading: false,
    };
  }

  handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files![0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = (e) => {
      const text = e.target!.result as string;
      Papa.parse(text, {
        header: true, // Assume headers are present in the first row
        complete: (results: any) => {
          const data = results.data as CsvData[]; // Type assertion for CSV data
          //   this.setState({ csvData: data });

          try {
            const jsonData = data.map((row) => ({ ...row })); // Convert to JSON objects
            console.log("JSON DATA: ", jsonData);
            this.setState({
              jsonData: jsonData as unknown as SchoolAssetsInterface[],
              error: null,
            });
          } catch (error) {
            this.setState({ error: "Error converting CSV to JSON" });
          }
        },
        error: (err: any) => {
          this.setState({ error: `Error parsing CSV: ${err.message}` });
        },
      });
    };

    reader.readAsText(file);
  };

  distributeAssets = () => {
    if (this.state.jsonData.length > 0) {
      FC_DistributeAssets(
        {
          school_distribution: this.state.jsonData.map((item) => ({
            school_code: item.school_code,
            assets_number_limit: parseInt(item.assets_number_limit.toString()),
            batch_details_id: item.batch_details_id,
            batch_id: item.batch_id,
            level_code: item.level_code,
          })),
        },
        (
          loading: boolean,
          res: {
            data:
              | { school_code: string; school_current_assets: number }[]
              | null;
            msg: string;
            type: "SUCCESS" | "ERROR";
          } | null
        ) => {
          this.setState({ loading: loading });
          console.log("test data: ", res?.data);
        }
      );
    }
  };

  render() {
    const { jsonData, error } = this.state;

    return (
      <div>
        <div className="mt-3 bg-white rounded-xl p-4">
          <div>
            <input type="file" accept=".csv" onChange={this.handleFileUpload} />
          </div>
          <div
            onClick={() => this.distributeAssets()}
            className="px-3 py-2 cursor-pointer bg-primary-800 text-white w-max mt-3 rounded-xl"
          >
            Distribute Assets
          </div>
        </div>
        {error && <p style={{ color: "red" }}>{error}</p>}
        {/* Display JSON data (optional) */}
        {jsonData.length > 0 && <pre>{JSON.stringify(jsonData, null, 2)}</pre>}
      </div>
    );
  }
}
