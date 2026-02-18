import NetInfo from "@react-native-community/netinfo";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Expense, Settings, MonthlyMeta, getExpenses, getSettings, getMonthlyMeta, saveExpense, saveSettings, saveMonthlyMeta } from './storage';

export interface SyncStatus {
    isOnline: boolean;
    lastSync: Date | null;
    pendingSync: boolean;
}

const SYNC_KEYS = {
    PENDING_EXPENSES: 'cowhand_pending_expenses',
    PENDING_SETTINGS: 'cowhand_pending_settings',
    PENDING_MONTHLY_META: 'cowhand_pending_monthly_meta',
    LAST_SYNC: 'cowhand_last_sync'
};

// Check if online
export const isOnline = async (): Promise<boolean> => {
    const state = await NetInfo.fetch();
    return (state.isConnected && state.isInternetReachable) ?? false;
};

// Get sync status
export const getSyncStatus = async (): Promise<SyncStatus> => {
    const lastSyncStr = await AsyncStorage.getItem(SYNC_KEYS.LAST_SYNC);
    const pendingExpensesStr = await AsyncStorage.getItem(SYNC_KEYS.PENDING_EXPENSES);
    const pendingSettingsStr = await AsyncStorage.getItem(SYNC_KEYS.PENDING_SETTINGS);
    const pendingMetaStr = await AsyncStorage.getItem(SYNC_KEYS.PENDING_MONTHLY_META);

    const pendingExpenses = pendingExpensesStr ? JSON.parse(pendingExpensesStr) : [];
    const pendingMeta = pendingMetaStr ? JSON.parse(pendingMetaStr) : [];
    const pendingSettings = pendingSettingsStr ? JSON.parse(pendingSettingsStr) : null;

    const online = await isOnline();

    return {
        isOnline: online,
        lastSync: lastSyncStr ? new Date(lastSyncStr) : null,
        pendingSync: pendingExpenses.length > 0 || !!pendingSettings || pendingMeta.length > 0
    };
};

// Add to pending sync
export const addToPendingSync = async (type: 'expense' | 'settings' | 'meta', data: any): Promise<void> => {
    const online = await isOnline();
    if (!online) {
        switch (type) {
            case 'expense':
                const pendingExpensesStr = await AsyncStorage.getItem(SYNC_KEYS.PENDING_EXPENSES);
                const pendingExpenses = pendingExpensesStr ? JSON.parse(pendingExpensesStr) : [];
                pendingExpenses.push(data);
                await AsyncStorage.setItem(SYNC_KEYS.PENDING_EXPENSES, JSON.stringify(pendingExpenses));
                break;
            case 'settings':
                await AsyncStorage.setItem(SYNC_KEYS.PENDING_SETTINGS, JSON.stringify(data));
                break;
            case 'meta':
                const pendingMetaStr = await AsyncStorage.getItem(SYNC_KEYS.PENDING_MONTHLY_META);
                const pendingMeta = pendingMetaStr ? JSON.parse(pendingMetaStr) : [];
                pendingMeta.push(data);
                await AsyncStorage.setItem(SYNC_KEYS.PENDING_MONTHLY_META, JSON.stringify(pendingMeta));
                break;
        }
    }
};

// Sync pending data when online (simplified for offline-first approach)
export const syncPendingData = async (): Promise<void> => {
    const online = await isOnline();
    if (!online) return;

    try {
        console.log('Syncing pending data...');
        // For now, just log success - full sync will be implemented when database is set up
        await AsyncStorage.setItem(SYNC_KEYS.LAST_SYNC, new Date().toISOString());
    } catch (error) {
        console.error('Sync failed:', error);
    }
};

// Pull data from server when online (simplified for offline-first approach)
export const pullFromServer = async (): Promise<void> => {
    const online = await isOnline();
    if (!online) return;

    try {
        console.log('Pulling data from server...');
        // For now, just log success - full sync will be implemented when database is set up
        await AsyncStorage.setItem(SYNC_KEYS.LAST_SYNC, new Date().toISOString());
    } catch (error) {
        console.error('Pull from server failed:', error);
    }
};

// Initialize sync
export const initializeSync = (): void => {
    // Listen for connection changes
    const unsubscribe = NetInfo.addEventListener(async (state) => {
        if (state.isConnected && state.isInternetReachable) {
            await syncPendingData();
            await pullFromServer();
        } else {
            console.log('App is now offline');
        }
    });

    // Initial sync check
    isOnline().then((online) => {
        if (online) {
            pullFromServer();
        }
    });

    // Return unsubscribe to allow cleanup if needed, though this is global
    return;
};
