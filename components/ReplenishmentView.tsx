import React from 'react';
import { ReplenishmentTask } from '../types';
import ReplenishmentTaskItem from './ReplenishmentTaskItem';

interface ReplenishmentViewProps {
  tasks: ReplenishmentTask[];
  onConfirm: (taskId: string, skuInput: string, locationInput: string) => void;
}

const ReplenishmentView: React.FC<ReplenishmentViewProps> = ({ tasks, onConfirm }) => {
  return (
    <div className="bg-gray-800 p-4 rounded-lg shadow-lg h-full overflow-auto">
      <h2 className="text-xl font-bold mb-4 text-blue-300">Replenishment Tasks</h2>
      {tasks.length > 0 ? (
        <div className="space-y-4">
          {tasks.map(task => (
            <ReplenishmentTaskItem key={task.id} task={task} onConfirm={onConfirm} />
          ))}
        </div>
      ) : (
        <div className="text-center py-10">
          <p className="text-gray-400">All replenishment tasks are complete!</p>
        </div>
      )}
    </div>
  );
};

export default ReplenishmentView;
