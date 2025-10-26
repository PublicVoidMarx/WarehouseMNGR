import React from 'react';
import { PickingOrder } from '../types';
import PickingTaskItem from './PickingTaskItem';
import { ArrowLeftIcon } from './icons/ArrowLeftIcon';

interface PickingTaskViewProps {
  order: PickingOrder;
  onBack: () => void;
  onConfirmPick: (taskId: string, skuInput: string, locationInput: string) => void;
}

const PickingTaskView: React.FC<PickingTaskViewProps> = ({ order, onBack, onConfirmPick }) => {
  return (
    <div className="bg-gray-800 p-4 rounded-lg shadow-lg">
      <div className="flex items-center mb-4">
        <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-gray-700 transition-colors">
            <ArrowLeftIcon />
        </button>
        <h2 className="text-xl font-bold text-blue-300">Picking Order: {order.orderNumber}</h2>
      </div>
      
      {order.tasks.length > 0 ? (
        <div className="space-y-4">
          {order.tasks.map(task => (
            <PickingTaskItem
              key={task.id}
              task={task}
              onConfirm={(sku, loc) => onConfirmPick(task.id, sku, loc)}
            />
          ))}
        </div>
      ) : (
         <div className="text-center py-10">
          <p className="text-gray-400">This order is complete!</p>
        </div>
      )}
    </div>
  );
};

export default PickingTaskView;
