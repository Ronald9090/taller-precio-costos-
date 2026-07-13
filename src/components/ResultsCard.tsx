/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sparkles, AlertCircle, TrendingUp, ShieldAlert, ReceiptText } from 'lucide-react';
import { CalculationResult } from '../types';

interface ResultsCardProps {
  result: CalculationResult;
  currencySymbol: string;
}

export default function ResultsCard({ result, currencySymbol }: ResultsCardProps) {
  const {
    hasCalculated,
    productName,
    costBase,
    expensesTotal,
    costTotal,
    profitMethod,
    profitPercentage,
    profitAmount,
    taxEnabled,
    taxName,
    taxPercentage,
    taxAmount,
    priceRecommended,
    priceMinimum,
    calculationSteps,
  } = result;

  const formatValue = (val: number) => {
    return `${currencySymbol} ${val.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <div className="space-y-6" id="results-section">
      <div className="flex items-center space-x-2 pt-4">
        <ReceiptText className="w-6 h-6 text-emerald-600" />
        <h2 className="text-xl font-bold text-slate-900 font-display">
          Tu resultado
        </h2>
      </div>

      {/* Main recommendation card */}
      <div 
        className={`
          rounded-3xl border transition-all duration-500 overflow-hidden
          ${hasCalculated 
            ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg scale-100' 
            : 'bg-white border-slate-200 text-slate-800 shadow-xs'
          }
        `}
        id="recommended-price-badge-card"
      >
        <div className="p-6 md:p-8 text-center space-y-4">
          <span 
            className={`
              inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest
              ${hasCalculated ? 'bg-emerald-500 text-emerald-50' : 'bg-slate-100 text-slate-500'}
            `}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Precio recomendado {productName ? `para ${productName}` : ''}
          </span>

          <div className="space-y-1">
            <p className={`text-4xl md:text-5xl font-extrabold font-mono tracking-tight`}>
              {formatValue(priceRecommended)}
            </p>
            <p className={`text-xs ${hasCalculated ? 'text-emerald-100' : 'text-slate-400'} font-medium`}>
              Este precio cubre todos tus costos y asegura tu porcentaje de ganancia.
            </p>
          </div>
        </div>

        {/* Detailed Rows */}
        <div 
          className={`
            px-6 py-5 border-t text-sm font-sans space-y-3
            ${hasCalculated 
              ? 'bg-emerald-700/20 border-emerald-500/40 text-emerald-50' 
              : 'bg-slate-50/50 border-slate-100 text-slate-600'
            }
          `}
          id="detailed-rows-container"
        >
          <div className="flex justify-between items-center">
            <span>Costo principal:</span>
            <span className="font-semibold font-mono">{formatValue(costBase)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span>Gastos adicionales:</span>
            <span className="font-semibold font-mono">+{formatValue(expensesTotal)}</span>
          </div>
          <div className="h-px bg-current opacity-10 my-1" />
          <div className="flex justify-between items-center font-bold">
            <span>Costo total acumulado:</span>
            <span className="font-mono">{formatValue(costTotal)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span>Ganancia estimada ({profitPercentage}%):</span>
            <span className="font-semibold font-mono">+{formatValue(profitAmount)}</span>
          </div>
          {taxEnabled && (
            <div className="flex justify-between items-center">
              <span>Impuesto ({taxName} {taxPercentage}%):</span>
              <span className="font-semibold font-mono">+{formatValue(taxAmount)}</span>
            </div>
          )}
          <div className="h-px bg-current opacity-20 my-1" />
          <div className="flex justify-between items-center font-extrabold text-base">
            <span>Precio final recomendado:</span>
            <span className="font-mono">{formatValue(priceRecommended)}</span>
          </div>
        </div>
      </div>

      {/* Explicación paso a paso "¿Cómo se calculó?" */}
      <div 
        className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4"
        id="how-it-calculated-card"
      >
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
          ¿Cómo se calculó?
        </h3>
        
        {!hasCalculated ? (
          <p className="text-sm text-slate-500 font-sans" id="how-calculated-placeholder">
            Completa los datos y presiona calcular para ver la explicación.
          </p>
        ) : (
          <ol className="space-y-3 text-sm text-slate-600 font-sans list-decimal pl-5" id="how-calculated-steps">
            {calculationSteps.map((step, idx) => (
              <li key={idx} className="leading-relaxed pl-1">
                {step}
              </li>
            ))}
          </ol>
        )}
      </div>

      {/* Precio mínimo sin perder dinero */}
      <div 
        className="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
        id="minimum-price-card"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
              Precio mínimo sin perder dinero
            </h3>
          </div>
          <p className="text-xs text-slate-500 max-w-md">
            Este será el precio mínimo recomendado para cubrir todos tus costos (punto de equilibrio), sin generar ganancias ni pérdidas.
          </p>
        </div>
        <div className="text-left md:text-right shrink-0">
          <span 
            className="text-2xl font-extrabold text-slate-900 font-mono block"
            id="minimum-price-value"
          >
            {formatValue(priceMinimum)}
          </span>
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 bg-slate-100 px-2 py-0.5 rounded-sm">
            Precio de Costo
          </span>
        </div>
      </div>
    </div>
  );
}
