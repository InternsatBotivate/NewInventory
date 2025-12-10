export interface User {
  username: string;
  role: 'admin' | 'user';
}

export interface InventoryItem {
  id: string;
  inventoryNo: string;
  name: string;
  price: number;
  qty: number;
  image: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  serialNumber: string;
  inventoryNo: string;
  type: 'IN' | 'OUT';
  date: string;
  itemName: string;
  price: number;
  qty: number;
  image: string;
}
