# ADL Budget Dashboard - Expense CRUD Functionality

This document explains the new expense management features that allow you to Create, Read, Update, and Delete individual expense items within each budget category.

## 🎯 Overview

The expense CRUD functionality transforms your budget dashboard from a static display into a dynamic expense management system. You can now:

- **Create** individual expense items within each category
- **Read** and view all expense items organized by subcategory
- **Update** existing expense items with new amounts, descriptions, etc.
- **Delete** expense items (soft delete - items are marked inactive)
- **Real-time totals** that automatically update category totals based on individual items

## 🏗️ Architecture

### Database Schema

The system uses three main tables:

1. **`budget_scenarios`** - Stores overall budget scenarios
2. **`budget_categories`** - Stores category-level information (optional)
3. **`expense_items`** - Stores individual expense items

```sql
-- Individual expense items within categories
CREATE TABLE expense_items (
  id SERIAL PRIMARY KEY,
  category_id INTEGER REFERENCES budget_categories(id),
  scenario_id INTEGER REFERENCES budget_scenarios(id),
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
```

### Components

1. **`ExpenseManager.tsx`** - Main component for managing expenses
2. **`lib/supabase.ts`** - Database service functions
3. **`src/app/page.tsx`** - Main dashboard with integrated expense management

## 🚀 How to Use

### 1. Save a Budget Scenario First

Before you can manage individual expenses, you need to save a budget scenario:

1. Adjust your budget parameters (currency, raise amount, months)
2. Click the **"Save"** button in the controls section
3. This creates a scenario in the database that expense items can be linked to

### 2. Access Expense Management

1. Scroll down to the **"Detailed Expense Breakdown"** section
2. Find the category you want to manage (e.g., "Team & Salaries")
3. Click the **"Manage"** button on the category card
4. The ExpenseManager component will appear below the category details

### 3. Add New Expense Items

1. In the expense manager, find the subcategory you want to add items to
2. Click **"+ Add Item"** button for that subcategory
3. Fill in the form fields:
   - **Item name** (required): e.g., "Senior Software Engineer"
   - **Amount** (required): e.g., 16 (for ₹16L)
   - **Quantity** (optional): e.g., 2 (for 2 engineers)
   - **Description** (optional): Additional details
4. Click **"Add"** to save the item

### 4. Edit Existing Items

1. Find the expense item you want to edit
2. Click the **"Edit"** button next to the item
3. The item will switch to edit mode with input fields
4. Make your changes
5. Click **"Save"** to confirm or **"Cancel"** to discard changes

### 5. Delete Items

1. Find the expense item you want to remove
2. Click the **"Delete"** button next to the item
3. The item will be soft-deleted (marked as inactive)
4. Deleted items won't appear in the list but remain in the database

## 💡 Features

### Real-time Calculations

- **Subcategory totals** are calculated automatically
- **Category totals** update in real-time as you add/edit/delete items
- **Dashboard charts** can be updated to reflect the new totals

### Data Validation

- Required fields are enforced (item name, amount)
- Numeric validation for amounts and quantities
- TypeScript ensures type safety throughout

### User Experience

- **Inline editing** - edit items directly in the list
- **Visual feedback** - loading states, save confirmations
- **Responsive design** - works on desktop and mobile
- **Intuitive interface** - clear buttons and form layouts

### Data Persistence

- All changes are saved to Supabase database
- **Soft deletes** preserve data history
- **Timestamps** track when items were created/updated
- **Scenario linking** keeps expenses organized by budget scenario

## 🔧 Technical Implementation

### Service Functions

The `expenseService` in `lib/supabase.ts` provides:

```typescript
// Create a new expense item
await expenseService.createExpenseItem({
  scenario_id: 1,
  item_name: "Senior Developer",
  amount: 16,
  subcategory: "Engineering & Development",
});

// Get all items for a scenario
const items = await expenseService.getExpenseItemsByScenario(1);

// Update an item
await expenseService.updateExpenseItem(itemId, {
  amount: 18,
  description: "Updated salary",
});

// Delete an item (soft delete)
await expenseService.deleteExpenseItem(itemId);
```

