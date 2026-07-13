/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Tag, Percent, CheckCircle, AlertTriangle, HelpCircle } from 'lucide-react';

interface DiscountSimulatorProps {
  recommendedPrice: number;
  costTotal: number;
  currencySymbol: string;
  discountPercentage: number;
  onDiscountPercentageChange: (val: number) => void;
}

export default function DiscountSimulator({
  recommendedPrice,
  costTotal,
  currencySymbol,
  discountPercentage,
  onDiscountPercentageChange,
}: DiscountSimulatorProps) {

  const handlePercentageChange = (val: string) => {
    const normalized = val.replace(',', '.');
    const parsed = parseFloat(normalized);
    onDiscountPercentageChange(!isNaN(parsed) && parsed >= 0 ? parsed : 0);
  };

  const quickDiscounts = [5, 10, 15, 20];

  // Calculations
  const discountAmount = recommendedPrice * (discountPercentage / 100);
  const priceWithDiscount = Math.max(0, recommendedPrice - discountAmount);
  const profitWithDiscount = priceWithDiscount - costTotal;

  // Maximum recommended discount (to sell at exactly costTotal)
  let maxDiscountPercentage = 0;
  if (recommendedPrice > 0 && recommendedPrice > costTotal) {
    maxDiscountPercentage = ((recommendedPrice - costTotal) / recommendedPrice) * 100;
  }

  // Discount status styling and messages
  let statusColor = 'text-emerald-700 bg-emerald-50 border-emerald-100';
  let statusIcon = <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />;
  let statusLabel = '¡Ganancia positiva!';
  let statusDescription = 'Sigues ganando dinero tras aplicar este descuento.';

  if (recommendedPrice === 0) {
    statusColor = 'text-slate-500 bg-slate-50 border-slate-100';
    statusIcon = <HelpCircle className="w-5 h-5 text-slate-400 shrink-0" />;
    statusLabel = 'Esperando cálculo';
    statusDescription = 'Realiza el cálculo principal para simular descuentos.';
  } else if (profitWithDiscount < 0) {
    statusColor = 'text-rose-700 bg-rose-50 border-rose-100';
    statusIcon = <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 animate-pulse" />;
    statusLabel = '¡Alerta de Pérdida!';
    statusDescription = 'El precio con descuento no cubre tus costos acumulados.';
  } else if (profitWithDiscount === 0) {
    statusColor = 'text-amber-700 bg-amber-50 border-amber-100';
    statusIcon = <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />;
    statusLabel = 'Punto de equilibrio';
    statusDescription = 'Cubres costos exactos, pero la ganancia es cero.';
  }

  const formatValue = (val: number) => {
    return `${currencySymbol} ${val.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <div 
      className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6"
      id="discount-simulator-card"
    >
      <div className="flex items-center space-x-3 pb-2 border-b border-slate-50">
        <Tag className="w-5 h-5 text-slate-500" />
        <h2 className="text-lg font-bold text-slate-900 font-sans">
          Simulador de descuento
        </h2>
      </div>

      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Discount Percentage Field */}
          <div className="space-y-2">
            <label 
              htmlFor="discount-percentage-input" 
              className="block text-sm font-semibold text-slate-700"
            >
              Porcentaje de descuento
            </label>
            <div className="relative rounded-xl shadow-xs">
              <input
                type="text"
                inputMode="decimal"
                id="discount-percentage-input"
                value={discountPercentage === 0 ? '' : discountPercentage}
                disabled={recommendedPrice === 0}
                onChange={(e) => handlePercentageChange(e.target.value)}
                placeholder="0"
                className="w-full bg-slate-50/50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl pl-4 pr-10 py-3 text-sm font-bold text-slate-800 placeholder:text-slate-300 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none">
                <Percent className="w-4 h-4 text-slate-400 stroke-[2.5]" />
              </div>
            </div>

            {/* Quick shortcuts */}
            <div className="flex gap-1.5 pt-1" id="quick-discount-buttons">
              {quickDiscounts.map((pct) => (
                <button
                  key={pct}
                  type="button"
                  disabled={recommendedPrice === 0}
                  onClick={() => onDiscountPercentageChange(pct)}
                  className={`
                    px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed
                    ${discountPercentage === pct
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                    }
                  `}
                  id={`btn-discount-pct-${pct}`}
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>

          {/* Results Summary columns */}
          <div className="space-y-3 bg-slate-50/50 border border-slate-100 p-4 rounded-xl text-sm" id="discount-outputs">
            <div className="flex justify-between items-center text-slate-600">
              <span>Precio con descuento:</span>
              <span className="font-bold font-mono text-slate-800">
                {formatValue(priceWithDiscount)}
              </span>
            </div>
            <div className="flex justify-between items-center text-slate-600">
              <span>Ganancia después del descuento:</span>
              <span className={`font-extrabold font-mono ${profitWithDiscount >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {formatValue(profitWithDiscount)}
              </span>
            </div>
            <div className="h-px bg-slate-200/60 my-1" />
            <div className="flex justify-between items-center text-xs text-slate-500">
              <span>Descuento máximo recomendado:</span>
              <span className="font-bold font-mono text-indigo-600">
                {maxDiscountPercentage.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        {/* State Panel */}
        <div 
          className={`flex items-start gap-3 p-4 rounded-xl border text-sm transition-colors duration-300 ${statusColor}`}
          id="discount-status-panel"
        >
          {statusIcon}
          <div className="space-y-0.5">
            <p className="font-bold">{statusLabel}</p>
            <p className="text-xs opacity-90">{statusDescription}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
