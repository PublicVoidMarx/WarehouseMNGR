import React from 'react';
import { PickingOrder } from '../types';
import OrderListView from './OrderListView';
import PickingTaskView from './PickingTaskView';

interface PickingViewProps {
  orders: PickingOrder[];
  selectedOrder: PickingOrder | null;
  onSelectOrder: (order: PickingOrder) => void;
  onBackToOrders: () => void;
  onConfirmPick: (orderId: string, taskId: string, skuInput: string, locationInput: string) => void;
}

const PickingView: React.FC<PickingViewProps> = ({
  orders,
  selectedOrder,
  onSelectOrder,
  onBackToOrders,
  onConfirmPick,
}) => {
  if (selectedOrder) {
    return (
      <PickingTaskView
        order={selectedOrder}
        onBack={onBackToOrders}
        onConfirmPick={(taskId, sku, loc) => onConfirmPick(selectedOrder.id, taskId, sku, loc)}
      />
    );
  }

  return <OrderListView orders={orders} onSelectOrder={onSelectOrder} />;
};

export default PickingView;
