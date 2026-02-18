import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, Alert, Share } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Progress } from '../components/ui/progress';
import {
    getExpensesByMonth,
    formatCurrency,
    getCurrentMonth,
    Expense
} from '../lib/storage';
import { FileText, Calendar, TrendingUp, PieChart } from 'lucide-react-native';

export const ReportsScreen = () => {
    const [monthlyData, setMonthlyData] = useState<{
        currentMonth: { month: string; total: number; expenses: Expense[] };
        categoryTotals: { category: string; total: number; count: number }[];
        weeklyTotals: { week: string; total: number }[];
    }>({
        currentMonth: { month: '', total: 0, expenses: [] },
        categoryTotals: [],
        weeklyTotals: []
    });

    const calculateReports = async () => {
        try {
            const currentMonth = getCurrentMonth();
            const expenses = await getExpensesByMonth(currentMonth);

            // Calculate category totals
            const categoryMap = new Map<string, { total: number; count: number }>();
            expenses.forEach(expense => {
                const category = expense.category || 'Outros';
                const current = categoryMap.get(category) || { total: 0, count: 0 };
                categoryMap.set(category, {
                    total: current.total + expense.amount,
                    count: current.count + 1
                });
            });

            const categoryTotals = Array.from(categoryMap.entries())
                .map(([category, data]) => ({ category, ...data }))
                .sort((a, b) => b.total - a.total);

            // Calculate weekly totals
            const weeklyMap = new Map<string, number>();
            expenses.forEach(expense => {
                const date = new Date(expense.date);
                const weekStart = new Date(date);
                weekStart.setDate(date.getDate() - date.getDay());
                const weekKey = weekStart.toISOString().slice(0, 10);
                const weekLabel = `${weekStart.getDate()}/${weekStart.getMonth() + 1}`;

                weeklyMap.set(weekLabel, (weeklyMap.get(weekLabel) || 0) + expense.amount);
            });

            const weeklyTotals = Array.from(weeklyMap.entries())
                .map(([week, total]) => ({ week, total }))
                .sort((a, b) => a.week.localeCompare(b.week));

            setMonthlyData({
                currentMonth: {
                    month: currentMonth,
                    total: expenses.reduce((sum, exp) => sum + exp.amount, 0),
                    expenses
                },
                categoryTotals,
                weeklyTotals
            });
        } catch (error) {
            console.error("Failed to calculate reports", error);
        }
    };

    useFocusEffect(
        useCallback(() => {
            calculateReports();
        }, [])
    );

    const getMonthName = () => {
        if (!monthlyData.currentMonth.month) return '';
        const date = new Date(monthlyData.currentMonth.month + '-01');
        return date.toLocaleDateString('pt-PT', {
            year: 'numeric',
            month: 'long'
        });
    };

    const generateReportContent = () => {
        const { currentMonth, categoryTotals, weeklyTotals } = monthlyData;
        const monthName = getMonthName();

        return `
RELATÓRIO COWHAND - ${monthName.toUpperCase()}

RESUMO GERAL
- Total Gasto: ${formatCurrency(currentMonth.total)}
- Número de Gastos: ${currentMonth.expenses.length}
- Média por Gasto: ${formatCurrency(currentMonth.total / (currentMonth.expenses.length || 1))}

GASTOS POR CATEGORIA
${categoryTotals.map(cat => `- ${cat.category}: ${formatCurrency(cat.total)} (${cat.count})`).join('\n')}

GASTOS POR SEMANA
${weeklyTotals.map(week => `- Semana ${week.week}: ${formatCurrency(week.total)}`).join('\n')}

HISTÓRICO DETALHADO
${currentMonth.expenses.map(expense => `- ${new Date(expense.date).toLocaleDateString('pt-PT')}: ${expense.name} - ${formatCurrency(expense.amount)} (${expense.category || 'Outros'})`).join('\n')}

Relatório gerado em ${new Date().toLocaleDateString('pt-PT')} pelo CowHand.
    `.trim();
    };

    const handleExport = async () => {
        try {
            const message = generateReportContent();
            await Share.share({
                message,
                title: `Relatório CowHand - ${getMonthName()}`,
            });
        } catch (error) {
            Alert.alert('Erro', 'Não foi possível compartilhar o relatório.');
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-background" edges={['top']}>
            <ScrollView className="flex-1" contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
                {/* Header */}
                <View className="flex-row justify-between items-center mb-6">
                    <View>
                        <Text className="text-2xl font-bold text-foreground">Relatórios</Text>
                        <Text className="text-muted-foreground w-48">
                            Análise de {getMonthName()}
                        </Text>
                    </View>

                    <Button onPress={handleExport} size="sm" className="flex-row items-center gap-2">
                        <FileText color="#0F0F0F" size={16} />
                        <Text className="text-primary-foreground">Exportar</Text>
                    </Button>
                </View>

                {/* Monthly Summary */}
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle className="flex-row items-center gap-2">
                            <Calendar color="#F5D142" size={20} />
                            <Text className="ml-2 text-foreground font-semibold">Resumo Mensal</Text>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <View className="flex-row justify-between text-center">
                            <View className="flex-1 items-center">
                                <Text className="text-2xl font-bold text-primary">
                                    {formatCurrency(monthlyData.currentMonth.total)}
                                </Text>
                                <Text className="text-sm text-muted-foreground">Total Gasto</Text>
                            </View>
                            <View className="flex-1 items-center">
                                <Text className="text-2xl font-bold text-foreground">
                                    {monthlyData.currentMonth.expenses.length}
                                </Text>
                                <Text className="text-sm text-muted-foreground">Número de Gastos</Text>
                            </View>
                        </View>
                    </CardContent>
                </Card>

                {/* Category Breakdown */}
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle className="flex-row items-center gap-2">
                            <PieChart color="#F5D142" size={20} />
                            <Text className="ml-2 text-foreground font-semibold">Gastos por Categoria</Text>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {monthlyData.categoryTotals.length === 0 ? (
                            <View className="items-center py-8">
                                <Text className="text-muted-foreground">Nenhum gasto registrado ainda.</Text>
                            </View>
                        ) : (
                            <View className="gap-4">
                                {monthlyData.categoryTotals.map((category) => {
                                    const percentage = (category.total / monthlyData.currentMonth.total) * 100;
                                    return (
                                        <View key={category.category} className="gap-2">
                                            <View className="flex-row justify-between items-center text-sm">
                                                <Text className="font-medium text-foreground">{category.category}</Text>
                                                <Text className="text-foreground">{formatCurrency(category.total)} ({Math.round(percentage)}%)</Text>
                                            </View>
                                            <Progress value={percentage} />
                                            <Text className="text-xs text-muted-foreground">
                                                {category.count} {category.count === 1 ? 'gasto' : 'gastos'}
                                            </Text>
                                        </View>
                                    );
                                })}
                            </View>
                        )}
                    </CardContent>
                </Card>

                {/* Weekly Breakdown */}
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle className="flex-row items-center gap-2">
                            <TrendingUp color="#F5D142" size={20} />
                            <Text className="ml-2 text-foreground font-semibold">Gastos por Semana</Text>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {monthlyData.weeklyTotals.length === 0 ? (
                            <View className="items-center py-8">
                                <Text className="text-muted-foreground">Nenhum gasto registrado ainda.</Text>
                            </View>
                        ) : (
                            <View className="gap-4">
                                {monthlyData.weeklyTotals.map((week) => {
                                    const maxWeekly = Math.max(...monthlyData.weeklyTotals.map(w => w.total));
                                    const percentage = (week.total / maxWeekly) * 100;

                                    return (
                                        <View key={week.week} className="gap-2">
                                            <View className="flex-row justify-between items-center">
                                                <Text className="text-sm font-medium text-foreground">Semana {week.week}</Text>
                                                <Text className="font-semibold text-foreground">{formatCurrency(week.total)}</Text>
                                            </View>
                                            <Progress value={percentage} className="bg-secondary" />
                                        </View>
                                    );
                                })}
                            </View>
                        )}
                    </CardContent>
                </Card>

                {/* Export Info */}
                <Card>
                    <CardContent className="pt-6">
                        <View className="items-center gap-2">
                            <Text className="font-semibold text-foreground">Exportação de Relatórios</Text>
                            <Text className="text-sm text-muted-foreground text-center">
                                O relatório será exportado como texto para partilha fácil.
                            </Text>
                        </View>
                    </CardContent>
                </Card>
            </ScrollView>
        </SafeAreaView>
    );
};
