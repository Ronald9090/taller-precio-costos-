/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Coins, HelpCircle } from 'lucide-react';

interface ProductCostCardProps {
  costBase: number;
  onCostBaseChange: (val: number) => void;
  currencySymbol: string;
}

export default function ProductCostCard({
  costBase,
  onCostBaseChange,
  currencySymbol,
}: ProductCostCardProps) {
  // Use a string state to make typing decimals and editing smooth for users
  const [inputValue, setInputValue] = useState<string>(costBase === 0 ? '' : costBase.toString());

  // Keep input aligned if parent changes (e.g. on reset)
  useEffect(() => {
    if (costBase === 0) {
      setInputValue('');
    } else {
      setInputValue(costBase.toString());
    }
  }, [costBase]);

  const handleChange = (val: string) => {
    // Replace comma with dot for standard decimal parsing
    const normalized = val.replace(',', '.');
    setInputValue(val);
    
    const parsed = parseFloat(normalized);
    if (!isNaN(parsed) && parsed >= 0) {
      onCostBaseChange(parsed);
    } else {
      onCostBaseChange(0);
    }
  };

  return (
    <div 
      className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6"
      id="product-cost-card"
    >
      <div className="flex items-center space-x-3 pb-2 border-b border-slate-50">
        <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
          <span className="text-sm font-bold">1</span>
        </div>
        <h2 className="text-lg font-bold text-slate-900 font-sans">
          Costo del producto
        </h2>
      </div>

      <div className="space-y-4">
        <p className="text-sm text-slate-500 font-sans leading-relaxed">
          Escribe cuánto te cuesta comprar o producir una unidad.
        </p>

        <div className="space-y-2">
          <label 
            htmlFor="cost-base-input" 
            className="block text-sm font-semibold text-slate-700"
          >
            Costo principal
          </label>
          
          <div className="relative rounded-2xl shadow-xs max-w-md">
            {/* Currency Symbol Prefix */}
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <span className="text-slate-400 font-display font-semibold text-lg">
                {currencySymbol}
              </span>
            </div>

            <input
              type="text"
              inputMode="decimal"
              id="cost-base-input"
              value={inputValue}
              onChange={(e) => handleChange(e.target.value)}
              placeholder="0,00"
              className="w-full bg-slate-50/50 border-2 border-slate-100 hover:border-slate-200 focus:border-emerald-500 focus:bg-white rounded-2xl pl-12 pr-4 py-4 text-2xl font-bold text-slate-800 placeholder:text-slate-300 transition-all focus:outline-none focus:ring-4 focus:ring-emerald-500/15"
            />
          </div>

          <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
            <HelpCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            Incluye únicamente el costo base de una unidad. No cuentes envíos ni empaques aquí.
          </p>
        </div>
      </div>
    </div>
  );
}
