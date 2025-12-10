import { InventoryItem, Transaction } from '../types';

const STORAGE_KEYS = {
  INVENTORY: 'inventory_items',
  TRANSACTIONS: 'inventory_transactions',
  CURRENT_USER: 'current_user',
};

export const storageUtils = {
  getInventory: (): InventoryItem[] => {
    const data = localStorage.getItem(STORAGE_KEYS.INVENTORY);
    return data ? JSON.parse(data) : [];
  },

  setInventory: (items: InventoryItem[]) => {
    localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(items));
  },

  getTransactions: (): Transaction[] => {
    const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : [];
  },

  setTransactions: (transactions: Transaction[]) => {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  },

  getCurrentUser: () => {
    const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return data ? JSON.parse(data) : null;
  },

  setCurrentUser: (user: any) => {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  },

  clearCurrentUser: () => {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  },

  initializeDummyData: () => {
    const existingInventory = storageUtils.getInventory();
    const existingTransactions = storageUtils.getTransactions();

    if (existingInventory.length === 0) {
      const dummyInventory: InventoryItem[] = [
        {
          id: '1',
          inventoryNo: 'SN-001',
          name: 'Laptop Dell XPS 15',
          price: 1500,
          qty: 10,
          image: 'https://images.pexels.com/photos/7974/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=400',
          createdAt: new Date().toISOString(),
        },
        {
          id: '2',
          inventoryNo: 'SN-002',
          name: 'Wireless Mouse',
          price: 25,
          qty: 50,
          image: 'https://images.pexels.com/photos/2115257/pexels-photo-2115257.jpeg?auto=compress&cs=tinysrgb&w=400',
          createdAt: new Date().toISOString(),
        },
        {
          id: '3',
          inventoryNo: 'SN-003',
          name: 'USB-C Cable',
          price: 15,
          qty: 100,
          image: 'https://images.pexels.com/photos/4219861/pexels-photo-4219861.jpeg?auto=compress&cs=tinysrgb&w=400',
          createdAt: new Date().toISOString(),
        },
      ];
      storageUtils.setInventory(dummyInventory);
    }

    if (existingTransactions.length === 0) {
      const dummyTransactions: Transaction[] = [
        {
          id: '1',
          serialNumber: 'TXN-001',
          inventoryNo: 'SN-001',
          type: 'IN',
          date: new Date().toISOString().split('T')[0],
          itemName: 'Laptop Dell XPS 15',
          price: 1500,
          qty: 5,
          image: 'https://images.pexels.com/photos/7974/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=400',
        },
        {
          id: '2',
          serialNumber: 'TXN-002',
          inventoryNo: 'SN-002',
          type: 'OUT',
          date: new Date().toISOString().split('T')[0],
          itemName: 'Wireless Mouse',
          price: 25,
          qty: 3,
          image: 'https://images.pexels.com/photos/2115257/pexels-photo-2115257.jpeg?auto=compress&cs=tinysrgb&w=400',
        },
      ];
      storageUtils.setTransactions(dummyTransactions);
    }
  },
};
