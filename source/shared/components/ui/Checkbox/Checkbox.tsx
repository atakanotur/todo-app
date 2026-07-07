import React, { memo } from 'react';
import { Pressable, PressableProps, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/source/features/theme/hooks/useTheme';
import { Text } from '../Text';
import { cn } from '@/source/shared/utils/cn';

export interface CheckboxProps extends Omit<PressableProps, 'style'> {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  className?: string;
  style?: import('react-native').StyleProp<import('react-native').ViewStyle>;
}

export const Checkbox = memo<CheckboxProps>(({
  checked,
  onCheckedChange,
  label,
  size = 'md',
  disabled = false,
  className,
  style,
  ...rest
}) => {
  const { colors } = useTheme();

  const iconSizes = {
    sm: 14,
    md: 18,
    lg: 22,
  };

  const containerClasses = "flex-row items-center gap-[8px]";
  const boxBaseClasses = "items-center justify-center border-[2px] rounded-[6px]";
  
  const boxSizeClasses = {
    sm: "w-[20px] h-[20px]",
    md: "w-[24px] h-[24px]",
    lg: "w-[28px] h-[28px]",
  };

  return (
    <Pressable
      className={cn(containerClasses, disabled && "opacity-40", className)}
      style={style as any}
      onPress={() => !disabled && onCheckedChange(!checked)}
      disabled={disabled}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
      hitSlop={8}
      {...rest}
    >
      <View 
        className={cn(boxBaseClasses, boxSizeClasses[size])}
        style={{
            backgroundColor: checked ? colors.primary : 'transparent',
            borderColor: checked ? colors.primary : colors.border
        }}
      >
        {checked && (
           <Ionicons name="checkmark" size={iconSizes[size]} color="#FFFFFF" />
        )}
      </View>
      
      {label && (
        <Text 
           variant={size === 'sm' ? 'sm' : size === 'md' ? 'md' : 'lg'}
           color={disabled ? 'border' : 'text'}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
});

Checkbox.displayName = 'Checkbox';
