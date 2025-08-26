import React from 'react';
import { Calendar, Eye } from 'lucide-react';

const RepairCard = ({ request, onImageClick }) => (
    <div className="bg-white rounded-lg shadow p-4">
        <h3 className="text-lg font-semibold text-gray-800">{request.customerName}</h3>
        <p className="text-sm text-gray-600">{request.itemType} - {request.brand} {request.model}</p>
        <p className="text-sm mt-1"><strong>Issue:</strong> {request.issue}</p>
        <p className="text-sm text-gray-400 mt-2 flex items-center">
            <Calendar className="h-4 w-4 mr-1" /> {request.submittedDate}
        </p>
        {request.uploadedImage && (
            <button
                onClick={() => onImageClick(request.uploadedImage)}
                className="mt-4 flex items-center text-blue-600 text-sm hover:underline"
            >
                <Eye className="h-4 w-4 mr-1" /> View Confirmation
            </button>
        )}
    </div>
);

export default RepairCard;
