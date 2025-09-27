-- ADL Robotics Budget Dashboard Database Schema
-- Run this SQL in your Supabase SQL Editor

-- Enable Row Level Security (RLS) for better security
-- For single user, we'll keep it simple but secure

-- Budget scenarios table
CREATE TABLE IF NOT EXISTS budget_scenarios (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  currency VARCHAR(3) DEFAULT 'INR' CHECK (currency IN ('INR', 'USD')),
  total_amount DECIMAL(10,2) NOT NULL,
  months INTEGER DEFAULT 12 CHECK (months >= 6 AND months <= 24),
  budget_data JSONB NOT NULL, -- Store the entire budget breakdown
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Budget categories table (for structured category data)
CREATE TABLE IF NOT EXISTS budget_categories (
  id SERIAL PRIMARY KEY,
  scenario_id INTEGER REFERENCES budget_scenarios(id) ON DELETE CASCADE,
  category_name VARCHAR(255) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Individual expense items within categories
CREATE TABLE IF NOT EXISTS expense_items (
  id SERIAL PRIMARY KEY,
  category_id INTEGER REFERENCES budget_categories(id) ON DELETE CASCADE,
  scenario_id INTEGER REFERENCES budget_scenarios(id) ON DELETE CASCADE,
  item_name VARCHAR(255) NOT NULL,
  description TEXT,
  amount DECIMAL(10,2) NOT NULL,
  quantity INTEGER DEFAULT 1,
  unit_cost DECIMAL(10,2),
  subcategory VARCHAR(255),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_budget_scenarios_updated_at ON budget_scenarios(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_budget_categories_scenario_id ON budget_categories(scenario_id);
CREATE INDEX IF NOT EXISTS idx_expense_items_category_id ON expense_items(category_id);
CREATE INDEX IF NOT EXISTS idx_expense_items_scenario_id ON expense_items(scenario_id);
CREATE INDEX IF NOT EXISTS idx_expense_items_is_active ON expense_items(is_active);

-- Enable Row Level Security
ALTER TABLE budget_scenarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_items ENABLE ROW LEVEL SECURITY;

-- Create policies for single user access (allow all operations for now)
-- In production, you might want to add authentication
CREATE POLICY "Allow all operations on budget_scenarios" ON budget_scenarios
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on budget_categories" ON budget_categories
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on expense_items" ON expense_items
  FOR ALL USING (true) WITH CHECK (true);

-- Insert sample data (ADL Robotics default budget)
INSERT INTO budget_scenarios (name, currency, total_amount, months, budget_data) VALUES (
  'ADL Robotics - Default Budget',
  'INR',
  4.20,
  12,
  '{
    "Team & Salaries": 1.525,
    "Fabrication Lab": 0.55,
    "Prototype Hardware": 0.70,
    "AI Training & Data Ops": 0.40,
    "Cloud & Fleet Ops": 0.225,
    "Legal & Compliance": 0.225,
    "Pilot Deployment": 0.325,
    "Contingency": 0.225
  }'::jsonb
) ON CONFLICT DO NOTHING;

-- Function to automatically update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_budget_scenarios_updated_at 
  BEFORE UPDATE ON budget_scenarios 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create a view for easy budget analysis
CREATE OR REPLACE VIEW budget_analysis AS
SELECT 
  bs.id,
  bs.name,
  bs.currency,
  bs.total_amount,
  bs.months,
  bs.total_amount / bs.months as avg_monthly_burn,
  jsonb_object_keys(bs.budget_data) as category,
  (bs.budget_data ->> jsonb_object_keys(bs.budget_data))::decimal as category_amount,
  bs.created_at,
  bs.updated_at
FROM budget_scenarios bs;

-- Comments for documentation
COMMENT ON TABLE budget_scenarios IS 'Main table storing budget scenarios for ADL Robotics';
COMMENT ON TABLE budget_categories IS 'Detailed breakdown of budget categories (optional structured approach)';
COMMENT ON COLUMN budget_scenarios.budget_data IS 'JSONB field storing the complete budget breakdown as key-value pairs';
COMMENT ON COLUMN budget_scenarios.currency IS 'Currency code: INR for Indian Rupees, USD for US Dollars';
COMMENT ON COLUMN budget_scenarios.total_amount IS 'Total budget amount in the specified currency (Crores for INR, Millions for USD)';
