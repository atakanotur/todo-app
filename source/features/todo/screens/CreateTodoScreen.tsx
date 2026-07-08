import React from 'react';
import { View, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'expo-router';
import { useCreateTodo } from '../queries/todo.queries';
import { Button, Text, ControlledInput } from '@/source/shared/components/ui';
import { useTheme } from '@/source/features/theme/hooks/useTheme';
import { Screen } from '@/source/shared/components/layout';
import { useSession } from '@/source/features/auth/queries/auth.queries';

const createTodoSchema = z.object({
  title: z.string().min(1, 'Task title is required').max(50, 'Title is too long'),
  description: z.string().min(1, 'Task text is required').max(150, 'Text is too long'),
});

type CreateTodoFormValues = z.infer<typeof createTodoSchema>;

export const CreateTodoScreen = () => {
  const { colors } = useTheme();
  const router = useRouter();
  const createTodo = useCreateTodo();
  const { user } = useSession();

  const { control, handleSubmit } = useForm<CreateTodoFormValues>({
    resolver: zodResolver(createTodoSchema),
    defaultValues: {
      title: '',
      description: '',
    }
  });

  const onSubmit = (data: CreateTodoFormValues) => {
    if (!user) return;

    createTodo.mutate({
      title: data.title,
      description: data.description,
      completed: false,
      userId: user.id,
    }, {
      onSuccess: () => {
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace('/');
        }
      }
    });
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        className="flex-1"
        style={{ backgroundColor: colors.background }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 36 : 0}
      >
        <ScrollView contentContainerClassName="p-[16px] flex-grow" keyboardShouldPersistTaps="handled">
          <View className="mb-[20px] gap-[6px]">
            <Text variant="displaySm" weight="bold">New Task</Text>
            <Text variant="md" color="#8E8E93">What needs to be done?</Text>
          </View>

          <View className="gap-[16px]">
            <ControlledInput
              control={control}
              name="title"
              label="Title"
              placeholder="e.g., Shop List..."
              autoCapitalize="sentences"
              className="text-top"
            />
            <ControlledInput
              control={control}
              name="description"
              label="Task"
              placeholder="e.g., Buy groceries..."
              autoCapitalize="sentences"
              multiline
              numberOfLines={3}
              className="h-[180px] text-top"
            />
          </View>

        </ScrollView>

        <View className="p-[16px] border-t" style={{ borderTopColor: colors.border, paddingBottom: Platform.OS === 'ios' ? 32 : 16 }} >
          <Button
            label="Create Task"
            variant="ghost"
            onPress={handleSubmit(onSubmit)}
            loading={createTodo.isPending}
            disabled={createTodo.isPending}
          />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
};
