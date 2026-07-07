import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import {
    SafeAreaView,
    SafeAreaViewProps,
} from 'react-native-safe-area-context';
import { cn } from '@/source/shared/utils/cn';
import { useTheme } from '@/source/features/theme/hooks/useTheme';

export interface ScreenProps extends SafeAreaViewProps {
    children?: React.ReactNode;
    style?: StyleProp<ViewStyle>;
    withPadding?: boolean;
    className?: string;
}

export const Screen: React.FC<ScreenProps> = ({
    children,
    style,
    className,
    withPadding = true,
    edges = ['top'],
    ...rest
}) => {
    const { colors } = useTheme();

    return (
        <SafeAreaView
            edges={edges}
            className={cn(
                "flex-1",
                withPadding && "px-[8px] gap-[8px]",
                className
            )}
            style={[
                { backgroundColor: colors.background },
                style,
            ]}
            {...rest}
        >
            {children}
        </SafeAreaView>
    );
};

Screen.displayName = 'Screen';