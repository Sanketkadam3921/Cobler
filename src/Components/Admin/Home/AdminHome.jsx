import React, { useState, useEffect } from 'react';
import { User, Package, Eye, CheckCircle, XCircle, Upload, Calendar, Phone, MapPin, Filter, Search, X, RefreshCw, Info, Edit3, Trash2, RotateCcw } from 'lucide-react';


const AdminHome = () => {
  const [requests, setRequests] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [uploadingFor, setUploadingFor] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // Load data from localStorage on component mount and set up refresh interval
  useEffect(() => {
    loadDataFromStorage();

    // Auto-refresh every 5 seconds to sync with manager updates
    const interval = setInterval(() => {
      loadDataFromStorage();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const loadDataFromStorage = () => {
    try {
      const savedRequests = localStorage.getItem('repairRequests');
      if (savedRequests && savedRequests !== 'null' && savedRequests !== '[]') {
        const parsedRequests = JSON.parse(savedRequests);
        setRequests(parsedRequests);
      } else {
        setRequests([]);
      }
    } catch (error) {
      console.error('Error loading from localStorage:', error);
      setRequests([]);
    }
  };

  // Save updated requests back to localStorage
  const saveDataToStorage = (updatedRequests) => {
    try {
      localStorage.setItem('repairRequests', JSON.stringify(updatedRequests));
      setRequests(updatedRequests);
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  };


  // Helper function to truncate filename for display
  const truncateFilename = (filename, maxLength = 20) => {
    if (!filename) return '';
    if (filename.length <= maxLength) return filename;
    const extension = filename.split('.').pop();
    const nameWithoutExt = filename.substring(0, filename.lastIndexOf('.'));
    const truncatedName = nameWithoutExt.substring(0, maxLength - extension.length - 4);
    return `${truncatedName}...${extension}`;
  };

  const handleVisitStatus = (id, visited) => {
    const request = requests.find(r => r.id === id);

    // Require an image only when moving to 'visited' status
    if (visited === true && !request.uploadedImage) {
      alert('Please upload a confirmation picture before marking as visited!');
      setUploadingFor(id); // Highlight the upload button
      return;
    }

    const updatedRequests = requests.map(req =>
      req.id === id
        ? {
          ...req,
          visited: visited,
          status: visited === true ? 'visited' : (visited === false ? 'not-visited' : 'pending'),
          updatedAt: new Date().toISOString(),
          completedBy: 'Admin',
          // Set completion date only when visited, clear otherwise
          completedDate: visited === true ? new Date().toISOString().split('T')[0] : null
        }
        : req
    );

    saveDataToStorage(updatedRequests);

    if (visited === true) {
      alert('Customer visit confirmed!');
    } else if (visited === false) {
      alert('Customer marked as not visited.');
    } else {
      alert('Status reset to pending.');
    }

    // Clear image selection state
    setSelectedImage(null);
    setUploadingFor(null);

    // Update selected request if it's the same one
    if (selectedRequest && selectedRequest.id === id) {
      const updatedRequest = updatedRequests.find(r => r.id === id);
      setSelectedRequest(updatedRequest);
    }
  };

  const handleImageUpload = (e, requestId) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result;

        const updatedRequests = requests.map(request =>
          request.id === requestId
            ? { ...request, uploadedImage: base64String, uploadedImageName: file.name, imageUploadedAt: new Date().toISOString() }
            : request
        );
        saveDataToStorage(updatedRequests);

        // Update the selected image state to give feedback
        setSelectedImage(file.name);
        setUploadingFor(requestId);

        // Update selected request if it's the same one
        if (selectedRequest && selectedRequest.id === requestId) {
          const updatedRequest = updatedRequests.find(r => r.id === requestId);
          setSelectedRequest(updatedRequest);
        }

        alert('Image uploaded successfully!');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteRequest = (id) => {
    if (window.confirm('Are you sure you want to delete this request? This action cannot be undone.')) {
      // Filter out the deleted request
      const remainingRequests = requests.filter(request => request.id !== id);

      // Re-index the remaining requests
      const updatedRequests = remainingRequests.map((request, index) => ({
        ...request,
        id: index + 1 // Re-assign IDs sequentially from 1
      }));

      // Determine the next ID for new requests
      const newNextId = updatedRequests.length + 1;

      // Save the updated requests and the new nextId to localStorage
      try {
        localStorage.setItem('repairRequests', JSON.stringify(updatedRequests));
        localStorage.setItem('nextId', newNextId.toString());

        // Update the component state
        setRequests(updatedRequests);

        alert('Request deleted and IDs have been re-indexed successfully!');

        // Close the modal if the deleted request was being viewed
        if (selectedRequest?.id === id) {
          setShowDetailModal(false);
          setSelectedRequest(null);
        }
      } catch (error) {
        console.error('Error updating data after deletion:', error);
        alert('Failed to delete the request. Please try again.');
      }
    }
  };

  const handleViewDetails = (request) => {
    setSelectedRequest(request);
    setShowDetailModal(true);
  };

  const handleManualRefresh = () => {
    loadDataFromStorage();
    alert('Data refreshed successfully!');
  };

  const getStatusColor = (visited) => {
    if (visited === true) return 'bg-green-100 text-green-800 border-green-200';
    if (visited === false) return 'bg-red-100 text-red-800 border-red-200';
    return 'bg-yellow-100 text-yellow-800 border-yellow-200';
  };

  const getStatusText = (visited) => {
    if (visited === true) return 'Visited';
    if (visited === false) return 'Not Visited';
    return 'Pending';
  };

  const filteredRequests = requests.filter(request => {
    const matchesSearch = request.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.phone.includes(searchTerm) ||
      request.itemType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.brand.toLowerCase().includes(searchTerm.toLowerCase());

    if (filterStatus === 'all') return matchesSearch;
    if (filterStatus === 'pending') return matchesSearch && request.visited === null;
    if (filterStatus === 'visited') return matchesSearch && request.visited === true;
    if (filterStatus === 'not-visited') return matchesSearch && request.visited === false;

    return matchesSearch;
  });

  const getStatistics = () => {
    return {
      total: requests.length,
      pending: requests.filter(r => r.visited === null).length,
      visited: requests.filter(r => r.visited === true).length,
      notVisited: requests.filter(r => r.visited === false).length
    };
  };

  const stats = getStatistics();

  return (
    <div className="min-h-screen bg-gray-50 p-3 sm:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header with Statistics */}
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-4 sm:mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2 flex items-center">
                <Package className="mr-2 sm:mr-3 text-green-600 w-6 h-6 sm:w-8 sm:h-8" />
                Admin Portal
              </h1>
              <p className="text-gray-600 text-sm sm:text-base">Manage repair requests and customer visits</p>
            </div>
            <div className="mt-4 sm:mt-0 flex items-center space-x-3">
              <button
                onClick={handleManualRefresh}
                className="flex items-center px-3 py-2 bg-blue-100 text-blue-800 rounded-lg text-sm hover:bg-blue-200 transition-colors"
              >
                <RefreshCw className="h-4 w-4 mr-1" />
                Refresh
              </button>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
            <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
              <p className="text-2xl font-bold text-blue-700">{stats.total}</p>
              <p className="text-sm text-blue-600">Total Requests</p>
            </div>
            <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
              <p className="text-2xl font-bold text-yellow-700">{stats.pending}</p>
              <p className="text-sm text-yellow-600">Pending</p>
            </div>
            <div className="bg-green-50 p-3 rounded-lg border border-green-200">
              <p className="text-2xl font-bold text-green-700">{stats.visited}</p>
              <p className="text-sm text-green-600">Visited</p>
            </div>
            <div className="bg-red-50 p-3 rounded-lg border border-red-200">
              <p className="text-2xl font-bold text-red-700">{stats.notVisited}</p>
              <p className="text-sm text-red-600">Not Visited</p>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-4 sm:mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search customers, phone, item, or brand..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
                />
              </div>
            </div>

            {/* Filter */}
            <div className="sm:w-48">
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm appearance-none bg-white"
                >
                  <option value="all">All Status ({stats.total})</option>
                  <option value="pending">Pending ({stats.pending})</option>
                  <option value="visited">Visited ({stats.visited})</option>
                  <option value="not-visited">Not Visited ({stats.notVisited})</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-4 px-1">
          <p className="text-sm text-gray-600">
            Showing {filteredRequests.length} of {requests.length} requests
          </p>
        </div>

        {/* Desktop Table View (Hidden on Mobile) */}
        <div className="hidden lg:block bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">ID</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Customer</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Contact</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Item Details</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Date</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredRequests.map((request) => (
                  <tr key={request.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">
                        #{request.id}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900">{request.customerName}</p>
                        <p className="text-sm text-gray-500 flex items-center mt-1">
                          <MapPin size={12} className="mr-1 flex-shrink-0" />
                          <span className="truncate">{request.address}</span>
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-600 flex items-center">
                        <Phone size={12} className="mr-1" />
                        {request.phone}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900">{request.itemType}</p>
                        <p className="text-sm text-gray-500">{request.brand} {request.model}</p>
                        <p className="text-xs text-gray-400 mt-1 truncate max-w-32" title={request.issue}>
                          {request.issue}
                        </p>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-500 flex items-center">
                        <Calendar size={12} className="mr-1" />
                        {request.submittedDate}
                      </p>
                      {request.updatedAt && (
                        <p className="text-xs text-gray-400 mt-1">
                          Updated: {new Date(request.updatedAt).toLocaleDateString()}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(request.visited)}`}>
                        {getStatusText(request.visited)}
                      </span>
                      {request.uploadedImage && (
                        <p className="text-xs text-blue-600 mt-1 flex items-center">
                          <Upload size={10} className="mr-1" />
                          <span className="truncate max-w-20" title={request.uploadedImageName}>
                            {truncateFilename(request.uploadedImageName, 15)}
                          </span>
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleViewDetails(request)}
                          className="p-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded transition-colors"
                          title="View Details"
                        >
                          <Info size={16} />
                        </button>

                        {request.visited === null ? (
                          <div className="space-y-1">
                            <div className="flex items-center space-x-1">
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleImageUpload(e, request.id)}
                                className="hidden"
                                id={`upload-${request.id}`}
                              />
                              <label
                                htmlFor={`upload-${request.id}`}
                                className="flex items-center px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-xs cursor-pointer hover:bg-blue-200 transition-colors"
                              >
                                <Upload size={12} className="mr-1" />
                                Upload
                              </label>
                              {uploadingFor === request.id && selectedImage && (
                                <span className="text-xs text-green-600">✓</span>
                              )}
                            </div>
                            <div className="flex space-x-1">
                              <button
                                onClick={() => handleVisitStatus(request.id, true)}
                                className="flex items-center px-2 m-2  py-1 bg-green-100 text-green-700 rounded-md text-xs hover:bg-green-200 transition-colors"
                              >
                                <CheckCircle size={12} className="mr-1" />
                                Visited
                              </button>
                              <button
                                onClick={() => handleVisitStatus(request.id, false)}
                                className="flex items-center px-2 m-2  py-1 bg-red-100 text-red-700 rounded-md text-xs hover:bg-red-200 transition-colors"
                              >
                                <XCircle size={12} className="mr-1" />
                                Not Visited
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-2">
                            <span className="text-xs text-gray-500 flex items-center">
                              <Eye size={12} className="mr-1" />
                              Updated
                            </span>
                            <button
                              onClick={() => handleDeleteRequest(request.id)}
                              className="p-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors"
                              title="Delete Request"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Card View (Visible only on Mobile) */}
        <div className="lg:hidden space-y-4">
          {filteredRequests.map((request) => (
            <div key={request.id} className="bg-white rounded-lg shadow-md p-4 border border-gray-200">
              {/* Header */}
              {/* Header */}
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1 min-w-0"> {/* ensures truncation works */}
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded flex-shrink-0">
                      #{request.id}
                    </span>
                    <h3
                      className="font-semibold text-gray-900 truncate max-w-[150px] sm:max-w-[200px]"
                      title={request.customerName} // tooltip on hover
                    >
                      {request.customerName}
                    </h3>
                  </div>
                  <div className="flex items-center text-sm text-gray-600 mt-1">
                    <Phone size={14} className="mr-1 flex-shrink-0" />
                    <span className="truncate">{request.phone}</span>
                  </div>
                </div>

                <div className="flex flex-col items-end space-y-2 flex-shrink-0 ml-2">
                  <span
                    className={`inline-flex px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                      request.visited
                    )}`}
                  >
                    {getStatusText(request.visited)}
                  </span>
                  <button
                    onClick={() => handleViewDetails(request)}
                    className="flex items-center text-xs font-medium text-blue-600 border border-blue-200 rounded-md px-2 py-1 
             hover:bg-blue-50 hover:text-blue-800 transition-colors duration-200"
                  >
                    <Info size={12} className="mr-1 flex-shrink-0" />
                    View Details
                  </button>

                </div>
              </div>


              {/* Quick Info */}
              <div className="bg-gray-50 rounded-lg p-3 mb-3">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-500">Item:</span>
                    <p className="font-medium text-gray-900">{request.itemType}</p>
                  </div>

                </div>
                {request.uploadedImage && (
                  <div className="mt-2 text-xs text-blue-600 flex items-center">
                    <Upload size={12} className="mr-1 flex-shrink-0" />
                    <span className="truncate" title={request.uploadedImageName}>
                      {truncateFilename(request.uploadedImageName, 25)} uploaded
                    </span>
                  </div>
                )}
              </div>

              {/* Actions */}
              {request.visited === null ? (
                <div className="space-y-3 pt-3 border-t border-gray-200">
                  {/* Upload Section */}
                  <div className="flex flex-col space-y-2">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, request.id)}
                      className="hidden"
                      id={`mobile-upload-${request.id}`}
                    />
                    <label
                      htmlFor={`mobile-upload-${request.id}`}
                      className="flex items-center justify-center px-4 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium cursor-pointer hover:bg-blue-200 transition-colors"
                    >
                      <Upload size={16} className="mr-2" />
                      {request.uploadedImage ? 'Change Picture' : 'Upload Confirmation Picture'}
                    </label>
                    {uploadingFor === request.id && selectedImage && (
                      <div className="flex items-center justify-center text-sm text-green-600 bg-green-50 py-2 rounded-lg">
                        <CheckCircle size={16} className="mr-2" />
                        <span className="truncate">{truncateFilename(selectedImage, 30)} uploaded!</span>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => handleVisitStatus(request.id, true)}
                      className="flex items-center justify-center px-4 py-3 bg-green-100 text-green-700 rounded-lg font-medium hover:bg-green-200 transition-colors"
                    >
                      <CheckCircle size={18} className="mr-2" />
                      Mark Visited
                    </button>
                    <button
                      onClick={() => handleVisitStatus(request.id, false)}
                      className="flex items-center justify-center px-4 py-3 bg-red-100 text-red-700 rounded-lg font-medium hover:bg-red-200 transition-colors"
                    >
                      <XCircle size={18} className="mr-2" />
                      Not Visited
                    </button>
                  </div>
                </div>
              ) : (
                <div className="pt-3 border-t border-gray-200 flex justify-between items-center">
                  <div className="flex items-center text-sm text-gray-500">
                    <Eye size={16} className="mr-2" />
                    Status Updated
                  </div>
                  <button
                    onClick={() => handleDeleteRequest(request.id)}
                    className="flex items-center px-3 py-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} className="mr-2" />
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Empty State */}
        {requests.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <Package size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No requests found</h3>
            <p className="text-gray-500">Waiting for repair requests from manager...</p>
            <button
              onClick={handleManualRefresh}
              className="mt-4 flex items-center justify-center mx-auto px-4 py-2 bg-blue-100 text-blue-800 rounded-lg hover:bg-blue-200 transition-colors"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh Data
            </button>
          </div>
        ) : filteredRequests.length === 0 && (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <Package size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No matching requests</h3>
            <p className="text-gray-500">Try adjusting your search or filters.</p>
          </div>
        )}

        {/* Detail Modal */}
        {showDetailModal && selectedRequest && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                    <Package className="mr-3 text-green-600" />
                    Request Details #{selectedRequest.id}
                  </h2>
                  <button
                    onClick={() => setShowDetailModal(false)}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Customer Information */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-3 text-gray-800 flex items-center">
                      <User className="mr-2" size={20} />
                      Customer Information
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-gray-700">Type:</span>
                        <p className="text-gray-900">{selectedRequest.itemType}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Brand:</span>
                        <p className="text-gray-900">{selectedRequest.brand}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Model:</span>
                        <p className="text-gray-900">{selectedRequest.model}</p>
                      </div>

                      <div className="md:col-span-2">
                        <span className="font-medium text-gray-700">Issue Description:</span>
                        <p className="text-gray-900 mt-1 p-3 bg-white rounded border">{selectedRequest.issue}</p>
                      </div>
                    </div>
                  </div>

                  {/* Status Information */}
                  <div className="bg-yellow-50 rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-3 text-gray-800 flex items-center">
                      <Calendar className="mr-2" size={20} />
                      Status & Timeline
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-gray-700">Current Status:</span>
                        <p className="mt-1">
                          <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(selectedRequest.visited)}`}>
                            {getStatusText(selectedRequest.visited)}
                          </span>
                        </p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Submitted Date:</span>
                        <p className="text-gray-900">{selectedRequest.submittedDate}</p>
                      </div>
                      {selectedRequest.createdAt && (
                        <div>
                          <span className="font-medium text-gray-700">Created:</span>
                          <p className="text-gray-900">{new Date(selectedRequest.createdAt).toLocaleString()}</p>
                        </div>
                      )}
                      {selectedRequest.updatedAt && selectedRequest.updatedAt !== selectedRequest.createdAt && (
                        <div>
                          <span className="font-medium text-gray-700">Last Updated:</span>
                          <p className="text-gray-900">{new Date(selectedRequest.updatedAt).toLocaleString()}</p>
                        </div>
                      )}
                      {selectedRequest.completedBy && (
                        <div>
                          <span className="font-medium text-gray-700">Completed By:</span>
                          <p className="text-gray-900">{selectedRequest.completedBy}</p>
                        </div>
                      )}
                      {selectedRequest.completedDate && (
                        <div>
                          <span className="font-medium text-gray-700">Completion Date:</span>
                          <p className="text-gray-900">{selectedRequest.completedDate}</p>
                        </div>
                      )}
                      {selectedRequest.uploadedImage && (
                        <div className="md:col-span-2">
                          <span className="font-medium text-gray-700">Uploaded Image:</span>
                          <div className="mt-1 flex items-center justify-between bg-white p-3 rounded border">
                            <div className="flex items-center text-blue-600">
                              <Upload size={16} className="mr-2 flex-shrink-0" />
                              <span className="truncate" title={selectedRequest.uploadedImageName}>
                                {truncateFilename(selectedRequest.uploadedImageName, 19)}
                              </span>
                            </div>
                            <span className="text-xs text-gray-500 ml-2">
                              {selectedRequest.imageUploadedAt ? new Date(selectedRequest.imageUploadedAt).toLocaleString() : 'Unknown'}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Status Update Actions */}
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-3 text-gray-800 flex items-center">
                      <Edit3 className="mr-2" size={20} />
                      Status Management
                    </h3>

                    {/* Current Status Display */}
                    <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-sm font-medium text-gray-700">Current Status:</span>
                          <div className="mt-1">
                            <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(selectedRequest.visited)}`}>
                              {getStatusText(selectedRequest.visited)}
                            </span>
                          </div>
                        </div>

                        {/* {selectedRequest.visited !== null && (
                          <button
                            onClick={() => handleVisitStatus(selectedRequest.id, null)}
                            className="flex items-center px-3 py-2 bg-yellow-100 text-yellow-700 rounded-lg text-sm font-medium hover:bg-yellow-200 transition-colors"
                          >
                            <RotateCcw size={16} className="mr-2" />
                            Reset to Pending
                          </button>
                        )} */}
                      </div>
                    </div>

                    {/* Image Upload Section */}
                    <div className="mb-4">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, selectedRequest.id)}
                        className="hidden"
                        id={`modal-upload-${selectedRequest.id}`}
                      />

                      <label
                        htmlFor={`modal-upload-${selectedRequest.id}`}
                        className="flex items-center justify-center px-4 py-3 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium cursor-pointer hover:bg-blue-200 transition-colors w-full"
                      >
                        <Upload size={18} className="mr-2" />
                        {selectedRequest.uploadedImage ? 'Change Confirmation Picture' : 'Upload Confirmation Picture'}
                      </label>
                      {uploadingFor === selectedRequest.id && selectedImage && (
                        <div className="flex items-center justify-center text-sm text-green-600 bg-green-50 py-3 rounded-lg mt-2">
                          <CheckCircle size={16} className="mr-2" />
                          <span className="truncate">{truncateFilename(selectedImage, 50)} uploaded successfully!</span>
                        </div>
                      )}
                    </div>

                    {/* Status Update Buttons */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                      <button
                        onClick={() => {
                          handleVisitStatus(selectedRequest.id, true);
                        }}
                        className="flex items-center justify-center px-4 py-3 bg-green-100 text-green-700 rounded-lg font-medium hover:bg-green-200 transition-colors"
                        disabled={selectedRequest.visited === true}
                      >
                        <CheckCircle size={18} className="mr-2" />
                        {selectedRequest.visited === true ? 'Already Visited' : 'Mark as Visited'}
                      </button>

                      <button
                        onClick={() => {
                          handleVisitStatus(selectedRequest.id, false);
                        }}
                        className="flex items-center justify-center px-4 py-3 bg-red-100 text-red-700 rounded-lg font-medium hover:bg-red-200 transition-colors"
                        disabled={selectedRequest.visited === false}
                      >
                        <XCircle size={18} className="mr-2" />
                        {selectedRequest.visited === false ? 'Already Not Visited' : 'Mark as Not Visited'}
                      </button>
                    </div>


                  </div>

                  {/* Delete Option */}
                  <div className="border-t border-gray-200 pt-4">
                    <button
                      onClick={() => {
                        handleDeleteRequest(selectedRequest.id);
                      }}
                      className="flex items-center px-4 py-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={16} className="mr-2" />
                      Delete This Request
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminHome;                     