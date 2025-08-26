import React, { useEffect, useState } from "react";
import { Package, User, Phone, MapPin, Calendar, Eye } from "lucide-react";

const Inventory = () => {
    const [repairRequests, setRepairRequests] = useState([]);

    useEffect(() => {
        const storedRequests = JSON.parse(localStorage.getItem("repairRequests")) || [];
        setRepairRequests(storedRequests);
    }, []);

    const openImagePreview = (imgUrl) => {
        window.open(imgUrl, "_blank");
    };

    return (
        <div className="w-full p-4 md:p-6">
            <div className="bg-white rounded-lg shadow-lg p-4 md:p-6">
                <h2 className="text-lg md:text-xl font-semibold mb-4 text-gray-800 flex items-center">
                    <Package className="mr-2 h-5 w-5" />
                    Inventory (All Repair Requests: {repairRequests.length})
                </h2>

                <div className="space-y-4 max-h-[80vh] overflow-y-auto">
                    {repairRequests.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            <Package className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                            <p className="text-base md:text-lg font-medium">No repair requests found</p>
                            <p className="text-sm">Submit your first repair request using the form</p>
                        </div>
                    ) : (
                        repairRequests.map((request) => (
                            <div
                                key={request.id}
                                className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                            >
                                {/* Header: Customer + Status */}
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-medium text-gray-800 flex items-center">
                                            <User className="h-4 w-4 mr-1 flex-shrink-0" />
                                            <span
                                                className="truncate max-w-[8rem] sm:max-w-[12rem] md:max-w-[16rem]"
                                                title={request.customerName}
                                            >
                                                {request.customerName}
                                            </span>
                                            <span className="ml-2 text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded-full whitespace-nowrap">
                                                ID: {request.id}
                                            </span>
                                        </h3>

                                        <p className="text-xs text-gray-500 flex items-center mt-1 break-all">
                                            <Phone className="h-3 w-3 mr-1" /> {request.phone}
                                        </p>
                                        <p className="text-xs text-gray-500 flex items-center mt-1 truncate max-w-[90%]">
                                            <MapPin className="h-3 w-3 mr-1 flex-shrink-0" /> {request.address}
                                        </p>
                                    </div>

                                    <div className="flex flex-col items-end space-y-2">
                                        <span
                                            className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${request.visited === true
                                                ? "bg-green-100 text-green-800"
                                                : request.visited === false
                                                    ? "bg-red-100 text-red-800"
                                                    : "bg-yellow-100 text-yellow-800"
                                                }`}
                                        >
                                            {request.visited === true
                                                ? "Visited"
                                                : request.visited === false
                                                    ? "Not Visited"
                                                    : "Pending"}
                                        </span>
                                    </div>
                                </div>

                                {/* Item Details */}
                                <div className="grid sm:grid-cols-2 gap-2 text-sm">
                                    <p className="text-gray-600 break-words">
                                        <span className="font-medium">Item:</span> {request.itemType} -{" "}
                                        {request.brand} {request.model}
                                    </p>
                                </div>

                                {/* Issue */}
                                <p className="text-sm text-gray-500 mt-2 break-words">
                                    <span className="font-medium">Issue:</span> {request.issue}
                                </p>

                                {/* Dates */}
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mt-2 gap-1">
                                    <p className="text-xs text-gray-400 flex items-center">
                                        <Calendar className="h-3 w-3 mr-1" /> Submitted: {request.submittedDate}
                                    </p>
                                    {request.updatedAt && request.updatedAt !== request.createdAt && (
                                        <p className="text-xs text-gray-400">
                                            Updated: {new Date(request.updatedAt).toLocaleDateString()}
                                        </p>
                                    )}
                                </div>

                                {/* Uploaded Image */}
                                {request.uploadedImage && (
                                    <div className="mt-4 pt-4 border-t border-gray-200">
                                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                                            <p className="text-sm font-medium text-gray-800">
                                                Confirmation Picture Available
                                            </p>
                                            <button
                                                onClick={() => openImagePreview(request.uploadedImage)}
                                                className="bg-blue-100 text-blue-700 hover:bg-blue-200 px-3 py-2 rounded-md 
                                  text-sm font-medium transition-colors duration-200 flex items-center"
                                            >
                                                <Eye className="h-4 w-4 mr-1" /> Preview Image
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default Inventory;
