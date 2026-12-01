import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  Modal,
  FlatList,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

export const C = {
  bg: '#0B0D12',
  card: '#131722',
  card2: '#1C2234',
  border: '#2A334B',
  text: '#E2E8F0',
  muted: '#94a3b8',
  accent: '#E5AF3A', // złoty
  gold: '#F3C669',
  night: '#6366f1', // indygo – faza nocy
  danger: '#B91C1C',
  warn: '#f59e0b',
};

export function Btn({ title, onPress, variant = 'primary', disabled, style, small }) {
  const bg =
    variant === 'primary'
      ? C.accent
      : variant === 'night'
      ? C.night
      : variant === 'danger'
      ? C.danger
      : variant === 'ghost'
      ? 'transparent'
      : C.card2;
  const fg = variant === 'primary' ? C.bg : variant === 'ghost' ? C.text : '#fff';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        s.btn,
        small && s.btnSmall,
        { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.75 : 1 },
        variant === 'ghost' && { borderWidth: 1, borderColor: C.border },
        style,
      ]}
    >
      <Text style={[s.btnText, { color: fg }, small && { fontSize: 13 }]}>{title}</Text>
    </Pressable>
  );
}

export function Card({ children, style, color }) {
  return <View style={[s.card, color && { borderLeftWidth: 4, borderLeftColor: color }, style]}>{children}</View>;
}

export function H({ children, style }) {
  return <Text style={[s.h, style]}>{children}</Text>;
}

export function T({ children, style, muted, color, bold, ...rest }) {
  return (
    <Text {...rest} style={[s.t, muted && { color: C.muted }, color && { color }, bold && { fontWeight: '700' }, style]}>
      {children}
    </Text>
  );
}

export function Field(props) {
  return <TextInput placeholderTextColor={C.muted} {...props} style={[s.field, props.multiline && { minHeight: 80, textAlignVertical: 'top' }, props.style]} />;
}

export function Chip({ label, active, color, onPress, style }) {
  const c = color || C.accent;
  return (
    <Pressable
      onPress={onPress}
      style={[s.chip, { borderColor: c }, active && { backgroundColor: c + '33' }, style]}
    >
      <Text style={{ color: active ? c : C.muted, fontWeight: active ? '700' : '500', fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

export function Row({ children, style }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }, style]}>{children}</View>;
}

export function Sheet({ visible, onClose, title, children }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.backdrop}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <View style={s.sheet}>
          <Row style={{ justifyContent: 'space-between', marginBottom: 12 }}>
            <H style={{ marginBottom: 0, flex: 1 }}>{title}</H>
            <Pressable onPress={onClose} hitSlop={12}>
              <Text style={{ color: C.muted, fontSize: 22 }}>✕</Text>
            </Pressable>
          </Row>
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// options: [{ value, label, color?, sub? }]
export function Select({ value, options, onChange, placeholder = 'Wybierz…', title, style }) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);
  return (
    <>
      <Pressable onPress={() => setOpen(true)} style={[s.select, current?.color && { borderColor: current.color }, style]}>
        <Text numberOfLines={1} style={{ color: current ? current.color || C.text : C.muted, flex: 1 }}>
          {current ? current.label : placeholder}
        </Text>
        <Text style={{ color: C.muted }}>▾</Text>
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={s.backdropCenter} onPress={() => setOpen(false)}>
          <View style={s.selectBox}>
            {title ? <H style={{ fontSize: 16 }}>{title}</H> : null}
            <FlatList
              data={options}
              keyExtractor={(o) => String(o.value)}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => {
                    onChange(item.value);
                    setOpen(false);
                  }}
                  style={[s.option, item.value === value && { backgroundColor: C.card2 }]}
                >
                  <Text style={{ color: item.color || C.text, fontWeight: item.value === value ? '700' : '400' }}>
                    {item.label}
                  </Text>
                  {item.sub ? <Text style={{ color: C.muted, fontSize: 12 }}>{item.sub}</Text> : null}
                </Pressable>
              )}
            />
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

export function Stepper({ value, onChange, min = 0 }) {
  return (
    <Row style={{ gap: 4, flexWrap: 'nowrap' }}>
      <Pressable onPress={() => onChange(Math.max(min, value - 1))} style={s.step}>
        <Text style={s.stepText}>−</Text>
      </Pressable>
      <Text style={{ color: C.text, minWidth: 22, textAlign: 'center', fontWeight: '700' }}>{value}</Text>
      <Pressable onPress={() => onChange(value + 1)} style={s.step}>
        <Text style={s.stepText}>+</Text>
      </Pressable>
    </Row>
  );
}

export const s = StyleSheet.create({
  btn: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  btnSmall: { paddingVertical: 7, paddingHorizontal: 10, borderRadius: 8 },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  card: { backgroundColor: C.card, borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: C.border },
  h: { color: C.text, fontSize: 18, fontWeight: '800', marginBottom: 8 },
  t: { color: C.text, fontSize: 14, lineHeight: 20 },
  field: { backgroundColor: C.card2, color: C.text, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: C.border, fontSize: 15 },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  backdrop: { flex: 1, backgroundColor: '#000a' },
  backdropCenter: { flex: 1, backgroundColor: '#000a', justifyContent: 'center', padding: 24 },
  sheet: { backgroundColor: C.card, borderTopLeftRadius: 18, borderTopRightRadius: 18, padding: 18, maxHeight: '90%' },
  select: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card2, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11, borderWidth: 1, borderColor: C.border, gap: 8 },
  selectBox: { backgroundColor: C.card, borderRadius: 14, padding: 12, maxHeight: '80%', borderWidth: 1, borderColor: C.border },
  option: { paddingVertical: 12, paddingHorizontal: 10, borderRadius: 8 },
  step: { width: 32, height: 32, borderRadius: 8, backgroundColor: C.card2, alignItems: 'center', justifyContent: 'center' },
  stepText: { color: C.text, fontSize: 18, fontWeight: '700' },
});
