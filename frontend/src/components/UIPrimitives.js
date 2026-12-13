import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { SUBJECTS } from '../theme/tokens';

export function Card({ children, style, elevated = false }) {
  const { colors, radii } = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: elevated
            ? colors.surfaceContainerLow
            : colors.surfaceContainerLowest,
          borderColor: colors.outlineVariant,
          borderWidth: 1,
          borderRadius: radii.lg,
          padding: 16,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Badge({ label, tone = 'neutral', style }) {
  const { colors, radii } = useTheme();
  const palette = {
    neutral: { bg: colors.surfaceContainerHigh, fg: colors.onSurfaceVariant },
    primary: { bg: colors.primaryContainer, fg: colors.onPrimaryContainer },
    secondary: { bg: colors.secondaryContainer, fg: colors.onSecondaryContainer },
    success: { bg: colors.successContainer, fg: colors.onSuccessContainer },
    warning: { bg: colors.warningContainer, fg: colors.onWarningContainer },
    error: { bg: colors.errorContainer, fg: colors.onErrorContainer },
  }[tone] || { bg: colors.surfaceContainerHigh, fg: colors.onSurfaceVariant };

  return (
    <View
      style={[
        {
          backgroundColor: palette.bg,
          borderRadius: radii.full,
          paddingHorizontal: 10,
          paddingVertical: 4,
          alignSelf: 'flex-start',
        },
        style,
      ]}
    >
      <Text style={{ color: palette.fg, fontSize: 11, fontWeight: '600' }}>
        {label}
      </Text>
    </View>
  );
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  style,
  compact = false,
}) {
  const { colors, radii } = useTheme();
  const stylesByVariant = {
    primary: { bg: colors.primary, fg: colors.onPrimary, border: 'transparent' },
    secondary: {
      bg: colors.surfaceContainerHigh,
      fg: colors.onSurface,
      border: colors.outlineVariant,
    },
    terracotta: {
      bg: colors.secondary,
      fg: colors.onSecondary,
      border: 'transparent',
    },
    ghost: { bg: 'transparent', fg: colors.primary, border: colors.outlineVariant },
  }[variant];

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.82}
      style={[
        {
          backgroundColor: stylesByVariant.bg,
          borderColor: stylesByVariant.border,
          borderWidth: stylesByVariant.border === 'transparent' ? 0 : 1,
          borderRadius: radii.md,
          paddingHorizontal: compact ? 12 : 16,
          paddingVertical: compact ? 8 : 11,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
        },
        style,
      ]}
    >
      {icon ? (
        <MaterialIcons name={icon} size={compact ? 16 : 18} color={stylesByVariant.fg} />
      ) : null}
      <Text
        style={{
          color: stylesByVariant.fg,
          fontSize: compact ? 13 : 14,
          fontWeight: '600',
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export function AlertBanner({ title, message, actionLabel, onAction }) {
  const { colors, radii } = useTheme();
  return (
    <View
      style={{
        backgroundColor: colors.warningContainer,
        borderColor: colors.warning,
        borderWidth: 1,
        borderRadius: radii.lg,
        padding: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        flexWrap: 'wrap',
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
        <MaterialIcons name="campaign" size={22} color={colors.onWarningContainer} />
        <View style={{ flex: 1 }}>
          <Text
            style={{
              color: colors.onWarningContainer,
              fontSize: 13,
              fontWeight: '700',
            }}
          >
            {title}
          </Text>
          <Text style={{ color: colors.onWarningContainer, fontSize: 12, marginTop: 2 }}>
            {message}
          </Text>
        </View>
      </View>
      {actionLabel ? (
        <Button
          label={actionLabel}
          onPress={onAction}
          variant="terracotta"
          compact
        />
      ) : null}
    </View>
  );
}

export function SubjectFilterBar({ selected, onSelect }) {
  const { colors, radii } = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8, paddingVertical: 4 }}
    >
      {SUBJECTS.map((subj) => {
        const active = selected === subj;
        return (
          <TouchableOpacity
            key={subj}
            onPress={() => onSelect(subj)}
            style={{
              backgroundColor: active ? colors.primary : colors.surfaceContainerLow,
              borderColor: active ? colors.primary : colors.outlineVariant,
              borderWidth: 1,
              borderRadius: radii.full,
              paddingHorizontal: 14,
              paddingVertical: 6,
            }}
          >
            <Text
              style={{
                color: active ? colors.onPrimary : colors.onSurfaceVariant,
                fontSize: 12,
                fontWeight: '600',
              }}
            >
              {subj}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

export function InputField({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  multiline,
  rightIcon,
  onRightIconPress,
}) {
  const { colors, radii } = useTheme();
  return (
    <View style={{ gap: 6 }}>
      {label ? (
        <Text style={{ color: colors.onSurface, fontSize: 13, fontWeight: '600' }}>
          {label}
        </Text>
      ) : null}
      <View
        style={{
          flexDirection: 'row',
          alignItems: multiline ? 'flex-start' : 'center',
          backgroundColor: colors.surfaceContainerLowest,
          borderColor: colors.outlineVariant,
          borderWidth: 1,
          borderRadius: radii.md,
          paddingHorizontal: 12,
          paddingVertical: multiline ? 10 : 0,
        }}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.outline}
          secureTextEntry={secureTextEntry}
          multiline={multiline}
          style={{
            flex: 1,
            color: colors.onSurface,
            fontSize: 14,
            minHeight: multiline ? 80 : 44,
            textAlignVertical: multiline ? 'top' : 'center',
          }}
        />
        {rightIcon ? (
          <TouchableOpacity onPress={onRightIconPress} style={{ paddingLeft: 8 }}>
            <MaterialIcons name={rightIcon} size={20} color={colors.onSurfaceVariant} />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

export function SectionHeader({ title, subtitle, rightAction }) {
  const { colors } = useTheme();
  return (
    <View style={styles.sectionHeader}>
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.onSurface, fontSize: 20, fontWeight: '700' }}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={{ color: colors.onSurfaceVariant, fontSize: 13, marginTop: 2 }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {rightAction || null}
    </View>
  );
}

const styles = StyleSheet.create({
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
});
