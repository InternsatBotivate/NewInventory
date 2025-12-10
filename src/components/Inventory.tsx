import { useEffect, useState, useRef } from 'react';
import { Plus, ArrowDownCircle, ArrowUpCircle, X, Upload, Camera } from 'lucide-react';
import { storageUtils } from '../utils/localStorage';
import { InventoryItem, Transaction } from '../types';

export default function Inventory() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showInModal, setShowInModal] = useState(false);
  const [showOutModal, setShowOutModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    qty: '',
    image: '',
  });

  const [transactionData, setTransactionData] = useState({
    itemName: '',
    price: '',
    qty: '',
    date: new Date().toISOString().split('T')[0],
    image: '',
  });

  useEffect(() => {
    loadInventory();
  }, []);

  useEffect(() => {
    let stream: MediaStream | null = null;
    if (showCamera) {
      (async () => {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: true });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (err) {
          console.error("Error accessing camera:", err);
          alert("Could not access camera. Please ensure permissions are granted.");
          setShowCamera(false);
        }
      })();
    }
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [showCamera]);

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const imageSrc = canvas.toDataURL('image/jpeg');
        setFormData({ ...formData, image: imageSrc });
        setShowCamera(false);
      }
    }
  };

  const loadInventory = () => {
    setInventory(storageUtils.getInventory());
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, isTransaction = false) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (isTransaction) {
          setTransactionData({ ...transactionData, image: reader.result as string });
        } else {
          setFormData({ ...formData, image: reader.result as string });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddInventory = (e: React.FormEvent) => {
    e.preventDefault();
    const items = storageUtils.getInventory();
    const newItem: InventoryItem = {
      id: Date.now().toString(),
      inventoryNo: `SN-${String(items.length + 1).padStart(3, '0')}`,
      name: formData.name,
      price: parseFloat(formData.price),
      qty: parseInt(formData.qty),
      image: formData.image || 'https://images.pexels.com/photos/1267338/pexels-photo-1267338.jpeg?auto=compress&cs=tinysrgb&w=400',
      createdAt: new Date().toISOString(),
    };
    const updatedItems = [...items, newItem];
    storageUtils.setInventory(updatedItems);
    setInventory(updatedItems);
    setFormData({ name: '', price: '', qty: '', image: '' });
    setShowAddModal(false);
  };

  const handleInTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    const transactions = storageUtils.getTransactions();
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      serialNumber: `TXN-${String(transactions.length + 1).padStart(3, '0')}`,
      inventoryNo: selectedItem.inventoryNo,
      type: 'IN',
      date: transactionData.date,
      itemName: transactionData.itemName,
      price: parseFloat(transactionData.price),
      qty: parseInt(transactionData.qty),
      image: transactionData.image,
    };

    storageUtils.setTransactions([...transactions, newTransaction]);

    const items = storageUtils.getInventory();
    const updatedItems = items.map((item) =>
      item.id === selectedItem.id
        ? { ...item, qty: item.qty + parseInt(transactionData.qty) }
        : item
    );
    storageUtils.setInventory(updatedItems);
    setInventory(updatedItems);

    setShowInModal(false);
    setSelectedItem(null);
    setTransactionData({ itemName: '', price: '', qty: '', date: new Date().toISOString().split('T')[0], image: '' });
  };

  const handleOutTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    const qtyOut = parseInt(transactionData.qty);
    if (qtyOut > selectedItem.qty) {
      alert('Quantity cannot exceed available stock!');
      return;
    }

    const transactions = storageUtils.getTransactions();
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      serialNumber: `TXN-${String(transactions.length + 1).padStart(3, '0')}`,
      inventoryNo: selectedItem.inventoryNo,
      type: 'OUT',
      date: transactionData.date,
      itemName: transactionData.itemName,
      price: parseFloat(transactionData.price),
      qty: qtyOut,
      image: transactionData.image,
    };

    storageUtils.setTransactions([...transactions, newTransaction]);

    const items = storageUtils.getInventory();
    const updatedItems = items.map((item) =>
      item.id === selectedItem.id ? { ...item, qty: item.qty - qtyOut } : item
    );
    storageUtils.setInventory(updatedItems);
    setInventory(updatedItems);

    setShowOutModal(false);
    setSelectedItem(null);
    setTransactionData({ itemName: '', price: '', qty: '', date: new Date().toISOString().split('T')[0], image: '' });
  };

  const openInModal = (item: InventoryItem) => {
    setSelectedItem(item);
    setTransactionData({
      itemName: item.name,
      price: item.price.toString(),
      qty: '',
      date: new Date().toISOString().split('T')[0],
      image: item.image,
    });
    setShowInModal(true);
  };

  const openOutModal = (item: InventoryItem) => {
    setSelectedItem(item);
    setTransactionData({
      itemName: item.name,
      price: item.price.toString(),
      qty: '',
      date: new Date().toISOString().split('T')[0],
      image: item.image,
    });
    setShowOutModal(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Inventory Management</h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Inventory
        </button>
      </div>

      <div className="hidden md:block bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Inventory No.
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Image
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Inventory Name
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Qty
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {inventory.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="font-medium text-gray-800 text-xs">{item.inventoryNo}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-xs font-medium text-gray-800">{item.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        item.qty > 50
                          ? 'bg-green-100 text-green-800'
                          : item.qty > 20
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {item.qty}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-xs font-medium text-gray-800">₹{item.price}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => openInModal(item)}
                        className="flex items-center px-3 py-1.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition text-sm font-medium"
                      >
                        <ArrowDownCircle className="w-4 h-4 mr-1" />
                        IN
                      </button>
                      <button
                        onClick={() => openOutModal(item)}
                        className="flex items-center px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition text-sm font-medium"
                      >
                        <ArrowUpCircle className="w-4 h-4 mr-1" />
                        OUT
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="md:hidden space-y-4">
        {inventory.map((item) => (
          <div key={item.id} className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-start space-x-4">
              <img
                src={item.image}
                alt={item.name}
                className="w-20 h-20 rounded-lg object-cover"
              />
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-gray-800 text-sm">{item.name}</h3>
                    <p className="text-xs text-gray-500">{item.inventoryNo}</p>
                  </div>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      item.qty > 50
                        ? 'bg-green-100 text-green-800'
                        : item.qty > 20
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {item.qty}
                  </span>
                </div>
                <div className="mt-2">
                  <p className="text-base font-bold text-gray-800">₹{item.price}</p>
                </div>
                <div className="flex space-x-2 mt-3">
                  <button
                    onClick={() => openInModal(item)}
                    className="flex-1 flex items-center justify-center px-3 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition text-sm font-medium"
                  >
                    <ArrowDownCircle className="w-4 h-4 mr-1" />
                    IN
                  </button>
                  <button
                    onClick={() => openOutModal(item)}
                    className="flex-1 flex items-center justify-center px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition text-sm font-medium"
                  >
                    <ArrowUpCircle className="w-4 h-4 mr-1" />
                    OUT
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-800">Add New Inventory</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 hover:bg-gray-100 rounded-lg transition"
              >
                <X className="w-6 h-6 text-gray-600" />
              </button>
            </div>
            <form onSubmit={handleAddInventory} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Inventory Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Price</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Quantity</label>
                <input
                  type="number"
                  value={formData.qty}
                  onChange={(e) => setFormData({ ...formData, qty: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Image</label>
                <div className="flex flex-col space-y-2">
                  <div className="flex space-x-2">
                    <label className="flex-1 flex items-center justify-center px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 transition">
                      <Upload className="w-5 h-5 mr-2 text-gray-600" />
                      <span className="text-sm text-gray-600">Upload Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e)}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowCamera(true)}
                      className="flex items-center justify-center px-4 py-2 bg-blue-50 text-blue-600 rounded-lg border border-blue-200 hover:bg-blue-100 transition"
                    >
                      <Camera className="w-5 h-5 mr-2" />
                      Take Photo
                    </button>
                  </div>
                  
                  {showCamera && (
                    <div className="relative bg-black rounded-lg overflow-hidden">
                      <video ref={videoRef} autoPlay playsInline className="w-full h-64 object-cover" />
                      <div className="absolute bottom-4 left-0 right-0 flex justify-center space-x-4">
                        <button
                          type="button"
                          onClick={capturePhoto}
                          className="px-4 py-2 bg-white text-gray-900 rounded-full font-medium shadow-lg hover:bg-gray-100"
                        >
                          Capture
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowCamera(false)}
                          className="px-4 py-2 bg-red-500 text-white rounded-full font-medium shadow-lg hover:bg-red-600"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {!showCamera && formData.image && (
                    <img
                      src={formData.image}
                      alt="Preview"
                      className="w-full h-32 object-cover rounded-lg"
                    />
                  )}
                </div>
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg font-medium hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {(showInModal || showOutModal) && selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-800">
                {showInModal ? 'Stock IN' : 'Stock OUT'}
              </h3>
              <button
                onClick={() => {
                  setShowInModal(false);
                  setShowOutModal(false);
                  setSelectedItem(null);
                }}
                className="p-1 hover:bg-gray-100 rounded-lg transition"
              >
                <X className="w-6 h-6 text-gray-600" />
              </button>
            </div>
            <form
              onSubmit={showInModal ? handleInTransaction : handleOutTransaction}
              className="p-6 space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Item Name
                </label>
                <input
                  type="text"
                  value={transactionData.itemName}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                  readOnly
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Price</label>
                <input
                  type="number"
                  step="0.01"
                  value={transactionData.price}
                  onChange={(e) =>
                    setTransactionData({ ...transactionData, price: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                <input
                  type="date"
                  value={transactionData.date}
                  onChange={(e) =>
                    setTransactionData({ ...transactionData, date: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quantity {showOutModal && `(Available: ${selectedItem.qty})`}
                </label>
                <input
                  type="number"
                  value={transactionData.qty}
                  onChange={(e) =>
                    setTransactionData({ ...transactionData, qty: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Image Preview
                </label>
                <img
                  src={transactionData.image}
                  alt={transactionData.itemName}
                  className="w-full h-40 object-cover rounded-lg"
                />
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowInModal(false);
                    setShowOutModal(false);
                    setSelectedItem(null);
                  }}
                  className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg font-medium hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