### Component Props

The `ExpenseManager` component accepts:

```typescript
interface ExpenseManagerProps {
  scenarioId: number | null; // Current budget scenario
  categoryName: string; // Category being managed
  subcategories: string[]; // List of subcategories
  onTotalChange: (category, total) => void; // Callback for total updates
  currency: "INR" | "USD"; // Display currency
}
```

### State Management

- **Local state** for form inputs and editing modes
- **Database state** synced via Supabase
- **Parent state** updated via callbacks for totals

## 🎨 UI/UX Design

### Visual Hierarchy

1. **Category level** - Main category cards with manage buttons
2. **Subcategory level** - Grouped expense items
3. **Item level** - Individual expense entries with actions

### Color Coding

- **Blue (#6aa6ff)** - Primary actions (Add, Manage)
- **Green (#34d399)** - Success states (Save, totals)
- **Red (#ef4444)** - Delete actions
- **Gray** - Secondary actions (Cancel)

### Responsive Layout

- **Desktop**: Multi-column forms and side-by-side layouts
- **Tablet**: Stacked forms with adequate spacing
- **Mobile**: Single-column layouts with touch-friendly buttons

## 🔒 Security & Data Integrity

### Row Level Security

- Supabase RLS policies control data access
- Currently configured for single-user access
- Can be extended for multi-user scenarios

### Data Validation

- **Client-side**: TypeScript types and form validation
- **Database-side**: SQL constraints and checks
- **API-level**: Supabase validation rules

### Soft Deletes

- Items are marked `is_active = false` instead of hard deletion
- Preserves data history and referential integrity
- Can be restored if needed

## 🚀 Future Enhancements

### Planned Features

1. **Bulk operations** - Import/export expense lists
2. **Templates** - Save common expense structures
3. **Categories management** - Add/edit/delete categories
4. **Advanced filtering** - Search and filter expense items
5. **Reporting** - Generate expense reports and summaries
6. **Budget vs Actual** - Track actual expenses against budget
7. **Approval workflows** - Multi-user approval processes

### Technical Improvements

1. **Optimistic updates** - Immediate UI feedback
2. **Offline support** - Work without internet connection
3. **Real-time collaboration** - Multiple users editing simultaneously
4. **Advanced charts** - Expense trend analysis
5. **Data export** - CSV, Excel, PDF exports

## 🐛 Troubleshooting

### Common Issues

**1. "Save a scenario first" message**

- You need to save a budget scenario before managing expenses
- Click the "Save" button in the main controls section

**2. Items not appearing**

- Check that you're looking in the correct subcategory
- Ensure the scenario is saved and selected

**3. Database connection errors**

- Verify your Supabase credentials in `.env.local`
- Check that the database schema has been applied

**4. TypeScript errors**

- Ensure all required fields are provided
- Check that numeric values are properly converted

### Getting Help

1. Check the browser console for error messages
2. Verify database connectivity in Supabase dashboard
3. Review the network tab for failed API calls
4. Check that all environment variables are set correctly

---

## 📝 Example Usage

Here's a complete example of managing Team & Salaries expenses:

1. **Save scenario**: Set currency to INR, raise to ₹4.0 Cr, click Save
2. **Open manager**: Click "Manage" on "Team & Salaries" category
3. **Add engineers**: In "Engineering & Development" subcategory:
   - Add "Senior Software Engineer" - ₹16L amount, quantity 2
   - Add "Junior Developer" - ₹8L amount, quantity 3
   - Add "Tech Lead" - ₹20L amount, quantity 1
4. **Add operations**: In "Operations & Support" subcategory:
   - Add "Project Manager" - ₹12L amount
   - Add "HR Manager" - ₹10L amount
5. **Review totals**: See subcategory and category totals update automatically
6. **Edit items**: Click edit on any item to modify amounts or descriptions
7. **Close manager**: Click "Close" to hide the expense manager

The system will automatically calculate that your total Team & Salaries expense is ₹84L (₹0.84 Cr) based on the individual items you added.

This gives you complete control over your budget planning with detailed, item-level expense tracking!
