/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Settings, Info } from 'lucide-react';
import { CurrencyType } from '../types';

interface ConfigCardProps {
  currency: CurrencyType;
  onCurrencyChange: (val: CurrencyType) => void;
  customCurrency: string;
  onCustomCurrencyChange: (val: string) => void;
  productName: string;
  onProductNameChange: (val: string) => void;
}

export default function ConfigCard({
  currency,
  onCurrencyChange,
  customCurrency,
  onCustomCurrencyChange,
  productName,
  onProductNameChange,
}: ConfigCardProps) {
  return (
    <div 
      className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-5" 
      id="config-card"
    >
      <div className="flex items-center space-x-3 pb-2 border-b border-slate-50">
        <Settings className="w-5 h-5 text-slate-500" />
        <h2 className="text-lg font-bold text-slate-900 font-sans">
          Configuración inicial
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Currency Selection */}
        <div className="space-y-2">
          <label 
            htmlFor="currency-select" 
            className="block text-sm font-medium text-slate-700"
          >
            Moneda
          </label>
          <div className="flex space-x-2">
            <select
              id="currency-select"
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value as CurrencyType)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
            >
              <option value="Bs.">Bs. (Bolivianos)</option>
              <option value="$">$ (Dólares)</option>
              <option value="S/.">S/. (Soles)</option>
              <option value="Otra">Otra moneda...</option>
            </select>

            {currency === 'Otra' && (
              <div className="w-28 shrink-0 space-y-1">
                <input
                  type="text"
                  id="custom-currency-input"
                  value={customCurrency}
                  onChange={(e) => onCustomCurrencyChange(e.target.value)}
                  placeholder="Símbolo"
                  maxLength={5}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-3 text-sm font-bold text-center text-slate-800 placeholder:text-slate-400 placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
              </div>
            )}
          </div>
          <p className="text-xs text-slate-400">
            Símbolo que se mostrará en los costos e importes.
          </p>
        </div>

        {/* Product Name */}
        <div className="space-y-2">
          <label 
            htmlFor="product-name-input" 
            className="block text-sm font-medium text-slate-700"
          >
            Nombre del producto <span className="text-slate-400 text-xs font-normal">(Opcional)</span>
          </label>
          <input
            type="text"
            id="product-name-input"
            value={productName}
            onChange={(e) => onProductNameChange(e.target.value)}
            placeholder="Ejemplo: Camiseta estampada"
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
          />
          <p className="text-xs text-slate-400">
            Te servirá para identificar este cálculo de forma sencilla.
          </p>
        </div>
      </div>
    </div>
  );
}
