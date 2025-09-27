'use client';

import { useState, useEffect } from 'react';
import { Pie, Bar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import { budgetService, BudgetScenario, expenseService, ExpenseItem } from '../../lib/supabase';
import ExpenseManager from '../components/ExpenseManager';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

// Budget data (INR crores) - Updated with detailed breakdown
const budgetCr = {
  "Team & Salaries": 1.525, // Average of 1.45-1.60 Cr
  "Fabrication Lab": 0.55,  // Average of 50-60L
  "Prototype Hardware": 0.70, // Average of 65-75L
  "AI Training & Data Ops": 0.40, // Average of 35-45L
  "Cloud & Fleet Ops": 0.225, // Average of 20-25L
  "Legal & Compliance": 0.225, // Average of 20-25L
  "Pilot Deployment": 0.325, // Average of 30-35L
  "Contingency": 0.225, // Average of 20-25L
};

// Detailed expense breakdown
const expenseBreakdown = {
  "Team & Salaries": {
    total: "₹1.45–1.60 Cr",
    description: "12 months, India-based",
    items: {
      "Engineering & Development": [
        "Mechanical/CAD Designers (2 × ₹9L) → ₹18L",
        "Fabrication Engineers (2 × ₹8.5L) → ₹17L", 
        "Embedded Systems Engineer (1 × ₹13L) → ₹13L",
        "AI/Robotics Engineers (2 × ₹16L) → ₹32L",
        "Cloud/Software Developers (2 × ₹14L) → ₹28L",
        "Testing & Validation Engineer (1 × ₹9L) → ₹9L"
      ],
      "Operations & Support": [
        "Project/Ops Manager (1 × ₹12L) → ₹12L",
        "Admin/Finance Officer (1 × ₹6L) → ₹6L"
      ]
    },
    note: "Total Salaries: ~₹135–145L + 10% benefits/contingency = ₹1.45–1.60 Cr"
  },
  "Fabrication Lab": {
    total: "₹50–60L",
    description: "Complete lab setup",
    items: {
      "Core Equipment": [
        "CNC desktop mill (3–4 axis) → ₹16L",
        "Industrial 3D Printer (FDM + resin) → ₹10L",
        "Metalworking & welding tools → ₹8L",
        "Electronics workstation (oscilloscope, soldering, PSU, DMM) → ₹6L"
      ],
      "Setup & Safety": [
        "Fixtures, benches, ventilation, ESD mats → ₹6L",
        "Safety gear (PPE, extinguishers, shields) → ₹4L",
        "Initial raw materials (aluminium, steel, polymers) → ₹10L"
      ]
    }
  },
  "Prototype Hardware": {
    total: "₹65–75L",
    description: "Complete robot components",
    items: {
      "Base Unit": [
        "Omnidirectional wheels + motors → ₹6L",
        "Battery pack (removable drawer design) → ₹5L",
        "Power electronics + cooling → ₹4L"
      ],
      "Torso & Shoulder": [
        "Structural links → ₹3L",
        "Harmonic drives (smooth motion) → ₹7L",
        "Sensors + encoders → ₹2L"
      ],
      "Arms & Wrist": [
        "Worm drive actuators (high torque) → ₹8L",
        "Parallel manipulator wrist (360°) → ₹7L",
        "Load sensors & wiring → ₹3L"
      ],
      "Hands": [
        "Proprietary finger actuation + tactile sensors → ₹10L",
        "Materials & assembly → ₹4L"
      ],
      "Head": [
        "Stereo cameras (depth + RGB) → ₹4L",
        "LiDAR unit → ₹5L",
        "Microphones + speaker + LED expression screen → ₹5L"
      ],
      "Compute Unit": [
        "NVIDIA IGX/Jetson Orin + safety MCU → ₹8L",
        "Onboard storage + networking → ₹4L"
      ]
    }
  },
  "AI Training & Data Ops": {
    total: "₹35–45L",
    description: "AI development and training",
    items: {
      "Compute": [
        "GPU workstation (RTX 4090, 128GB RAM) → ₹6L",
        "Cloud GPUs (1,000–1,200 hrs on A100/A10) → ₹12–14L",
        "Data storage (10–15TB) → ₹3L"
      ],
      "Data Generation": [
        "Synthetic data pipeline (simulation randomization scripts) → ₹3L",
        "Real-world capture rigs (cameras, mics, calibration tools) → ₹3L",
        "External annotation (150–200 hrs) → ₹3–4L"
      ],
      "Tele-op / LfD": [
        "VR rig + haptic controllers → ₹1.5L",
        "Human operator sessions (400 hrs × ₹1,200/hr) → ₹5L"
      ],
      "Evaluation": [
        "Test rigs (mock fryer, dish racks, force sensors) → ₹2.5L"
      ]
    }
  },
  "Cloud & Fleet Ops": {
    total: "₹20–25L",
    description: "Backend infrastructure",
    items: {
      "Infrastructure": [
        "Fleet telemetry & health monitoring → ₹7L",
        "OTA update system (secure rollback, CI/CD) → ₹6L",
        "Web portal & dashboard → ₹6L",
        "Cybersecurity (pentest, encryption modules) → ₹5L"
      ]
    }
  },
  "Legal & Compliance": {
    total: "₹20–25L",
    description: "Legal and certification costs",
    items: {
      "Certifications": [
        "UL/NSF/CE pre-compliance tests → ₹10L",
        "Corporate filings, SAFE agreements, IP filing → ₹7L",
        "Pilot agreements & indemnity contracts → ₹4–5L"
      ]
    }
  },
  "Pilot Deployment": {
    total: "₹30–35L",
    description: "Restaurant deployment costs",
    items: {
      "Deployment": [
        "Restaurant retrofit (electrical + fryer adapters) → ₹10–12L",
        "Operator training & support staff (3 months) → ₹8–9L",
        "Spare parts & consumables → ₹8–9L",
        "Logistics & travel → ₹3–5L"
      ]
    }
  },
  "Contingency": {
    total: "₹20–25L",
    description: "Risk mitigation",
    items: {
      "Buffer": [
        "~7–8% of total; covers overruns, delays, missed imports"
      ]
    }
  }
};

// Currency conversion constants
const USD_TO_INR = 83;
const INR_CR_TO_USD_M = 1 / (USD_TO_INR / 10);

// Color palette
const palette = [
  "#7aa2ff",
  "#6ee7b7", 
  "#fbbf24",
  "#f87171",
  "#c084fc",
  "#60a5fa",
  "#34d399",
  "#f59e0b",
  "#ef4444",
  "#a78bfa",
];

export default function Dashboard() {
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [raiseAmount, setRaiseAmount] = useState(3.70);
  const [months, setMonths] = useState(12);
  const [baseRaiseValueINR, setBaseRaiseValueINR] = useState(3.70);
  const [currentScenarioId, setCurrentScenarioId] = useState<number | null>(null);
  const [savedScenarios, setSavedScenarios] = useState<BudgetScenario[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [managingCategory, setManagingCategory] = useState<string | null>(null);
  const [dynamicBudgetCr, setDynamicBudgetCr] = useState(budgetCr);
  const [expenseItems, setExpenseItems] = useState<Record<string, ExpenseItem[]>>({});
  const [dynamicExpenseBreakdown, setDynamicExpenseBreakdown] = useState(expenseBreakdown);

  // Load saved scenarios on component mount
  useEffect(() => {
    loadSavedScenarios();
  }, []);

  // Load expense items when scenario changes
  useEffect(() => {
    if (currentScenarioId) {
      loadExpenseItems();
    }
  }, [currentScenarioId]);

  const loadExpenseItems = async () => {
    if (!currentScenarioId) return;
    
    try {
      const grouped = await expenseService.getExpenseItemsGrouped(currentScenarioId);
      setExpenseItems(grouped);
      
      // Update dynamic expense breakdown with actual items
      const updatedBreakdown = { ...expenseBreakdown } as any;
      
      Object.keys(updatedBreakdown).forEach(category => {
        const categoryData = updatedBreakdown[category];
        if (!categoryData) return;
        
        const categoryItems: Record<string, string[]> = {};
        
        Object.keys(categoryData.items).forEach(subcategory => {
          const items = grouped[subcategory] || [];
          if (items.length > 0) {
            // Replace placeholder text with actual expense items
            categoryItems[subcategory] = items.map(item => {
              const quantityText = item.quantity && item.quantity > 1 ? ` (${item.quantity}x)` : '';
              const descriptionText = item.description ? ` - ${item.description}` : '';
              return `${item.item_name}${quantityText} → ₹${item.amount}L${descriptionText}`;
            });
          } else {
            // Keep original placeholder if no items exist
            categoryItems[subcategory] = categoryData.items[subcategory];
          }
        });
        
        categoryData.items = categoryItems;
        
        // Update total based on actual items
        const categoryTotal = Object.keys(categoryData.items)
          .reduce((total, subcategory) => {
            const items = grouped[subcategory] || [];
            return total + items.reduce((sum, item) => sum + Number(item.amount), 0);
          }, 0);
        
        if (categoryTotal > 0) {
          categoryData.total = `₹${(categoryTotal / 100).toFixed(2)} Cr (₹${categoryTotal}L)`;
        }
      });
      
      setDynamicExpenseBreakdown(updatedBreakdown);
      
    } catch (error) {
      console.error('Error loading expense items:', error);
    }
  };

  const loadSavedScenarios = async () => {
    try {
      const scenarios = await budgetService.getBudgetScenarios();
      setSavedScenarios(scenarios);
      
      // Load the latest scenario if available
      if (scenarios.length > 0) {
        const latest = scenarios[0];
        setCurrentScenarioId(latest.id!);
        setCurrency(latest.currency);
        setBaseRaiseValueINR(latest.total_amount);
        setMonths(latest.months);
        
        if (latest.currency === 'USD') {
          setRaiseAmount(parseFloat((latest.total_amount * INR_CR_TO_USD_M).toFixed(2)));
        } else {
          setRaiseAmount(latest.total_amount);
        }
      }
    } catch (error) {
      console.error('Error loading scenarios:', error);
    }
  };

  const saveBudgetScenario = async () => {
    setIsLoading(true);
    setSaveStatus('saving');
    
    try {
      const scenarioData = {
        name: `ADL Budget - ${new Date().toLocaleDateString()}`,
        currency,
        total_amount: baseRaiseValueINR,
        months,
        budget_data: budgetCr
      };

      if (currentScenarioId) {
        // Update existing scenario
        await budgetService.updateBudgetScenario(currentScenarioId, scenarioData);
      } else {
        // Create new scenario
        const newScenario = await budgetService.saveBudgetScenario(scenarioData);
        setCurrentScenarioId(newScenario.id!);
      }
      
      setSaveStatus('saved');
      await loadSavedScenarios();
      
      // Reset status after 2 seconds
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (error) {
      console.error('Error saving scenario:', error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } finally {
      setIsLoading(false);
    }
  };

  const loadBudgetScenario = async (scenarioId: number) => {
    try {
      const scenario = await budgetService.getBudgetScenario(scenarioId);
      setCurrentScenarioId(scenario.id!);
      setCurrency(scenario.currency);
      setBaseRaiseValueINR(scenario.total_amount);
      setMonths(scenario.months);
      
      if (scenario.currency === 'USD') {
        setRaiseAmount(parseFloat((scenario.total_amount * INR_CR_TO_USD_M).toFixed(2)));
      } else {
        setRaiseAmount(scenario.total_amount);
      }
    } catch (error) {
      console.error('Error loading scenario:', error);
    }
  };

  const createNewScenario = () => {
    setCurrentScenarioId(null);
    setCurrency('INR');
    setBaseRaiseValueINR(3.70);
    setRaiseAmount(3.70);
    setMonths(12);
  };

  // Format currency helper
  const formatCurrency = (value: number, curr: string) => {
    if (curr === 'USD') {
      const usdValue = value * INR_CR_TO_USD_M;
      return `$${usdValue.toFixed(2)} M`;
    }
    return `₹${value.toFixed(2)} Cr`;
  };

  // Calculate monthly plan
  const calculateMonthlyPlan = (totalMonths: number) => {
    const zero = Array.from({ length: totalMonths }, () => 0);
    const spreadEven = (total: number) =>
      Array.from({ length: totalMonths }, () => total / totalMonths);

    const place = (total: number, startIdx: number, endIdx: number) => {
      const arr = zero.slice();
      const span = endIdx - startIdx + 1;
      for (let i = startIdx; i <= endIdx; i++) arr[i] = total / span;
      return arr;
    };

    return {
      "Team & Salaries": spreadEven(budgetCr["Team & Salaries"]),
      "Fabrication Lab": place(budgetCr["Fabrication Lab"], 0, 3),
      "Prototype Hardware": place(budgetCr["Prototype Hardware"], 2, 7),
      "AI Training & Data Ops": place(budgetCr["AI Training & Data Ops"], 3, 10),
      "Cloud & Fleet Ops": place(budgetCr["Cloud & Fleet Ops"], 4, 11),
      "Legal & Compliance": place(budgetCr["Legal & Compliance"], 0, 5),
      "Pilot Deployment": place(budgetCr["Pilot Deployment"], 8, 11),
      "Contingency": spreadEven(budgetCr["Contingency"]),
    };
  };

  // Handle currency change
  const handleCurrencyChange = (newCurrency: 'INR' | 'USD') => {
    setCurrency(newCurrency);
    if (newCurrency === 'USD') {
      const usdValue = baseRaiseValueINR * INR_CR_TO_USD_M;
      setRaiseAmount(parseFloat(usdValue.toFixed(2)));
    } else {
      setRaiseAmount(parseFloat(baseRaiseValueINR.toFixed(2)));
    }
  };

  // Handle raise amount change
  const handleRaiseChange = (value: number) => {
    setRaiseAmount(value);
    if (currency === 'USD') {
      setBaseRaiseValueINR(value / INR_CR_TO_USD_M);
    } else {
      setBaseRaiseValueINR(value);
    }
  };

  // Calculate metrics
  const monthlyPlan = calculateMonthlyPlan(months);
  const totalBudgetCr = Object.values(budgetCr).reduce((a, b) => a + b, 0);
  const operCr = totalBudgetCr - (budgetCr["Contingency"] || 0);
  
  const monthlyTotals = Array.from({ length: months }, (_, i) =>
    Object.values(monthlyPlan).reduce((acc, arr) => acc + (arr[i] || 0), 0)
  );
  const avgBurnCr = monthlyTotals.reduce((a, b) => a + b, 0) / months;
  const runwayMonths = Math.max(0, Math.round(baseRaiseValueINR / avgBurnCr));

  // Chart data
  const pieData = {
    labels: Object.keys(budgetCr),
    datasets: [{
      data: Object.values(budgetCr),
      backgroundColor: palette.slice(0, Object.keys(budgetCr).length),
    }]
  };

  const barData = {
    labels: Array.from({ length: months }, (_, i) => `M${i + 1}`),
    datasets: Object.keys(budgetCr).map((key, idx) => ({
      label: key,
      data: monthlyPlan[key as keyof typeof monthlyPlan],
      backgroundColor: palette[idx % palette.length],
      stack: 'burn',
    }))
  };

  const cash = [];
  let bal = baseRaiseValueINR;
  for (let i = 0; i < months; i++) {
    cash.push(bal);
    bal -= monthlyTotals[i] || 0;
  }
  cash.push(bal);

  const lineData = {
    labels: [...Array.from({ length: months }, (_, i) => `M${i + 1}`), `M${months + 1}`],
    datasets: [{
      label: currency === 'USD' ? 'Cash Balance ($ M)' : 'Cash Balance (₹ Cr)',
      data: cash,
      fill: false,
      borderColor: '#6aa6ff',
      tension: 0.25,
      pointRadius: 3,
      pointBackgroundColor: '#6aa6ff',
    }]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { 
        labels: { color: '#cdd7ef' } 
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const value = context.parsed.y || context.parsed;
            return `${context.label}: ${formatCurrency(value, currency)}`;
          }
        }
      }
    },
    scales: {
      x: { 
        ticks: { color: '#cdd7ef' }, 
        grid: { color: '#1f2633' } 
      },
      y: { 
        ticks: { 
          color: '#cdd7ef',
          callback: (value: any) => formatCurrency(Number(value), currency)
        }, 
        grid: { color: '#1f2633' } 
      },
    },
  };

  return (
    <div className="min-h-screen bg-[#0b0d12] text-[#eaf0ff] font-sans">
      <div className="max-w-6xl mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold mb-2">ADL Robotics — Prototype Budget & Runway</h1>
        <p className="text-[#9db0d6] mb-6">
          Budget plan to build ADL DutyBot prototype, train AI, and deploy a live
          QSR pilot. All values in {currency === 'INR' ? 'crores (₹ Cr)' : 'millions ($ M)'} unless noted. 
          Figures reflect India-based salaries & costs.
        </p>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-[#121721] border border-[#1f2633] rounded-2xl p-4">
            <div className="text-[#9db0d6] text-sm">Planned Raise</div>
            <div className="text-2xl font-bold">{formatCurrency(baseRaiseValueINR, currency)}</div>
            <div className="text-xs text-[#9db0d6] bg-[#28344a] border border-[#28344a] rounded-full px-2 py-1 inline-block mt-2">
              12-month plan
            </div>
          </div>
          
          <div className="bg-[#121721] border border-[#1f2633] rounded-2xl p-4">
            <div className="text-[#9db0d6] text-sm">Operating Budget (excl. contingency)</div>
            <div className="text-2xl font-bold">{formatCurrency(operCr, currency)}</div>
            <div className="text-xs text-[#9db0d6] bg-[#28344a] border border-[#28344a] rounded-full px-2 py-1 inline-block mt-2">
              Contingency {formatCurrency(budgetCr.Contingency, currency)}
            </div>
          </div>
          
          <div className="bg-[#121721] border border-[#1f2633] rounded-2xl p-4">
            <div className="text-[#9db0d6] text-sm">Avg. Monthly Burn</div>
            <div className="text-2xl font-bold">{formatCurrency(avgBurnCr, currency)}</div>
            <div className="text-xs text-[#9db0d6] bg-[#28344a] border border-[#28344a] rounded-full px-2 py-1 inline-block mt-2">
              ≈ ₹{(avgBurnCr * 100).toFixed(1)} Lakh
            </div>
          </div>
          
          <div className="bg-[#121721] border border-[#1f2633] rounded-2xl p-4">
            <div className="text-[#9db0d6] text-sm">Runway</div>
            <div className="text-2xl font-bold">{runwayMonths} mo</div>
            <div className="text-xs text-[#9db0d6] bg-[#28344a] border border-[#28344a] rounded-full px-2 py-1 inline-block mt-2">
              Adjustable below
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-[#121721] border border-[#1f2633] rounded-2xl p-4 mb-6">
          <div className="flex flex-wrap gap-3 mb-3">
            <div>
              <label className="block text-xs text-[#9db0d6] mb-1">Currency</label>
              <select 
                value={currency}
                onChange={(e) => handleCurrencyChange(e.target.value as 'INR' | 'USD')}
                className="bg-[#0e1420] border border-[#253049] text-[#eaf0ff] px-2 py-1 rounded-lg w-32"
              >
                <option value="INR">INR (₹ Cr)</option>
                <option value="USD">USD ($ M)</option>
              </select>
            </div>
            
            <div>
              <label className="block text-xs text-[#9db0d6] mb-1">Raise</label>
              <input
                type="number"
                value={raiseAmount}
                onChange={(e) => handleRaiseChange(parseFloat(e.target.value) || 0)}
                step={currency === 'USD' ? "0.01" : "0.05"}
                min="0.5"
                className="bg-[#0e1420] border border-[#253049] text-[#eaf0ff] px-2 py-1 rounded-lg w-32"
              />
            </div>
            
            <div>
              <label className="block text-xs text-[#9db0d6] mb-1">Months</label>
              <input
                type="number"
                value={months}
                onChange={(e) => setMonths(parseInt(e.target.value) || 12)}
                step="1"
                min="6"
                max="24"
                className="bg-[#0e1420] border border-[#253049] text-[#eaf0ff] px-2 py-1 rounded-lg w-32"
              />
            </div>
          </div>
          
          {/* Database Controls */}
          <div className="flex flex-wrap gap-3 mb-3 pt-3 border-t border-[#1f2633]">
            <button
              onClick={saveBudgetScenario}
              disabled={isLoading}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                saveStatus === 'saved' 
                  ? 'bg-green-600 text-white' 
                  : saveStatus === 'error'
                  ? 'bg-red-600 text-white'
                  : saveStatus === 'saving'
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#6aa6ff] text-white hover:bg-[#5a96ff]'
              }`}
            >
              {saveStatus === 'saving' ? 'Saving...' : 
               saveStatus === 'saved' ? '✓ Saved' : 
               saveStatus === 'error' ? '✗ Error' : 
               currentScenarioId ? 'Update' : 'Save'}
            </button>
            
            <button
              onClick={createNewScenario}
              className="px-3 py-1 rounded-lg text-xs font-medium bg-[#34d399] text-white hover:bg-[#2dd4aa] transition-colors"
            >
              New Scenario
            </button>
            
            {savedScenarios.length > 0 && (
              <div>
                <label className="block text-xs text-[#9db0d6] mb-1">Load Scenario</label>
                <select 
                  value={currentScenarioId || ''}
                  onChange={(e) => e.target.value && loadBudgetScenario(parseInt(e.target.value))}
                  className="bg-[#0e1420] border border-[#253049] text-[#eaf0ff] px-2 py-1 rounded-lg text-xs"
                >
                  <option value="">Select scenario...</option>
                  {savedScenarios.map((scenario) => (
                    <option key={scenario.id} value={scenario.id}>
                      {scenario.name} ({scenario.currency})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          
          <div className="text-xs text-[#9db0d6]">
            Tip: tweak raise/months to see the runway change. Save scenarios to preserve your configurations.
            {currentScenarioId && (
              <span className="text-[#6aa6ff]"> Currently editing: {savedScenarios.find(s => s.id === currentScenarioId)?.name}</span>
            )}
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          <div className="bg-[#121721] border border-[#1f2633] rounded-2xl p-4">
            <h3 className="text-lg font-semibold mb-4">Budget Allocation (Pie)</h3>
            <div className="h-80">
              <Pie data={pieData} options={{
                ...chartOptions,
                scales: undefined,
                plugins: {
                  ...chartOptions.plugins,
                  tooltip: {
                    callbacks: {
                      label: (context: any) => {
                        return `${context.label}: ${formatCurrency(context.parsed, currency)}`;
                      }
                    }
                  }
                }
              }} />
            </div>
          </div>
          
          <div className="bg-[#121721] border border-[#1f2633] rounded-2xl p-4">
            <h3 className="text-lg font-semibold mb-4">Monthly Spend by Category (Stacked)</h3>
            <div className="h-80">
              <Bar data={barData} options={{
                ...chartOptions,
                scales: {
                  x: {
                    stacked: true,
                    ticks: { color: '#cdd7ef' },
                    grid: { color: '#1f2633' },
                  },
                  y: {
                    stacked: true,
                    ticks: {
                      color: '#cdd7ef',
                      callback: (value: any) => formatCurrency(Number(value), currency)
                    },
                    grid: { color: '#1f2633' },
                  },
                },
              }} />
            </div>
          </div>
        </div>

        {/* Runway Chart */}
        <div className="bg-[#121721] border border-[#1f2633] rounded-2xl p-4 mb-6">
          <h3 className="text-lg font-semibold mb-4">Cash Runway (Balance Over Time)</h3>
          <div className="h-80">
            <Line data={lineData} options={chartOptions} />
          </div>
          <div className="text-xs text-[#9db0d6] mt-3">
            Assumes funds received up front; burn follows monthly spend profile.
            You can adjust the raise and months above.
          </div>
        </div>

        {/* Detailed Expense Breakdown */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-4">Detailed Expense Breakdown</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {Object.entries(dynamicExpenseBreakdown).map(([category, details], idx) => (
              <div key={category} className="bg-[#121721] border border-[#1f2633] rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center">
                    <div 
                      className="w-4 h-4 rounded-full mr-3"
                      style={{ backgroundColor: palette[idx % palette.length] }}
                    ></div>
                    <div>
                      <h3 className="text-lg font-semibold">{category}</h3>
                      <p className="text-sm text-[#9db0d6]">{details.description}</p>
                      <p className="text-sm font-medium text-[#6aa6ff]">{details.total}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setManagingCategory(managingCategory === category ? null : category)}
                    className="px-3 py-1 text-xs bg-[#6aa6ff] text-white rounded hover:bg-[#5a96ff] transition-colors"
                  >
                    {managingCategory === category ? 'Close' : 'Manage'}
                  </button>
                </div>
                
                <div className="space-y-3">
                  {Object.entries(details.items).map(([subcategory, items]) => (
                    <div key={subcategory}>
                      <h4 className="text-sm font-medium text-[#9db0d6] mb-2">{subcategory}</h4>
                      <ul className="space-y-1">
                        {items.map((item, itemIdx) => (
                          <li key={itemIdx} className="text-xs text-[#cdd7ef] pl-2 border-l border-[#1f2633]">
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  {'note' in details && details.note && (
                    <div className="mt-3 p-2 bg-[#0e1420] rounded-lg">
                      <p className="text-xs text-[#9db0d6] italic">{details.note}</p>
                    </div>
                  )}
                </div>

                {/* Expense Manager */}
                {managingCategory === category && (
                  <div className="mt-4 pt-4 border-t border-[#1f2633]">
                    <ExpenseManager
                      scenarioId={currentScenarioId}
                      categoryName={category}
                      subcategories={Object.keys(details.items)}
                      onTotalChange={(categoryName, newTotal) => {
                        setDynamicBudgetCr(prev => ({
                          ...prev,
                          [categoryName]: newTotal / 100 // Convert from Lakhs to Crores
                        }));
                      }}
                      currency={currency}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="bg-[#121721] border border-[#1f2633] rounded-2xl p-6 mb-6">
          <h3 className="text-xl font-bold mb-4">Budget Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-[#6aa6ff]">
                ₹{totalBudgetCr.toFixed(2)} Cr
              </div>
              <div className="text-sm text-[#9db0d6]">Total Budget</div>
              <div className="text-xs text-[#9db0d6]">
                (~${(totalBudgetCr * INR_CR_TO_USD_M).toFixed(0)}k USD)
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-[#34d399]">
                {runwayMonths} months
              </div>
              <div className="text-sm text-[#9db0d6]">Projected Runway</div>
              <div className="text-xs text-[#9db0d6]">
                At current burn rate
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-[#fbbf24]">
                ₹{(avgBurnCr * 100).toFixed(0)}L
              </div>
              <div className="text-sm text-[#9db0d6]">Monthly Burn</div>
              <div className="text-xs text-[#9db0d6]">
                Average across {months} months
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-xs text-[#9db0d6]">
          <p className="mb-2">
            <strong>Final Budget Range:</strong> ₹3.6–3.8 Cr (~$440–460k USD)
          </p>
          <p>
            Notes: 1 Cr = ₹10,000,000 | 1 L = ₹100,000. Plan includes India-based salaries and local
            fabrication costs; AI training leans on synthetic data, LfD, and cloud
            credits. Figures are estimates based on current market rates.
          </p>
        </div>
      </div>
    </div>
  );
}
