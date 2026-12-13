import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, TextInput, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { GridBackground, SysText, SystemButton, SystemPanel } from '@/components/ui';
import { useGame } from '@/store/game';
import { colors, fonts } from '@/theme/tokens';

export default function Onboarding() {
  const onboard = useGame((s) => s.onboard);
  const [name, setName] = useState('');
  const [accepted, setAccepted] = useState(false);

  const accept = () => {
    onboard(name);
    router.replace('/');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: colors.void, justifyContent: 'center', padding: 16 }}
    >
      <GridBackground />
      <Animated.View entering={FadeIn.duration(400)}>
        <SystemPanel title="Notification">
          {!accepted ? (
            <View style={{ gap: 20 }}>
              <SysText style={{ fontSize: 20, lineHeight: 28 }}>
                You have acquired the qualifications to be a Player. Will you accept?
              </SysText>
              <SysText color={colors.muted}>
                If you decline, your heart will stop in 0.02 seconds.
              </SysText>
              <SystemButton tone="solid" label="Accept" haptic="medium" onPress={() => setAccepted(true)} />
            </View>
          ) : (
            <View style={{ gap: 16 }}>
              <SysText variant="label">Player Registration</SysText>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Enter your name"
                placeholderTextColor={colors.muted}
                autoFocus
                maxLength={24}
                returnKeyType="done"
                onSubmitEditing={accept}
                style={{
                  borderWidth: 1,
                  borderColor: colors.cyanDim,
                  color: colors.ink,
                  fontFamily: fonts.bodySemi,
                  fontSize: 18,
                  paddingHorizontal: 14,
                  minHeight: 52,
                }}
              />
              <SystemButton tone="solid" label="Arise" haptic="success" onPress={accept} />
            </View>
          )}
        </SystemPanel>
      </Animated.View>
    </KeyboardAvoidingView>
  );
}
