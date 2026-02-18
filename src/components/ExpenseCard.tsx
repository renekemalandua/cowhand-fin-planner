import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { formatCurrency, Expense, deleteExpense } from '../lib/storage';
import { Edit, Trash2 } from 'lucide-react-native';

interface ExpenseCardProps {
    expense: Expense;
    onEdit: (expense: Expense) => void;
    reloadExpenses: () => void;
}

export const ExpenseCard: React.FC<ExpenseCardProps> = ({ expense, onEdit, reloadExpenses }) => {

    // Toast not implemented yet, using simple alert or console
    // In a real app, we'd use a Toast library

    const handleDelete = async () => {
        await deleteExpense(expense.id);
        reloadExpenses();
    };

    return (
        <Card className="shadow-sm mb-3">
            <CardContent className="pt-4">
                <View className="flex-row justify-between items-start">
                    <View className="flex-1 mr-2">
                        <Text className="font-semibold text-lg text-foreground">{expense.name}</Text>
                        <Text className="text-sm text-muted-foreground">
                            {expense.category} • {new Date(expense.date).toLocaleDateString('pt-PT')}
                        </Text>
                    </View>

                    <View className="items-end gap-2">
                        <Text className="font-bold text-lg text-foreground">
                            {formatCurrency(expense.amount)}
                        </Text>

                        <View className="flex-row gap-1">
                            <Button
                                variant="ghost"
                                size="sm"
                                onPress={() => onEdit(expense)}
                                className="h-8 w-8 p-0 items-center justify-center"
                            >
                                <Edit color="#F5D142" size={16} />
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onPress={handleDelete}
                                className="h-8 w-8 p-0 items-center justify-center"
                            >
                                <Trash2 color="#EF4444" size={16} />
                            </Button>
                        </View>
                    </View>
                </View>
            </CardContent>
        </Card>
    );
};
