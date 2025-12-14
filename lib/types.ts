export interface ForecastAccuracy {
  id: string;
  metric_type: 'overall' | 'fish' | 'shrimp';
  value: number;
  recorded_at: string;
  created_at: string;
}

export interface PlantPerformance {
  id: string;
  plant_code: string;
  plant_name: string;
  overall_accuracy: number;
  fish_accuracy: number;
  shrimp_accuracy: number;
  recorded_at: string;
  created_at: string;
}

export interface TrendData {
  id: string;
  metric_type: string;
  value: number;
  month: string;
  year: number;
  created_at: string;
}
