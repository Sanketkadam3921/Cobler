import React from 'react';
import { X } from 'lucide-react';

const ImagePreviewModal = ({ imageUrl, onClose }) => (
    <>
        <div className="fixed inset-0 bg-black bg-opacity-70 z-40 flex justify-center items-center">
            <div className="relative bg-white rounded-lg max-w-3xl w-full max-h-[80vh] overflow-auto">
                <button onClick={onClose} className="absolute top-3 right-3 z-50 bg-white rounded-full p-2 hover:bg-gray-200">
                    <X className="h-5 w-5" />
                </button>
                <div className="p-4">
                    <img src={imageUrl} alt="Confirmation" className="w-full object-contain" />
                </div>
            </div>
        </div>
        <div className="fixed inset-0 z-30" onClick={onClose}></div>
    </>
);

export default ImagePreviewModal;
