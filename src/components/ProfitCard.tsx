/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Percent, TrendingUp, ShieldCheck } from 'lucide-react';
import { ProfitMethod } from '../types';

interface ProfitCardProps {
  profitMethod: ProfitMethod;
  onProfitMethodChange: (val: ProfitMethod) => void;
  profitPercentage: number;
  onProfitPercentageChange: (val: number) => void;
}

export default function ProfitCard({
  profitMethod,
  onProfitMethodChange,
  profitPercentage,
  onProfitPercentageChange,
}: ProfitCardProps) {

  const handlePercentageChange = (val: string) => {
    const normalized = val.replace(',', '.');
    const parsed = parseFloat(normalized);
    onProfitPercentageChange(!isNaN(parsed) && parsed >= 0 ? parsed : 0);
  };

  const quickPercentages = [20, 30, 50, 100];

  return (
    <div 
      className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6"
      id="profit-card"
    >
      <div className="flex items-center space-x-3 pb-2 border-b border-slate-50">
        <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
          <span className="text-sm font-bold">4</span>
        </div>
        <h2 className="text-lg font-bold text-slate-900 font-sans">
          Ganancia deseada
        </h2>
      </div>

      <div className="space-y-5">
        {/* Two Large Selectable Method Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="profit-method-selectors">
          {/* Cost Plus */}
          <button
            type="button"
            onClick={() => onProfitMethodChange('cost_plus')}
            className={`
              p-5 rounded-2xl text-left border-2 transition-all cursor-pointer flex flex-col justify-between h-full space-y-3
              ${profitMethod === 'cost_plus'
                ? 'border-emerald-500 bg-emerald-50/20 ring-4 ring-emerald-50'
                : 'border-slate-100 bg-slate-50/50 hover:border-slate-200 hover:bg-slate-50'
              }
            `}
            id="profit-method-cost-plus"
          >
            <div>
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className={`w-4 h-4 ${profitMethod === 'cost_plus' ? 'text-emerald-600' : 'text-slate-400'}`} />
                <span className="font-bold text-sm text-slate-800">Ganancia sobre el costo</span>
              </div>
              <p className="text-xs text-slate-500 font-sans leading-relaxed">
                Usa esta opción cuando quieras aumentar un porcentaje sobre lo que te costó el producto.
              </p>
            </div>
            <span className={`text-xs font-semibold ${profitMethod === 'cost_plus' ? 'text-emerald-600' : 'text-slate-400'}`}>
              Fórmula: Costo + % Ganancia
            </span>
          </button>

          {/* Margin Plus */}
          <button
            type="button"
            onClick={() => onProfitMethodChange('margin_plus')}
            className={`
              p-5 rounded-2xl text-left border-2 transition-all cursor-pointer flex flex-col justify-between h-full space-y-3
              ${profitMethod === 'margin_plus'
                ? 'border-emerald-500 bg-emerald-50/20 ring-4 ring-emerald-50'
                : 'border-slate-100 bg-slate-50/50 hover:border-slate-200 hover:bg-slate-50'
              }
            `}
            id="profit-method-margin-plus"
          >
            <div>
              <div className="flex items-center gap-2 mb-1">
                <ShieldCheck className={`w-4 h-4 ${profitMethod === 'margin_plus' ? 'text-emerald-600' : 'text-slate-400'}`} />
                <span className="font-bold text-sm text-slate-800">Margen sobre el precio de venta</span>
              </div>
              <p className="text-xs text-slate-500 font-sans leading-relaxed">
                Usa esta opción cuando quieras que tu ganancia represente una parte del precio final.
              </p>
            </div>
            <span className={`text-xs font-semibold ${profitMethod === 'margin_plus' ? 'text-emerald-600' : 'text-slate-400'}`}>
              Fórmula: Costo / (1 - % Margen)
            </span>
          </button>
        </div>

        {/* Profit Percentage Input */}
        <div className="space-y-3 pt-2">
          <label 
            htmlFor="profit-percentage-input" 
            className="block text-sm font-semibold text-slate-700"
          >
            Porcentaje de ganancia
          </label>
          
          <div className="relative rounded-xl max-w-xs shadow-xs">
            <input
              type="text"
              inputMode="decimal"
              id="profit-percentage-input"
              value={profitPercentage === 0 ? '' : profitPercentage}
              onChange={(e) => handlePercentageChange(e.target.value)}
              placeholder="30"
              className="w-full bg-slate-50/50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl pl-4 pr-10 py-3 text-lg font-bold text-slate-800 placeholder:text-slate-300 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all"
            />
            <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none">
              <Percent className="w-5 h-5 text-slate-400 stroke-[2.5]" />
            </div>
          </div>

          {/* Quick Shortcuts */}
          <div className="flex flex-wrap gap-2 pt-1" id="quick-percentage-buttons">
            {quickPercentages.map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => onProfitPercentageChange(pct)}
                className={`
                  px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer
                  ${profitPercentage === pct
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                  }
                `}
                id={`btn-pct-${pct}`}
              >
                {pct}%
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
