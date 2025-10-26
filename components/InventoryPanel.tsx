import React, { useState, useMemo } from 'react';
import { InventoryItem, Rack, Location } from '../types';
import { suggestItemPlacement } from '../services/geminiService';
import { BoxIcon } from './icons/BoxIcon';
import { PlusIcon } from './icons/PlusIcon';
import { SearchIcon } from './icons/SearchIcon';
import { ChevronDownIcon } from './icons/ChevronDownIcon';
import { ChevronDoubleLeftIcon } from './icons/ChevronDoubleLeftIcon';

interface InventoryPanelProps {
  items: InventoryItem[];
  racks: Rack[];
  onAddItem: (newItem: Omit<InventoryItem, 'id'>) => void;
  onItemSelect: (item: InventoryItem) => void;
  onGetAnalysis: () => void;
  analysisReport: string;
  isAnalysisLoading: boolean;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

const COLORS = ['bg-red-500', 'bg-green-500', 'bg-yellow-500', 'bg-purple-500', 'bg-pink-500', 'bg-blue-500', 'bg-indigo-500', 'bg-teal-500'];

const AddItemForm: React.FC<{ racks: Rack[], items: InventoryItem[], onAddItem: (newItem: Omit<InventoryItem, 'id'>) => void, onToggle: () => void }> = ({ racks, items, onAddItem, onToggle }) => {
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [location, setLocation] = useState<Partial<Location>>({});
  const [color] = useState(COLORS[Math.floor(Math.random() * COLORS.length)]);
  const [isSuggesting, setIsSuggesting] = useState(false);

  const handleSuggestPlacement = async () => {
    setIsSuggesting(true);
    try {
      const suggestedLocation = await suggestItemPlacement(racks, items);
      if (suggestedLocation) {
        setLocation(suggestedLocation);
      } else {
        alert("No available space found.");
      }
    } catch (error) {
      console.error("Failed to suggest placement:", error);
      alert("Error suggesting placement. Please try again.");
    } finally {
      setIsSuggesting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && sku && quantity > 0 && location.rackId && location.shelf && location.position) {
      const selectedRack = racks.find(r => r.id === location.rackId);
      if (!selectedRack) {
          alert("Invalid rack selected.");
          return;
      }
  
      if (location.shelf < 1 || location.shelf > selectedRack.shelves) {
          alert(`Invalid shelf for Rack ${selectedRack.id}. Must be between 1 and ${selectedRack.shelves}.`);
          return;
      }
  
      if (location.position < 1 || location.position > selectedRack.positionsPerShelf) {
          alert(`Invalid position for Rack ${selectedRack.id}. Must be between 1 and ${selectedRack.positionsPerShelf}.`);
          return;
      }

      const isOccupied = items.some(item => 
          item.location.rackId === location.rackId &&
          item.location.shelf === location.shelf &&
          item.location.position === location.position
      );

      if (isOccupied) {
          alert("This location is already occupied. Please choose another one or use 'Suggest a Spot'.");
          return;
      }

      onAddItem({ name, sku, quantity, location: location as Location, color });
      onToggle();
    } else {
      alert("Please fill all fields, including a valid location.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 p-3 bg-gray-700 rounded-md">
      <input type="text" placeholder="Item Name" value={name} onChange={e => setName(e.target.value)} className="w-full bg-gray-800 p-2 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500" />
      <input type="text" placeholder="SKU" value={sku} onChange={e => setSku(e.target.value)} className="w-full bg-gray-800 p-2 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500" />
      <input type="number" placeholder="Quantity" value={quantity} onChange={e => setQuantity(parseInt(e.target.value, 10))} min="1" className="w-full bg-gray-800 p-2 rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500" />
      
      <div className="border border-gray-600 p-2 rounded">
        <h4 className="text-sm font-semibold mb-2">Location</h4>
        <div className="flex gap-2">
            <select value={location.rackId || ''} onChange={e => setLocation(l => ({...l, rackId: e.target.value}))} className="w-full bg-gray-800 p-2 rounded border border-gray-600">
                <option value="">Rack</option>
                {racks.map(r => <option key={r.id} value={r.id}>{r.id}</option>)}
            </select>
            <input type="number" placeholder="Shelf" value={location.shelf || ''} onChange={e => setLocation(l => ({...l, shelf: parseInt(e.target.value)}))} min="1" className="w-full bg-gray-800 p-2 rounded border border-gray-600" />
            <input type="number" placeholder="Pos" value={location.position || ''} onChange={e => setLocation(l => ({...l, position: parseInt(e.target.value)}))} min="1" className="w-full bg-gray-800 p-2 rounded border border-gray-600" />
        </div>
        <button type="button" onClick={handleSuggestPlacement} disabled={isSuggesting} className="w-full mt-2 bg-blue-600 hover:bg-blue-700 p-2 rounded transition duration-200 text-sm disabled:bg-gray-500">
          {isSuggesting ? 'Suggesting...' : 'Suggest a Spot with Gemini'}
        </button>
      </div>

      <div className="flex gap-2">
        <button type="submit" className="flex-1 bg-green-600 hover:bg-green-700 p-2 rounded transition duration-200">Save</button>
        <button type="button" onClick={onToggle} className="flex-1 bg-gray-600 hover:bg-gray-500 p-2 rounded transition duration-200">Cancel</button>
      </div>
    </form>
  );
};


const InventoryPanel: React.FC<InventoryPanelProps> = ({ items, racks, onAddItem, onItemSelect, onGetAnalysis, analysisReport, isAnalysisLoading, isCollapsed, onToggleCollapse }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [isReportCollapsed, setIsReportCollapsed] = useState(true);

  const filteredItems = useMemo(() => {
    return items.filter(item =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [items, searchTerm]);

  const handleGetAnalysis = () => {
    onGetAnalysis();
    setIsReportCollapsed(false);
  };

  return (
    <div className="bg-gray-800 p-4 rounded-lg shadow-lg flex flex-col h-full max-h-[calc(100vh-100px)] relative">
       <button 
        onClick={onToggleCollapse} 
        className="absolute top-1/2 -right-3 transform -translate-y-1/2 bg-blue-600 text-white p-1 rounded-full z-20 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-transform"
        aria-label={isCollapsed ? "Expand inventory panel" : "Collapse inventory panel"}
      >
        <ChevronDoubleLeftIcon className={`transform transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`} />
      </button>

      {isCollapsed ? (
        <div className="flex items-center justify-center h-full">
            <span className="transform -rotate-90 whitespace-nowrap text-lg font-bold text-gray-400">Inventory</span>
        </div>
      ) : (
        <>
          <h2 className="text-xl font-bold mb-4 text-blue-300">Inventory</h2>
          
          <div className="relative mb-4">
            <input
              type="text"
              placeholder="Search by name or SKU..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-700 p-2 pl-10 rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                <SearchIcon />
            </div>
          </div>

          <div className="flex-grow overflow-y-auto mb-4">
            {filteredItems.map(item => (
              <div
                key={item.id}
                onClick={() => onItemSelect(item)}
                className="flex items-center p-2 mb-2 bg-gray-700 rounded-lg cursor-pointer hover:bg-gray-600 transition duration-200"
              >
                <div className={`w-4 h-4 rounded-full ${item.color} mr-3`}></div>
                <div className="flex-1">
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-sm text-gray-400">SKU: {item.sku} | Qty: {item.quantity}</p>
                </div>
              </div>
            ))}
          </div>

          {showAddForm && <AddItemForm racks={racks} items={items} onAddItem={onAddItem} onToggle={() => setShowAddForm(false)} />}
          
          <div className="mt-auto space-y-2">
            <button onClick={() => setShowAddForm(!showAddForm)} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition duration-200 flex items-center justify-center gap-2">
              <PlusIcon /> {showAddForm ? 'Cancel' : 'Add New Item'}
            </button>
             <div className="bg-gray-700 p-3 rounded-md">
                <button onClick={handleGetAnalysis} disabled={isAnalysisLoading} className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded transition duration-200 disabled:bg-gray-500">
                    {isAnalysisLoading ? 'Analyzing...' : 'Get Gemini Health Report'}
                </button>
                {isAnalysisLoading && <div className="text-center mt-2 text-sm">Generating report...</div>}
                {analysisReport && (
                    <div className="mt-2">
                        <button
                            onClick={() => setIsReportCollapsed(!isReportCollapsed)}
                            className="w-full text-left font-semibold p-2 bg-gray-600 hover:bg-gray-500 rounded-t-md flex justify-between items-center transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                            aria-expanded={!isReportCollapsed}
                            aria-controls="health-report-content"
                        >
                            <span>Health Report</span>
                            <span className={`transform transition-transform duration-200 ${!isReportCollapsed ? 'rotate-180' : ''}`}>
                                <ChevronDownIcon />
                            </span>
                        </button>
                        {!isReportCollapsed && (
                            <div id="health-report-content" className="p-2 bg-gray-800 rounded-b-md text-sm whitespace-pre-wrap font-mono">
                                {analysisReport}
                            </div>
                        )}
                    </div>
                )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default InventoryPanel;