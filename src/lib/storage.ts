import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Expense {
    id: string;
    name: string;
    amount: number;
    date: string;
    category?: string;
}

export interface Settings {
    monthlyLimit: number;
    currency: string;
}

export interface MonthlyMeta {
    month: string; // YYYY-MM format
    totalSpent: number;
    limit: number;
}

const STORAGE_KEYS = {
    EXPENSES: 'cowhand_expenses',
    SETTINGS: 'cowhand_settings',
    MONTHLY_META: 'cowhand_monthly_meta'
} as const;

// Expense Management
export const getExpenses = async (): Promise<Expense[]> => {
    try {
        const stored = await AsyncStorage.getItem(STORAGE_KEYS.EXPENSES);
        return stored ? JSON.parse(stored) : [];
    } catch (error) {
        console.error('Error getting expenses:', error);
        return [];
    }
};

export const saveExpense = async (expense: Expense): Promise<void> => {
    try {
        const expenses = await getExpenses();
        const newExpenses = [...expenses, expense];
        await AsyncStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(newExpenses));
    } catch (error) {
        console.error('Error saving expense:', error);
    }
};

export const deleteExpense = async (id: string): Promise<void> => {
    try {
        const expenses = await getExpenses();
        const newExpenses = expenses.filter(expense => expense.id !== id);
        await AsyncStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(newExpenses));
    } catch (error) {
        console.error('Error deleting expense:', error);
    }
};

export const getExpensesByMonth = async (month: string): Promise<Expense[]> => {
    const expenses = await getExpenses();
    return expenses.filter(expense => expense.date.startsWith(month));
};

export const getExpensesByWeek = async (startDate: Date, endDate: Date): Promise<Expense[]> => {
    const expenses = await getExpenses();
    return expenses.filter(expense => {
        const expenseDate = new Date(expense.date);
        return expenseDate >= startDate && expenseDate <= endDate;
    });
};

// Settings Management
export const getSettings = async (): Promise<Settings> => {
    try {
        const stored = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
        // Explicitly set `monthlyLimit` to 0 if not set, mirroring the web logic
        // which defaults to { monthlyLimit: 0, currency: 'KZ' }
        return stored ? JSON.parse(stored) : { monthlyLimit: 0, currency: 'KZ' };
    } catch (error) {
        console.error('Error getting settings:', error);
        return { monthlyLimit: 0, currency: 'KZ' };
    }
};

export const saveSettings = async (settings: Settings): Promise<void> => {
    try {
        await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (error) {
        console.error('Error saving settings:', error);
    }
};

// Monthly Meta Management
export const getMonthlyMeta = async (): Promise<MonthlyMeta[]> => {
    try {
        const stored = await AsyncStorage.getItem(STORAGE_KEYS.MONTHLY_META);
        return stored ? JSON.parse(stored) : [];
    } catch (error) {
        console.error('Error getting monthly meta:', error);
        return [];
    }
};

export const saveMonthlyMeta = async (meta: MonthlyMeta): Promise<void> => {
    try {
        const allMeta = await getMonthlyMeta();
        const existingIndex = allMeta.findIndex(m => m.month === meta.month);

        if (existingIndex >= 0) {
            allMeta[existingIndex] = meta;
        } else {
            allMeta.push(meta);
        }

        await AsyncStorage.setItem(STORAGE_KEYS.MONTHLY_META, JSON.stringify(allMeta));
    } catch (error) {
        console.error('Error saving monthly meta:', error);
    }
};

export const getMonthlyMetaByMonth = async (month: string): Promise<MonthlyMeta | null> => {
    const allMeta = await getMonthlyMeta();
    return allMeta.find(meta => meta.month === month) || null;
};

// Utility Functions (Synchronous logic remains sync where possible, but here we keep them pure functions)
export const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('pt-AO', {
        style: 'currency',
        currency: 'AOA',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount).replace('AOA', 'KZ');
};

export const getCurrentMonth = (): string => {
    return new Date().toISOString().slice(0, 7); // YYYY-MM format
};

export const getPreviousMonth = (): string => {
    const date = new Date();
    date.setMonth(date.getMonth() - 1);
    return date.toISOString().slice(0, 7);
};

export const getWeekDates = (date: Date = new Date()): { start: Date; end: Date } => {
    const start = new Date(date);
    start.setDate(date.getDate() - date.getDay()); // Start of week (Sunday)
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setDate(start.getDate() + 6); // End of week (Saturday)
    end.setHours(23, 59, 59, 999);

    return { start, end };
};

export const calculateWeeklyBudget = (monthlyLimit: number): number => {
    return monthlyLimit / 4; // Divide monthly budget by 4 weeks
};

export const calculateRemainingWeeklyBudget = (monthlyLimit: number, weeklySpent: number): number => {
    const weeklyBudget = calculateWeeklyBudget(monthlyLimit);
    return weeklyBudget - weeklySpent;
};

export const getExpenseThreshold = (amount: number, monthlyLimit: number): 'low' | 'medium' | 'high' => {
    const dailyComfortable = monthlyLimit / 30;

    if (amount <= dailyComfortable * 0.5) return 'low';
    if (amount <= dailyComfortable * 2) return 'medium';
    return 'high';
};

export const generateId = (): string => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
};
