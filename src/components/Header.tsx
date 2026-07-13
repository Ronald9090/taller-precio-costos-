/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { DollarSign } from 'lucide-react';

export default function Header() {
  return (
    <header className="text-center py-6 md:py-8 border-b border-slate-100 bg-white shadow-xs">
      <div className="max-w-4xl mx-auto px-4 flex flex-col items-center">
        <div className="inline-flex items-center justify-center p-3 bg-emerald-50 rounded-2xl mb-3 text-emerald-600 shadow-xs">
          <DollarSign className="w-8 h-8 stroke-[2.5]" id="header-icon" />
        </div>
        <h1 
          id="app-title" 
          className="font-display text-3xl md:text-4xl font-bold text-slate-900 tracking-tight"
        >
          PrecioCorrecto
        </h1>
        <p 
          id="app-subtitle" 
          className="mt-2 text-sm md:text-base text-slate-500 max-w-xl font-sans leading-relaxed"
        >
          Descubre cuánto debes cobrar por tu producto sin olvidar gastos, impuestos ni ganancias.
        </p>
      </div>
    </header>
  );
}
