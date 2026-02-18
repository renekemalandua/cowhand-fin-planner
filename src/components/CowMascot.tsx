import React from 'react';
import { View, Image, Text } from 'react-native';
import { cn } from '../lib/utils';

// We need to require the image in React Native or use a URI
// For local assets, require is best.
// Since we copied it to src/assets, we can require it.
const mascotImage = require('../assets/cowhand-mascot.png');

interface CowMascotProps {
    mood: 'happy' | 'warning' | 'angry' | 'celebrating';
    message?: string;
    size?: 'sm' | 'md' | 'lg';
}

export const CowMascot: React.FC<CowMascotProps> = ({
    mood,
    message,
    size = 'md'
}) => {
    const sizeClasses = {
        sm: 'w-16 h-16',
        md: 'w-24 h-24',
        lg: 'w-32 h-32'
    };

    const getMoodMessage = () => {
        if (message) return message;

        switch (mood) {
            case 'happy':
                return "Boa! Estás a controlar bem os gastos!";
            case 'warning':
                return "Eh pá, cuidado com os gastos!";
            case 'angry':
                return "Tás a torrar dinheiro assim mesmo?";
            case 'celebrating':
                return "Excelente! Foste um verdadeiro CowHand!";
            default:
                return "CowHand sempre no controlo!";
        }
    };

    const getMoodColor = () => {
        switch (mood) {
            case 'happy':
                return 'text-green-500'; // text-success
            case 'warning':
                return 'text-yellow-600'; // text-primary (assuming primary is yellowish/brownish for cowhand?)
            // Actually, need to check index.css for colors.
            // For now, I'll use safe defaults or configured colors if I had them.
            // Tailwind default colors are fine for now.
            case 'angry':
                return 'text-red-500'; // text-destructive
            case 'celebrating':
                return 'text-blue-500'; // text-primary
            default:
                return 'text-black'; // text-foreground
        }
    };

    return (
        <View className="flex flex-col items-center space-y-3 p-4">
            <View className={cn(sizeClasses[size], "relative")}>
                <Image
                    source={mascotImage}
                    className="w-full h-full object-contain"
                    resizeMode="contain"
                />
                {/* RN doesn't need emoji fallback the same way web does for broken images, 
            but we could implement error handling if needed. 
            For local assets, it shouldn't fail. */}
            </View>

            {message !== null && (
                <View className="max-w-[200px]">
                    <Text className={cn("text-center text-sm font-medium", getMoodColor())}>
                        {getMoodMessage()}
                    </Text>
                </View>
            )}
        </View>
    );
};
