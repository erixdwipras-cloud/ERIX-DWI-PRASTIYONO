export type DataCellValue = string | number | boolean;

export type DataRow = Record<string, DataCellValue>;

export type WidgetType =
  | 'title'
  | 'header'
  | 'subheader'
  | 'markdown'
  | 'metric_row'
  | 'line_chart'
  | 'bar_chart'
  | 'area_chart'
  | 'dataframe'
  | 'info'
  | 'success'
  | 'warning'
  | 'slider'
  | 'selectbox'
  | 'checkbox'
  | 'text_input';

export interface MetricItem {
  label: string;
  valueKey: string;
  fallbackValue: string;
  deltaKey?: string;
  fallbackDelta?: string;
  prefix?: string;
  suffix?: string;
}

export interface ParsedBlock {
  id: string;
  type: WidgetType;
  location: 'main' | 'sidebar';
  title?: string;
  text?: string;
  varName?: string;
  options?: string[];
  defaultValue?: string | number | boolean;
  min?: number;
  max?: number;
  step?: number;
  xKey?: string;
  yKeys?: string[];
  metrics?: MetricItem[];
  maxRows?: number;
}

export interface StremlateTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  script: string;
  columns: string[];
  rows: DataRow[];
}

export interface DeploymentRecord {
  id: string;
  title: string;
  templateId: string;
  description: string;
  script: string;
  columns: string[];
  rows: DataRow[];
  createdAt: string;
  updatedAt: string;
  views: number;
}
