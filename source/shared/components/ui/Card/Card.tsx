import React, { memo } from 'react';
import { View, ViewProps, Pressable, PressableProps } from 'react-native';
import { useTheme } from '@/source/features/theme/hooks/useTheme';
import { cn } from '@/source/shared/utils/cn';

export interface CardProps extends ViewProps {
  children: React.ReactNode;
  shadow?: 'none' | 'sm' | 'md' | 'lg';
  onPress?: PressableProps['onPress'];
  disabled?: boolean;
  className?: string;
}

export const Card = memo<CardProps>(({
  children,
  style,
  className,
  shadow = 'none',
  onPress,
  disabled = false,
  ...rest
}) => {
  const { colors } = useTheme();

  const shadowClasses = {
    none: "",
    sm: "shadow-sm",
    md: "shadow-md",
    lg: "shadow-lg",
  };

  const baseClasses = "rounded-[16px] p-[16px] gap-[12px] border-[0.5px]";

  const cardStyle: any = {
    backgroundColor: colors.card,
    borderColor: colors.border,
  };

  if (onPress) {
    return (
      <Pressable 
        className={cn(baseClasses, shadowClasses[shadow], disabled && "opacity-60", className)}
        style={({ pressed }) => [
          cardStyle, 
          pressed && !disabled && { opacity: 0.8 },
          style
        ]} 
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View 
      className={cn(baseClasses, shadowClasses[shadow], disabled && "opacity-60", className)} 
      style={[cardStyle, style]} 
      {...rest}
    >
      {children}
    </View>
  );
});

Card.displayName = 'Card';
