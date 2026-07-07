import React, { memo, useCallback } from 'react';
import { View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Todo } from '../../types/todo.types';
import { Card, Checkbox, Text } from '@/source/shared/components/ui';
import { useTheme } from '@/source/features/theme/hooks/useTheme';
import { useUpdateTodo, useDeleteTodo } from '../../queries/todo.queries';

export interface TodoItemProps {
  todo: Todo;
  onPress?: (id: string) => void;
  disabled?: boolean;
}

export const TodoItem = memo<TodoItemProps>(({ todo, onPress, disabled }) => {
  const { colors } = useTheme();

  const updateTodo = useUpdateTodo();
  const deleteTodo = useDeleteTodo();

  const isPending = updateTodo.isPending || deleteTodo.isPending || disabled;

  const handleToggleComplete = useCallback((checked: boolean) => {
    updateTodo.mutate({ id: todo.id, data: { completed: checked } });
  }, [updateTodo, todo.id]);

  const handleDelete = useCallback(() => {
    deleteTodo.mutate(todo.id);
  }, [deleteTodo, todo.id]);

  const handlePress = useCallback(() => {
    if (onPress) {
      onPress(todo.id);
    }
  }, [onPress, todo.id]);

  return (
    <Card
      shadow="sm"
      className="mb-[12px]"
      onPress={onPress ? handlePress : undefined}
      disabled={isPending}
    >
      <View className="flex-row items-center gap-[12px]">
        <Checkbox
          checked={todo.completed}
          onCheckedChange={handleToggleComplete}
          disabled={isPending}
        />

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

        <View className="flex-row items-center">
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
      </View>
    </Card>
  );
});

TodoItem.displayName = 'TodoItem';
