import React from 'react'
import { ActivityIndicator, View } from 'react-native'

export function LoadingScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-[#0f0f0f]">
      <ActivityIndicator size="large" color="#6366f1" />
    </View>
  )
}
