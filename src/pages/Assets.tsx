import React from 'react';

export default function Assets() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Assets & Inventory</h1>
          <p className="text-sm text-slate-500 mt-1">Manage church properties, equipment, and assets.</p>
        </div>
        <button className="inline-flex items-center px-4 py-2 text-sm font-bold rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 transition">
          Add Asset
        </button>
      </div>
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center shadow-sm">
        <p className="text-slate-500 text-sm font-medium">Coming soon: Asset register and maintenance logs.</p>
      </div>
    </div>
  );
}
