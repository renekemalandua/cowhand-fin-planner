import React, { useState } from 'react';
import { View, Modal, TouchableOpacity, ScrollView, Text } from 'react-native';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { ChevronDown } from 'lucide-react-native';
import { cn } from '../lib/utils';
import { Expense } from '../lib/storage';

const CATEGORIES = [
    'Alimentação',
    'Transporte',
    'Saúde',
    'Educação',
    'Entretenimento',
    'Roupas',
    'Casa',
    'Outros'
];

interface ExpenseFormProps {
    formData: {
        name: string;
        amount: string;
        category: string;
        date: string;
    };
    setFormData: React.Dispatch<React.SetStateAction<{
        name: string;
        amount: string;
        category: string;
        date: string;
    }>>;
    editingExpense: Expense | null;
    handleSubmit: () => void;
    resetForm: () => void;
    setIsAddDialogOpen: (open: boolean) => void;
}

export const ExpenseForm: React.FC<ExpenseFormProps> = ({
    formData,
    setFormData,
    editingExpense,
    handleSubmit,
    resetForm,
    setIsAddDialogOpen
}) => {
    const [isCategoryOpen, setIsCategoryOpen] = useState(false);

    return (
        <View className="gap-4">
            <View className="gap-2">
                <Label nativeID="name">Nome do Gasto</Label>
                <Input
                    value={formData.name}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
                    placeholder="Ex: Almoço, Taxi, etc."
                />
            </View>

            <View className="gap-2">
                <Label nativeID="amount">Valor (KZ)</Label>
                <Input
                    keyboardType="numeric"
                    value={formData.amount}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, amount: text }))}
                    placeholder="0.00"
                />
            </View>

            <View className="gap-2 z-50">
                <Label nativeID="category">Categoria</Label>
                <TouchableOpacity
                    onPress={() => setIsCategoryOpen(true)}
                    className="flex h-10 w-full flex-row items-center justify-between rounded-md border border-border bg-card px-3 py-2"
                >
                    <Text className={cn("text-sm", !formData.category ? "text-muted-foreground" : "text-foreground")}>
                        {formData.category || "Selecione uma categoria"}
                    </Text>
                    <ChevronDown size={16} className="opacity-70" color="#F5D142" />
                </TouchableOpacity>

                <Modal visible={isCategoryOpen} transparent animationType="fade">
                    <TouchableOpacity
                        style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }}
                        activeOpacity={1}
                        onPress={() => setIsCategoryOpen(false)}
                    >
                        <View className="flex-1 justify-center p-4">
                            <View className="bg-background rounded-lg p-4 gap-2 shadow-lg">
                                <Text className="text-lg font-bold mb-2 text-foreground">Selecione a Categoria</Text>
                                <ScrollView className="max-h-80">
                                    {CATEGORIES.map(cat => (
                                        <TouchableOpacity
                                            key={cat}
                                            className="p-3 border-b border-border"
                                            onPress={() => {
                                                setFormData(prev => ({ ...prev, category: cat }));
                                                setIsCategoryOpen(false);
                                            }}
                                        >
                                            <Text className="text-foreground">{cat}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                                <Button variant="outline" onPress={() => setIsCategoryOpen(false)} className="mt-2">
                                    Cancel
                                </Button>
                            </View>
                        </View>
                    </TouchableOpacity>
                </Modal>
            </View>

            <View className="gap-2">
                <Label nativeID="date">Data (YYYY-MM-DD)</Label>
                <Input
                    value={formData.date}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, date: text }))}
                    placeholder="YYYY-MM-DD"
                />
            </View>

            <View className="flex-row gap-3 pt-4">
                <Button onPress={handleSubmit} className="flex-1">
                    {editingExpense ? 'Atualizar' : 'Adicionar'} Gasto
                </Button>
                <Button
                    variant="outline"
                    onPress={() => {
                        resetForm();
                        setIsAddDialogOpen(false);
                    }}
                    className="flex-1"
                >
                    Cancelar
                </Button>
            </View>
        </View>
    );
};
