'use client';

import { useState, useEffect } from 'react';
import { expenseService, ExpenseItem } from '../../lib/supabase';

interface ExpenseManagerProps {
  scenarioId: number | null;
  categoryName: string;
  subcategories: string[];
  onTotalChange: (categoryName: string, newTotal: number) => void;
  currency: 'INR' | 'USD';
}

export default function ExpenseManager({ 
  scenarioId, 
  categoryName, 
  subcategories, 
  onTotalChange,
  currency 
}: ExpenseManagerProps) {
  const [expenseItems, setExpenseItems] = useState<Record<string, ExpenseItem[]>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [editingItem, setEditingItem] = useState<ExpenseItem | null>(null);
  const [showAddForm, setShowAddForm] = useState<string | null>(null);
  const [newItem, setNewItem] = useState<Partial<ExpenseItem>>({
    item_name: '',
    description: '',
    amount: 0,
    quantity: 1,
    unit_cost: 0,
    subcategory: ''
  });

  // Load expense items when scenario changes
  useEffect(() => {
    if (scenarioId) {
      loadExpenseItems();
    }
  }, [scenarioId]);

  const loadExpenseItems = async () => {
    if (!scenarioId) return;
    
    setIsLoading(true);
    try {
      const grouped = await expenseService.getExpenseItemsGrouped(scenarioId);
      
      // Filter items for this category only
      const categoryItems: Record<string, ExpenseItem[]> = {};
      subcategories.forEach(subcategory => {
        categoryItems[subcategory] = grouped[subcategory] || [];
      });
      
      setExpenseItems(categoryItems);
      
      // Calculate and update total
      const total = Object.values(categoryItems)
        .flat()
        .reduce((sum, item) => sum + Number(item.amount), 0);
      onTotalChange(categoryName, total);
      
    } catch (error) {
      console.error('Error loading expense items:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddItem = async (subcategory: string) => {
    if (!scenarioId || !newItem.item_name || !newItem.amount) return;

    try {
      const itemToCreate = {
        scenario_id: scenarioId,
        item_name: newItem.item_name,
        description: newItem.description || '',
        amount: Number(newItem.amount),
        quantity: Number(newItem.quantity) || 1,
        unit_cost: Number(newItem.unit_cost) || Number(newItem.amount),
        subcategory
      };

      await expenseService.createExpenseItem(itemToCreate);
      await loadExpenseItems();
      
      // Reset form
      setNewItem({
        item_name: '',
        description: '',
        amount: 0,
        quantity: 1,
        unit_cost: 0,
        subcategory: ''
      });
      setShowAddForm(null);
      
    } catch (error) {
      console.error('Error adding expense item:', error);
    }
  };

  const handleUpdateItem = async (item: ExpenseItem) => {
    if (!item.id) return;

    try {
      await expenseService.updateExpenseItem(item.id, {
        item_name: item.item_name,
        description: item.description,
        amount: Number(item.amount),
        quantity: Number(item.quantity),
        unit_cost: Number(item.unit_cost)
      });
      
      await loadExpenseItems();
      setEditingItem(null);
      
    } catch (error) {
      console.error('Error updating expense item:', error);
    }
  };

  const handleDeleteItem = async (itemId: number) => {
    try {
      await expenseService.deleteExpenseItem(itemId);
      await loadExpenseItems();
    } catch (error) {
      console.error('Error deleting expense item:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    if (currency === 'USD') {
      return `$${(amount * 0.012).toFixed(2)}M`; // Rough conversion for display
    }
    return `₹${amount.toFixed(2)}L`;
  };

  if (!scenarioId) {
    return (
      <div className="text-center text-[#9db0d6] py-4">
        Save a scenario first to manage individual expenses
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-lg font-semibold text-[#eaf0ff]">
          Manage {categoryName} Expenses
        </h4>
        {isLoading && (
          <div className="text-xs text-[#9db0d6]">Loading...</div>
        )}
      </div>

      {subcategories.map(subcategory => (
        <div key={subcategory} className="bg-[#0e1420] rounded-lg p-4 border border-[#1f2633]">
          <div className="flex items-center justify-between mb-3">
            <h5 className="font-medium text-[#cdd7ef]">{subcategory}</h5>
            <button
              onClick={() => setShowAddForm(subcategory)}
              className="text-xs px-2 py-1 bg-[#6aa6ff] text-white rounded hover:bg-[#5a96ff] transition-colors"
            >
              + Add Item
            </button>
          </div>

          {/* Add Item Form */}
          {showAddForm === subcategory && (
            <div className="mb-4 p-3 bg-[#121721] rounded border border-[#253049]">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 mb-3">
                <input
                  type="text"
                  placeholder="Item name"
                  value={newItem.item_name}
                  onChange={(e) => setNewItem({...newItem, item_name: e.target.value})}
                  className="bg-[#0e1420] border border-[#253049] text-[#eaf0ff] px-2 py-1 rounded text-xs"
                />
                <input
                  type="number"
                  placeholder="Amount"
                  value={newItem.amount}
                  onChange={(e) => setNewItem({...newItem, amount: parseFloat(e.target.value) || 0})}
                  className="bg-[#0e1420] border border-[#253049] text-[#eaf0ff] px-2 py-1 rounded text-xs"
                />
                <input
                  type="number"
                  placeholder="Quantity"
                  value={newItem.quantity}
                  onChange={(e) => setNewItem({...newItem, quantity: parseInt(e.target.value) || 1})}
                  className="bg-[#0e1420] border border-[#253049] text-[#eaf0ff] px-2 py-1 rounded text-xs"
                />
                <input
                  type="text"
                  placeholder="Description (optional)"
                  value={newItem.description}
                  onChange={(e) => setNewItem({...newItem, description: e.target.value})}
                  className="bg-[#0e1420] border border-[#253049] text-[#eaf0ff] px-2 py-1 rounded text-xs"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleAddItem(subcategory)}
                  className="text-xs px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                >
                  Add
                </button>
                <button
                  onClick={() => setShowAddForm(null)}
                  className="text-xs px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Expense Items List */}
          <div className="space-y-2">
            {expenseItems[subcategory]?.map(item => (
              <div key={item.id} className="flex items-center justify-between p-2 bg-[#121721] rounded border border-[#1f2633]">
                {editingItem?.id === item.id && editingItem ? (
                  // Edit Mode
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-2">
                    <input
                      type="text"
                      value={editingItem.item_name || ''}
                      onChange={(e) => editingItem && setEditingItem({...editingItem, item_name: e.target.value})}
                      className="bg-[#0e1420] border border-[#253049] text-[#eaf0ff] px-2 py-1 rounded text-xs"
                    />
                    <input
                      type="number"
                      value={editingItem.amount || 0}
                      onChange={(e) => editingItem && setEditingItem({...editingItem, amount: parseFloat(e.target.value) || 0})}
                      className="bg-[#0e1420] border border-[#253049] text-[#eaf0ff] px-2 py-1 rounded text-xs"
                    />
                    <input
                      type="number"
                      value={editingItem.quantity || 1}
                      onChange={(e) => editingItem && setEditingItem({...editingItem, quantity: parseInt(e.target.value) || 1})}
                      className="bg-[#0e1420] border border-[#253049] text-[#eaf0ff] px-2 py-1 rounded text-xs"
                    />
                    <input
                      type="text"
                      value={editingItem.description || ''}
                      onChange={(e) => editingItem && setEditingItem({...editingItem, description: e.target.value})}
                      className="bg-[#0e1420] border border-[#253049] text-[#eaf0ff] px-2 py-1 rounded text-xs"
                      placeholder="Description"
                    />
                  </div>
                ) : (
                  // View Mode
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-[#eaf0ff]">{item.item_name}</span>
                      <span className="text-sm font-bold text-[#6aa6ff]">{formatCurrency(item.amount)}</span>
                    </div>
                    {item.description && (
                      <div className="text-xs text-[#9db0d6] mt-1">{item.description}</div>
                    )}
                    {item.quantity && item.quantity > 1 && (
                      <div className="text-xs text-[#9db0d6]">Qty: {item.quantity}</div>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-1 ml-2">
                  {editingItem?.id === item.id ? (
                    <>
                      <button
                        onClick={() => editingItem && handleUpdateItem(editingItem)}
                        className="text-xs px-2 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingItem(null)}
                        className="text-xs px-2 py-1 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => setEditingItem(item)}
                        className="text-xs px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => item.id && handleDeleteItem(item.id)}
                        className="text-xs px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}

            {(!expenseItems[subcategory] || expenseItems[subcategory].length === 0) && (
              <div className="text-center text-[#9db0d6] py-2 text-xs">
                No items yet. Click "Add Item" to get started.
              </div>
            )}
          </div>

          {/* Subcategory Total */}
          {expenseItems[subcategory] && expenseItems[subcategory].length > 0 && (
            <div className="mt-3 pt-2 border-t border-[#1f2633] text-right">
              <span className="text-sm font-medium text-[#6aa6ff]">
                Subtotal: {formatCurrency(
                  expenseItems[subcategory].reduce((sum, item) => sum + Number(item.amount), 0)
                )}
              </span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
