'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

interface PlantPerformance {
  id: string;
  plant_code: string;
  plant_name: string;
  overall_accuracy: number;
  fish_accuracy: number;
  shrimp_accuracy: number;
  recorded_at: string;
}

export default function PlantPerformanceDetail() {
  const [plants, setPlants] = useState<PlantPerformance[]>([]);

  useEffect(() => {
    async function fetchData() {
      const { data } = await supabase
        .from('plant_performance')
        .select('*')
        .order('overall_accuracy', { ascending: false });

      if (data) {
        setPlants(data);
      }
    }

    fetchData();
  }, []);

  const getPerformanceBadge = (value: number) => {
    if (value >= 75) {
      return <Badge className="bg-green-500">Excellent</Badge>;
    } else if (value >= 65) {
      return <Badge className="bg-yellow-500">Good</Badge>;
    } else {
      return <Badge className="bg-red-500">Need Improvement</Badge>;
    }
  };

  const chartData = plants.map(p => ({
    name: p.plant_name,
    overall: p.overall_accuracy,
    fish: p.fish_accuracy,
    shrimp: p.shrimp_accuracy,
  }));

  const getBarColor = (value: number) => {
    if (value >= 75) return '#10B981';
    if (value >= 65) return '#F59E0B';
    return '#EF4444';
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Plant Performance Detail</h2>
        <p className="text-gray-600">Detailed performance metrics for each plant</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Overall Plant Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis type="number" domain={[0, 100]} />
              <YAxis type="category" dataKey="name" width={100} />
              <Tooltip />
              <Legend />
              <Bar dataKey="overall" fill="#14B8A6" name="Overall Accuracy">
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getBarColor(entry.overall)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Performance Breakdown by Segment</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Plant Code</TableHead>
                <TableHead>Plant Name</TableHead>
                <TableHead className="text-right">Overall Accuracy</TableHead>
                <TableHead className="text-right">Fish Accuracy</TableHead>
                <TableHead className="text-right">Shrimp Accuracy</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {plants.map((plant) => (
                <TableRow key={plant.id}>
                  <TableCell className="font-medium">{plant.plant_code}</TableCell>
                  <TableCell>{plant.plant_name}</TableCell>
                  <TableCell className="text-right font-semibold">
                    {plant.overall_accuracy}%
                  </TableCell>
                  <TableCell className="text-right">{plant.fish_accuracy}%</TableCell>
                  <TableCell className="text-right">{plant.shrimp_accuracy}%</TableCell>
                  <TableCell>{getPerformanceBadge(plant.overall_accuracy)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Fish Segment Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="fish" fill="#F59E0B" name="Fish Accuracy" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Shrimp Segment Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="shrimp" fill="#A855F7" name="Shrimp Accuracy" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
