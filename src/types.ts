/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type CurrencyType = 'Bs.' | '$' | 'S/.' | 'Otra';

export interface DynamicExpense {
  id: string;
  name: string;
  amount: number;
}

export type ProfitMethod = 'cost_plus' | 'margin_plus';

export interface CalculationResult {
  hasCalculated: boolean;
  productName: string;
  currencySymbol: string;
  costBase: number;
  expensesFixed: {
    transport: number;
    packaging: number;
    commission: number;
    labor: number;
    others: number;
  };
  expensesDynamic: DynamicExpense[];
  expensesTotal: number;
  costTotal: number;
  profitMethod: ProfitMethod;
  profitPercentage: number;
  profitAmount: number;
  taxEnabled: boolean;
  taxName: string;
  taxPercentage: number;
  taxAmount: number;
  priceRecommended: number;
  priceMinimum: number;
  
  // Explanation breakdown steps
  calculationSteps: string[];
}
