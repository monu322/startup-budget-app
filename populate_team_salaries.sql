-- Team & Salaries Expense Items for ADL Robotics Budget
-- Scenario ID: 1
-- Run this script in your Supabase SQL Editor

-- Engineering & Development items
INSERT INTO expense_items (scenario_id, item_name, amount, quantity, subcategory, description, unit_cost) VALUES
(1, 'Mechanical/CAD Designers', 18, 2, 'Engineering & Development', '2 × ₹9L → ₹18L', 9),
(1, 'Fabrication Engineers', 17, 2, 'Engineering & Development', '2 × ₹8.5L → ₹17L', 8.5),
(1, 'Embedded Systems Engineer', 13, 1, 'Engineering & Development', '1 × ₹13L → ₹13L', 13),
(1, 'AI/Robotics Engineers', 32, 2, 'Engineering & Development', '2 × ₹16L → ₹32L', 16),
(1, 'Cloud/Software Developers', 28, 2, 'Engineering & Development', '2 × ₹14L → ₹28L', 14),
(1, 'Testing & Validation Engineer', 9, 1, 'Engineering & Development', '1 × ₹9L → ₹9L', 9);

-- Operations & Support items
INSERT INTO expense_items (scenario_id, item_name, amount, quantity, subcategory, description, unit_cost) VALUES
(1, 'Project/Ops Manager', 12, 1, 'Operations & Support', '1 × ₹12L → ₹12L', 12),
(1, 'Admin/Finance Officer', 6, 1, 'Operations & Support', '1 × ₹6L → ₹6L', 6);

-- Verification queries to check totals
SELECT 
    subcategory,
    COUNT(*) as item_count,
    SUM(amount) as total_amount_lakhs,
    ROUND(SUM(amount) / 100, 2) as total_amount_crores
FROM expense_items 
WHERE scenario_id = 1 AND subcategory IN ('Engineering & Development', 'Operations & Support')
GROUP BY subcategory
ORDER BY subcategory;

-- Overall total for Team & Salaries category
SELECT 
    'Team & Salaries Total' as category,
    COUNT(*) as total_items,
    SUM(amount) as total_amount_lakhs,
    ROUND(SUM(amount) / 100, 2) as total_amount_crores
FROM expense_items 
WHERE scenario_id = 1 AND subcategory IN ('Engineering & Development', 'Operations & Support');

-- Expected Results:
-- Engineering & Development: 6 items totaling ₹117L (₹1.17 Cr)
-- Operations & Support: 2 items totaling ₹18L (₹0.18 Cr)
-- Total Team & Salaries: 8 items totaling ₹135L (₹1.35 Cr)
