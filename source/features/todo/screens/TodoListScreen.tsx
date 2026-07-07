import React, { useCallback } from 'react';
import { View, FlatList, ActivityIndicator, RefreshControl, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useTodos } from '../queries/todo.queries';
import { useTodoStore } from '../store/todo.store';
import { TodoItem } from '../components/TodoItem';
import { Todo } from '../types/todo.types';
import { EmptyState, Input, Text } from '@/source/shared/components/ui';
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

  const handleNavigateToCreate = useCallback(() => {
    router.push(ROUTES.PROTECTED.CREATE_TODO as any);
  }, [router]);

  const keyExtractor = useCallback((item: Todo) => item.id.toString(), []);

  const renderItem = useCallback(({ item }: { item: Todo }) => (
    <TodoItem todo={item} />
  ), []);

  const getItemLayout = useCallback((_: any, index: number) => ({
    length: 72,
    offset: 72 * index,
    index,
  }), []);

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
        <Text variant="displaySm" weight="bold">Görevlerim</Text>

        <Input
          placeholder="Görevlerde ara..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          leftIcon={<Ionicons name="search" size={20} color={colors.border} />}
          containerClassName="mt-[16px]"
        />
      </View>

      <FlatList
        data={filteredTodos}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews={true}
        contentContainerClassName="p-[20px] pb-[100px] flex-grow"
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
            actionLabel={!searchQuery ? "Yeni Görev Ekle" : undefined}
            onAction={handleNavigateToCreate}
          />
        }
      />

      {/* Floating Action Button (FAB) */}
      <Pressable
        className="absolute bottom-[32px] right-[24px] w-[60px] h-[60px] rounded-full justify-center items-center shadow-lg"
        style={({ pressed }) => [
          { backgroundColor: colors.primary, elevation: 5 },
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
