import React, { useState, useEffect } from 'react';
import { User, Package, Eye, Upload, Calendar, Phone, MapPin, X } from 'lucide-react';

const ManagerHome = () => {
  const [repairRequests, setRepairRequests] = useState([]);
  const [nextId, setNextId] = useState(1);
  const [formData, setFormData] = useState({
    customerName: '',
    phone: '',
    address: '',
    itemType: 'Shoes',
    brand: '',
    model: '',
    issue: '',
    estimatedCost: ''
  });
  const [isInitialMount, setIsInitialMount] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [errors, setErrors] = useState({});



  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === 'repairRequests') {
        try {
          if (event.newValue) {
            setRepairRequests(JSON.parse(event.newValue));
          } else {
            setRepairRequests([]);
          }
        } catch (error) {
          console.error('Error parsing repairRequests from storage event:', error);
        }
      }
      if (event.key === 'nextId') {
        if (event.newValue) {
          setNextId(parseInt(event.newValue, 10));
        } else {
          setNextId(1);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);



  useEffect(() => {
    try {
      const savedRequests = localStorage.getItem('repairRequests');
      const savedNextId = localStorage.getItem('nextId');
      if (savedRequests) setRepairRequests(JSON.parse(savedRequests));
      if (savedNextId) setNextId(parseInt(savedNextId, 10));
    } catch (error) {
      console.error('Error loading from localStorage:', error);
      setRepairRequests([]);
      setNextId(1);
    } finally {
      setIsInitialMount(false);
    }
  }, []);

  useEffect(() => {
    if (!isInitialMount) {
      try {
        localStorage.setItem('repairRequests', JSON.stringify(repairRequests));
      } catch (error) {
        console.error('Error saving to localStorage:', error);
      }
    }
  }, [repairRequests, isInitialMount]);

  useEffect(() => {
    if (!isInitialMount) {
      try {
        localStorage.setItem('nextId', nextId.toString());
      } catch (error) {
        console.error('Error saving nextId to localStorage:', error);
      }
    }
  }, [nextId, isInitialMount]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let processedValue = value;

    // --- Real-time input filtering ---
    if (name === 'phone') {
      // Allow only numbers and limit to 10 digits
      processedValue = value.replace(/[^0-9]/g, '').slice(0, 10);
    } else if (name === 'customerName' || name === 'brand' || name === 'model') {
      // Disallow numbers
      processedValue = value.replace(/[0-9]/g, '');
    } else if (name === 'estimatedCost') {
      // Allow only numbers and a single decimal point
      processedValue = value.replace(/[^0-9.]/g, '');
    }

    setFormData(prev => ({ ...prev, [name]: processedValue }));

    // Clear the error for the field being edited
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.customerName) newErrors.customerName = 'Customer name is required.';
    if (!formData.phone) {
      newErrors.phone = 'Phone number is required.';
    } else if (formData.phone.length !== 10) {
      newErrors.phone = 'Phone number must be 10 digits.';
    }
    if (!formData.address) newErrors.address = 'Address is required.';
    if (!formData.brand) newErrors.brand = 'Brand is required.';
    if (!formData.model) newErrors.model = 'Model is required.';
    if (!formData.issue) newErrors.issue = 'Issue description is required.';
    /*
    if (!formData.estimatedCost) {
      newErrors.estimatedCost = 'Estimated cost is required.';
    } else if (isNaN(parseFloat(formData.estimatedCost)) || parseFloat(formData.estimatedCost) <= 0) {
      newErrors.estimatedCost = 'Please enter a valid cost.';
    } else if (parseFloat(formData.estimatedCost) < 200) {
      newErrors.estimatedCost = 'Estimated cost must be at least ₹200.';
    }
      */

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  //this is what i am cchanging 
  const handleSubmit = () => {
    if (!validateForm()) {
      return;
    }

    const newRequest = {
      id: nextId,
      customerName: formData.customerName.trim(),
      phone: formData.phone.trim(),
      address: formData.address.trim(),
      itemType: formData.itemType,
      brand: formData.brand.trim(),
      model: formData.model.trim(),
      issue: formData.issue.trim(),
      estimatedCost: formData.estimatedCost.trim(),
      submittedDate: new Date().toISOString().split('T')[0],
      status: "pending",
      visited: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setRepairRequests(prev => [newRequest, ...prev]);
    setNextId(prev => prev + 1);

    // ✅ Admin WhatsApp Number (include country code, no + or spaces)
    const adminNumber = "8432338668";

    // ✅ Message Template
    const message = `📢 New Repair Request!%0A
🧑 Customer: ${newRequest.customerName}%0A
📞 Phone: ${newRequest.phone}%0A

  A new repair request has been submitted.%0A
  Contact to the customer.
 `;

    // ✅ WhatsApp Link
    const whatsappUrl = `https://wa.me/${adminNumber}?text=${message}`;

    // ✅ Open WhatsApp in new tab
    window.open(whatsappUrl, "_blank");

    alert('Repair request submitted successfully! Request ID: ' + nextId);

    // Reset form

    setFormData({
      customerName: '',
      phone: '',
      address: '',
      itemType: 'Shoes',
      brand: '',
      model: '',
      issue: '',
      estimatedCost: ''
    });
    setErrors({});
  };

  //till here 
  const openImagePreview = (imageUrl) => setSelectedImage(imageUrl);
  const closeImagePreview = () => setSelectedImage(null);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2 flex items-center">
                <User className="mr-3 text-blue-600" />
                Management
              </h1>
              <p className="text-gray-600">Add new repair requests for shoes and bags</p>
              <div className="mt-4 text-sm text-gray-500">
                Total Requests: {repairRequests.length} |
                Pending: {repairRequests.filter(r => r.visited === null).length} |
                Visited: {repairRequests.filter(r => r.visited === true).length} |
                Not Visited: {repairRequests.filter(r => r.visited === false).length}
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">Add New Repair Request</h2>
            <form onSubmit={e => { e.preventDefault(); handleSubmit(); }}>
              <div className="space-y-4">

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name <span className="text-red-500">*</span></label>
                  <input type="text" name="customerName" value={formData.customerName} onChange={handleInputChange} className={`w-full px-3 py-2 border ${errors.customerName ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 ${errors.customerName ? 'focus:ring-red-500' : 'focus:ring-blue-500'}`} required maxLength="100" />
                  {errors.customerName && <p className="text-red-500 text-xs mt-1">{errors.customerName}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number <span className="text-red-500">*</span></label>
                  <input type="tel" name="phone" value={formData.phone} onChange={handleInputChange} className={`w-full px-3 py-2 border ${errors.phone ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 ${errors.phone ? 'focus:ring-red-500' : 'focus:ring-blue-500'}`} required />
                  {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Address <span className="text-red-500">*</span></label>
                  <textarea name="address" value={formData.address} onChange={handleInputChange} rows="2" className={`w-full px-3 py-2 border ${errors.address ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 ${errors.address ? 'focus:ring-red-500' : 'focus:ring-blue-500'} resize-none`} required maxLength="300"></textarea>
                  {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Item Type</label>
                  <select name="itemType" value={formData.itemType} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="Shoes">Shoes</option>
                    <option value="Bag">Bag</option>
                    <option value="Belt">Belt</option>
                    <option value="Wallet">Wallet</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Brand <span className="text-red-500">*</span></label>
                  <input type="text" name="brand" value={formData.brand} onChange={handleInputChange} className={`w-full px-3 py-2 border ${errors.brand ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 ${errors.brand ? 'focus:ring-red-500' : 'focus:ring-blue-500'}`} required maxLength="50" />
                  {errors.brand && <p className="text-red-500 text-xs mt-1">{errors.brand}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Model <span className="text-red-500">*</span></label>
                  <input type="text" name="model" value={formData.model} onChange={handleInputChange} className={`w-full px-3 py-2 border ${errors.model ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 ${errors.model ? 'focus:ring-red-500' : 'focus:ring-blue-500'}`} required maxLength="50" />
                  {errors.model && <p className="text-red-500 text-xs mt-1">{errors.model}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Issue Description <span className="text-red-500">*</span></label>
                  <textarea name="issue" value={formData.issue} onChange={handleInputChange} rows="3" className={`w-full px-3 py-2 border ${errors.issue ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 ${errors.issue ? 'focus:ring-red-500' : 'focus:ring-blue-500'} resize-none`} required maxLength="500"></textarea>
                  {errors.issue && <p className="text-red-500 text-xs mt-1">{errors.issue}</p>}
                </div>




                <button type="submit" className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition duration-200 flex items-center justify-center font-medium">
                  <Upload className="mr-2 h-4 w-4" /> Submit Repair Request
                </button>
              </div>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800 flex items-center">
              <Package className="mr-2" /> All Repair Requests ({repairRequests.length})
            </h2>
            {/* <div className="space-y-4 max-h-96 overflow-y-auto"> */}
            <div className="space-y-4 max-h-96 overflow-y-auto md:max-h-[50rem]">

              {repairRequests.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Package className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                  <p className="text-lg font-medium">No repair requests found</p>
                  <p className="text-sm">Submit your first repair request using the form</p>
                </div>
              ) : (
                repairRequests.map(request => (
                  <div key={request.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-800 flex items-center">
                          <User className="h-4 w-4 mr-1" />
                          <span className="truncate max-w-[10rem] md:max-w-[15rem]" title={request.customerName}>
                            {request.customerName}
                          </span>
                          <span className="ml-2 text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded-full">
                            ID: {request.id}
                          </span>
                        </h3>

                        <p className="text-xs text-gray-500 flex items-center mt-1">
                          <Phone className="h-3 w-3 mr-1" /> {request.phone}
                        </p>
                        <p className="text-xs text-gray-500 flex items-center mt-1">
                          <MapPin className="h-3 w-3 mr-1" /> {request.address}
                        </p>
                      </div>
                      <div className="flex flex-col items-end space-y-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${request.visited === true ? 'bg-green-100 text-green-800' :
                          request.visited === false ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                          {request.visited === true ? 'Visited' : request.visited === false ? 'Not Visited' : 'Pending'}
                        </span>
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-2 text-sm">
                      <p className="text-gray-600"><span className="font-medium">Item:</span> {request.itemType} - {request.brand} {request.model}</p>

                    </div>
                    <p className="text-sm text-gray-500 mt-2"><span className="font-medium">Issue:</span> {request.issue}</p>
                    <div className="flex justify-between items-center mt-2">
                      <p className="text-xs text-gray-400 flex items-center">
                        <Calendar className="h-3 w-3 mr-1" /> Submitted: {request.submittedDate}
                      </p>
                      {request.updatedAt && request.updatedAt !== request.createdAt && (
                        <p className="text-xs text-gray-400">
                          Updated: {new Date(request.updatedAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    {request.uploadedImage && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-gray-800">Confirmation Picture Available</p>
                          <button onClick={() => openImagePreview(request.uploadedImage)} className="bg-blue-100 text-blue-700 hover:bg-blue-200 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 flex items-center">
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

        {selectedImage && (
          <>
            <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
              <div className="relative max-w-4xl max-h-full bg-white rounded-lg overflow-hidden">
                <button onClick={closeImagePreview} className="absolute top-4 right-4 bg-white bg-opacity-90 hover:bg-opacity-100 text-gray-800 rounded-full p-2 z-10 transition-all duration-200">
                  <X className="h-6 w-6" />
                </button>
                <div className="p-4">
                  <img src={selectedImage} alt="Confirmation Picture" className="max-w-full max-h-[80vh] object-contain mx-auto rounded-lg" />
                </div>
                <div className="bg-gray-50 px-4 py-3 border-t">
                  <p className="text-center text-sm text-gray-600">Click outside or press the X button to close</p>
                </div>
              </div>
            </div>
            <div className="fixed inset-0 bg-transparent z-40" onClick={closeImagePreview} />
          </>
        )}
      </div>
    </div>
  );
};

export default ManagerHome;
