import React, { useState, useEffect } from 'react';
import { InventoryItem, Rack } from '../types';
import { XIcon } from './icons/XIcon';

interface ItemDetailsModalProps {
  item: InventoryItem;
  items: InventoryItem[];
  racks: Rack[];
  onClose: () => void;
  onUpdate: (item: InventoryItem) => void;
  onDelete: (itemId: string) => void;
}

const ItemDetailsModal: React.FC<ItemDetailsModalProps> = ({ item, items, racks, onClose, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(item);

  useEffect(() => {
    setFormData(item);
  }, [item]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'quantity' ? parseInt(value, 10) : value }));
  };

  const handleLocationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
        ...prev,
        location: {
            ...prev.location,
            [name]: parseInt(value, 10)
        }
    }));
  };
  
  const handleRackChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { value } = e.target;
    setFormData(prev => ({
        ...prev,
        location: {
            ...prev.location,
            rackId: value,
        }
    }));
  };

  const handleSave = () => {
    const selectedRack = racks.find(r => r.id === formData.location.rackId);
    if (!selectedRack) {
        alert("Invalid rack selected.");
        return;
    }

    if (formData.location.shelf < 1 || formData.location.shelf > selectedRack.shelves) {
        alert(`Invalid shelf for Rack ${selectedRack.id}. Must be between 1 and ${selectedRack.shelves}.`);
        return;
    }

    if (formData.location.position < 1 || formData.location.position > selectedRack.positionsPerShelf) {
        alert(`Invalid position for Rack ${selectedRack.id}. Must be between 1 and ${selectedRack.positionsPerShelf}.`);
        return;
    }
    
    const isOccupied = items.some(i => 
        i.id !== formData.id &&
        i.location.rackId === formData.location.rackId &&
        i.location.shelf === formData.location.shelf &&
        i.location.position === formData.location.position
    );

    if (isOccupied) {
        alert("This location is already occupied by another item. Please choose a different location.");
        return;
    }

    onUpdate(formData);
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete ${item.name}?`)) {
        onDelete(item.id);
    }
  };


  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg shadow-2xl p-6 w-full max-w-md relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white">
          <XIcon />
        </button>

        <div className="flex items-center mb-4">
            <div className={`w-8 h-8 rounded-full ${item.color} mr-4`}></div>
            <h2 className="text-2xl font-bold text-blue-300">{item.name}</h2>
        </div>

        {isEditing ? (
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-bold text-gray-400">Name</label>
                    <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full bg-gray-700 p-2 rounded mt-1 border border-gray-600"/>
                </div>
                <div>
                    <label className="block text-sm font-bold text-gray-400">SKU</label>
                    <input type="text" name="sku" value={formData.sku} onChange={handleChange} className="w-full bg-gray-700 p-2 rounded mt-1 border border-gray-600"/>
                </div>
                <div>
                    <label className="block text-sm font-bold text-gray-400">Quantity</label>
                    <input type="number" name="quantity" value={formData.quantity} onChange={handleChange} className="w-full bg-gray-700 p-2 rounded mt-1 border border-gray-600"/>
                </div>
                 <div>
                    <label className="block text-sm font-bold text-gray-400">Location</label>
                    <div className="flex gap-2 mt-1">
                        <select
                            name="rackId"
                            value={formData.location.rackId}
                            onChange={handleRackChange}
                            className="w-full bg-gray-700 p-2 rounded border border-gray-600"
                        >
                            {racks.map(rack => (
                                <option key={rack.id} value={rack.id}>
                                    Rack {rack.id}
                                </option>
                            ))}
                        </select>
                        <input type="number" name="shelf" value={formData.location.shelf} onChange={handleLocationChange} className="w-full bg-gray-700 p-2 rounded border border-gray-600"/>
                        <input type="number" name="position" value={formData.location.position} onChange={handleLocationChange} className="w-full bg-gray-700 p-2 rounded border border-gray-600"/>
                    </div>
                </div>
            </div>
        ) : (
            <div className="space-y-3 text-lg">
                <p><strong className="text-gray-400">SKU:</strong> {item.sku}</p>
                <p><strong className="text-gray-400">Quantity:</strong> {item.quantity}</p>
                <p><strong className="text-gray-400">Location:</strong> Rack {item.location.rackId}, Shelf {item.location.shelf}, Position {item.location.position}</p>
            </div>
        )}

        <div className="mt-6 flex gap-3">
          {isEditing ? (
            <button onClick={handleSave} className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded transition duration-200">
              Save Changes
            </button>
          ) : (
             <button onClick={() => setIsEditing(true)} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition duration-200">
              Edit
            </button>
          )}
           <button onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition duration-200">
              Delete
            </button>
        </div>
      </div>
    </div>
  );
};

export default ItemDetailsModal;