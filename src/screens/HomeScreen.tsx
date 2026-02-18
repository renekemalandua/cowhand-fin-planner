import React, { useCallback, useState } from 'react';
import { View, ScrollView, Text, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Progress } from '../components/ui/progress';
import { CowMascot } from '../components/CowMascot';
import {
    getSettings,
    getExpensesByMonth,
    getExpensesByWeek,
    formatCurrency,
    getCurrentMonth,
    getPreviousMonth,
    getWeekDates
} from '../lib/storage';
import { cn } from '../lib/utils';
import { Calendar, TrendingDown, TrendingUp, Wallet } from 'lucide-react-native';

export const HomeScreen = () => {
    const navigation = useNavigation<any>();
    const [refreshing, setRefreshing] = useState(false);
    const [data, setData] = useState({
        monthlyLimit: 0,
        monthlySpent: 0,
        weeklySpent: 0,
        weeklyBudget: 0,
        remainingWeeklyBudget: 0,
        dailyComfortable: 0,
        weeklyProgress: 0,
        previousMonthSpent: 0,
        currency: 'KZ'
    });

    const calculateData = async () => {
        try {
            const settings = await getSettings();
            const currentMonth = getCurrentMonth();
            const { start: weekStart, end: weekEnd } = getWeekDates();

            const currentMonthExpenses = await getExpensesByMonth(currentMonth);
            const currentWeekExpenses = await getExpensesByWeek(weekStart, weekEnd);

            const monthlySpent = currentMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
            const weeklySpent = currentWeekExpenses.reduce((sum, expense) => sum + expense.amount, 0);

            const dailyComfortable = settings.monthlyLimit > 0 ? settings.monthlyLimit / 30 : 0;
            const weeklyBudget = settings.monthlyLimit > 0 ? settings.monthlyLimit / 4 : 0;
            const remainingWeeklyBudget = weeklyBudget - weeklySpent;

            const weeklyProgress = weeklyBudget > 0 ? (weeklySpent / weeklyBudget) * 100 : 0;

            // Previous month comparison
            const previousMonth = getPreviousMonth();
            const previousMonthExpenses = await getExpensesByMonth(previousMonth);
            const previousMonthSpent = previousMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0);

            setData({
                monthlyLimit: settings.monthlyLimit,
                monthlySpent,
                weeklySpent,
                weeklyBudget,
                remainingWeeklyBudget,
                dailyComfortable,
                weeklyProgress,
                previousMonthSpent,
                currency: settings.currency
            });
        } catch (error) {
            console.error("Failed to calculate data", error);
        }
    };

    useFocusEffect(
        useCallback(() => {
            calculateData();
        }, [])
    );

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await calculateData();
        setRefreshing(false);
    }, []);

    const getMascotMood = () => {
        if (data.monthlyLimit === 0) return 'happy';

        const weeklyProgress = data.weeklyProgress || 0;

        if (weeklyProgress < 60) return 'happy';
        if (weeklyProgress < 90) return 'warning';
        return 'angry';
    };

    const getMascotMessage = () => {
        if (data.monthlyLimit === 0) return undefined;

        const weeklyProgress = data.weeklyProgress || 0;
        const remaining = data.remainingWeeklyBudget || 0;

        if (weeklyProgress < 40) {
            return `Boa! Ainda tens ${formatCurrency(remaining)} para esta semana!`;
        }
        if (weeklyProgress < 70) {
            return `Cuidado! Só tens ${formatCurrency(remaining)} para o resto da semana.`;
        }
        if (weeklyProgress < 100) {
            return `Eh pá! Só tens ${formatCurrency(remaining)} para acabar a semana!`;
        }
        return 'Ultrapassaste o orçamento semanal! Cuidado com as próximas semanas!';
    };

    const getProgressColor = (percentage: number) => {
        if (percentage <= 60) return 'bg-success';
        if (percentage <= 85) return 'bg-primary';
        return 'bg-destructive';
    };

    const monthlyProgress = data.monthlyLimit > 0 ? (data.monthlySpent / data.monthlyLimit) * 100 : 0;

    if (data.monthlyLimit === 0) {
        return (
            <SafeAreaView className="flex-1 bg-background" edges={['top']}>
                <View className="flex-1 p-4 justify-center">
                    <CowMascot mood="happy" message="Vamos começar! Define o teu limite mensal." />
                    <Card className="mt-6">
                        <CardContent className="pt-6">
                            <View className="items-center space-y-4">
                                <Text className="text-xl font-semibold text-foreground">Bem-vindo ao CowHand!</Text>
                                <Text className="text-muted-foreground text-center">
                                    Para começar, precisa definir o seu limite de gastos mensais.
                                </Text>
                                <Button onPress={() => navigation.navigate('Settings')} className="w-full">
                                    Simulate "Definir Limite Mensal" (Go to Settings)
                                </Button>
                            </View>
                        </CardContent>
                    </Card>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-background" edges={['top']}>
            <ScrollView
                className="flex-1"
                contentContainerClassName="p-4 space-y-6 pb-20"
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                {/* Mascot & Monthly Overview */}
                <Card className="shadow-sm">
                    <CardContent className="pt-4">
                        <View className="items-center space-y-4">
                            <CowMascot
                                mood={getMascotMood()}
                                message={getMascotMessage()}
                                size="md"
                            />

                            <View className="space-y-2 w-full">
                                <View className="flex-row justify-between items-center">
                                    <Text className="text-sm text-muted-foreground">Gasto mensal</Text>
                                    <Text className="text-sm text-foreground">{Math.round(monthlyProgress)}%</Text>
                                </View>
                                <Progress
                                    value={monthlyProgress}
                                    className="h-3"
                                />
                                <View className="flex-row justify-between text-lg">
                                    <Text className="font-semibold text-foreground">{formatCurrency(data.monthlySpent)}</Text>
                                    <Text className="text-muted-foreground">/ {formatCurrency(data.monthlyLimit)}</Text>
                                </View>
                            </View>
                        </View>
                    </CardContent>
                </Card>

                {/* Weekly Overview */}
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-lg flex-row items-center gap-2">
                            <Calendar color="#F5D142" size={20} />
                            <Text className="ml-2 text-foreground">Esta Semana</Text>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <View className="flex-row items-center justify-between">
                            <Text className="text-sm text-muted-foreground">Gastaste:</Text>
                            <Text className="text-lg font-bold text-foreground">{formatCurrency(data.weeklySpent)}</Text>
                        </View>
                        <View className="flex-row items-center justify-between">
                            <Text className="text-sm text-muted-foreground">Podes gastar:</Text>
                            <Text className={cn("text-lg font-bold", data.remainingWeeklyBudget >= 0 ? 'text-green-500' : 'text-red-500')}>
                                {formatCurrency(Math.max(0, data.remainingWeeklyBudget))}
                            </Text>
                        </View>
                        <View className="w-full bg-secondary rounded-full h-2 overflow-hidden">
                            <View
                                className={cn("h-2 rounded-full", getProgressColor(data.weeklyProgress))}
                                style={{ width: `${Math.min(data.weeklyProgress, 100)}%` }}
                            />
                        </View>
                        <Text className="text-xs text-muted-foreground text-center">
                            {Math.round(data.weeklyProgress)}% do orçamento semanal ({formatCurrency(data.weeklyBudget)})
                        </Text>
                    </CardContent>
                </Card>

                {/* Monthly Comparison */}
                {data.previousMonthSpent !== 0 && (
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-lg flex-row items-center gap-2">
                                {data.monthlySpent > data.previousMonthSpent ? (
                                    <TrendingUp color="red" size={20} />
                                ) : (
                                    <TrendingDown color="green" size={20} />
                                )}
                                <Text className="ml-2">Comparação Mensal</Text>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <View className="items-center">
                                <Text className="text-sm text-muted-foreground mb-2">
                                    Em relação ao mês passado:
                                </Text>
                                <Text className={cn("text-lg font-semibold",
                                    data.monthlySpent > data.previousMonthSpent ? 'text-red-500' : 'text-green-500'
                                )}>
                                    {data.monthlySpent > data.previousMonthSpent ? '+' : ''}
                                    {formatCurrency(Math.abs(data.monthlySpent - data.previousMonthSpent))}
                                </Text>
                                <Text className="text-xs text-muted-foreground mt-1">
                                    {data.monthlySpent > data.previousMonthSpent ? 'a mais' : 'a menos'}
                                </Text>
                            </View>
                        </CardContent>
                    </Card>
                )}

                {/* Quick Actions */}
                <View className="flex-row gap-4 justify-between">
                    <Button
                        onPress={() => navigation.navigate('Expenses')}
                        className="flex-1 h-20 flex-col gap-2 items-center justify-center bg-card border border-border shadow-sm"
                        variant="outline"
                    >
                        <Wallet color="#F5D142" size={24} />
                        <Text className="text-foreground font-medium">Adicionar Gasto</Text>
                    </Button>

                    <Button
                        onPress={() => navigation.navigate('Settings')}
                        className="flex-1 h-20 flex-col gap-2 items-center justify-center bg-card border border-border shadow-sm"
                        variant="outline"
                    >
                        <Calendar color="#F5D142" size={24} />
                        <Text className="text-foreground font-medium">Ajustar Limite</Text>
                    </Button>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};
