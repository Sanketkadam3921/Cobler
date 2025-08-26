import React, { useState } from 'react';

const defaultForm = {
    customerName: '',
    phone: '',
    address: '',
    itemType: 'Shoes',
    brand: '',
    model: '',
    issue: '',
    estimatedCost: ''
};

const RepairForm = ({ addRequest, nextId }) => {
    const [formData, setFormData] = useState(defaultForm);
    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        let processedValue = value;

        if (name === 'phone') processedValue = value.replace(/[^0-9]/g, '').slice(0, 10);
        if (name === 'customerName' || name === 'brand' || name === 'model') processedValue = value.replace(/[0-9]/g, '');
        if (name === 'estimatedCost') processedValue = value.replace(/[^0-9.]/g, '');

        setFormData(prev => ({ ...prev, [name]: processedValue }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.customerName) newErrors.customerName = 'Required';
        if (!formData.phone || formData.phone.length !== 10) newErrors.phone = 'Must be 10 digits';
        if (!formData.address) newErrors.address = 'Required';
        if (!formData.brand) newErrors.brand = 'Required';
        if (!formData.model) newErrors.model = 'Required';
        if (!formData.issue) newErrors.issue = 'Required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };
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

    return (
        <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">New Repair Request</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                {['customerName', 'phone', 'address', 'brand', 'model', 'issue'].map(field => (
                    <div key={field}>
                        <label className="block text-sm font-medium text-gray-700 capitalize">{field.replace(/([A-Z])/g, ' $1')}:</label>
                        <input
                            name={field}
                            value={formData[field]}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md"
                            required
                        />
                        {errors[field] && <p className="text-red-500 text-xs">{errors[field]}</p>}
                    </div>
                ))}

                <div>
                    <label className="block text-sm font-medium text-gray-700">Item Type:</label>
                    <select name="itemType" value={formData.itemType} onChange={handleChange} className="w-full px-3 py-2 border rounded-md">
                        <option value="Shoes">Shoes</option>
                        <option value="Bag">Bag</option>
                    </select>
                </div>

                <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700">
                    Submit
                </button>
            </form>
        </div>
    );
};

export default RepairForm;
