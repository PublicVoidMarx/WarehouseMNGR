export interface Location {
  rackId: string;
  shelf: number;
  position: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  location: Location;
  color: string; // For visualization
}

export interface Rack {
  id: string;
  name: string;
  shelves: number;
  positionsPerShelf: number;
}

export interface ReplenishmentTask {
  id: string;
  itemName: string;
  sku: string;
  quantityToAdd: number;
  targetLocation: Location;
}

export interface PickingTask {
  id: string; // Unique ID for the task within the order
  inventoryItemId: string; // Link back to the main inventory item
  name: string;
  sku: string;
  quantityToPick: number;
  location: Location;
}

export interface PickingOrder {
  id: string;
  orderNumber: string;
  tasks: PickingTask[];
}
