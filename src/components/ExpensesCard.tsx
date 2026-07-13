/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { FileSpreadsheet, Plus, Trash2, Tag, Percent } from 'lucide-react';
import { DynamicExpense } from '../types';

interface ExpensesCardProps {
  expensesFixed: {
    transport: number;
    packaging: number;
    commission: number;
    labor: number;
    others: number;
  };
  onExpensesFixedChange: (key: string, val: number) => void;
  expensesDynamic: DynamicExpense[];
  onAddDynamicExpense: (name?: string, amount?: number) => void;
  onUpdateDynamicExpense: (id: string, field: 'name' | 'amount', value: any) => void;
  onDeleteDynamicExpense: (id: string) => void;
  costAccumulated: number;
  currencySymbol: string;
}

export default function ExpensesCard({
  expensesFixed,
  onExpensesFixedChange,
  expensesDynamic,
  onAddDynamicExpense,
  onUpdateDynamicExpense,
  onDeleteDynamicExpense,
  costAccumulated,
  currencySymbol,
}: ExpensesCardProps) {

  const [isAdding, setIsAdding] = useState(false);
  const [newExpenseName, setNewExpenseName] = useState('');
  const [newExpenseAmount, setNewExpenseAmount] = useState('');

  const handleAddClick = () => {
    if (!newExpenseName.trim()) return;
    const parsedAmount = parseFloat(newExpenseAmount.replace(',', '.')) || 0;
    onAddDynamicExpense(newExpenseName.trim(), parsedAmount);
    setNewExpenseName('');
    setNewExpenseAmount('');
    setIsAdding(false);
  };

  const handleFixedChange = (key: string, val: string) => {
    const normalized = val.replace(',', '.');
    const parsed = parseFloat(normalized);
    onExpensesFixedChange(key, !isNaN(parsed) && parsed >= 0 ? parsed : 0);
  };

  const handleDynamicAmountChange = (id: string, val: string) => {
    const normalized = val.replace(',', '.');
    const parsed = parseFloat(normalized);
    onUpdateDynamicExpense(id, 'amount', !isNaN(parsed) && parsed >= 0 ? parsed : 0);
  };

  return (
    <div 
      className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6"
      id="expenses-card"
    >
      <div className="flex items-center space-x-3 pb-2 border-b border-slate-50">
        <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
          <span className="text-sm font-bold">2</span>
        </div>
        <h2 className="text-lg font-bold text-slate-900 font-sans">
          Gastos adicionales
        </h2>
      </div>

      <div className="space-y-4">
        <p className="text-sm text-slate-500 font-sans leading-relaxed">
          Añade los gastos necesarios para preparar, vender o entregar una unidad.
        </p>

        {/* 2-Column Responsive Layout for Pre-defined Expenses */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Transporte o envío */}
          <div className="space-y-1.5" id="expense-fixed-transport-container">
            <label 
              htmlFor="exp-transport" 
              className="block text-xs font-semibold text-slate-600 uppercase tracking-wider"
            >
              Transporte o envío
            </label>
            <div className="relative rounded-xl">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <span className="text-slate-400 text-sm font-semibold">{currencySymbol}</span>
              </div>
              <input
                type="text"
                inputMode="decimal"
                id="exp-transport"
                value={expensesFixed.transport === 0 ? '' : expensesFixed.transport}
                onChange={(e) => handleFixedChange('transport', e.target.value)}
                placeholder="0,00"
                className="w-full bg-slate-50/50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl pl-10 pr-3 py-2.5 text-sm font-medium text-slate-800 transition-all focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>
          </div>

          {/* Empaque, bolsa o caja */}
          <div className="space-y-1.5" id="expense-fixed-packaging-container">
            <label 
              htmlFor="exp-packaging" 
              className="block text-xs font-semibold text-slate-600 uppercase tracking-wider"
            >
              Empaque, bolsa o caja
            </label>
            <div className="relative rounded-xl">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <span className="text-slate-400 text-sm font-semibold">{currencySymbol}</span>
              </div>
              <input
                type="text"
                inputMode="decimal"
                id="exp-packaging"
                value={expensesFixed.packaging === 0 ? '' : expensesFixed.packaging}
                onChange={(e) => handleFixedChange('packaging', e.target.value)}
                placeholder="0,00"
                className="w-full bg-slate-50/50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl pl-10 pr-3 py-2.5 text-sm font-medium text-slate-800 transition-all focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>
          </div>

          {/* Comisión por venta */}
          <div className="space-y-1.5" id="expense-fixed-commission-container">
            <label 
              htmlFor="exp-commission" 
              className="block text-xs font-semibold text-slate-600 uppercase tracking-wider"
            >
              Comisión por venta
            </label>
            <div className="relative rounded-xl">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <span className="text-slate-400 text-sm font-semibold">{currencySymbol}</span>
              </div>
              <input
                type="text"
                inputMode="decimal"
                id="exp-commission"
                value={expensesFixed.commission === 0 ? '' : expensesFixed.commission}
                onChange={(e) => handleFixedChange('commission', e.target.value)}
                placeholder="0,00"
                className="w-full bg-slate-50/50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl pl-10 pr-3 py-2.5 text-sm font-medium text-slate-800 transition-all focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>
          </div>

          {/* Mano de obra */}
          <div className="space-y-1.5" id="expense-fixed-labor-container">
            <label 
              htmlFor="exp-labor" 
              className="block text-xs font-semibold text-slate-600 uppercase tracking-wider"
            >
              Mano de obra
            </label>
            <div className="relative rounded-xl">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <span className="text-slate-400 text-sm font-semibold">{currencySymbol}</span>
              </div>
              <input
                type="text"
                inputMode="decimal"
                id="exp-labor"
                value={expensesFixed.labor === 0 ? '' : expensesFixed.labor}
                onChange={(e) => handleFixedChange('labor', e.target.value)}
                placeholder="0,00"
                className="w-full bg-slate-50/50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl pl-10 pr-3 py-2.5 text-sm font-medium text-slate-800 transition-all focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>
          </div>

          {/* Otros gastos */}
          <div className="space-y-1.5 md:col-span-2" id="expense-fixed-others-container">
            <label 
              htmlFor="exp-others" 
              className="block text-xs font-semibold text-slate-600 uppercase tracking-wider"
            >
              Otros gastos
            </label>
            <div className="relative rounded-xl">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <span className="text-slate-400 text-sm font-semibold">{currencySymbol}</span>
              </div>
              <input
                type="text"
                inputMode="decimal"
                id="exp-others"
                value={expensesFixed.others === 0 ? '' : expensesFixed.others}
                onChange={(e) => handleFixedChange('others', e.target.value)}
                placeholder="0,00"
                className="w-full bg-slate-50/50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl pl-10 pr-3 py-2.5 text-sm font-medium text-slate-800 transition-all focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>
          </div>
        </div>

        {/* Dynamic Custom Expenses Section */}
        {expensesDynamic.length > 0 && (
          <div className="pt-4 border-t border-slate-100 space-y-3" id="dynamic-expenses-section">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              Gastos personalizados agregados
            </h4>
            
            <div className="space-y-3">
              {expensesDynamic.map((item) => (
                <div 
                  key={item.id} 
                  className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100 animate-fadeIn"
                  id={`dynamic-row-${item.id}`}
                >
                  {/* Name field */}
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder="Nombre del gasto (ej: Publicidad)"
                      value={item.name}
                      onChange={(e) => onUpdateDynamicExpense(item.id, 'name', e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      id={`dynamic-name-${item.id}`}
                    />
                  </div>

                  {/* Amount field */}
                  <div className="w-28 relative">
                    <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                      <span className="text-slate-400 text-xs font-semibold">{currencySymbol}</span>
                    </div>
                    <input
                      type="text"
                      inputMode="decimal"
                      placeholder="0,00"
                      value={item.amount === 0 ? '' : item.amount}
                      onChange={(e) => handleDynamicAmountChange(item.id, e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-2 py-2 text-xs font-bold text-slate-800 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      id={`dynamic-amount-${item.id}`}
                    />
                  </div>

                  {/* Delete button */}
                  <button
                    type="button"
                    onClick={() => onDeleteDynamicExpense(item.id)}
                    className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title="Eliminar gasto"
                    id={`dynamic-delete-${item.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Add Another Expense Button with explicit Form */}
        <div className="pt-2">
          {!isAdding ? (
            <button
              type="button"
              onClick={() => setIsAdding(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-slate-100 hover:border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-all shadow-xs cursor-pointer"
              id="add-expense-button"
            >
              <Plus className="w-4 h-4 text-emerald-600 stroke-[3]" />
              Agregar otro gasto
            </button>
          ) : (
            <div 
              className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-4 animate-fadeIn" 
              id="new-expense-form"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Nuevo gasto personalizado
                </span>
                <span className="text-[10px] text-slate-400">
                  Completa los campos y presiona Agregar
                </span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                {/* Nombre del gasto */}
                <div className="sm:col-span-6 space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-600">
                    Nombre del gasto
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: Publicidad, Licencias, Envío Extra"
                    value={newExpenseName}
                    onChange={(e) => setNewExpenseName(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 font-medium"
                    id="new-expense-name-input"
                  />
                </div>

                {/* Monto */}
                <div className="sm:col-span-3 space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-600">
                    Monto
                  </label>
                  <div className="relative rounded-xl">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-slate-400 text-xs font-semibold">{currencySymbol}</span>
                    </div>
                    <input
                      type="text"
                      inputMode="decimal"
                      placeholder="0,00"
                      value={newExpenseAmount}
                      onChange={(e) => setNewExpenseAmount(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl pl-8 pr-3 py-2.5 text-xs font-bold text-slate-800 placeholder:text-slate-300 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500"
                      id="new-expense-amount-input"
                    />
                  </div>
                </div>

                {/* Action buttons */}
                <div className="sm:col-span-3 flex gap-2">
                  <button
                    type="button"
                    onClick={handleAddClick}
                    disabled={!newExpenseName.trim()}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-xs transition-all shadow-xs flex items-center justify-center gap-1 cursor-pointer"
                    id="new-expense-confirm-button"
                  >
                    Agregar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAdding(false);
                      setNewExpenseName('');
                      setNewExpenseAmount('');
                    }}
                    className="px-3 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-xl text-xs transition-all cursor-pointer border border-slate-300/40"
                    id="new-expense-cancel-button"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Costo Acumulado Card */}
        <div 
          className="mt-6 bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-center justify-between"
          id="accumulated-cost-card"
        >
          <div className="space-y-0.5">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Costo acumulado
            </span>
            <p className="text-xs text-slate-400">
              Suma de base y gastos adicionales unitarios.
            </p>
          </div>
          <div className="text-right">
            <span 
              className="text-lg font-extrabold text-slate-900 font-mono"
              id="accumulated-cost-value"
            >
              {currencySymbol} {costAccumulated.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
