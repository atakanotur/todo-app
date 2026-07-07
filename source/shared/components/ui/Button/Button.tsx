import React, { memo, useCallback } from "react";
import { Pressable, PressableProps, ActivityIndicator } from "react-native";
import { Text } from "../Text";
import { useTheme } from "@/source/features/theme/hooks/useTheme";
import { cn } from "@/source/shared/utils/cn";

export interface ButtonProps extends Omit<PressableProps, 'style'> {
    label: string;
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    fullWidth?: boolean;
    className?: string;
}

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

export const Button = memo<ButtonProps>(({
    label,
    variant = 'primary',
    size = 'md',
    loading = false,
    leftIcon,
    rightIcon,
    fullWidth = false,
    disabled,
    className,
    onPress,
    ...rest
}) => {
    const { colors } = useTheme();

    const isDisabled = disabled || loading;

    const handlePress = useCallback(
        (e: any) => {
            if (!isDisabled) onPress?.(e);
        },
        [isDisabled, onPress]
    );

    const getTextColor = () => {
        if (variant === 'primary' || variant === 'danger') return '#FFFFFF';
        if (variant === 'ghost') return 'primary';
        return 'text'; 
    };

    const baseClasses = "flex-row items-center justify-center rounded-pill gap-sm border-[1.5px] border-transparent";
    
    const sizeClasses = {
        sm: "h-[36px] px-[12px]",
        md: "h-[44px] px-[16px]",
        lg: "h-[52px] px-[20px]",
    };

    const stateClasses = [
        isDisabled && "opacity-40",
        fullWidth && "w-full"
    ];

    return (
        <Pressable
            className={cn(baseClasses, sizeClasses[size], stateClasses, className)}
            style={({ pressed }) => {
                const dynamicStyle: any = {
                    opacity: pressed && !isDisabled ? 0.8 : (isDisabled ? 0.4 : 1)
                };

                if (variant === 'primary') dynamicStyle.backgroundColor = colors.primary;
                else if (variant === 'secondary') {
                    dynamicStyle.backgroundColor = colors.card;
                    dynamicStyle.borderColor = colors.border;
                }
                else if (variant === 'danger') dynamicStyle.backgroundColor = colors.notification;

                return dynamicStyle;
            }}
            onPress={handlePress}
            disabled={isDisabled}
            accessibilityRole="button"
            accessibilityState={{ disabled: isDisabled, busy: loading }}
            accessibilityLabel={label}
            {...rest}
        >
            {loading ? (
                <ActivityIndicator
                    size="small"
                    color={variant === 'primary' || variant === 'danger' ? '#FFFFFF' : colors.primary}
                    testID="button-loading"
                />
            ) : (
                <>
                    {leftIcon}
                    <Text 
                        variant={size === 'sm' ? 'sm' : size === 'md' ? 'md' : 'lg'} 
                        weight="semibold" 
                        color={getTextColor()}
                    >
                        {label}
                    </Text>
                    {rightIcon}
                </>
            )}
        </Pressable>
    );
});

Button.displayName = 'Button';