import React, { useState, useCallback } from 'react';
import { InventoryItem, Rack, Location, ReplenishmentTask, PickingOrder } from './types';
import Header from './components/Header';
import WarehouseView from './components/WarehouseView';
import InventoryPanel from './components/InventoryPanel';
import ItemDetailsModal from './components/ItemDetailsModal';
import ReplenishmentView from './components/ReplenishmentView';
import PickingView from './components/PickingView';
import { getInventoryAnalysis } from './services/geminiService';

const INITIAL_RACKS: Rack[] = [
  { id: 'A', name: 'Rack A', shelves: 20, positionsPerShelf: 5 },
  { id: 'B', name: 'Rack B', shelves: 20, positionsPerShelf: 5 },
  { id: 'C', name: 'Rack C', shelves: 20, positionsPerShelf: 5 },
  { id: 'D', name: 'Rack D', shelves: 20, positionsPerShelf: 5 },
];

const INITIAL_ITEMS: InventoryItem[] = [
  // Rack A
  { id: '1', name: 'Heavy-Duty Widget', sku: 'HDW-001', quantity: 25, location: { rackId: 'A', shelf: 1, position: 1 }, color: 'bg-red-500' },
  { id: '2', name: 'Standard Sprocket', sku: 'STS-002', quantity: 150, location: { rackId: 'A', shelf: 1, position: 2 }, color: 'bg-green-500' },
  { id: '6', name: 'Steel Plate', sku: 'SPL-006', quantity: 80, location: { rackId: 'A', shelf: 1, position: 3 }, color: 'bg-blue-500' },
  { id: '7', name: 'Aluminum Bracket', sku: 'ALB-007', quantity: 120, location: { rackId: 'A', shelf: 1, position: 4 }, color: 'bg-indigo-500' },
  { id: '8', name: 'Copper Wire', sku: 'CPW-008', quantity: 1000, location: { rackId: 'A', shelf: 1, position: 5 }, color: 'bg-teal-500' },
  { id: '9', name: 'Rubber Gasket', sku: 'RBG-009', quantity: 300, location: { rackId: 'A', shelf: 2, position: 1 }, color: 'bg-red-500' },
  { id: '10', name: 'Plastic Casing', sku: 'PLC-010', quantity: 200, location: { rackId: 'A', shelf: 2, position: 2 }, color: 'bg-green-500' },
  { id: '11', name: 'Titanium Rod', sku: 'TIR-011', quantity: 15, location: { rackId: 'A', shelf: 2, position: 3 }, color: 'bg-yellow-500' },
  { id: '12', name: 'Carbon Fiber Sheet', sku: 'CFS-012', quantity: 40, location: { rackId: 'A', shelf: 2, position: 4 }, color: 'bg-purple-500' },
  { id: '13', name: 'Nylon Screw', sku: 'NYS-013', quantity: 5000, location: { rackId: 'A', shelf: 2, position: 5 }, color: 'bg-pink-500' },
  { id: '14', name: 'Bronze Bushing', sku: 'BRB-014', quantity: 90, location: { rackId: 'A', shelf: 3, position: 1 }, color: 'bg-blue-500' },
  { id: '15', name: 'Zinc Nut', sku: 'ZNN-015', quantity: 8000, location: { rackId: 'A', shelf: 3, position: 2 }, color: 'bg-indigo-500' },
  { id: '16', name: 'Glass Panel', sku: 'GLP-016', quantity: 60, location: { rackId: 'A', shelf: 3, position: 3 }, color: 'bg-teal-500' },

  // Rack B
  { id: '3', name: 'Lightweight Gear', sku: 'LWG-003', quantity: 75, location: { rackId: 'B', shelf: 1, position: 1 }, color: 'bg-yellow-500' },
  { id: '5', name: 'Industrial Cog', sku: 'INC-005', quantity: 5, location: { rackId: 'B', shelf: 1, position: 2 }, color: 'bg-pink-500' },
  { id: '17', name: 'Ceramic Insulator', sku: 'CRI-017', quantity: 250, location: { rackId: 'B', shelf: 1, position: 3 }, color: 'bg-red-500' },
  { id: '18', name: 'LED Display', sku: 'LED-018', quantity: 110, location: { rackId: 'B', shelf: 1, position: 4 }, color: 'bg-green-500' },
  { id: '19', name: 'Power Supply Unit', sku: 'PSU-019', quantity: 30, location: { rackId: 'B', shelf: 1, position: 5 }, color: 'bg-yellow-500' },
  { id: '20', name: 'Cooling Fan', sku: 'CFN-020', quantity: 140, location: { rackId: 'B', shelf: 2, position: 1 }, color: 'bg-purple-500' },
  { id: '21', name: 'Heat Sink', sku: 'HSK-021', quantity: 180, location: { rackId: 'B', shelf: 2, position: 2 }, color: 'bg-pink-500' },
  { id: '22', name: 'Motherboard', sku: 'MBD-022', quantity: 20, location: { rackId: 'B', shelf: 2, position: 3 }, color: 'bg-blue-500' },
  { id: '23', name: 'CPU Processor', sku: 'CPU-023', quantity: 22, location: { rackId: 'B', shelf: 2, position: 4 }, color: 'bg-indigo-500' },
  { id: '24', name: 'RAM Module', sku: 'RAM-024', quantity: 70, location: { rackId: 'B', shelf: 2, position: 5 }, color: 'bg-teal-500' },
  { id: '25', name: 'SSD Drive', sku: 'SSD-025', quantity: 55, location: { rackId: 'B', shelf: 3, position: 1 }, color: 'bg-red-500' },
  { id: '26', name: 'Network Card', sku: 'NIC-026', quantity: 85, location: { rackId: 'B', shelf: 3, position: 2 }, color: 'bg-green-500' },
  { id: '27', name: 'Graphics Card', sku: 'GPU-027', quantity: 12, location: { rackId: 'B', shelf: 3, position: 3 }, color: 'bg-yellow-500' },

  // Rack C
  { id: '4', name: 'Micro Bearing', sku: 'MCB-004', quantity: 500, location: { rackId: 'C', shelf: 1, position: 1 }, color: 'bg-purple-500' },
  { id: '28', name: 'Keyboard', sku: 'KBD-028', quantity: 95, location: { rackId: 'C', shelf: 1, position: 2 }, color: 'bg-purple-500' },
  { id: '29', name: 'Mouse', sku: 'MSE-029', quantity: 130, location: { rackId: 'C', shelf: 1, position: 3 }, color: 'bg-pink-500' },
  { id: '30', name: 'Webcam', sku: 'WBC-030', quantity: 88, location: { rackId: 'C', shelf: 1, position: 4 }, color: 'bg-blue-500' },
  { id: '31', name: 'Monitor', sku: 'MON-031', quantity: 45, location: { rackId: 'C', shelf: 1, position: 5 }, color: 'bg-indigo-500' },
  { id: '32', name: 'USB Cable', sku: 'USB-032', quantity: 400, location: { rackId: 'C', shelf: 2, position: 1 }, color: 'bg-teal-500' },
  { id: '33', name: 'HDMI Cable', sku: 'HDMI-033', quantity: 350, location: { rackId: 'C', shelf: 2, position: 2 }, color: 'bg-red-500' },
  { id: '34', name: 'Ethernet Cable', sku: 'ETH-034', quantity: 600, location: { rackId: 'C', shelf: 2, position: 3 }, color: 'bg-green-500' },
  { id: '35', name: 'Power Cord', sku: 'PWR-035', quantity: 280, location: { rackId: 'C', shelf: 2, position: 4 }, color: 'bg-yellow-500' },
  { id: '36', name: 'Surge Protector', sku: 'SRG-036', quantity: 70, location: { rackId: 'C', shelf: 2, position: 5 }, color: 'bg-purple-500' },
  { id: '37', name: 'Laptop Stand', sku: 'LPS-037', quantity: 90, location: { rackId: 'C', shelf: 3, position: 1 }, color: 'bg-pink-500' },
  { id: '38', name: 'Docking Station', sku: 'DCK-038', quantity: 35, location: { rackId: 'C', shelf: 3, position: 2 }, color: 'bg-blue-500' },
  { id: '39', name: 'External HDD', sku: 'HDD-039', quantity: 50, location: { rackId: 'C', shelf: 3, position: 3 }, color: 'bg-indigo-500' },
  
  // Rack D
  { id: '40', name: 'Safety Goggles', sku: 'SGY-040', quantity: 200, location: { rackId: 'D', shelf: 1, position: 1 }, color: 'bg-teal-500' },
  { id: '41', name: 'Work Gloves', sku: 'WGV-041', quantity: 300, location: { rackId: 'D', shelf: 1, position: 2 }, color: 'bg-red-500' },
  { id: '42', name: 'Hard Hat', sku: 'HDH-042', quantity: 150, location: { rackId: 'D', shelf: 1, position: 3 }, color: 'bg-green-500' },
  { id: '43', name: 'Drill Bit Set', sku: 'DBS-043', quantity: 80, location: { rackId: 'D', shelf: 1, position: 4 }, color: 'bg-yellow-500' },
  { id: '44', name: 'Wrench Set', sku: 'WST-044', quantity: 65, location: { rackId: 'D', shelf: 1, position: 5 }, color: 'bg-purple-500' },
  { id: '45', name: 'Hammer', sku: 'HMR-045', quantity: 100, location: { rackId: 'D', shelf: 2, position: 1 }, color: 'bg-pink-500' },
  { id: '46', name: 'Screwdriver Set', sku: 'SCS-046', quantity: 110, location: { rackId: 'D', shelf: 2, position: 2 }, color: 'bg-blue-500' },
  { id: '47', name: 'Tape Measure', sku: 'TPM-047', quantity: 130, location: { rackId: 'D', shelf: 2, position: 3 }, color: 'bg-indigo-500' },
  { id: '48', name: 'Utility Knife', sku: 'UTK-048', quantity: 220, location: { rackId: 'D', shelf: 2, position: 4 }, color: 'bg-teal-500' },
  { id: '49', name: 'Level Tool', sku: 'LVL-049', quantity: 75, location: { rackId: 'D', shelf: 2, position: 5 }, color: 'bg-red-500' },
  { id: '50', name: 'Pliers', sku: 'PLR-050', quantity: 140, location: { rackId: 'D', shelf: 3, position: 1 }, color: 'bg-green-500' },
  { id: '51', name: 'Caulking Gun', sku: 'CKG-051', quantity: 50, location: { rackId: 'D', shelf: 3, position: 2 }, color: 'bg-yellow-500' },
  { id: '52', name: 'Zip Ties', sku: 'ZPT-052', quantity: 10000, location: { rackId: 'D', shelf: 3, position: 3 }, color: 'bg-purple-500' },
];

