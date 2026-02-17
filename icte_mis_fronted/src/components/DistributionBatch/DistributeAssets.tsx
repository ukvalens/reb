import React, { useEffect, useState } from 'react'
import { BatchDefinitionInterface } from '../../containers/Assets/DistributionDashboard'
import { SchoolsInterface } from '../../actions';

interface DistributeAssetProps {
    selectedDefinition: BatchDefinitionInterface | null,
    batchDefinition: BatchDefinitionInterface[],
}

export const DistributeAssets: React.FC<DistributeAssetProps> = (Props) => {
    const [selectedSchools, setSelectedSchools] = useState<SchoolsInterface[]>([]);

    useEffect(()=>{
        if(!Props.selectedDefinition) return;
        setSelectedSchools(Props.selectedDefinition.schools)
        console.log(Props.selectedDefinition)
    }, [Props.selectedDefinition])

    return (
        <table className="w-full text-md text-left">
        <thead>
        <tr className="bg-gray-200">
            <th className="p-3 border w-1 truncate">School</th>
            <th className="p-3 border w-1 truncate">level</th>
            <th className="p-3 border w-1 truncate">Current at school</th>
            <th className="p-3 border w-1 truncate">New Asset</th>
            <th className="p-3 border w-1 truncate">Total</th>
        </tr>
        </thead>

        <tbody className="text-xs">
            {selectedSchools.map((school,  index)=>(
                    <tr
                    key={index}
                    title="Click to view"
                    className={`hover:bg-accent-200 cursor-pointer hover:text-accent-900 p-2 ${index%2 === 0? "bg-white": "bg-gray-50"}`} 
                    >
                    <td className="p-3 border text-base truncate w-1 text-left">
                        {/* <ImCheckboxChecked size={28} className="font-thin cursor-pointer text-primary-700"/> */}
                        {school.school_name}
                    </td>
                    <td className="p-3 border text-base truncate w-1 text-left">
                        <select value={"Level"} placeholder="Level">
                            <option>Primary</option>
                            <option>Secondary</option>
                        </select>
                    </td>
                    <td className="p-3 border text-base truncate w-1 text-left">
                        <input type="text" className="w-full" />
                    </td>
                    <td className="p-3 border text-base truncate w-1 text-left">
                        <input type="text" className="w-full" />
                    </td>
                    <td className="p-3 border text-base truncate w-1 text-left">
                        <input type="text" className="w-full" />
                    </td>
                </tr>
            ))}
        </tbody>
    </table>
    )
}