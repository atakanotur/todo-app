import React, { useEffect } from 'react';
import { View, KeyboardAvoidingView, Platform, Alert, ScrollView } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'expo-router';
import { Text, Button, ControlledInput, Checkbox } from "@/source/shared/components/ui";
import { useLoginMutation } from '../queries/auth.queries';
import { useTheme } from '@/source/features/theme/hooks/useTheme';
import { ROUTES } from '@/source/shared/constants/routes';
import { secureStorage } from '@/source/services/secureStorage';

const loginSchema = z.object({
  email: z.email().min(1, 'Email is required'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginScreen = () => {
  const { colors } = useTheme();
  const router = useRouter();
  const { mutate: login, isPending: isLoggingIn, isError: error } = useLoginMutation();

  const { control, handleSubmit, setValue } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'atakanotur@gmail.com',
      password: '12345678',
      rememberMe: true,
    }
  });

  useEffect(() => {
    secureStorage.getRememberedEmail().then((savedEmail) => {
      if (savedEmail) {
        setValue('email', savedEmail);
        setValue('rememberMe', true);
      }
    });
  }, [setValue]);

  const onSubmit = (data: LoginFormValues) => {
    login(data, {
      onError: () => {
        Alert.alert("Login Failed", "Invalid email or password.");
      }
    });
  };

  return (
    <KeyboardAvoidingView
      className="flex-1"
      style={{ backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerClassName="p-[20px] flex-grow justify-center" keyboardShouldPersistTaps="handled">
        <View className="mb-[20px] gap-[6px]">
          <Text variant="displaySm" weight="bold">Welcome Back</Text>
          <Text variant="md" color="#8E8E93">Sign in to continue.</Text>
        </View>

        <View className="gap-[16px]">
          <ControlledInput
            control={control}
            name="email"
            label="Email"
            placeholder="Your email address"
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <ControlledInput
            control={control}
            name="password"
            label="Password"
            placeholder="Your password"
            secureTextEntry
          />
          <Controller
            control={control}
            name="rememberMe"
            render={({ field: { value, onChange } }) => (
              <Checkbox
                checked={!!value}
                onCheckedChange={onChange}
                label="Remember Me"
                className="-mt-[6px] mb-[6px]"
              />
            )}
          />

          <View className="mt-[12px] gap-[12px]">
            <Button
              variant='primary'
              onPress={handleSubmit(onSubmit)}
              disabled={isLoggingIn}
              loading={isLoggingIn}
              label="Login"
            />

            <Button
              onPress={() => router.push(ROUTES.AUTH.REGISTER as any)}
              disabled={isLoggingIn}
              variant="ghost"
              label="Don't have an account? Sign Up"
              className="mt-[6px]"
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};