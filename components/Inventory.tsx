
import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { Material, Order, Project } from '../types';
import { Package, Plus, AlertCircle, ShoppingCart, IndianRupee, History, Check } from 'lucide-react';

export const Inventory: React.FC<{ companyId: string }> = ({ companyId }) => {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState<string | null>(null);
  
  // Forms
  const [newMaterial, setNewMaterial] = useState<Partial<Material>>({
    name: '', unit: 'pcs', currentStock: 0, reorderLevel: 10, pricePerUnit: 0
  });
  const [orderForm, setOrderForm] = useState({ quantity: 0, vendor: '', cost: 0, projectId: '' });

  useEffect(() => {
    setMaterials(db.getInventory(companyId));
    setOrders(db.getOrders()); // Ideally filter orders too, but db.getOrders doesn't support filtering by company yet, using Project ID filter implicitly
    setProjects(db.getProjects(companyId));
  }, [companyId]);

  const handleUpdateStock = (id: string, delta: number) => {
    const material = materials.find(m => m.id === id);
    if (material) {
      const updated = { ...material, currentStock: Math.max(0, material.currentStock + delta) };
      db.saveMaterial(updated);
      setMaterials(db.getInventory(companyId));
    }
  };

  const handleAddMaterial = () => {
    if (newMaterial.name && newMaterial.pricePerUnit) {
      const mat: Material = {
        id: `m${Date.now()}`,
        name: newMaterial.name!,
        unit: newMaterial.unit || 'pcs',
        currentStock: Number(newMaterial.currentStock),
        reorderLevel: Number(newMaterial.reorderLevel),
        pricePerUnit: Number(newMaterial.pricePerUnit),
        companyId: companyId
      };
      db.saveMaterial(mat);
      setMaterials(db.getInventory(companyId));
      setShowAddModal(false);
      setNewMaterial({ name: '', unit: 'pcs', currentStock: 0, reorderLevel: 10, pricePerUnit: 0 });
    }
  };

  const handlePlaceOrder = () => {
      if(!showOrderModal || !orderForm.quantity) return;
      const material = materials.find(m => m.id === showOrderModal);
      if(!material) return;

      const order: Order = {
          id: `o${Date.now()}`,
          materialId: material.id,
          materialName: material.name,
          projectId: orderForm.projectId,
          quantity: Number(orderForm.quantity),
          totalCost: Number(orderForm.cost),
          vendor: orderForm.vendor || 'Preferred Vendor',
          status: 'PENDING',
          timestamp: new Date().toISOString()
      };

      db.addOrder(order);
      setOrders(db.getOrders());
      setShowOrderModal(null);
      setOrderForm({ quantity: 0, vendor: '', cost: 0, projectId: '' });
      alert("Order placed successfully!");
  };

  const handleMarkDelivered = (orderId: string) => {
      db.markOrderDelivered(orderId);
      setOrders(db.getOrders());
  };

  // Simple filter for orders belonging to current company's projects
  const companyOrders = orders.filter(o => !o.projectId || projects.some(p => p.id === o.projectId));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
             <Package className="w-6 h-6 text-amber-500" /> Inventory & Marketplace
           </h2>
           <p className="text-slate-500 dark:text-slate-400">Real-time stock tracking and procurement.</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="bg-slate-900 dark:bg-amber-500 dark:text-slate-900 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-slate-800 dark:hover:bg-amber-600 transition-colors">
          <Plus className="w-4 h-4" /> Add Item
        </button>
      </div>

      {showAddModal && (
        <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 animate-in fade-in slide-in-from-top-4 shadow-lg">
           <h3 className="font-bold mb-4 dark:text-white">Add New Catalog Item</h3>
           <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
              <input placeholder="Material Name" className="p-2 border rounded dark:bg-slate-900 dark:border-slate-600 dark:text-white" value={newMaterial.name} onChange={e => setNewMaterial({...newMaterial, name: e.target.value})} />
              <input placeholder="Unit (e.g. Bags)" className="p-2 border rounded dark:bg-slate-900 dark:border-slate-600 dark:text-white" value={newMaterial.unit} onChange={e => setNewMaterial({...newMaterial, unit: e.target.value})} />
              <input type="number" placeholder="Initial Stock" className="p-2 border rounded dark:bg-slate-900 dark:border-slate-600 dark:text-white" value={newMaterial.currentStock} onChange={e => setNewMaterial({...newMaterial, currentStock: Number(e.target.value)})} />
              <input type="number" placeholder="Reorder Level" className="p-2 border rounded dark:bg-slate-900 dark:border-slate-600 dark:text-white" value={newMaterial.reorderLevel} onChange={e => setNewMaterial({...newMaterial, reorderLevel: Number(e.target.value)})} />
              <input type="number" placeholder="Price/Unit (₹)" className="p-2 border rounded dark:bg-slate-900 dark:border-slate-600 dark:text-white" value={newMaterial.pricePerUnit} onChange={e => setNewMaterial({...newMaterial, pricePerUnit: Number(e.target.value)})} />
           </div>
           <div className="flex justify-end gap-2">
              <button onClick={() => setShowAddModal(false)} className="px-4 py-2 text-slate-500 dark:text-slate-400">Cancel</button>
              <button onClick={handleAddMaterial} className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">Save Item</button>
           </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
            {materials.map(item => (
            <div key={item.id} className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col hover:shadow-md transition-shadow">
                <div className="p-5 flex-1">
                    <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-lg text-slate-800 dark:text-white">{item.name}</h3>
                        <span className="text-xs font-mono text-slate-400">#{item.id}</span>
                    </div>
                    <div className="flex items-baseline gap-1 mb-4">
                        <span className="text-3xl font-bold text-slate-900 dark:text-slate-200">{item.currentStock}</span>
                        <span className="text-sm text-slate-500 dark:text-slate-400">{item.unit}</span>
                    </div>
                    
                    {item.currentStock < item.reorderLevel && (
                        <div className="flex items-center gap-2 text-red-600 bg-red-50 dark:bg-red-900/20 p-2 rounded text-xs font-bold mb-4">
                            <AlertCircle className="w-4 h-4" /> Low Stock Warning (Reorder &lt; {item.reorderLevel})
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-4 text-sm text-slate-500 dark:text-slate-400">
                        <div>Value: <span className="text-slate-900 dark:text-slate-200 font-medium">₹{(item.currentStock * item.pricePerUnit).toLocaleString('en-IN')}</span></div>
                        <div>Rate: <span className="text-slate-900 dark:text-slate-200 font-medium">₹{item.pricePerUnit}</span>/{item.unit}</div>
                    </div>
                </div>

                <div className="p-3 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex gap-2">
                    <button onClick={() => handleUpdateStock(item.id, 10)} className="flex-1 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 py-2 rounded text-sm hover:bg-slate-100 dark:hover:bg-slate-600 font-medium transition-colors">
                        + Add Stock
                    </button>
                    <button onClick={() => {
                        setShowOrderModal(item.id);
                        setOrderForm({ quantity: item.reorderLevel * 2, vendor: 'Default Supplier', cost: (item.reorderLevel * 2) * item.pricePerUnit, projectId: projects.length > 0 ? projects[0].id : '' });
                    }} className="flex-1 bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-900 py-2 rounded text-sm hover:bg-slate-800 dark:hover:bg-amber-600 font-medium flex items-center justify-center gap-2 transition-colors">
                        <ShoppingCart className="w-3 h-3" /> Order
                    </button>
                </div>

                {/* Inline Order Modal */}
                {showOrderModal === item.id && (
                    <div className="p-4 bg-amber-50 dark:bg-slate-700/50 border-t border-amber-100 dark:border-slate-600">
                        <h4 className="font-bold text-sm mb-2 dark:text-white">Place Order: {item.name}</h4>
                        <div className="space-y-2">
                            <div className="flex gap-2">
                                <input type="number" className="w-24 p-1 border rounded text-sm dark:bg-slate-800 dark:border-slate-600 dark:text-white" value={orderForm.quantity} onChange={(e) => setOrderForm({...orderForm, quantity: Number(e.target.value), cost: Number(e.target.value) * item.pricePerUnit})} />
                                <span className="text-sm self-center text-slate-500 dark:text-slate-400">{item.unit}</span>
                            </div>
                            <input type="text" placeholder="Vendor Name" className="w-full p-1 border rounded text-sm dark:bg-slate-800 dark:border-slate-600 dark:text-white" value={orderForm.vendor} onChange={(e) => setOrderForm({...orderForm, vendor: e.target.value})} />
                            <select 
                                className="w-full p-1 border rounded text-sm dark:bg-slate-800 dark:border-slate-600 dark:text-white"
                                value={orderForm.projectId}
                                onChange={(e) => setOrderForm({...orderForm, projectId: e.target.value})}
                            >
                                <option value="">Assign Cost to Project...</option>
                                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                            <div className="flex justify-between items-center text-sm font-bold text-slate-800 dark:text-white">
                                <span>Total Cost:</span>
                                <span>₹{orderForm.cost.toLocaleString('en-IN')}</span>
                            </div>
                            <div className="flex gap-2 mt-2">
                                <button onClick={() => setShowOrderModal(null)} className="flex-1 py-1 text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400">Cancel</button>
                                <button onClick={handlePlaceOrder} className="flex-1 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700">Confirm Order</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            ))}
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 h-fit">
               <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                   <History className="w-5 h-5" /> Recent Orders
               </h3>
               <div className="space-y-4">
                   {companyOrders.length === 0 ? (
                       <p className="text-sm text-slate-400 text-center py-4">No active orders</p>
                   ) : (
                       companyOrders.slice().reverse().map(order => (
                           <div key={order.id} className="p-3 bg-slate-50 dark:bg-slate-700 rounded-lg border border-slate-100 dark:border-slate-600">
                               <div className="flex justify-between items-start mb-1">
                                   <span className="font-semibold text-slate-800 dark:text-white text-sm">{order.materialName}</span>
                                   <span className={`text-[10px] px-2 py-0.5 rounded-full ${order.status === 'DELIVERED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{order.status}</span>
                               </div>
                               <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                                   <span>{order.quantity} units</span>
                                   <span>₹{order.totalCost.toLocaleString('en-IN')}</span>
                               </div>
                               <div className="text-[10px] text-slate-400 mt-1 pt-1 border-t border-slate-200 dark:border-slate-600 flex justify-between items-center">
                                   <span>{new Date(order.timestamp).toLocaleDateString()} • {order.vendor}</span>
                                   {order.status === 'PENDING' && (
                                       <button onClick={() => handleMarkDelivered(order.id)} className="text-blue-500 hover:underline flex items-center gap-1">
                                           <Check className="w-3 h-3"/> Mark Delivered
                                       </button>
                                   )}
                               </div>
                           </div>
                       ))
                   )}
               </div>
          </div>
      </div>
    </div>
  );
};
