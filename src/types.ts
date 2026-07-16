export interface LeadContact {
  name: string;
  phone: string;
  email: string;
  contactMethod: 'whatsapp' | 'call';
  bestTime: string;
}

export interface ConsortiumAnswers {
  niche: string;
  credit: string;
  initialInvestment: string;
  monthlyPayment: string;
}

export interface BiddingStrategy {
  title: string;
  description: string;
  probability: string;
}

export interface ChartDataPoint {
  name: string;
  "Consórcio": number;
  "Financiamento": number;
}

export interface SavingsComparison {
  consortiumCost: string;
  traditionalFinancingCost: string;
  estimatedSavings: string;
  chartData: ChartDataPoint[];
}

export interface AnalysisResult {
  profileName: string;
  biddingStrategy: BiddingStrategy;
  savingsComparison: SavingsComparison;
  advisorProseText: string;
}
