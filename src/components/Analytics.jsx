import React, { useMemo } from 'react';
import {
    PieChart, Pie, Cell, ResponsiveContainer,
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
    LineChart, Line
} from 'recharts';

const Analytics = ({ expenses = [] }) => {
    // 1. Month filter state specifically for the Pie Chart
    const [pieMonthFilter, setPieMonthFilter] = React.useState('all');

    // 2. Generate options for the month selector (based on existing expenses)
    const monthOptions = useMemo(() => {
        const options = [{ value: 'all', label: 'All Months' }];
        const monthsFound = new Set();

        expenses.forEach(e => {
            const key = e.date.substring(0, 7); // YYYY-MM
            if (!monthsFound.has(key)) {
                monthsFound.add(key);
                const [year, month] = key.split('-');
                const date = new Date(parseInt(year), parseInt(month) - 1);
                const label = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
                options.push({ value: key, label });
            }
        });

        // Sort months chronologically descending
        return [options[0], ...options.slice(1).sort((a, b) => b.value.localeCompare(a.value))];
    }, [expenses]);

    // 3. Filtered data for the Pie Chart
    const filteredPieExpenses = useMemo(() => {
        if (pieMonthFilter === 'all') return expenses;
        return expenses.filter(e => e.date.startsWith(pieMonthFilter));
    }, [expenses, pieMonthFilter]);

    // 4. Derived State for All Charts
    const {
        categoryData,
        monthlyTrendData,
        weeklyPatternData,
        insights
    } = useMemo(() => {
        if (!expenses.length) {
            return {
                categoryData: [],
                monthlyTrendData: [],
                weeklyPatternData: [],
                insights: {
                    highestCategory: { name: 'N/A', value: 0 },
                    busiestMonth: { name: 'N/A', value: 0 },
                    avgMonthly: 0,
                    yearTotal: 0
                }
            };
        }

        // --- SECTION 1: Category Data (Calculated from filtered expenses) ---
        const catMap = {};
        let filteredTotal = 0;
        filteredPieExpenses.forEach(e => {
            catMap[e.category] = (catMap[e.category] || 0) + e.amount;
            filteredTotal += e.amount;
        });

        const generatedCategoryData = Object.keys(catMap).map((k, i) => {
            const rawValue = catMap[k];
            const percentage = filteredTotal > 0 ? ((rawValue / filteredTotal) * 100).toFixed(1) : 0;
            return {
                name: `${k} – ${percentage}%`,
                originalName: k,
                value: rawValue,
                color: ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4'][i % 7]
            };
        });

        // Find highest category (from all expenses for the insight card)
        const allCatMap = {};
        expenses.forEach(e => {
            allCatMap[e.category] = (allCatMap[e.category] || 0) + e.amount;
        });
        let highestCat = { name: 'N/A', value: 0 };
        Object.keys(allCatMap).forEach(k => {
            if (allCatMap[k] > highestCat.value) highestCat = { name: k, value: allCatMap[k] };
        });

        // --- SECTION 2: Monthly Trend (Remains unaffected by pie filter) ---
        const monthMap = {};
        const currentYearString = new Date().getFullYear().toString();
        let yearTotal = 0;

        expenses.forEach(e => {
            const key = e.date.substring(0, 7); // YYYY-MM
            const amount = e.amount;
            monthMap[key] = (monthMap[key] || 0) + amount;

            if (e.date.startsWith(currentYearString)) {
                yearTotal += amount;
            }
        });

        const sortedMonths = Object.keys(monthMap).sort();
        const generatedMonthlyData = sortedMonths.map(key => {
            const [year, month] = key.split('-');
            const date = new Date(parseInt(year), parseInt(month) - 1);
            return {
                month: date.toLocaleString('default', { month: 'short' }),
                spend: monthMap[key]
            };
        });

        // Most expensive month
        let busiestMonth = { name: 'N/A', value: 0 };
        sortedMonths.forEach(key => {
            const [year, month] = key.split('-');
            const d = new Date(parseInt(year), parseInt(month) - 1);
            const name = d.toLocaleString('default', { month: 'long' });
            const val = monthMap[key];
            if (val > busiestMonth.value) busiestMonth = { name, value: val };
        });

        const avgMonthly = generatedMonthlyData.length > 0
            ? Object.values(monthMap).reduce((a, b) => a + b, 0) / generatedMonthlyData.length
            : 0;

        // --- SECTION 3: Weekly Patterns (Remains unaffected) ---
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const dayMap = new Array(7).fill(0);
        expenses.forEach(e => {
            const [y, m, d] = e.date.split('-').map(Number);
            const localDate = new Date(y, m - 1, d);
            const dayIndex = localDate.getDay(); // 0 is Sunday
            dayMap[dayIndex] += e.amount;
        });

        // Reorder to start with Mon as per UI usually (Mon-Sun)
        // But dummy data had Mon first.
        const rotatedDays = [...days.slice(1), days[0]]; // Mon, Tue, ... Sun
        const rotatedValues = [...dayMap.slice(1), dayMap[0]];

        const generatedWeeklyData = rotatedDays.map((d, i) => ({
            day: d,
            amount: rotatedValues[i]
        }));

        return {
            categoryData: generatedCategoryData,
            monthlyTrendData: generatedMonthlyData,
            weeklyPatternData: generatedWeeklyData,
            insights: {
                highestCategory: highestCat,
                busiestMonth,
                avgMonthly,
                yearTotal
            }
        };
    }, [expenses, filteredPieExpenses]);

    // Formatting currency
    const formatCurrency = (val) => '$' + val.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

    return (
        <div className="analytics-content">
            {/* Header */}
            <div className="flex justify-between items-center" style={{ marginBottom: '2rem' }}>
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Analytics</h2>
                    <p className="text-gray-500">Insights into your spending patterns</p>
                </div>
                <div className="date-range-selector">
                    <select className="select-input" disabled>
                        <option>Global: All Time</option>
                    </select>
                </div>
            </div>

            {/* Section 1: Key Insights - Summary Cards */}
            <div className="insights-grid" style={{ marginBottom: '2rem' }}>
                <div className="card insight-card">
                    <h4 className="text-gray-500 text-sm mb-1">Highest Spending</h4>
                    <div className="text-2xl font-bold" style={{ color: '#4F46E5' }}>{insights.highestCategory.name}</div>
                    <div className="text-xs text-gray-400 mt-1">{formatCurrency(insights.highestCategory.value)} total</div>
                </div>
                <div className="card insight-card">
                    <h4 className="text-gray-500 text-sm mb-1">Most Expensive Month</h4>
                    <div className="text-2xl font-bold" style={{ color: '#10B981' }}>{insights.busiestMonth.name}</div>
                    <div className="text-xs text-gray-400 mt-1">{formatCurrency(insights.busiestMonth.value)} spent</div>
                </div>
                <div className="card insight-card">
                    <h4 className="text-gray-500 text-sm mb-1">Avg. Monthly Spend</h4>
                    <div className="text-2xl font-bold" style={{ color: '#F59E0B' }}>{formatCurrency(insights.avgMonthly)}</div>
                    <div className="text-xs text-gray-400 mt-1">based on usage</div>
                </div>
                <div className="card insight-card">
                    <h4 className="text-gray-500 text-sm mb-1">Total Yearly Spend</h4>
                    <div className="text-2xl font-bold" style={{ color: '#EF4444' }}>{formatCurrency(insights.yearTotal)}</div>
                    <div className="text-xs text-gray-400 mt-1">This Year</div>
                </div>
            </div>

            <div className="charts-grid">
                {/* Section 2: Spending Breakdown - Pie Chart */}
                <div className="card chart-card">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold">Spending Breakdown</h3>
                        <select
                            className="select-input text-xs"
                            style={{ padding: '0.25rem 0.5rem' }}
                            value={pieMonthFilter}
                            onChange={(e) => setPieMonthFilter(e.target.value)}
                        >
                            {monthOptions.map(opt => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                    </div>

                    <div className="h-64 relative">
                        {categoryData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={categoryData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {categoryData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
                                    <Legend iconType="circle" />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-center">
                                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem', opacity: 0.3 }}>📊</div>
                                <h4 className="text-gray-800 font-bold">No expense data for this month</h4>
                                <p className="text-gray-500 text-xs mt-1">Try selecting another month to see the breakdown.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Section 3: Monthly Trend - Line Chart */}
                <div className="card chart-card">
                    <h3 className="text-lg font-bold mb-4">Monthly Trends</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={monthlyTrendData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                <XAxis dataKey="month" axisLine={false} tickLine={false} interval={0} tick={{ fontSize: 12 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                                    formatter={(value) => [`$${value.toFixed(2)}`, 'Spend']}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="spend"
                                    stroke="#4F46E5"
                                    strokeWidth={3}
                                    dot={{ r: 4, fill: '#4F46E5' }}
                                    activeDot={{ r: 6, fill: '#4F46E5', stroke: '#fff', strokeWidth: 2 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Section 4: Weekly Spending Patterns - Bar Chart */}
                <div className="card chart-card full-width">
                    <h3 className="text-lg font-bold mb-4">Weekly Spending Pattern</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={weeklyPatternData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                <Tooltip
                                    cursor={{ fill: '#f3f4f6', opacity: 0.4 }}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                                    formatter={(value) => [`$${value.toFixed(2)}`, 'Spent']}
                                />
                                <Bar dataKey="amount" name="Amount" fill="#10B981" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <style>{`
                .select-input {
                    padding: 0.5rem 1rem;
                    border: 1px solid var(--border-light);
                    border-radius: var(--radius-md);
                    background-color: white;
                    color: var(--text-main);
                    cursor: pointer;
                }

                /* Spacing Control */
                .insights-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                    gap: 2rem; /* Consistent spacing */
                }

                .insight-card {
                    padding: 1.5rem;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                }

                .charts-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
                    gap: 2rem; /* Consistent spacing matching vertical gap */
                }

                .chart-card {
                    padding: 1.5rem;
                    min-height: 350px;
                }

                .h-64 { height: 16rem; }

                .full-width {
                    grid-column: 1 / -1;
                }

                @media (max-width: 768px) {
                    .charts-grid {
                        grid-template-columns: 1fr;
                    }
                    .full-width {
                        grid-column: auto;
                    }
                }
            `}</style>
        </div>
    );
};

export default Analytics;
