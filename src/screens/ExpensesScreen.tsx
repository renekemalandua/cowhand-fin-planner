import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, Modal, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import {
    getExpenses,
    saveExpense,
    deleteExpense,
    formatCurrency,
    generateId,
    getSettings,
    getExpenseThreshold,
    Expense
} from '../lib/storage';
import { addToPendingSync, isOnline } from '../lib/sync';
import { CowMascot } from '../components/CowMascot';
import { Plus } from 'lucide-react-native';
import { ExpenseForm } from '../components/ExpenseForm';
import { ExpenseCard } from '../components/ExpenseCard';

export const ExpensesScreen = () => {
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
    const [showExpenseFeedback, setShowExpenseFeedback] = useState<'low' | 'medium' | 'high' | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        amount: '',
        category: '',
        date: new Date().toISOString().split('T')[0]
    });

    const loadExpenses = async () => {
        try {
            const loadedExpenses = await getExpenses();
            const sortedExpenses = loadedExpenses.sort((a, b) =>
                new Date(b.date).getTime() - new Date(a.date).getTime()
            );
            setExpenses(sortedExpenses);
        } catch (error) {
            console.error("Failed to load expenses", error);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadExpenses();
        }, [])
    );

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadExpenses();
        setRefreshing(false);
    }, []);

    const resetForm = () => {
        setFormData({
            name: '',
            amount: '',
            category: '',
            date: new Date().toISOString().split('T')[0]
        });
        setEditingExpense(null);
    };

    const handleEdit = (expense: Expense) => {
        setEditingExpense(expense);
        setFormData({
            name: expense.name,
            amount: expense.amount.toString(),
            category: expense.category || '',
            date: expense.date
        });
        setIsAddDialogOpen(true);
    };

    const handleSubmit = async () => {
        if (!formData.name.trim() || !formData.amount || parseFloat(formData.amount) <= 0) {
            Alert.alert("Erro", "Por favor preencha todos os campos corretamente.");
            return;
        }

        const expenseData: Expense = {
            id: editingExpense?.id || generateId(),
            name: formData.name.trim(),
            amount: parseFloat(formData.amount),
            date: formData.date,
            category: formData.category || 'Outros'
        };

        try {
            if (editingExpense) {
                await deleteExpense(editingExpense.id);
                await saveExpense(expenseData);
                Alert.alert("Sucesso", "Gasto atualizado com sucesso!");
            } else {
                await saveExpense(expenseData);

                // Check offline sync
                const online = await isOnline();
                if (!online) {
                    await addToPendingSync('expense', expenseData);
                }

                const settings = await getSettings();
                const threshold = getExpenseThreshold(parseFloat(formData.amount), settings.monthlyLimit);

                setShowExpenseFeedback(threshold);
                // Alert.alert("Sucesso", "Gasto adicionado com sucesso!"); // Optional, feedback modal is better
            }

            await loadExpenses();
            resetForm();
            setIsAddDialogOpen(false);
        } catch (error) {
            console.error("Error saving expense", error);
            Alert.alert("Erro", "Falha ao salvar o gasto.");
        }
    };

    const totalThisMonth = expenses
        .filter(expense => expense.date.startsWith(new Date().toISOString().slice(0, 7)))
        .reduce((sum, expense) => sum + expense.amount, 0);

    const getExpenseFeedbackMessage = (threshold: 'low' | 'medium' | 'high') => {
        switch (threshold) {
            case 'low':
                return 'Boa! Gasto controlado!';
            case 'medium':
                return 'Cuidado com os gastos!';
            case 'high':
                return 'Eh pá! Esse gasto foi muito alto!';
            default:
                return '';
        }
    };

    const getExpenseFeedbackMood = (threshold: 'low' | 'medium' | 'high') => {
        switch (threshold) {
            case 'low':
                return 'happy' as const;
            case 'medium':
                return 'warning' as const;
            case 'high':
                return 'angry' as const;
            default:
                return 'happy' as const;
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-background" edges={['top']}>
            <View className="flex-1">
                {/* Expense Feedback Modal */}
                <Modal
                    visible={!!showExpenseFeedback}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setShowExpenseFeedback(null)}
                >
                    <View className="flex-1 bg-black/50 justify-center items-center p-4">
                        <View className="bg-background p-6 rounded-lg w-full max-w-sm items-center shadow-lg">
                            {showExpenseFeedback && (
                                <>
                                    <CowMascot
                                        mood={getExpenseFeedbackMood(showExpenseFeedback)}
                                        message={getExpenseFeedbackMessage(showExpenseFeedback)}
                                        size="lg"
                                    />
                                    <Button
                                        onPress={() => setShowExpenseFeedback(null)}
                                        className="mt-6 w-full"
                                    >
                                        OK
                                    </Button>
                                </>
                            )}
                        </View>
                    </View>
                </Modal>

                {/* Add/Edit Modal */}
                <Modal
                    visible={isAddDialogOpen}
                    animationType="slide"
                    presentationStyle="pageSheet"
                    onRequestClose={() => setIsAddDialogOpen(false)}
                >
                    <View className="flex-1 bg-background p-4 pt-10">
                        <View className="flex-row justify-between items-center mb-6">
                            <Text className="text-xl font-bold text-foreground">
                                {editingExpense ? 'Editar Gasto' : 'Adicionar Novo Gasto'}
                            </Text>
                            <TouchableOpacity onPress={() => setIsAddDialogOpen(false)}>
                                <Text className="text-blue-500 font-medium">Fechar</Text>
                            </TouchableOpacity>
                        </View>

                        <ExpenseForm
                            formData={formData}
                            setFormData={setFormData}
                            editingExpense={editingExpense}
                            handleSubmit={handleSubmit}
                            resetForm={resetForm}
                            setIsAddDialogOpen={setIsAddDialogOpen}
                        />
                    </View>
                </Modal>

                <View className="p-4 border-b border-border bg-background flex-row justify-between items-center">
                    <View>
                        <Text className="text-2xl font-bold text-foreground">Meus Gastos</Text>
                        <Text className="text-muted-foreground">
                            Total este mês: {formatCurrency(totalThisMonth)}
                        </Text>
                    </View>

                    <Button
                        onPress={() => {
                            resetForm();
                            setIsAddDialogOpen(true);
                        }}
                        className="bg-primary text-primary-foreground"
                    >
                        <Plus className="mr-2" color="#0F0F0F" size={16} />
                        <Text className="text-primary-foreground font-medium">Adicionar</Text>
                    </Button>
                </View>

                <ScrollView
                    contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                >
                    {expenses.length === 0 ? (
                        <Card>
                            <CardContent className="pt-6">
                                <View className="items-center space-y-4">
                                    <Text className="text-6xl">💰</Text>
                                    <View className="items-center">
                                        <Text className="text-lg font-semibold text-foreground text-center">Nenhum gasto registrado</Text>
                                        <Text className="text-muted-foreground text-center mt-2">
                                            Adicione seus primeiros gastos para começar a controlar suas finanças.
                                        </Text>
                                    </View>
                                </View>
                            </CardContent>
                        </Card>
                    ) : (
                        expenses.map(expense => (
                            <ExpenseCard
                                key={expense.id}
                                expense={expense}
                                onEdit={handleEdit}
                                reloadExpenses={loadExpenses}
                            />
                        ))
                    )}
                </ScrollView>
            </View>
        </SafeAreaView>
    );
};
