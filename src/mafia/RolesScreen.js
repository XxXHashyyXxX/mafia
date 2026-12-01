import React, { useMemo, useState } from 'react';
import { View, ScrollView, Alert, Pressable } from 'react-native';
import { FACTIONS, FACTION_COLORS, ACTION_TYPES, ACTION_LABELS, DEFAULT_ROLES } from './constants';
import { sortRoles } from './engine';
import { uid } from './storage';
import { Btn, Card, Chip, Field, H, Row, Sheet, T, C } from './ui';

const emptyRole = () => ({ id: null, name: '', faction: 'Miasto', wakes: true, priority: '1', actionType: 'Brak', description: '' });

export default function RolesScreen({ roles, setRoles }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState(null);
  const [sortMode, setSortMode] = useState('faction');
  const [editing, setEditing] = useState(null);

  const list = useMemo(
    () =>
      sortRoles(roles, sortMode).filter(
        (r) =>
          (!filter || r.faction === filter) &&
          (r.name + ' ' + r.description).toLowerCase().includes(query.trim().toLowerCase())
      ),
    [roles, query, filter, sortMode]
  );

  const save = () => {
    const r = editing;
    if (!r.name.trim()) return Alert.alert('Brak nazwy', 'Podaj nazwę roli.');
    const clean = { ...r, name: r.name.trim(), priority: r.wakes ? Number(r.priority) || 1 : 99 };
    if (r.id) setRoles((rs) => rs.map((x) => (x.id === r.id ? clean : x)));
    else setRoles((rs) => [...rs, { ...clean, id: uid() }]);
    setEditing(null);
  };

  const remove = () =>
    Alert.alert('Usunąć rolę?', editing.name, [
      { text: 'Anuluj', style: 'cancel' },
      {
        text: 'Usuń',
        style: 'destructive',
        onPress: () => {
          setRoles((rs) => rs.filter((x) => x.id !== editing.id));
          setEditing(null);
        },
      },
    ]);

  const restore = () =>
    Alert.alert('Przywrócić domyślną bazę ról?', 'Możesz dodać tylko brakujące domyślne role albo zastąpić całą bazę (własne role i zmiany przepadną).', [
      { text: 'Anuluj', style: 'cancel' },
      {
        text: 'Dodaj brakujące',
        onPress: () => setRoles((rs) => [...rs, ...DEFAULT_ROLES.filter((d) => !rs.some((r) => r.id === d.id))]),
      },
      { text: 'Zastąp wszystko', style: 'destructive', onPress: () => setRoles(DEFAULT_ROLES) },
    ]);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Row style={{ justifyContent: 'space-between', marginBottom: 10 }}>
          <H style={{ marginBottom: 0 }}>Baza ról ({roles.length})</H>
          <Btn small title="+ Dodaj rolę" onPress={() => setEditing(emptyRole())} />
        </Row>
        <Field placeholder="Szukaj roli…" value={query} onChangeText={setQuery} />
        <Row style={{ marginTop: 10 }}>
          <T muted>Sortuj:</T>
          {[
            ['faction', 'Miasto ➔ Syndykat ➔ Mafia'],
            ['priority-asc', 'Noc ↑'],
            ['priority-desc', 'Noc ↓'],
            ['name', 'A–Z'],
          ].map(([k, l]) => (
            <Chip key={k} label={l} active={sortMode === k} onPress={() => setSortMode(k)} />
          ))}
        </Row>
        <Row style={{ marginVertical: 10 }}>
          <Chip label="Wszystkie" active={!filter} onPress={() => setFilter(null)} />
          {FACTIONS.map((f) => (
            <Chip key={f} label={f} color={FACTION_COLORS[f]} active={filter === f} onPress={() => setFilter(filter === f ? null : f)} />
          ))}
        </Row>

        {list.map((r) => (
          <Pressable key={r.id} onPress={() => setEditing({ ...r, priority: String(r.wakes ? r.priority : 1) })}>
            <Card color={FACTION_COLORS[r.faction]}>
              <Row style={{ justifyContent: 'space-between' }}>
                <T bold style={{ fontSize: 16, flex: 1 }}>{r.name}</T>
                <T color={FACTION_COLORS[r.faction]} bold>{r.faction}</T>
              </Row>
              <T muted style={{ fontSize: 12, marginVertical: 4 }}>
                {r.wakes ? `🌙 Budzi się w nocy (#${r.priority})` : '☀️ Nie budzi się w nocy'} · {ACTION_LABELS[r.actionType] || r.actionType}
              </T>
              {r.description ? <T>{r.description}</T> : null}
            </Card>
          </Pressable>
        ))}
        {list.length === 0 && <T muted>Brak ról pasujących do filtra.</T>}
        <Btn variant="ghost" title="↻ Przywróć domyślne role" onPress={restore} style={{ marginTop: 10 }} />
      </ScrollView>

      <Sheet visible={!!editing} onClose={() => setEditing(null)} title={editing?.id ? 'Edytuj rolę' : 'Nowa rola'}>
        {editing && (
          <ScrollView keyboardShouldPersistTaps="handled">
            <T muted>Nazwa</T>
            <Field value={editing.name} onChangeText={(name) => setEditing({ ...editing, name })} placeholder="np. Detektyw" />

            <T muted style={{ marginTop: 12 }}>Frakcja</T>
            <Row style={{ marginTop: 6 }}>
              {FACTIONS.map((f) => (
                <Chip key={f} label={f} color={FACTION_COLORS[f]} active={editing.faction === f} onPress={() => setEditing({ ...editing, faction: f })} />
              ))}
            </Row>

            <T muted style={{ marginTop: 12 }}>Czy kartę budzimy w nocy?</T>
            <Row style={{ marginTop: 6 }}>
              <Chip label="Tak" active={editing.wakes} onPress={() => setEditing({ ...editing, wakes: true })} />
              <Chip label="Nie" active={!editing.wakes} onPress={() => setEditing({ ...editing, wakes: false })} />
              {editing.wakes && (
                <Row style={{ marginLeft: 8 }}>
                  <T muted>Kolejność w nocy #</T>
                  <Field
                    value={String(editing.priority)}
                    onChangeText={(priority) => setEditing({ ...editing, priority: priority.replace(/[^0-9]/g, '') })}
                    keyboardType="number-pad"
                    style={{ width: 64, paddingVertical: 6 }}
                  />
                </Row>
              )}
            </Row>

            {editing.wakes && <T muted style={{ fontSize: 11 }}>Niższy numer = budzi się wcześniej</T>}

            <T muted style={{ marginTop: 12 }}>Domyślny typ akcji / efektu</T>
            <Row style={{ marginTop: 6 }}>
              {ACTION_TYPES.map((a) => (
                <Chip key={a} label={ACTION_LABELS[a]} active={editing.actionType === a} onPress={() => setEditing({ ...editing, actionType: a })} />
              ))}
            </Row>

            <T muted style={{ marginTop: 12 }}>Opis działania</T>
            <Field multiline value={editing.description} onChangeText={(description) => setEditing({ ...editing, description })} placeholder="Co robi ta rola?" />

            <Row style={{ marginTop: 16, marginBottom: 8 }}>
              {editing.id && <Btn variant="danger" title="Usuń" onPress={remove} />}
              <Btn title="Zapisz" onPress={save} style={{ flex: 1 }} />
            </Row>
          </ScrollView>
        )}
      </Sheet>
    </View>
  );
}
