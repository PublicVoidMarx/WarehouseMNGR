import React, { useState } from 'react';
import { ReplenishmentTask } from '../types';
import { CheckIcon } from './icons/CheckIcon';

interface ReplenishmentTaskItemProps {
  task: ReplenishmentTask;
  onConfirm: (taskId: string, skuInput: string, locationInput: string) => void;
}

const ReplenishmentTaskItem: React.FC<ReplenishmentTaskItemProps> = ({ task, onConfirm }) => {
  const [skuInput, setSkuInput] = useState('');
  const [locationInput, setLocationInput] = useState('');

  const targetLocationString = `${task.targetLocation.rackId}-${task.targetLocation.shelf}-${task.targetLocation.position}`;

  const handleConfirm = () => {
    onConfirm(task.id, skuInput, locationInput);
  };

  return (
    <div className="bg-gray-700 rounded-lg p-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
      {/* Item Info */}
      <div className="md:col-span-1">
        <h3 className="font-bold text-lg text-white">{task.itemName}</h3>
        <p className="text-sm text-gray-300">SKU: <span className="font-mono bg-gray-800 px-1 rounded">{task.sku}</span></p>
        <p className="text-sm text-gray-300">Add Quantity: <span className="font-bold">{task.quantityToAdd}</span></p>
        <p className="text-sm text-gray-300">Target: <span className="font-mono bg-gray-800 px-1 rounded">{targetLocationString}</span></p>
      </div>

      {/* Confirmation Inputs */}
      <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-1">
          <label htmlFor={`sku-${task.id}`} className="block text-sm font-medium text-gray-400 mb-1">Confirm SKU</label>
          <input
            id={`sku-${task.id}`}
            type="text"
            placeholder={task.sku}
            value={skuInput}
            onChange={(e) => setSkuInput(e.target.value)}
            className="w-full bg-gray-800 p-2 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
          />
        </div>
        <div className="sm:col-span-1">
          <label htmlFor={`loc-${task.id}`} className="block text-sm font-medium text-gray-400 mb-1">Confirm Location</label>
          <input
            id={`loc-${task.id}`}
            type="text"
            placeholder={targetLocationString}
            value={locationInput}
            onChange={(e) => setLocationInput(e.target.value)}
            className="w-full bg-gray-800 p-2 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
          />
        </div>
        <div className="sm:col-span-1 flex items-end">
          <button 
            onClick={handleConfirm}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded transition duration-200 flex items-center justify-center gap-2"
          >
            <CheckIcon /> Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReplenishmentTaskItem;
