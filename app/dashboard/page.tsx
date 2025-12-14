'use client';

import { useEffect, useState } from 'react';
import { GaugeChart } from '@/components/dashboard/gauge-chart';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';

interface ForecastData {
    overall: number;
    fish: number;
    shrimp: number;
}

interface TrendDataPoint {
    month: string;
    value: number;
}

interface PlantData {
    plant_code: string;
    overall_accuracy: number;
    fish_accuracy: number;
    shrimp_accuracy: number;
}

export default function ExecutiveSummary() {
    const [forecastData, setForecastData] = useState<ForecastData>({
        overall: 0,
        fish: 0,
        shrimp: 0,
    });
    const [trendData, setTrendData] = useState<TrendDataPoint[]>([]);
    const [plantData, setPlantData] = useState<PlantData[]>([]);

    useEffect(() => {
        async function fetchData() {
            const { data: accuracyData } = await supabase
                .from('forecast_accuracy')
                .select('*')
                .order('created_at', { ascending: false });

            if (accuracyData) {
                const overall = accuracyData.find(d => d.metric_type === 'overall')?.value || 0;
                const fish = accuracyData.find(d => d.metric_type === 'fish')?.value || 0;
                const shrimp = accuracyData.find(d => d.metric_type === 'shrimp')?.value || 0;

                setForecastData({ overall, fish, shrimp });
            }

            const { data: trends } = await supabase
                .from('trend_data')
                .select('*')
                .eq('metric_type', 'overall')
                .order('year', { ascending: true });

            if (trends) {
                setTrendData(trends.map(t => ({ month: t.month, value: t.value })));
            }

            const { data: plants } = await supabase
                .from('plant_performance')
                .select('*')
                .order('plant_code', { ascending: true });

            if (plants) {
                setPlantData(plants);
            }
        }

        fetchData();
    }, []);

    const barChartData = plantData.map(p => ({
        name: p.plant_code,
        'Overall Accuracy': p.overall_accuracy,
        'Fish Accuracy': p.fish_accuracy,
        'Shrimp Accuracy': p.shrimp_accuracy,
    }));

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Executive Summary</h2>
                <p className="text-gray-600">Overview of forecast accuracy metrics</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <GaugeChart value={forecastData.overall} title="Overall Forecast Accuracy" />
                <GaugeChart value={forecastData.fish} title="Fish Segment Accuracy" />
                <GaugeChart value={forecastData.shrimp} title="Shrimp Segment Accuracy" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Overall Accuracy Trend</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={trendData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                                <XAxis
                                    dataKey="month"
                                    tick={{ fontSize: 12 }}
                                    angle={-45}
                                    textAnchor="end"
                                    height={80}
                                />
                                <YAxis
                                    domain={[55, 75]}
                                    tick={{ fontSize: 12 }}
                                    label={{ value: '%', position: 'insideLeft' }}
                                />
                                <Tooltip />
                                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                                <ReferenceLine y={75} label="Target (0.75)" stroke="#EC4899" strokeDasharray="3 3" />
                                <Line
                                    type="monotone"
                                    dataKey="value"
                                    stroke="#14B8A6"
                                    strokeWidth={2}
                                    dot={{ fill: '#14B8A6', r: 4 }}
                                    name="Overall Accuracy"
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Plant Comparison</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={barChartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                                <YAxis
                                    domain={[0, 80]}
                                    tick={{ fontSize: 12 }}
                                    label={{ value: '%', position: 'insideLeft' }}
                                />
                                <Tooltip />
                                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                                <ReferenceLine y={75} label="Target Overall (0.75)" stroke="#EC4899" strokeDasharray="3 3" />
                                <Bar dataKey="Overall Accuracy" fill="#14B8A6" />
                                <Bar dataKey="Fish Accuracy" fill="#F59E0B" />
                                <Bar dataKey="Shrimp Accuracy" fill="#A855F7" />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
