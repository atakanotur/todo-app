import { memo } from 'react'
import React, { forwardRef, useCallback, useState } from 'react'
import { Pressable, TextInput, TextInputProps, View, ViewStyle } from 'react-native'
import { Text } from '../Text'
import { useTheme } from '@/source/features/theme/hooks/useTheme'
import { cn } from '@/source/shared/utils/cn'

export interface InputProps extends TextInputProps {
    label?: string
    error?: string
    hint?: string
    leftIcon?: React.ReactNode
    rightIcon?: React.ReactNode
    onRightIconPress?: () => void
    containerClassName?: string
    required?: boolean
    className?: string
}

export const Input = memo(forwardRef<TextInput, InputProps>(
    (
        {
            label,
            error,
            hint,
            leftIcon,
            rightIcon,
            onRightIconPress,
            containerClassName,
            required = false,
            editable = true,
            onFocus,
            onBlur,
            style,
            className,
            ...rest
        },
        ref
    ) => {
        const { colors } = useTheme();
        const [isFocused, setIsFocused] = useState(false)

        const handleFocus = useCallback(
            (e: any) => {
                setIsFocused(true)
                onFocus?.(e)
            },
            [onFocus]
        )

        const handleBlur = useCallback(
            (e: any) => {
                setIsFocused(false)
                onBlur?.(e)
            },
            [onBlur]
        )

        const hasError = Boolean(error)

        const wrapperClasses = "gap-[6px]";
        
        const containerBaseClasses = "flex-row items-center border-[1.5px] rounded-[10px] min-h-[48px]";

        const inputBaseClasses = "flex-1 text-[16px] px-[14px] py-[12px]";

        return (
            <View className={cn(wrapperClasses, containerClassName)}>
                {label && (
                    <Text variant="sm" weight="medium" color="text">
                        {label}
                        {required && <Text variant="sm" weight="medium" color="notification"> *</Text>}
                    </Text>
                )}

                <View
                    className={cn(
                        containerBaseClasses,
                        !editable && "opacity-40"
                    )}
                    style={{
                        backgroundColor: !editable ? colors.border : (isFocused ? colors.background : colors.card),
                        borderColor: hasError ? colors.notification : (isFocused ? colors.primary : colors.border)
                    }}
                >
                    {leftIcon && <View className="pl-[12px]">{leftIcon}</View>}

                    <TextInput
                        ref={ref}
                        className={cn(
                            inputBaseClasses,
                            leftIcon && "pl-[8px]",
                            rightIcon && "pr-[8px]",
                            className
                        )}
                        style={[{ color: colors.text }, style as any]}
                        placeholderTextColor={colors.border}
                        editable={editable}
                        onFocus={handleFocus}
                        onBlur={handleBlur}
                        accessibilityLabel={label}
                        accessibilityHint={hint}
                        accessibilityState={{ disabled: !editable }}
                        {...rest}
                    />

                    {rightIcon && (
                        <Pressable
                            className="pr-[12px]"
                            onPress={onRightIconPress}
                            hitSlop={8}
                            accessibilityRole={onRightIconPress ? 'button' : 'none'}
                        >
                            {rightIcon}
                        </Pressable>
                    )}
                </View>

                {(error || hint) && (
                    <Text variant="xs" color={hasError ? 'notification' : '#8E8E93'}>
                        {error || hint}
                    </Text>
                )}
            </View>
        )
    }
))

Input.displayName = 'Input'
