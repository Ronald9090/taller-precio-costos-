/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Calculator, 
  RotateCcw, 
  ArrowRight,
  TrendingUp,
  Percent,
  Coins
} from 'lucide-react';

import Header from './components/Header';
import ProgressIndicator from './components/ProgressIndicator';
import ConfigCard from './components/ConfigCard';
import ProductCostCard from './components/ProductCostCard';
import ExpensesCard from './components/ExpensesCard';
import TaxCard from './components/TaxCard';
import ProfitCard from './components/ProfitCard';
import ResultsCard from './components/ResultsCard';
import DiscountSimulator from './components/DiscountSimulator';

import { CurrencyType, DynamicExpense, ProfitMethod, CalculationResult } from './types';

export default function App() {
  // 1. Core State
  const [currency, setCurrency] = useState<CurrencyType>('Bs.');
  const [customCurrency, setCustomCurrency] = useState<string>('');
  const [productName, setProductName] = useState<string>('');
  const [costBase, setCostBase] = useState<number>(0);
  
  // Fixed expenses
  const [expensesFixed, setExpensesFixed] = useState({
    transport: 0,
    packaging: 0,
    commission: 0,
    labor: 0,
    others: 0,
  });

  // Dynamic custom expenses
  const [expensesDynamic, setExpensesDynamic] = useState<DynamicExpense[]>([]);

  // Taxes
  const [taxEnabled, setTaxEnabled] = useState<boolean>(false);
  const [taxName, setTaxName] = useState<string>('IVA');
  const [taxPercentage, setTaxPercentage] = useState<number>(13);

  // Profit Margin
  const [profitMethod, setProfitMethod] = useState<ProfitMethod>('cost_plus');
  const [profitPercentage, setProfitPercentage] = useState<number>(30);

  // Discount Simulator percentage
  const [discountPercentage, setDiscountPercentage] = useState<number>(0);

  // 2. Calculation Results State
  const [result, setResult] = useState<CalculationResult>({
    hasCalculated: false,
    productName: '',
    currencySymbol: 'Bs.',
    costBase: 0,
    expensesFixed: { transport: 0, packaging: 0, commission: 0, labor: 0, others: 0 },
    expensesDynamic: [],
    expensesTotal: 0,
    costTotal: 0,
    profitMethod: 'cost_plus',
    profitPercentage: 30,
    profitAmount: 0,
    taxEnabled: false,
    taxName: 'IVA',
    taxPercentage: 13,
    taxAmount: 0,
    priceRecommended: 0,
    priceMinimum: 0,
    calculationSteps: [],
  });

  // 3. Derived Helpers
  const currencySymbol = useMemo(() => {
    return currency === 'Otra' ? (customCurrency || '?') : currency;
  }, [currency, customCurrency]);

  const expensesTotal = useMemo(() => {
    const fixedTotal = 
      expensesFixed.transport + 
      expensesFixed.packaging + 
      expensesFixed.commission + 
      expensesFixed.labor + 
      expensesFixed.others;
    const dynamicTotal = expensesDynamic.reduce((sum, item) => sum + item.amount, 0);
    return fixedTotal + dynamicTotal;
  }, [expensesFixed, expensesDynamic]);

  const costAccumulated = useMemo(() => {
    return costBase + expensesTotal;
  }, [costBase, expensesTotal]);

  // Determine current active step for the indicator based on filled fields
  const currentStep = useMemo(() => {
    if (result.hasCalculated) return 4;
    if (profitPercentage > 0 && profitPercentage !== 30) return 3;
    if (expensesTotal > 0) return 2;
    return 1;
  }, [result.hasCalculated, expensesTotal, profitPercentage]);

  // 4. Action Handlers
  const handleExpensesFixedChange = (key: string, val: number) => {
    setExpensesFixed((prev) => ({
      ...prev,
      [key]: val,
    }));
  };

  const handleAddDynamicExpense = (name: string = '', amount: number = 0) => {
    const newExpense: DynamicExpense = {
      id: crypto.randomUUID(),
      name,
      amount,
    };
    setExpensesDynamic((prev) => [...prev, newExpense]);
  };

  const handleUpdateDynamicExpense = (id: string, field: 'name' | 'amount', value: any) => {
    setExpensesDynamic((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleDeleteDynamicExpense = (id: string) => {
    setExpensesDynamic((prev) => prev.filter((item) => item.id !== id));
  };

  // Main Calculation Logic
  const handleCalculate = () => {
    const totalCost = costBase + expensesTotal;
    let profitAmount = 0;
    let subtotal = totalCost;
    const steps: string[] = [];

    // 1. Cost explanation step
    steps.push(
      `Se sumó el costo principal (${currencySymbol} ${costBase.toFixed(2)}) y los gastos adicionales (${currencySymbol} ${expensesTotal.toFixed(2)}) para obtener un Costo Total Acumulado de ${currencySymbol} ${totalCost.toFixed(2)}.`
    );

    // 2. Profit explanation step
    if (profitMethod === 'cost_plus') {
      profitAmount = totalCost * (profitPercentage / 100);
      subtotal = totalCost + profitAmount;
      steps.push(
        `Se aplicó el método de Ganancia sobre el costo (${profitPercentage}%). La ganancia calculada es de ${currencySymbol} ${profitAmount.toFixed(2)} (${currencySymbol} ${totalCost.toFixed(2)} × ${profitPercentage}%), estableciendo un subtotal de ${currencySymbol} ${subtotal.toFixed(2)}.`
      );
    } else {
      // margin_plus: Price = Cost / (1 - Margin/100)
      // Cap percentage to 99% to prevent infinite division
      const pct = Math.min(99, profitPercentage);
      const factor = 1 - pct / 100;
      subtotal = factor > 0 ? totalCost / factor : totalCost;
      profitAmount = subtotal - totalCost;
      steps.push(
        `Se aplicó el método de Margen sobre el precio de venta (${profitPercentage}%). Para asegurar que la ganancia represente el ${profitPercentage}% del precio final, se dividió el costo por ${factor.toFixed(2)} (1 - ${pct/100}), resultando en una ganancia de ${currencySymbol} ${profitAmount.toFixed(2)} y un subtotal de ${currencySymbol} ${subtotal.toFixed(2)}.`
      );
    }

    // 3. Tax explanation step
    let taxAmount = 0;
    let finalPrice = subtotal;
    if (taxEnabled) {
      taxAmount = subtotal * (taxPercentage / 100);
      finalPrice = subtotal + taxAmount;
      steps.push(
        `Se incorporó el impuesto '${taxName}' del ${taxPercentage}%. El impuesto calculado sobre el subtotal (${currencySymbol} ${subtotal.toFixed(2)}) es de ${currencySymbol} ${taxAmount.toFixed(2)}, sumando un precio final recomendado de ${currencySymbol} ${finalPrice.toFixed(2)}.`
      );
    } else {
      steps.push(
        `No se incluyeron impuestos adicionales en el precio final. El precio recomendado se mantiene en ${currencySymbol} ${finalPrice.toFixed(2)}.`
      );
    }

    setResult({
      hasCalculated: true,
      productName,
      currencySymbol,
      costBase,
      expensesFixed: { ...expensesFixed },
      expensesDynamic: [...expensesDynamic],
      expensesTotal,
      costTotal: totalCost,
      profitMethod,
      profitPercentage,
      profitAmount,
      taxEnabled,
      taxName,
      taxPercentage,
      taxAmount,
      priceRecommended: finalPrice,
      priceMinimum: totalCost,
      calculationSteps: steps,
    });

    // Reset discount simulator input to 0 so the user starts fresh
    setDiscountPercentage(0);

    // Smooth scroll to the results section
    setTimeout(() => {
      const resultsEl = document.getElementById('results-section');
      if (resultsEl) {
        resultsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  // Reset all states
  const handleReset = () => {
    setProductName('');
    setCostBase(0);
    setExpensesFixed({
      transport: 0,
      packaging: 0,
      commission: 0,
      labor: 0,
      others: 0,
    });
    setExpensesDynamic([]);
    setTaxEnabled(false);
    setTaxName('IVA');
    setTaxPercentage(13);
    setProfitMethod('cost_plus');
    setProfitPercentage(30);
    setDiscountPercentage(0);
    
    setResult({
      hasCalculated: false,
      productName: '',
      currencySymbol: 'Bs.',
      costBase: 0,
      expensesFixed: { transport: 0, packaging: 0, commission: 0, labor: 0, others: 0 },
      expensesDynamic: [],
      expensesTotal: 0,
      costTotal: 0,
      profitMethod: 'cost_plus',
      profitPercentage: 30,
      profitAmount: 0,
      taxEnabled: false,
      taxName: 'IVA',
      taxPercentage: 13,
      taxAmount: 0,
      priceRecommended: 0,
      priceMinimum: 0,
      calculationSteps: [],
    });

    // Smooth scroll back to top of page
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16 font-sans">
      <Header />
      
      {/* Visual Step Progress Indicator */}
      <div className="bg-white border-b border-slate-100 py-3 shadow-xs">
        <ProgressIndicator currentStep={currentStep} />
      </div>

      <main className="max-w-3xl mx-auto px-4 mt-8 space-y-6">
        {/* Step 0: Configuración Inicial */}
        <ConfigCard
          currency={currency}
          onCurrencyChange={setCurrency}
          customCurrency={customCurrency}
          onCustomCurrencyChange={setCustomCurrency}
          productName={productName}
          onProductNameChange={setProductName}
        />

        {/* Step 1: Costo Principal */}
        <ProductCostCard
          costBase={costBase}
          onCostBaseChange={setCostBase}
          currencySymbol={currencySymbol}
        />

        {/* Step 2: Gastos Adicionales */}
        <ExpensesCard
          expensesFixed={expensesFixed}
          onExpensesFixedChange={handleExpensesFixedChange}
          expensesDynamic={expensesDynamic}
          onAddDynamicExpense={handleAddDynamicExpense}
          onUpdateDynamicExpense={handleUpdateDynamicExpense}
          onDeleteDynamicExpense={handleDeleteDynamicExpense}
          costAccumulated={costAccumulated}
          currencySymbol={currencySymbol}
        />

        {/* Step 3: Impuestos */}
        <TaxCard
          taxEnabled={taxEnabled}
          onTaxEnabledChange={setTaxEnabled}
          taxName={taxName}
          onTaxNameChange={setTaxName}
          taxPercentage={taxPercentage}
          onTaxPercentageChange={setTaxPercentage}
        />

        {/* Step 4: Ganancia Deseada */}
        <ProfitCard
          profitMethod={profitMethod}
          onProfitMethodChange={setProfitMethod}
          profitPercentage={profitPercentage}
          onProfitPercentageChange={setProfitPercentage}
        />

        {/* Main Calculate Button */}
        <div className="pt-4 pb-2 flex justify-center" id="calculate-trigger-container">
          <button
            type="button"
            onClick={handleCalculate}
            className="w-full md:w-auto md:min-w-[320px] bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 px-8 rounded-2xl shadow-md hover:shadow-lg transition-all transform active:scale-[0.98] cursor-pointer flex items-center justify-center gap-3 text-base"
            id="calculate-price-button"
          >
            <Calculator className="w-5 h-5" />
            CALCULAR PRECIO DE VENTA
            <ArrowRight className="w-5 h-5 shrink-0" />
          </button>
        </div>

        {/* Step 9: Results Card */}
        <ResultsCard result={result} currencySymbol={currencySymbol} />

        {/* Step 10: Discount Simulator Card */}
        <DiscountSimulator
          recommendedPrice={result.priceRecommended}
          costTotal={result.costTotal}
          currencySymbol={currencySymbol}
          discountPercentage={discountPercentage}
          onDiscountPercentageChange={setDiscountPercentage}
        />

        {/* Step 11: Reset Button */}
        <div className="pt-8 flex justify-center border-t border-slate-100" id="reset-trigger-container">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-sm transition-all cursor-pointer border border-slate-200/50"
            id="reset-calculation-button"
          >
            <RotateCcw className="w-4 h-4 text-slate-500" />
            Realizar otro cálculo
          </button>
        </div>
      </main>
    </div>
  );
}
