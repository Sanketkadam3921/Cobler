import React from 'react';
import RepairCard from './RepairCard';

const RepairList = ({ repairRequests, onImageClick }) => {
    if (!repairRequests.length) return <p className="text-gray-500">No repair requests yet.</p>;

    return (
        <div className="space-y-4">
            {repairRequests.map(req => (
                <RepairCard key={req.id} request={req} onImageClick={onImageClick} />
            ))}
        </div>
    );
};

export default RepairList;
