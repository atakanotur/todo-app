import { Link, Stack } from 'expo-router';
import { Text, View } from 'react-native';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Oops!' }} />
      <View className="flex-1 items-center justify-center p-[20px]">
        <Text className="text-[20px] font-bold text-[#fff]">Bu sayfa bulunamadı.</Text>
        <Link href="/" className="mt-[16px]">
          <Text className="text-[#6366f1] text-[16px]">Ana sayfaya dön</Text>
        </Link>
      </View>
    </>
  );
}
