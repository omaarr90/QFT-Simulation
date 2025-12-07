import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const Histogram = ({ data }) => {
    if (!data || typeof data !== 'object') {
        return <div className="text-red-400 p-4">Invalid data format</div>;
    }

    try {
        // data is expected to be { "0": 500, "4": 450, ... }
        // Convert to array for Recharts
        const chartData = Object.keys(data).map(key => ({
            state: key, // Keep as string for Categorical axis
            count: data[key],
        })).sort((a, b) => parseInt(a.state) - parseInt(b.state));

        if (chartData.length === 0) {
            return <div className="text-slate-400 p-4">No measurements yet.</div>;
        }

        return (
            <div className="w-full bg-slate-800 rounded-xl p-4 shadow-lg border border-slate-700" style={{ height: '400px' }}>
                <div className="flex justify-between items-center mb-2">
                    <h3 className="text-quantum-light text-lg font-semibold">Measurement Outcomes</h3>
                    <span className="text-xs text-slate-500">Total Shots: {chartData.reduce((a, b) => a + b.count, 0)}</span>
                </div>


                <div style={{ width: '100%', height: '300px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                            <XAxis dataKey="state" stroke="#94a3b8" />
                            <YAxis stroke="#94a3b8" />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #38bdf8' }}
                                cursor={{ fill: 'rgba(56, 189, 248, 0.1)' }}
                            />
                            <Bar dataKey="count" fill="#38bdf8" radius={[4, 4, 0, 0]}>
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.count > 100 ? '#c084fc' : '#38bdf8'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        );
    } catch (e) {
        console.error("Chart error:", e);
        return <div className="text-red-400">Error rendering chart</div>;
    }
};

export default Histogram;
