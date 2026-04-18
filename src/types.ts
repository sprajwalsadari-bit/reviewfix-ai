export type ReviewSource = 'Amazon' | 'Flipkart' | 'Direct' | 'CSV' | 'Excel' | 'JSON';

export interface Review {
  id: string;
  text: string;
  author?: string;
  date?: string;
  helpful?: number;
  notHelpful?: number;
  source?: ReviewSource;
  rating?: number;
  verified?: boolean;
  authenticityScore?: number;
  sentiment?: 'positive' | 'negative' | 'neutral';
  features?: string[];
  detailedFeatures?: ReviewFeatureAnalysis[];
}

export interface ReviewFeatureAnalysis {
  feature: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  issue?: string;
  category?: string;
}

export interface FeatureSentiment {
  feature: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  score: number; // -1 to 1
  count: number;
  category?: 'performance' | 'build' | 'value' | 'delivery' | 'packaging' | 'other';
}

export interface YouTubeVideo {
  id: string;
  title: string;
  channel: string;
  views: string;
  publishedAt: string;
  url: string;
  thumbnail: string;
  analysis?: VideoAnalysis;
}

export interface VideoAnalysis {
  sentiment: {
    positive: number;
    negative: number;
    neutral: number;
  };
  features: {
    feature: string;
    sentiment: 'positive' | 'negative' | 'neutral';
    score: number;
    category: string;
    notes: string;
  }[];
  improvements: {
    issue: string;
    priority: 'High' | 'Medium';
  }[];
  summary: string;
}

export interface AnalysisResult {
  overallSentiment: {
    positive: number;
    negative: number;
    neutral: number;
  };
  weightedSentiment?: {
    positive: number;
    negative: number;
    neutral: number;
  };
  features: FeatureSentiment[];
  topIssues: {
    issue: string;
    category: 'defective' | 'delivery' | 'packaging' | 'support' | 'expert' | 'other';
    sourceCount?: Record<string, number>;
    painScore?: number;
  }[];
  positiveHighlights: string[];
  authenticityScore: number;
  trustLevel: 'Low' | 'Medium' | 'High';
  sentimentTrend?: {
    date: string;
    sentiment: number;
    authenticity: number;
  }[];
  reviewSentiments?: Record<string, 'positive' | 'negative' | 'neutral'>;
  reviewFeatures?: Record<string, string[]>;
  reviewDetailedAnalysis?: Record<string, ReviewFeatureAnalysis[]>;
  salesCorrelation?: SalesCorrelationResult;
}

export interface SalesData {
  date: string;
  sales: number;
  units: number;
  sentiment?: number; // Correlated sentiment for visualization
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface AIAssistantContext {
  productName: string;
  analysisData: AnalysisResult | null;
  reviews: Review[];
  experts: ExpertOpinion[];
  salesData: SalesData[];
  ytVideos: YouTubeVideo[];
}

export interface SalesCorrelationResult {
  correlationCoefficient: number;
  insights: string[];
  trendAnalysis: {
    period: string;
    sentimentChange: number;
    salesChange: number;
    insight: string;
  }[];
}

export interface ExpertOpinion {
    source: string;
    opinion: string;
    sentiment: 'positive' | 'negative' | 'neutral';
}

export type AIModel = 
  | 'gemini-3-flash-preview'
  | 'gemini-3.1-pro-preview'
  | 'claude-3-5-sonnet-latest'
  | 'gpt-4o-latest'
  | 'grok-3-latest'
  | 'llama-3.3-70b-latest';

export interface AIModelConfig {
  id: AIModel;
  name: string;
  description: string;
  badge: string;
  tooltip: string;
}
