import React, { useEffect, useState } from 'react';
import { fetchFinances, createTransaction } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { DollarSign, Plus, X } from 'lucide-react';
import { formatDate } from '../lib/utils';
import { v4 as uuidv4 } from 'uuid';

export default function Finances() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    type: 'income',
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });
  const [submitLoading, setSubmitLoading] = useState(false);
  
  const { profile, user } = useAuth();
  const isAdminOrStaff = profile?.role === 'Admin' || profile?.role === 'Staff';

  const loadTransactions = async () => {
    try {
      setLoading(true);
      const data = await fetchFinances();
      if (!isAdminOrStaff && user) {
         setTransactions(data.filter(d => d.memberId === user.uid));
      } else {
         setTransactions(data);
      }
    } catch (error) {
      console.error('Failed to load finances', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile) {
      loadTransactions();
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      await createTransaction({
        type: formData.type,
        amount: parseFloat(formData.amount),
        description: formData.description,
        date: formData.date
      });
      await loadTransactions();
      setIsModalOpen(false);
      setFormData({ type: 'income', amount: '', description: '', date: new Date().toISOString().split('T')[0] });
    } catch (error) {
      console.error(error);
      alert('Failed to save transaction');
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 relative">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Finances & Donations</h1>
          <p className="text-sm text-slate-500 mt-1">Manage contributions, tithes, and expenditures.</p>
        </div>
        <div className="flex gap-3">
          {isAdminOrStaff && (
            <button 
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center px-4 py-2 text-sm font-bold rounded-lg shadow-sm text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors">
              <Plus className="-ml-1 mr-2 w-5 h-5" />
              Record Transaction
            </button>
          )}
          <button 
            onClick={() => { setFormData(prev => ({...prev, type: 'donation'})); setIsModalOpen(true); }}
            className="inline-flex items-center px-4 py-2 text-sm font-bold rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 transition-colors">
            <DollarSign className="-ml-1 mr-2 w-5 h-5" />
            Make a Donation
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500 text-sm font-medium">Loading finances...</div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {transactions.map((tx) => (
              <li key={tx.id} className="hover:bg-slate-50 transition-colors">
                <div className="px-6 py-4 flex items-center justify-between">
                  <div className="flex flex-col">
                     <p className="text-sm font-bold text-slate-900 capitalize flex items-center gap-2">
                        {tx.type} 
                        <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${tx.type === 'expense' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                           {tx.type === 'expense' ? `-$${tx.amount}` : `+$${tx.amount}`}
                        </span>
                     </p>
                     <p className="text-xs text-slate-500 mt-1 font-medium">{tx.description}</p>
                  </div>
                  <div className="text-xs text-slate-400 font-bold uppercase">
                     {formatDate(tx.date)}
                  </div>
                </div>
              </li>
            ))}
            {transactions.length === 0 && (
              <li className="px-6 py-8 text-center text-slate-500 text-sm font-medium">No financial records found.</li>
            )}
          </ul>
        )}
      </div>

      {/* Transaction Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 tracking-tight">Record Transaction</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 flex flex-col gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Type</label>
                <select 
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-white"
                  value={formData.type}
                  onChange={e => setFormData({...formData, type: e.target.value})}
                  required
                >
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                  <option value="tithe">Tithe</option>
                  <option value="donation">Donation</option>
                </select>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Amount ($)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  min="0"
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  value={formData.amount}
                  onChange={e => setFormData({...formData, amount: e.target.value})}
                  required
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Description</label>
                <input 
                  type="text" 
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  required
                  placeholder="E.g. Sunday Tithes"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Date</label>
                <input 
                  type="date" 
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  value={formData.date}
                  onChange={e => setFormData({...formData, date: e.target.value})}
                  required
                />
              </div>

              <div className="pt-2 flex justify-end gap-3 mt-2">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-bold text-slate-600 hover:text-slate-900 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={submitLoading}
                  className="px-4 py-2 text-sm font-bold rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                  {submitLoading ? 'Saving...' : 'Save Transaction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}