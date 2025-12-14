'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface TrendData {
  month: string;
  value: number;
  year: number;
}

export default function TrendAnalysis() {
  const [trendData, setTrendData] = useState<TrendData[]>([]);
  const [stats, setStats] = useState({
    current: 0,
    previous: 0,
    change: 0,
    trend: 'stable' as 'up' | 'down' | 'stable',
  });

  useEffect(() => {
    async function fetchData() {
      const { data } = await supabase
        .from('trend_data')
        .select('*')
        .eq('metric_type', 'overall')
        .order('year', { ascending: true });

      if (data) {
        setTrendData(data);

        if (data.length >= 2) {
          const current = data[data.length - 1].value;
          const previous = data[data.length - 2].value;
          const change = ((current - previous) / previous) * 100;

          let trend: 'up' | 'down' | 'stable' = 'stable';
          if (change > 2) trend = 'up';
          else if (change < -2) trend = 'down';

          setStats({ current, previous, change, trend });
        }
      }
    }

    fetchData();
  }, []);

  const getTrendIcon = () => {
    if (stats.trend === 'up') return <TrendingUp className="h-5 w-5 text-green-500" />;
    if (stats.trend === 'down') return <TrendingDown className="h-5 w-5 text-red-500" />;
    return <Minus className="h-5 w-5 text-gray-500" />;
  };

  const getTrendColor = () => {
    if (stats.trend === 'up') return 'text-green-600';
    if (stats.trend === 'down') return 'text-red-600';
    return 'text-gray-600';
  };

  const movingAverage = (data: TrendData[], window: number = 3) => {
    return data.map((item, index) => {
      if (index < window - 1) return { ...item, ma: null };

      const sum = data
        .slice(index - window + 1, index + 1)
        .reduce((acc, curr) => acc + curr.value, 0);

      return { ...item, ma: sum / window };
    });
  };

  const chartData = movingAverage(trendData);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Trend Analysis</h2>
        <p className="text-gray-600">Historical trends and performance analysis</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Accuracy</CardTitle>
            {getTrendIcon()}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.current.toFixed(1)}%</div>
            <p className={`text-xs ${getTrendColor()} mt-1`}>
              {stats.change > 0 ? '+' : ''}{stats.change.toFixed(1)}% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Target Achievement</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {((stats.current / 75) * 100).toFixed(1)}%
            </div>
            <p className="text-xs text-gray-600 mt-1">
              {stats.current >= 75 ? 'Target achieved' : `${(75 - stats.current).toFixed(1)}% below target`}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">12-Month Average</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(trendData.reduce((acc, curr) => acc + curr.value, 0) / trendData.length || 0).toFixed(1)}%
            </div>
            <p className="text-xs text-gray-600 mt-1">Based on available data</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Accuracy Trend Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#14B8A6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#14B8A6" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis
                dataKey="month"
                angle={-45}
                textAnchor="end"
                height={80}
                tick={{ fontSize: 12 }}
              />
              <YAxis
                domain={[55, 80]}
                tick={{ fontSize: 12 }}
                label={{ value: 'Accuracy (%)', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              <ReferenceLine y={75} label="Target" stroke="#EC4899" strokeDasharray="3 3" strokeWidth={2} />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#14B8A6"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorValue)"
                name="Actual Accuracy"
              />
              <Line
                type="monotone"
                dataKey="ma"
                stroke="#F59E0B"
                strokeWidth={2}
                dot={false}
                name="3-Month Moving Average"
                strokeDasharray="5 5"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Monthly Performance Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis
                dataKey="month"
                angle={-45}
                textAnchor="end"
                height={80}
                tick={{ fontSize: 12 }}
              />
              <YAxis
                domain={[55, 80]}
                tick={{ fontSize: 12 }}
                label={{ value: 'Accuracy (%)', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              <ReferenceLine y={75} label="Target" stroke="#EC4899" strokeDasharray="3 3" />
              <ReferenceLine
                y={trendData.reduce((acc, curr) => acc + curr.value, 0) / trendData.length || 0}
                label="Average"
                stroke="#6366F1"
                strokeDasharray="3 3"
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#14B8A6"
                strokeWidth={3}
                dot={{ fill: '#14B8A6', r: 5 }}
                activeDot={{ r: 7 }}
                name="Monthly Accuracy"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
