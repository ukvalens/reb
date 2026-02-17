import {
  BrandInterface,
  CategoryInterface,
  SubCategoryInterface,
} from "../../actions";
import {
  AssetConditionEnum,
  DataMigrationSchoolLevels,
  DataMigrationUsers,
} from "../../actions/assets.action";

interface ValidationTableProps {
  selectedCategory: CategoryInterface;
  brands: BrandInterface[];
  subcategories: SubCategoryInterface[];
  onClose: () => void;
}

const ValidationTable = (props: ValidationTableProps) => {
  return (
    <div className="p-1 px-3">
      <div className="bg-primary-50 rounded-lg my-2 p-4">
        <div className="font-bold mb-2 -mt-1 text-xl uppercase">
          Data validation table
        </div>
        <div className="w-full overflow-x-auto">
          <table className="min-w-full text-xs text-left">
            <thead></thead>
            <tbody>
              <tr>
                <td className="border p-2 border-primary-400 truncate font-bold text-primary-800">
                  Valid Subcategories
                </td>
                <td className="border p-2 border-primary-400">
                  <div className="flex flex-row items-center gap-1">
                    {props.subcategories.map((val, v) => (
                      <div
                        className="bg-white rounded-full px-2 py-1 w-max border border-primary-300"
                        key={v + 1}
                      >
                        {val.name}
                      </div>
                    ))}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="border p-2 border-primary-400 truncate font-bold text-primary-800">
                  Valid Brands
                </td>
                <td className="border p-2 border-primary-400">
                  <div className="flex flex-row items-center gap-1">
                    {props.brands.map((val, v) => (
                      <div
                        className="bg-white rounded-full px-2 py-1 w-max border border-primary-300"
                        key={v + 1}
                      >
                        {val.name}
                      </div>
                    ))}
                  </div>
                </td>
              </tr>
              {(props.selectedCategory.attributes ?? []).map((item, i) => (
                <tr key={i + 1}>
                  <td className="border p-2 border-primary-400 truncate font-bold text-primary-800">
                    {item.name}
                  </td>
                  <td className="border p-2 border-primary-400">
                    <div className="flex flex-row items-center gap-1">
                      {item.values?.map((val, v) => (
                        <div
                          className="bg-white rounded-full px-2 py-1 w-max border border-primary-300"
                          key={v + 1}
                        >
                          {val}
                        </div>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
              <tr>
                <td className="border p-2 border-primary-400 truncate font-bold text-primary-800">
                  Condition
                </td>
                <td className="border p-2 border-primary-400">
                  <div className="flex flex-row items-center gap-1">
                    {[
                      AssetConditionEnum.GOOD,
                      AssetConditionEnum.OBSOLETE,
                      AssetConditionEnum.BAD,
                    ].map((val, v) => (
                      <div
                        className="bg-white rounded-full px-2 py-1 w-max border border-primary-300"
                        key={v + 1}
                      >
                        {val}
                      </div>
                    ))}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="border p-2 border-primary-400 truncate font-bold text-primary-800">
                  Users
                </td>
                <td className="border p-2 border-primary-400">
                  <div className="flex flex-row items-center gap-1">
                    {DataMigrationUsers.map((val, v) => (
                      <div
                        className="bg-white rounded-full px-2 py-1 w-max border border-primary-300"
                        key={v + 1}
                      >
                        {val}
                      </div>
                    ))}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="border p-2 border-primary-400 truncate font-bold text-primary-800">
                  Level
                </td>
                <td className="border p-2 border-primary-400">
                  <div className="flex flex-row items-center gap-1">
                    {DataMigrationSchoolLevels.map((val, v) => (
                      <div
                        className="bg-white rounded-full px-2 py-1 w-max border border-primary-300"
                        key={v + 1}
                      >
                        {val}
                      </div>
                    ))}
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
          I read & accepted validation table
        </div>
      </div>
    </div>
  );
};

export default ValidationTable;