const INITIAL_REPLENISHMENT_TASKS: ReplenishmentTask[] = [
  { id: 'rep-1', itemName: 'Extra Widget', sku: 'EXW-007', quantityToAdd: 50, targetLocation: { rackId: 'D', shelf: 4, position: 1 } },
  { id: 'rep-2', itemName: 'Advanced Gear', sku: 'ADG-008', quantityToAdd: 20, targetLocation: { rackId: 'C', shelf: 4, position: 2 } },
  { id: 'rep-3', itemName: 'Super Sprocket', sku: 'SPS-009', quantityToAdd: 100, targetLocation: { rackId: 'A', shelf: 4, position: 3 } },
];

const INITIAL_PICKING_ORDERS: PickingOrder[] = [
    {
      id: 'po-1',
      orderNumber: 'ORD-1001',
      tasks: [
        { id: 'pt-1-1', inventoryItemId: '1', name: 'Heavy-Duty Widget', sku: 'HDW-001', quantityToPick: 5, location: { rackId: 'A', shelf: 1, position: 1 } },
        { id: 'pt-1-2', inventoryItemId: '4', name: 'Micro Bearing', sku: 'MCB-004', quantityToPick: 100, location: { rackId: 'C', shelf: 1, position: 1 } },
      ]
    },
    {
        id: 'po-2',
        orderNumber: 'ORD-1002',
        tasks: [
            { id: 'pt-2-1', inventoryItemId: '2', name: 'Standard Sprocket', sku: 'STS-002', quantityToPick: 20, location: { rackId: 'A', shelf: 1, position: 2 } },
        ]
    },
    {
        id: 'po-3',
        orderNumber: 'ORD-1003',
        tasks: [
            { id: 'pt-3-1', inventoryItemId: '5', name: 'Industrial Cog', sku: 'INC-005', quantityToPick: 2, location: { rackId: 'B', shelf: 1, position: 2 } },
            { id: 'pt-3-2', inventoryItemId: '3', name: 'Lightweight Gear', sku: 'LWG-003', quantityToPick: 10, location: { rackId: 'B', shelf: 1, position: 1 } },
        ]
    }
];

