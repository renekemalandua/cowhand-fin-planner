import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { getSettings, saveSettings, formatCurrency } from '../lib/storage';
import { CowMascot } from '../components/CowMascot';
import { Wallet, Save, Info } from 'lucide-react-native';

export const SettingsScreen = () => {
    const [monthlyLimit, setMonthlyLimit] = useState('');

    useFocusEffect(
        useCallback(() => {
            loadSettings();
        }, [])
    );

    const loadSettings = async () => {
        try {
            const settings = await getSettings();
            setMonthlyLimit(settings.monthlyLimit.toString());
        } catch (error) {
            console.error("Failed to load settings", error);
        }
    };

    const handleSave = async () => {
        const limit = parseFloat(monthlyLimit);

        if (isNaN(limit) || limit <= 0) {
            Alert.alert("Erro", "Por favor insira um valor válido maior que zero.");
            return;
        }

        try {
            await saveSettings({
                monthlyLimit: limit,
                currency: 'KZ'
            });
            Alert.alert("Sucesso", "Configurações salvas com sucesso!");
        } catch (error) {
            console.error("Failed to save settings", error);
            Alert.alert("Erro", "Falha ao salvar configurações.");
        }
    };

    const suggestedLimits = [50000, 100000, 150000, 200000, 300000];

    return (
        <SafeAreaView className="flex-1 bg-background" edges={['top']}>
            <ScrollView className="flex-1" contentContainerStyle={{ padding: 16 }}>
                {/* Header */}
                <View className="items-center mb-6">
                    <Text className="text-2xl font-bold text-foreground">Configurações</Text>
                    <Text className="text-muted-foreground">
                        Defina seus limites e preferências
                    </Text>
                </View>

                {/* Mascot */}
                <CowMascot
                    mood="happy"
                    message="Vamos configurar o teu controlo financeiro!"
                    size="md"
                />

                {/* Monthly Limit Settings */}
                <Card className="mt-6 mb-6">
                    <CardHeader>
                        <CardTitle className="flex-row items-center gap-2">
                            <Wallet color="#F5D142" size={20} />
                            <Text className="ml-2 text-foreground font-semibold">Limite Mensal</Text>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="gap-4">
                        <View className="gap-2">
                            <Label nativeID="monthlyLimit">Limite de Gastos Mensais (KZ)</Label>
                            <Input
                                keyboardType="numeric"
                                value={monthlyLimit}
                                onChangeText={setMonthlyLimit}
                                placeholder="Ex: 150000"
                                className="text-lg"
                            />
                            <Text className="text-sm text-muted-foreground">
                                {monthlyLimit && !isNaN(parseFloat(monthlyLimit)) &&
                                    `Aproximadamente ${formatCurrency(parseFloat(monthlyLimit) / 30)} por dia`
                                }
                            </Text>
                        </View>

                        {/* Suggested Limits */}
                        <View className="gap-2">
                            <Label className="text-sm text-muted-foreground">Sugestões:</Label>
                            <View className="flex-row flex-wrap gap-2">
                                {suggestedLimits.map(limit => (
                                    <TouchableOpacity
                                        key={limit}
                                        onPress={() => setMonthlyLimit(limit.toString())}
                                        className="bg-background border border-border rounded-md px-3 py-1"
                                    >
                                        <Text className="text-xs text-foreground font-medium">{formatCurrency(limit)}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        <Button onPress={handleSave} className="w-full mt-2">
                            <Save color="#0F0F0F" size={16} className="mr-2" />
                            <Text className="text-primary-foreground font-medium ml-2">Salvar Configurações</Text>
                        </Button>
                    </CardContent>
                </Card>

                {/* Information Card */}
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle className="flex-row items-center gap-2">
                            <Info color="#F5D142" size={20} />
                            <Text className="ml-2 text-foreground font-semibold">Como Funciona</Text>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="gap-4">
                        <View>
                            <Text className="font-semibold text-foreground mb-1">Cálculos Automáticos:</Text>
                            <Text className="text-sm text-muted-foreground">O CowHand calcula automaticamente quanto podes gastar por dia e por semana com base no teu limite mensal.</Text>
                        </View>

                        <View>
                            <Text className="font-semibold text-foreground mb-1">Controlo Adaptativo:</Text>
                            <Text className="text-sm text-muted-foreground">Se gastares mais num dia, o limite dos próximos dias será ajustado automaticamente.</Text>
                        </View>

                        <View>
                            <Text className="font-semibold text-foreground mb-1">Comparação Mensal:</Text>
                            <Text className="text-sm text-muted-foreground">No início de cada mês, verás a diferença em relação ao mês anterior.</Text>
                        </View>

                        <View>
                            <Text className="font-semibold text-foreground mb-1">100% Offline:</Text>
                            <Text className="text-sm text-muted-foreground">Todos os teus dados ficam guardados no teu dispositivo. Nada é enviado para servidores externos.</Text>
                        </View>
                    </CardContent>
                </Card>

                {/* App Info */}
                <Card className="mb-10">
                    <CardContent className="pt-6 items-center">
                        <Text className="font-semibold text-foreground">CowHand Mobile v1.0</Text>
                        <Text className="text-sm text-muted-foreground mt-1">
                            Controlo de gastos pessoais para Angola
                        </Text>
                        <Text className="text-xs text-muted-foreground mt-1">
                            Desenvolvido com 💛 para ajudar a controlar as tuas finanças
                        </Text>
                    </CardContent>
                </Card>
            </ScrollView>
        </SafeAreaView>
    );
};
