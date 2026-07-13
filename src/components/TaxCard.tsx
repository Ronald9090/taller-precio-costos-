/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Percent, ReceiptText } from 'lucide-react';

interface TaxCardProps {
  taxEnabled: boolean;
  onTaxEnabledChange: (val: boolean) => void;
  taxName: string;
  onTaxNameChange: (val: string) => void;
  taxPercentage: number;
  onTaxPercentageChange: (val: number) => void;
}

export default function TaxCard({
  taxEnabled,
  onTaxEnabledChange,
  taxName,
  onTaxNameChange,
  taxPercentage,
  onTaxPercentageChange,
}: TaxCardProps) {

  const handlePercentageChange = (val: string) => {
    const normalized = val.replace(',', '.');
    const parsed = parseFloat(normalized);
    onTaxPercentageChange(!isNaN(parsed) && parsed >= 0 ? parsed : 0);
  };

  return (
    <div 
      className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6"
      id="tax-card"
    >
      <div className="flex items-center space-x-3 pb-2 border-b border-slate-50">
        <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
          <span className="text-sm font-bold">3</span>
        </div>
        <h2 className="text-lg font-bold text-slate-900 font-sans">
          Impuestos
        </h2>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <span className="block text-sm font-semibold text-slate-700">
            ¿Debes incluir algún impuesto en el precio?
          </span>

          {/* Styled Selectable Buttons */}
          <div className="grid grid-cols-2 gap-3" id="tax-toggle-buttons">
            <button
              type="button"
              onClick={() => onTaxEnabledChange(false)}
              className={`
                py-3 px-4 rounded-xl text-sm font-semibold transition-all border cursor-pointer text-center
                ${!taxEnabled 
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs' 
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                }
              `}
              id="tax-enabled-no"
            >
              No
            </button>
            <button
              type="button"
              onClick={() => onTaxEnabledChange(true)}
              className={`
                py-3 px-4 rounded-xl text-sm font-semibold transition-all border cursor-pointer text-center
                ${taxEnabled 
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs' 
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                }
              `}
              id="tax-enabled-yes"
            >
              Sí
            </button>
          </div>
        </div>

        {/* Conditional Fields if Tax is Enabled */}
        {taxEnabled && (
          <div 
            className="pt-4 border-t border-slate-100 space-y-4 animate-fadeIn"
            id="tax-fields-container"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Nombre del Impuesto */}
              <div className="space-y-1.5" id="tax-name-container">
                <label 
                  htmlFor="tax-name-input" 
                  className="block text-xs font-semibold text-slate-600 uppercase tracking-wider"
                >
                  Nombre del impuesto
                </label>
                <input
                  type="text"
                  id="tax-name-input"
                  value={taxName}
                  onChange={(e) => onTaxNameChange(e.target.value)}
                  placeholder="Ejemplo: IVA, IGV o impuesto sobre ventas"
                  className="w-full bg-slate-50/50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all"
                />
              </div>

              {/* Porcentaje de Impuesto */}
              <div className="space-y-1.5" id="tax-percentage-container">
                <label 
                  htmlFor="tax-percentage-input" 
                  className="block text-xs font-semibold text-slate-600 uppercase tracking-wider"
                >
                  Porcentaje
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <input
                    type="text"
                    inputMode="decimal"
                    id="tax-percentage-input"
                    value={taxPercentage === 0 ? '' : taxPercentage}
                    onChange={(e) => handlePercentageChange(e.target.value)}
                    placeholder="0"
                    className="w-full bg-slate-50/50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl pl-3.5 pr-10 py-2.5 text-sm font-bold text-slate-800 placeholder:text-slate-300 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none">
                    <Percent className="w-4 h-4 text-slate-400 stroke-[2.5]" />
                  </div>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-400 font-sans" id="tax-disclaimer">
              El impuesto se incluirá posteriormente en el precio final de venta.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
