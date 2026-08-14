import React, { useCallback } from 'react';
import { View, ActivityIndicator, RefreshControl, Pressable } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { useTodos, useCreateTodo } from '../queries/todo.queries';
import { useTodoStore } from '../store/todo.store';
import { useSession } from '@/source/features/auth/queries/auth.queries';
import { TodoItem } from '../components/TodoItem';
import { Todo } from '../types/todo.types';
import { EmptyState, Input, Text, Button } from '@/source/shared/components/ui';
import { useTheme } from '@/source/features/theme/hooks/useTheme';
import { Ionicons } from '@expo/vector-icons';
import { ROUTES } from '@/source/shared/constants/routes';
import { Screen } from '@/source/shared/components/layout';
import { usePullToRefresh } from '../hooks/usePullToRefresh';

export const TodoListScreen = () => {
  const { colors } = useTheme();
  const router = useRouter();

  const { data: filteredTodos = [], isLoading, refetch, isRefetching } = useTodos();
  const { isRefreshing, onRefresh } = usePullToRefresh(refetch);

  const searchQuery = useTodoStore((state) => state.searchQuery);
  const setSearchQuery = useTodoStore((state) => state.setSearchQuery);

  const createTodo = useCreateTodo();
  const { user } = useSession();

  const handleGenerateTestTodos = useCallback(() => {
    if (!user) return;
    for (let i = 0; i < 20; i++) {
      createTodo.mutate({
        title: `Test Görevi ${i + 1}`,
        description: `Bu otomatik oluşturulmuş geçici bir test görevidir.`,
        completed: false,
        userId: user.id
      });
    }
  }, [createTodo, user]);

  const handleNavigateToCreate = useCallback(() => {
    router.push(ROUTES.PROTECTED.CREATE_TODO as any);
  }, [router]);

  const keyExtractor = useCallback((item: Todo) => item.id.toString(), []);

  const renderItem = useCallback(({ item }: { item: Todo }) => (
    <TodoItem todo={item} />
  ), []);

  if (isLoading && !isRefetching) {
    return (
      <View className="flex-1 justify-center items-center" style={{ backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <Screen className="flex-1" style={{ backgroundColor: colors.background }}>
      <View className="p-[20px] pb-[8px]">
        <View className="flex-row items-center justify-between">
          <Text variant="displaySm" weight="bold">Görevlerim</Text>
          <Button
            variant="secondary"
            size="sm"
            onPress={handleGenerateTestTodos}
            disabled={createTodo.isPending}
            className="px-[12px] py-[6px]"
            label='+ 20 Test'
          />
        </View>

        <Input
          placeholder="Görevlerde ara..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          leftIcon={<Ionicons name="search" size={20} color={colors.border} />}
          containerClassName="mt-[16px]"
        />
      </View>

      <FlashList
        data={filteredTodos}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        // @ts-ignore - FlashList props sometimes fail to resolve estimatedItemSize properly in strict mode
        estimatedItemSize={72}
        contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon="checkmark-done-circle-outline"
            title="Görev Bulunamadı"
            description={
              searchQuery
                ? "Arama kriterlerinize uygun görev yok."
                : "Harika! Şu an için planlanmış bir göreviniz bulunmuyor."
            }
          />
        }
      />

      {/* Floating Action Button (FAB) */}
      <Pressable
        className="absolute bottom-[32px] right-[24px] w-[60px] h-[60px] rounded-full justify-center items-center shadow-lg bg-blue-500"
        style={({ pressed }) => [
          { elevation: 5 },
          pressed && { opacity: 0.8, transform: [{ scale: 0.95 }] }
        ]}
        onPress={handleNavigateToCreate}
        accessibilityRole="button"
        accessibilityLabel="Yeni Görev Ekle"
      >
        <Ionicons name="add" size={32} color="#FFFFFF" />
      </Pressable>
    </Screen>
  );
};
