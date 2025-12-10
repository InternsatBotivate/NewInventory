import { useEffect, useState } from 'react';
import { Package, TrendingUp, TrendingDown, IndianRupee, ShoppingCart } from 'lucide-react';
import { storageUtils } from '../utils/localStorage';
import { InventoryItem, Transaction } from '../types';

export default function Dashboard() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setInventory(storageUtils.getInventory());
    setTransactions(storageUtils.getTransactions());
  };

  const totalItems = inventory.reduce((sum, item) => sum + item.qty, 0);
  const totalValue = inventory.reduce((sum, item) => sum + item.price * item.qty, 0);
  const inTransactions = transactions.filter((t) => t.type === 'IN').length;
  const outTransactions = transactions.filter((t) => t.type === 'OUT').length;

  const recentTransactions = transactions.slice(-5).reverse();

  const stats = [
    {
      label: 'Total Items',
      value: totalItems,
      icon: Package,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
    },
    {
      label: 'Total Value',
      value: `₹${totalValue.toLocaleString()}`,
      icon: IndianRupee,
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600',
    },
    {
      label: 'Items IN',
      value: inTransactions,
      icon: TrendingUp,
      color: 'bg-emerald-500',
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-600',
    },
    {
      label: 'Items OUT',
      value: outTransactions,
      icon: TrendingDown,
      color: 'bg-red-500',
      bgColor: 'bg-red-50',
      textColor: 'text-red-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-xl shadow-sm p-6 hover:shadow-lg transition duration-300"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600 font-medium uppercase tracking-wider">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-800 mt-2">{stat.value}</p>
                </div>
                <div className={`${stat.bgColor} p-3 rounded-lg`}>
                  <Icon className={`w-6 h-6 ${stat.textColor}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition duration-300">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <ShoppingCart className="w-5 h-5 mr-2 text-blue-600" />
            Low Stock Items
          </h3>
          <div className="space-y-3">
            {inventory
              .filter((item) => item.qty < 20)
              .slice(0, 5)
              .map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 bg-orange-50 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-10 h-10 rounded-lg object-cover"
                    />
                    <div>
                      <p className="font-medium text-gray-800 text-sm">{item.name}</p>
                      <p className="text-xs text-gray-500">{item.inventoryNo}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-bold text-orange-600">{item.qty}</p>
                    <p className="text-[10px] text-gray-500 uppercase">units left</p>
                  </div>
                </div>
              ))}
            {inventory.filter((item) => item.qty < 20).length === 0 && (
              <p className="text-gray-500 text-center py-4 text-sm">All items are well stocked!</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition duration-300">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
            Recent Transactions
          </h3>
          <div className="space-y-3">
            {recentTransactions.map((txn) => (
              <div
                key={txn.id}
                className={`flex items-center justify-between p-3 rounded-lg ${
                  txn.type === 'IN' ? 'bg-green-50' : 'bg-red-50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      txn.type === 'IN' ? 'bg-green-100' : 'bg-red-100'
                    }`}
                  >
                    {txn.type === 'IN' ? (
                      <TrendingUp className="w-4 h-4 text-green-600" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-red-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800 text-sm">{txn.itemName}</p>
                    <p className="text-xs text-gray-500">{txn.date}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={`text-base font-bold ${
                      txn.type === 'IN' ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {txn.type === 'IN' ? '+' : '-'}
                    {txn.qty}
                  </p>
                  <p className="text-xs text-gray-500">₹{txn.price}</p>
                </div>
              </div>
            ))}
            {recentTransactions.length === 0 && (
              <p className="text-gray-500 text-center py-4 text-sm">No recent transactions</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition duration-300">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Inventory Overview</h3>
        <div className="overflow-x-auto">
          <div className="min-w-full">
            {inventory.slice(0, 5).map((item) => (
              <div key={item.id} className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-medium text-gray-700">{item.name}</span>
                  <span className="text-xs text-gray-600">{item.qty} units</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full transition-all ${
                      item.qty > 50
                        ? 'bg-green-500'
                        : item.qty > 20
                        ? 'bg-yellow-500'
                        : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.min((item.qty / 100) * 100, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
