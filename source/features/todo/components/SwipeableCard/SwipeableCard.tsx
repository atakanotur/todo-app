import React, { memo, useCallback, useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    runOnJS,
    interpolate,
    Extrapolation,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/source/features/theme/hooks/useTheme';
import { scheduleOnRN } from 'react-native-worklets';

const DELETE_THRESHOLD = -100;
const MAX_SWIPE = -120;
const FLING_VELOCITY = -800;

interface SwipeableCardProps {
    children: React.ReactNode;
    onDelete: () => void;
    disabled?: boolean;
    id: string;
}

export const SwipeableCard = memo(({ children, onDelete, disabled, id }: SwipeableCardProps) => {
    const { colors } = useTheme();
    const translateX = useSharedValue(0);
    const hasWarned = useSharedValue(false);

    // Reset state when the component is recycled for a new item
    useEffect(() => {
        translateX.value = 0;
        hasWarned.value = false;
    }, [id]);

    const warnHaptic = useCallback(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }, []);

    const commitDelete = useCallback(() => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onDelete();
    }, [onDelete]);

    const pan = Gesture.Pan()
        .enabled(!disabled)
        .activeOffsetX([-10, 10])
        .failOffsetY([-10, 10])
        .onUpdate((event) => {
            translateX.value = Math.max(MAX_SWIPE, Math.min(0, event.translationX));

            const past = translateX.value < DELETE_THRESHOLD;
            if (past && !hasWarned.value) {
                hasWarned.value = true;
                scheduleOnRN(warnHaptic);
            } else if (!past && hasWarned.value) {
                hasWarned.value = false;
            }
        })
        .onEnd((event) => {
            const shouldDelete =
                translateX.value < DELETE_THRESHOLD || event.velocityX < FLING_VELOCITY;

            if (shouldDelete) {
                translateX.value = withSpring(MAX_SWIPE, { damping: 20 }, (finished) => {
                    if (finished) scheduleOnRN(commitDelete);
                });
            } else {
                translateX.value = withSpring(0, { damping: 20 });
            }
        });

    const cardStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: translateX.value }],
    }));

    const actionStyle = useAnimatedStyle(() => ({
        opacity: interpolate(translateX.value, [0, DELETE_THRESHOLD], [0, 1], Extrapolation.CLAMP),
        transform: [
            { scale: interpolate(translateX.value, [0, MAX_SWIPE], [0.6, 1], Extrapolation.CLAMP) },
        ],
    }));

    return (
        <View className="relative flex-1">
            <Animated.View
                style={[
                    actionStyle,
                    { backgroundColor: colors.notification }
                ]}
                className="absolute right-0 top-0 bottom-0 items-center justify-center px-[24px] rounded-[12px]"
            >
                <Ionicons name="trash" size={22} color="white" />
            </Animated.View>

            <GestureDetector gesture={pan}>
                <Animated.View style={cardStyle}>{children}</Animated.View>
            </GestureDetector>
        </View>
    );
});

SwipeableCard.displayName = 'SwipeableCard';