const COLORS = ['bg-red-500', 'bg-green-500', 'bg-yellow-500', 'bg-purple-500', 'bg-pink-500', 'bg-blue-500', 'bg-indigo-500', 'bg-teal-500'];

const App: React.FC = () => {
  const [racks] = useState<Rack[]>(INITIAL_RACKS);
  const [items, setItems] = useState<InventoryItem[]>(INITIAL_ITEMS);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [analysisReport, setAnalysisReport] = useState<string>('');
  const [isAnalysisLoading, setIsAnalysisLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'replenishment' | 'picking'>('overview');
  const [replenishmentTasks, setReplenishmentTasks] = useState<ReplenishmentTask[]>(INITIAL_REPLENISHMENT_TASKS);
  const [pickingOrders, setPickingOrders] = useState<PickingOrder[]>(INITIAL_PICKING_ORDERS);
  const [selectedOrder, setSelectedOrder] = useState<PickingOrder | null>(null);
  const [isInventoryPanelCollapsed, setIsInventoryPanelCollapsed] = useState(false);


  const handleItemSelect = useCallback((item: InventoryItem) => {
    setSelectedItem(item);
  }, []);

  const closeModal = useCallback(() => {
    setSelectedItem(null);
  }, []);

  const handleAddItem = useCallback((newItem: Omit<InventoryItem, 'id'>) => {
    setItems(prevItems => [
      ...prevItems,
      { ...newItem, id: new Date().toISOString() }
    ]);
  }, []);

  const handleUpdateItem = useCallback((updatedItem: InventoryItem) => {
    setItems(prevItems => prevItems.map(item => item.id === updatedItem.id ? updatedItem : item));
    setSelectedItem(updatedItem);
  }, []);
  
  const handleDeleteItem = useCallback((itemId: string) => {
    setItems(prevItems => prevItems.filter(item => item.id !== itemId));
    setSelectedItem(null);
  }, []);

  const fetchAnalysis = async () => {
    setIsAnalysisLoading(true);
    setAnalysisReport('');
    try {
      const report = await getInventoryAnalysis(items, racks);
      setAnalysisReport(report);
    } catch (error) {
      console.error('Error fetching inventory analysis:', error);
      setAnalysisReport('Failed to generate the report. Please try again.');
    } finally {
      setIsAnalysisLoading(false);
    }
  };

  const handleConfirmReplenishment = useCallback((taskId: string, skuInput: string, locationInput: string) => {
    const task = replenishmentTasks.find(t => t.id === taskId);
    if (!task) return;

    const targetLocationString = `${task.targetLocation.rackId}-${task.targetLocation.shelf}-${task.targetLocation.position}`;

    if (skuInput.trim().toLowerCase() !== task.sku.toLowerCase() || locationInput.trim() !== targetLocationString) {
        alert('Incorrect SKU or Location scanned. Please verify and try again.');
        return;
    }
    
    const itemAtTargetLocation = items.find(item => 
        item.location.rackId === task.targetLocation.rackId &&
        item.location.shelf === task.targetLocation.shelf &&
        item.location.position === task.targetLocation.position
    );

    if (itemAtTargetLocation && itemAtTargetLocation.sku.toLowerCase() !== task.sku.toLowerCase()) {
        alert(`Conflict: Location ${targetLocationString} is already occupied by ${itemAtTargetLocation.name} (SKU: ${itemAtTargetLocation.sku}). Please resolve manually.`);
        return;
    }

    setItems(prevItems => {
        if (itemAtTargetLocation) { // Item exists at location, SKU must match
            return prevItems.map(item => 
                item.id === itemAtTargetLocation.id 
                ? { ...item, quantity: item.quantity + task.quantityToAdd } 
                : item
            );
        } else { // Location is empty, add new item
            const newItem: InventoryItem = {
                id: new Date().toISOString(),
                name: task.itemName,
                sku: task.sku,
                quantity: task.quantityToAdd,
                location: task.targetLocation,
                color: COLORS[Math.floor(Math.random() * COLORS.length)],
            };
            return [...prevItems, newItem];
        }
    });

    setReplenishmentTasks(prevTasks => prevTasks.filter(t => t.id !== taskId));
  }, [replenishmentTasks, items]);

  const handleConfirmPick = useCallback((orderId: string, taskId: string, skuInput: string, locationInput: string) => {
    const order = pickingOrders.find(o => o.id === orderId);
    const task = order?.tasks.find(t => t.id === taskId);
    if (!order || !task) return;

    const targetLocationString = `${task.location.rackId}-${task.location.shelf}-${task.location.position}`;

    if (skuInput.trim().toLowerCase() !== task.sku.toLowerCase() || locationInput.trim() !== targetLocationString) {
        alert('Incorrect SKU or Location scanned. Please verify and try again.');
        return;
    }

    const inventoryItem = items.find(i => i.id === task.inventoryItemId);
    if (!inventoryItem) {
        alert(`Error: Item ${task.name} (SKU: ${task.sku}) not found in inventory. Please resolve manually.`);
        return;
    }

    if (inventoryItem.quantity < task.quantityToPick) {
        alert(`Error: Insufficient stock for ${task.name}. Required: ${task.quantityToPick}, Available: ${inventoryItem.quantity}.`);
        return;
    }

    // Update inventory
    setItems(prevItems => prevItems.map(item => 
        item.id === task.inventoryItemId 
        ? { ...item, quantity: item.quantity - task.quantityToPick }
        : item
    ));

    // Update picking orders
    const updatedTasks = order.tasks.filter(t => t.id !== taskId);
    if (updatedTasks.length === 0) { // Order complete
        setPickingOrders(prevOrders => prevOrders.filter(o => o.id !== orderId));
        setSelectedOrder(null);
    } else { // Order still has tasks
        const updatedOrder = { ...order, tasks: updatedTasks };
        setPickingOrders(prevOrders => prevOrders.map(o => o.id === orderId ? updatedOrder : o));
        setSelectedOrder(updatedOrder);
    }

  }, [pickingOrders, items]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans">
      <Header />
      <div className="p-4">
        {/* Tabs */}
        <div className="mb-4 border-b border-gray-700">
            <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                <button
                    onClick={() => setActiveTab('overview')}
                    className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'overview' ? 'border-blue-500 text-blue-400' : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'}`}
                >
                    Overview
                </button>
                <button
                    onClick={() => setActiveTab('replenishment')}
                    className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'replenishment' ? 'border-blue-500 text-blue-400' : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'}`}
                >
                    Replenishment
                </button>
                 <button
                    onClick={() => setActiveTab('picking')}
                    className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'picking' ? 'border-blue-500 text-blue-400' : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'}`}
                >
                    Picking
                </button>
            </nav>
        </div>
        
        {/* Tab Content */}
        {activeTab === 'overview' && (
          <main className="flex flex-col md:flex-row gap-4">
            <div className={`flex-shrink-0 transition-all duration-300 ease-in-out ${isInventoryPanelCollapsed ? 'w-16' : 'md:w-1/3 lg:w-1/4 xl:w-1/5'}`}>
              <InventoryPanel
                items={items}
                racks={racks}
                onAddItem={handleAddItem}
                onItemSelect={handleItemSelect}
                onGetAnalysis={fetchAnalysis}
                analysisReport={analysisReport}
                isAnalysisLoading={isAnalysisLoading}
                isCollapsed={isInventoryPanelCollapsed}
                onToggleCollapse={() => setIsInventoryPanelCollapsed(!isInventoryPanelCollapsed)}
              />
            </div>
            <div className="flex-grow">
              <WarehouseView
                racks={racks}
                items={items}
                onItemSelect={handleItemSelect}
              />
            </div>
          </main>
        )}

        {activeTab === 'replenishment' && (
          <main>
            <ReplenishmentView tasks={replenishmentTasks} onConfirm={handleConfirmReplenishment} />
          </main>
        )}

        {activeTab === 'picking' && (
            <main>
                <PickingView 
                    orders={pickingOrders}
                    selectedOrder={selectedOrder}
                    onSelectOrder={setSelectedOrder}
                    onBackToOrders={() => setSelectedOrder(null)}
                    onConfirmPick={handleConfirmPick}
                />
            </main>
        )}
      </div>

      {selectedItem && (
        <ItemDetailsModal 
          item={selectedItem} 
          items={items}
          racks={racks}
          onClose={closeModal} 
          onUpdate={handleUpdateItem}
          onDelete={handleDeleteItem}
        />
      )}
    </div>
  );
};

export default App;