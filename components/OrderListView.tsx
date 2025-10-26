import React from 'react';
import { PickingOrder } from '../types';

interface OrderListViewProps {
  orders: PickingOrder[];
  onSelectOrder: (order: PickingOrder) => void;
}

const OrderListView: React.FC<OrderListViewProps> = ({ orders, onSelectOrder }) => {
  return (
    <div className="bg-gray-800 p-4 rounded-lg shadow-lg">
      <h2 className="text-xl font-bold mb-4 text-blue-300">Picking Orders</h2>
      {orders.length > 0 ? (
        <div className="space-y-3">
          {orders.map(order => (
            <div
              key={order.id}
              onClick={() => onSelectOrder(order)}
              className="bg-gray-700 rounded-lg p-4 cursor-pointer hover:bg-gray-600 transition duration-200 flex justify-between items-center"
            >
              <div>
                <h3 className="font-bold text-lg text-white">{order.orderNumber}</h3>
                <p className="text-sm text-gray-400">{order.tasks.length} item(s) to pick</p>
              </div>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-10">
          <p className="text-gray-400">All orders have been picked!</p>
        </div>
      )}
    </div>
  );
};

export default OrderListView;
