import React, { useState } from 'react';
import { Rack, InventoryItem } from '../types';
import { ChevronDownIcon } from './icons/ChevronDownIcon';

interface WarehouseViewProps {
  racks: Rack[];
  items: InventoryItem[];
  onItemSelect: (item: InventoryItem) => void;
}

const WarehouseView: React.FC<WarehouseViewProps> = ({ racks, items, onItemSelect }) => {
  const [collapsedRacks, setCollapsedRacks] = useState<Set<string>>(new Set());

  const toggleRackCollapse = (rackId: string) => {
    setCollapsedRacks(prev => {
      const newSet = new Set(prev);
      if (newSet.has(rackId)) {
        newSet.delete(rackId);
      } else {
        newSet.add(rackId);
      }
      return newSet;
    });
  };
  
  return (
    <div className="bg-gray-800 p-4 rounded-lg shadow-lg h-full overflow-auto">
      <h2 className="text-xl font-bold mb-4 text-blue-300">Warehouse Layout</h2>
      <div className="space-y-4">
        {racks.map(rack => {
          const isCollapsed = collapsedRacks.has(rack.id);
          return (
            <div key={rack.id} className="bg-gray-900/50 rounded-md">
              <button
                onClick={() => toggleRackCollapse(rack.id)}
                className="w-full flex justify-between items-center text-lg font-semibold text-gray-300 hover:text-white p-3 transition-colors duration-200"
                aria-expanded={!isCollapsed}
                aria-controls={`rack-content-${rack.id}`}
              >
                <h3 className="text-lg font-semibold">{rack.name}</h3>
                <span className={`transform transition-transform duration-300 ${isCollapsed ? '' : 'rotate-180'}`}>
                  <ChevronDownIcon />
                </span>
              </button>
              
              <div
                id={`rack-content-${rack.id}`}
                className={`transition-all duration-500 ease-in-out overflow-hidden ${isCollapsed ? 'max-h-0' : 'max-h-[500px]'}`}
              >
                <div className="flex space-x-2 p-2 pt-0">
                  {Array.from({ length: rack.shelves }).map((_, shelfIndex) => {
                    const shelf = shelfIndex + 1;
                    return (
                      <div
                        key={`${rack.id}-${shelf}`}
                        className="group relative flex-shrink-0 bg-gray-700 rounded-md p-2 transition-all duration-300 ease-in-out w-14 hover:w-48"
                      >
                        <div className="absolute top-2 left-1/2 -translate-x-1/2 text-xs font-bold text-gray-400 group-hover:opacity-0 transition-opacity">
                          S{shelf}
                        </div>
                        <div className="absolute top-2 left-1/2 -translate-x-1/2 text-sm font-bold text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity">
                          Shelf {shelf}
                        </div>

                        <div className="flex flex-col gap-1 mt-8">
                          {Array.from({ length: rack.positionsPerShelf }).map((_, positionIndex) => {
                            const position = positionIndex + 1;
                            const item = items.find(
                              i => i.location.rackId === rack.id && i.location.shelf === shelf && i.location.position === position
                            );

                            if (item) {
                              return (
                                <div
                                  key={`${rack.id}-${shelf}-${position}`}
                                  className={`h-20 ${item.color} rounded flex items-center justify-center cursor-pointer transform hover:scale-105 transition-transform duration-200 relative overflow-hidden`}
                                  onClick={() => onItemSelect(item)}
                                >
                                  <span className="text-xs font-bold text-black truncate p-1 opacity-0 group-hover:opacity-100 transition-opacity delay-150">
                                    {item.name}
                                  </span>
                                  <div className="absolute inset-0 opacity-100 group-hover:opacity-0 transition-opacity pointer-events-none" />
                                </div>
                              );
                            }

                            return (
                              <div
                                key={`${rack.id}-${shelf}-${position}`}
                                className="h-20 bg-gray-600 rounded-sm flex-shrink-0"
                              />
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WarehouseView;