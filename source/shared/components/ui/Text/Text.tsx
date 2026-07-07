import React, { memo } from "react";
import { Text as RNText, TextProps as RNTextProps } from "react-native";
import { useTheme } from "@/source/features/theme/hooks/useTheme";
import { ColorPalette } from "@/source/features/theme/types/theme.types";
import { cn } from "@/source/shared/utils/cn";

export interface TextProps extends RNTextProps {
    variant?: 'xxxs' | 'xxs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'xxxl' | 'displaySm' | 'displayMd' | 'displayLg';
    weight?: 'light' | 'regular' | 'medium' | 'semibold' | 'bold' | 'heavy';
    color?: keyof ColorPalette | string;
    align?: 'auto' | 'left' | 'right' | 'center' | 'justify';
    className?: string;
}

export const Text = memo<TextProps>(({
    children,
    style,
    className,
    variant = 'md',
    weight = 'regular',
    color = 'text',
    align = 'auto',
    ...rest
}) => {
    const { colors } = useTheme();

    const textColor = Object.keys(colors).includes(color as string) 
      ? colors[color as keyof ColorPalette] 
      : color as string;

    const variantClasses = {
        'xxxs': 'text-xxxs',
        'xxs': 'text-xxs',
        'xs': 'text-xs',
        'sm': 'text-sm',
        'md': 'text-md',
        'lg': 'text-lg',
        'xl': 'text-xl',
        'xxl': 'text-xxl',
        'xxxl': 'text-xxxl',
        'displaySm': 'text-displaySm',
        'displayMd': 'text-displayMd',
        'displayLg': 'text-displayLg',
    };

    const weightClasses = {
        'light': 'font-light',
        'regular': 'font-regular',
        'medium': 'font-medium',
        'semibold': 'font-semibold',
        'bold': 'font-bold',
        'heavy': 'font-heavy',
    };

    const alignClasses = {
        'auto': '',
        'left': 'text-left',
        'right': 'text-right',
        'center': 'text-center',
        'justify': 'text-justify',
    };

    return (
        <RNText 
            className={cn(
                variantClasses[variant],
                weightClasses[weight],
                alignClasses[align],
                className
            )}
            style={[{ color: textColor }, style]}
            {...rest}
        >
            {children}
        </RNText>
    )
})

Text.displayName = 'Text';