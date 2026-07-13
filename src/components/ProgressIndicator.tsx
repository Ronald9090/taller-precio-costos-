/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Check, Coins, FileSpreadsheet, Percent, ReceiptText } from 'lucide-react';

interface ProgressIndicatorProps {
  currentStep: number; // 1: Costos, 2: Gastos, 3: Ganancia, 4: Resultado
}

export default function ProgressIndicator({ currentStep }: ProgressIndicatorProps) {
  const steps = [
    { number: 1, label: 'Costos', icon: Coins },
    { number: 2, label: 'Gastos', icon: FileSpreadsheet },
    { number: 3, label: 'Ganancia', icon: Percent },
    { number: 4, label: 'Resultado', icon: ReceiptText },
  ];

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-4" id="progress-container">
      <div className="flex items-center justify-between relative">
        {/* Progress Background Line */}
        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-200 -translate-y-1/2 z-0" />
        
        {/* Progress Fill Line */}
        <div 
          className="absolute top-1/2 left-0 h-0.5 bg-emerald-500 -translate-y-1/2 transition-all duration-500 z-0"
          style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
        />

        {steps.map((step) => {
          const isActive = step.number === currentStep;
          const isCompleted = step.number < currentStep;
          const Icon = step.icon;

          return (
            <div key={step.number} className="flex flex-col items-center relative z-10">
              <div 
                className={`
                  w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all duration-300 shadow-sm
                  ${isCompleted 
                    ? 'bg-emerald-500 text-white border-2 border-emerald-500' 
                    : isActive 
                    ? 'bg-emerald-50 text-emerald-600 border-2 border-emerald-500 ring-4 ring-emerald-50' 
                    : 'bg-white text-slate-400 border-2 border-slate-200'
                  }
                `}
                id={`step-circle-${step.number}`}
              >
                {isCompleted ? (
                  <Check className="w-5 h-5 stroke-[3]" />
                ) : (
                  <Icon className="w-4 h-4" />
                )}
              </div>
              <span 
                className={`
                  mt-2 text-xs font-medium tracking-wide transition-colors duration-300
                  ${isActive ? 'text-emerald-600 font-semibold' : 'text-slate-500'}
                `}
                id={`step-label-${step.number}`}
              >
                {step.number}. {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
