import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export interface BudgetScenario {
  id?: number
  name: string
  currency: 'INR' | 'USD'
  total_amount: number
  months: number
  budget_data: Record<string, number>
  created_at?: string
  updated_at?: string
}

export interface BudgetCategory {
  id?: number
  scenario_id: number
  category_name: string
  amount: number
  description?: string
  created_at?: string
  updated_at?: string
}

export interface ExpenseItem {
  id?: number
  category_id?: number
  scenario_id: number
  item_name: string
  description?: string
  amount: number
  quantity?: number
  unit_cost?: number
  subcategory?: string
  is_active?: boolean
  created_at?: string
  updated_at?: string
}

// Database functions
export const budgetService = {
  // Save a budget scenario
  async saveBudgetScenario(scenario: Omit<BudgetScenario, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('budget_scenarios')
      .insert([{
        ...scenario,
        updated_at: new Date().toISOString()
      }])
      .select()
      .single()

    if (error) throw error
    return data
  },

  // Update existing budget scenario
  async updateBudgetScenario(id: number, updates: Partial<BudgetScenario>) {
    const { data, error } = await supabase
      .from('budget_scenarios')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  // Get all budget scenarios
  async getBudgetScenarios() {
    const { data, error } = await supabase
      .from('budget_scenarios')
      .select('*')
      .order('updated_at', { ascending: false })

    if (error) throw error
    return data || []
  },

  // Get a specific budget scenario
  async getBudgetScenario(id: number) {
    const { data, error } = await supabase
      .from('budget_scenarios')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  },

  // Delete a budget scenario
  async deleteBudgetScenario(id: number) {
    const { error } = await supabase
      .from('budget_scenarios')
      .delete()
      .eq('id', id)

    if (error) throw error
  },

  // Get the latest budget scenario (for single user)
  async getLatestBudgetScenario() {
    const { data, error } = await supabase
      .from('budget_scenarios')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(1)
      .single()

    if (error && error.code !== 'PGRST116') throw error // PGRST116 = no rows returned
    return data
  }
}

// Expense Items Service
export const expenseService = {
  // Create a new expense item
  async createExpenseItem(item: Omit<ExpenseItem, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('expense_items')
      .insert([item])
      .select()
      .single()

    if (error) throw error
    return data
  },

  // Get all expense items for a scenario
  async getExpenseItemsByScenario(scenarioId: number) {
    const { data, error } = await supabase
      .from('expense_items')
      .select('*')
      .eq('scenario_id', scenarioId)
      .eq('is_active', true)
      .order('subcategory', { ascending: true })
      .order('item_name', { ascending: true })

    if (error) throw error
    return data || []
  },

  // Get expense items by category
  async getExpenseItemsByCategory(categoryId: number) {
    const { data, error } = await supabase
      .from('expense_items')
      .select('*')
      .eq('category_id', categoryId)
      .eq('is_active', true)
      .order('item_name', { ascending: true })

    if (error) throw error
    return data || []
  },

  // Update an expense item
  async updateExpenseItem(id: number, updates: Partial<ExpenseItem>) {
    const { data, error } = await supabase
      .from('expense_items')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  // Soft delete an expense item (set is_active to false)
  async deleteExpenseItem(id: number) {
    const { data, error } = await supabase
      .from('expense_items')
      .update({ 
        is_active: false,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  // Hard delete an expense item (permanent removal)
  async permanentDeleteExpenseItem(id: number) {
    const { error } = await supabase
      .from('expense_items')
      .delete()
      .eq('id', id)

    if (error) throw error
  },

  // Get expense items grouped by subcategory for a scenario
  async getExpenseItemsGrouped(scenarioId: number) {
    const { data, error } = await supabase
      .from('expense_items')
      .select('*')
      .eq('scenario_id', scenarioId)
      .eq('is_active', true)
      .order('subcategory', { ascending: true })
      .order('item_name', { ascending: true })

    if (error) throw error
    
    // Group by subcategory
    const grouped: Record<string, ExpenseItem[]> = {}
    data?.forEach(item => {
      const subcategory = item.subcategory || 'Other'
      if (!grouped[subcategory]) {
        grouped[subcategory] = []
      }
      grouped[subcategory].push(item)
    })

    return grouped
  },

  // Calculate total amount for a category based on expense items
  async calculateCategoryTotal(scenarioId: number, categoryName: string) {
    const { data, error } = await supabase
      .from('expense_items')
      .select('amount')
      .eq('scenario_id', scenarioId)
      .eq('subcategory', categoryName)
      .eq('is_active', true)

    if (error) throw error
    
    const total = data?.reduce((sum, item) => sum + Number(item.amount), 0) || 0
    return total
  },

  // Bulk create expense items (for initial data population)
  async bulkCreateExpenseItems(items: Omit<ExpenseItem, 'id' | 'created_at' | 'updated_at'>[]) {
    const { data, error } = await supabase
      .from('expense_items')
      .insert(items)
      .select()

    if (error) throw error
    return data || []
  }
}
