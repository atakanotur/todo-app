import React, { memo } from 'react';
import { View, ViewProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '../Text';
import { Button } from '../Button';
import { useTheme } from '@/source/features/theme/hooks/useTheme';
import { cn } from '@/source/shared/utils/cn';

export interface EmptyStateProps extends ViewProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState = memo<EmptyStateProps>(({
  icon = 'document-text-outline',
  title,
  description,
  actionLabel,
  onAction,
  style,
  className,
  ...rest
}) => {
  const { isDark } = useTheme();
  
  const mutedColor = isDark ? '#8E8E93' : '#8E8E93';

  return (
    <View className={cn("flex-1 items-center justify-center p-[20px] gap-[12px]", className)} style={style as any} {...rest}>
      <View className="mb-[8px]">
        <Ionicons name={icon} size={64} color={mutedColor} />
      </View>
      
      <View className="items-center gap-[6px]">
        <Text variant="xl" weight="bold" align="center">
          {title}
        </Text>
        {description && (
          <Text variant="md" color={mutedColor} align="center">
            {description}
          </Text>
        )}
      </View>

      {actionLabel && onAction && (
        <View className="mt-[16px]">
          <Button 
            label={actionLabel} 
            onPress={onAction} 
            variant="secondary"
            size="md"
          />
        </View>
      )}
    </View>
  );
});

EmptyState.displayName = 'EmptyState';
