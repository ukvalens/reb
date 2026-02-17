import { UploadedAssetsInterface } from "../../actions/assets.action";

interface ViewAssetProps {
  selectedAsset: UploadedAssetsInterface;
  assetBrand: string;
  assetSubCategory: string;
  onClose: () => void;
}

const ViewAsset = (props: ViewAssetProps) => {
  return (
    <div className="p-1 px-3">
      <div className="bg-primary-50 rounded-lg my-2 p-4">
        <div className="font-bold mb-2 -mt-1 text-xl uppercase">View Asset</div>
        <div className="w-full overflow-x-auto">
          <table className="min-w-full text-xs text-left">
            <thead></thead>
            <tbody>
              <tr>
                <td className="border p-2 border-primary-400 truncate font-bold text-primary-800">
                  School
                </td>
                <td className="border p-2 border-primary-400">
                  <div className="flex flex-row items-center gap-1 bg-white rounded-full px-2 py-1 w-max border border-primary-300">
                    {props.selectedAsset.school_code}-{props.selectedAsset.school_name}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="border p-2 border-primary-400 truncate font-bold text-primary-800">
                  Serial number
                </td>
                <td className="border p-2 border-primary-400">
                  <div className="flex flex-row items-center gap-1 bg-white rounded-full px-2 py-1 w-max border border-primary-300">
                    {props.selectedAsset.serial_number}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="border p-2 border-primary-400 truncate font-bold text-primary-800">
                  Tag
                </td>
                <td className="border p-2 border-primary-400">
                  <div className="flex flex-row items-center gap-1 bg-white rounded-full px-2 py-1 w-max border border-primary-300">
                    {props.selectedAsset.assets_tag}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="border p-2 border-primary-400 truncate font-bold text-primary-800">
                  Category
                </td>
                <td className="border p-2 border-primary-400">
                  <div className="flex flex-row items-center gap-1 bg-white rounded-full px-2 py-1 w-max border border-primary-300">
                    {props.selectedAsset.assets_categories_name}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="border p-2 border-primary-400 truncate font-bold text-primary-800">
                  Sub Category
                </td>
                <td className="border p-2 border-primary-400">
                  <div className="flex flex-row items-center gap-1 bg-white rounded-full px-2 py-1 w-max border border-primary-300">
                    {props.selectedAsset.name}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="border p-2 border-primary-400 truncate font-bold text-primary-800">
                  Brand
                </td>
                <td className="border p-2 border-primary-400">
                  <div className="flex flex-row items-center gap-1 bg-white rounded-full px-2 py-1 w-max border border-primary-300">
                    {props.assetBrand}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="border p-2 border-primary-400 truncate font-bold text-primary-800">
                  Specifications
                </td>
                <td className="border p-2 border-primary-400">
                  <div className="flex flex-row items-center gap-1 bg-white rounded-full px-2 py-1 w-max border border-primary-300">
                    {/* {props.selectedAsset.specification} */}
                  </div>
                </td>
              </tr>
              
              <tr>
                <td className="border p-2 border-primary-400 truncate font-bold text-primary-800">
                  School level
                </td>
                <td className="border p-2 border-primary-400">
                  <div className="flex flex-row items-center gap-1 bg-white rounded-full px-2 py-1 w-max border border-primary-300">
                    {props.selectedAsset.school_level_name}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="border p-2 border-primary-400 truncate font-bold text-primary-800">
                  User
                </td>
                <td className="border p-2 border-primary-400">
                  <div className="flex flex-row items-center gap-1 bg-white rounded-full px-2 py-1 w-max border border-primary-300">
                    {props.selectedAsset.users}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="border p-2 border-primary-400 truncate font-bold text-primary-800">
                  Condition
                </td>
                <td className="border p-2 border-primary-400">
                  <div className="flex flex-row items-center gap-1 bg-white rounded-full px-2 py-1 w-max border border-primary-300">
                    {props.selectedAsset.condition}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="border p-2 border-primary-400 truncate font-bold text-primary-800">
                  Price
                </td>
                <td className="border p-2 border-primary-400">
                  <div className="flex flex-row items-center gap-1 bg-white rounded-full px-2 py-1 w-max border border-primary-300">
                    {props.selectedAsset.currency} {props.selectedAsset.price}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="border p-2 border-primary-400 truncate font-bold text-primary-800">
                  Supplier
                </td>
                <td className="border p-2 border-primary-400">
                  <div className="flex flex-row items-center gap-1 bg-white rounded-full px-2 py-1 w-max border border-primary-300">
                    {props.selectedAsset.supplier_id}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="border p-2 border-primary-400 truncate font-bold text-primary-800">
                  Distribution Date
                </td>
                <td className="border p-2 border-primary-400">
                  <div className="flex flex-row items-center gap-1 bg-white rounded-full px-2 py-1 w-max border border-primary-300">
                    {props.selectedAsset.distribution_date}
                  </div>
                </td>
              </tr>
              
            </tbody>
          </table>
        </div>
        <div
          onClick={() => props.onClose()}
          className="px-4 py-2 mt-4 text-center gap-2 rounded-lg bg-green-600 hover:bg-green-700 text-white cursor-pointer"
        >
          Confirm
        </div>
      </div>
    </div>
  );
};

export default ViewAsset;
