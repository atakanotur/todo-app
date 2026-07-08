import React, { useCallback, useEffect, useRef } from 'react';
import { View, Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  FadeOutLeft,
  LinearTransition,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Todo } from '../../types/todo.types';
import { Card, Checkbox, Text } from '@/source/shared/components/ui';
import { useTheme } from '@/source/features/theme/hooks/useTheme';
import { useUpdateTodo, useDeleteTodo } from '@/source/features/todo/queries/todo.queries';
import { SwipeableCard } from '../SwipeableCard';

export interface TodoItemProps {
  todo: Todo;
  onPress?: (id: string) => void;
}

export const TodoItem = memo<TodoItemProps>(({ todo, onPress }) => {
  const { colors } = useTheme();
  const updateTodo = useUpdateTodo();
  const deleteTodo = useDeleteTodo();
  const isPending = updateTodo.isPending || deleteTodo.isPending;

  const scale = useSharedValue(1);
  const isFirstRender = useRef(true);

  // Completion pop: sadece gerçek bir değişimde çalışır, ilk mount'ta zıplamaz
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (todo.completed) {
      scale.value = withSequence(
        withSpring(0.95, { damping: 15 }),
        withSpring(1, { damping: 12 })
      );
    }
  }, [todo.completed, scale]);

  const popStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handleToggleComplete = useCallback((checked: boolean) => {
    updateTodo.mutate({ id: todo.id, data: { completed: checked } });
  }, [updateTodo, todo.id]);

  const handleDelete = useCallback(() => {
    deleteTodo.mutate(todo.id);
  }, [deleteTodo, todo.id]);

  const handlePress = useCallback(() => {
    onPress?.(todo.id);
  }, [onPress, todo.id]);

  return (
    <Animated.View
      exiting={FadeOutLeft.duration(200)}
      layout={LinearTransition.springify().damping(18)}
      className="mb-[12px]"
    >
      <Animated.View style={popStyle}>
        <SwipeableCard onDelete={handleDelete} disabled={isPending}>
          <Card
            shadow="sm"
            className="mb-0"
            onPress={onPress ? handlePress : undefined}
            disabled={isPending}
          >
            <View className="flex-row items-center gap-[12px]">
              <Checkbox checked={todo.completed} onCheckedChange={handleToggleComplete} disabled={isPending} />

              <View className="flex-1 gap-[2px]">
                <Text
                  variant="md"
                  weight="semibold"
                  className={todo.completed ? 'line-through' : ''}
                  color={todo.completed ? '#8E8E93' : 'text'}
                >
                  {todo.title}
                </Text>
              </View>

              {/* Erişilebilirlik için korunuyor — swipe bir kısayol, tek yol değil */}
              <Pressable
                onPress={handleDelete}
                hitSlop={8}
                disabled={isPending}
                style={({ pressed }) => [pressed && { opacity: 0.6 }]}
                accessibilityRole="button"
                accessibilityLabel="Görevi Sil"
              >
                <Ionicons name="trash-outline" size={20} color={colors.notification} />
              </Pressable>
            </View>
          </Card>
        </SwipeableCard>
      </Animated.View>
    </Animated.View>
  );
});

TodoItem.displayName = 'TodoItem';