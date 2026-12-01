import React, { useMemo, useState } from 'react';
import { View, ScrollView, Alert, Pressable, Text } from 'react-native';
import { FACTION_COLORS, MAIN_FACTIONS } from './constants';
import { sortRoles, countByFaction, freshDay, freshNight } from './engine';
import { uid } from './storage';
import { Btn, Card, Chip, Field, H, Row, Select, Sheet, Stepper, T, C } from './ui';

export default function SetupScreen({ roles, setup, setSetup, game, setGame, goToGame }) {
  const [name, setName] = useState('');
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [poolOpen, setPoolOpen] = useState(false);

  const sorted = useMemo(() => sortRoles(roles, 'faction-name'), [roles]); // wybór roli gracza: frakcja → nazwa
  const alphabetical = useMemo(() => sortRoles(roles, 'name'), [roles]); // pula ról: alfabetycznie
  const roleById = useMemo(() => Object.fromEntries(roles.map((r) => [r.id, r])), [roles]);
  const roleOptions = sorted.map((r) => ({ value: r.id, label: `${r.name} [${r.faction}]`, color: FACTION_COLORS[r.faction] }));

  const players = setup.players;
  const pool = setup.pool || {};
  const poolSize = Object.values(pool).reduce((a, b) => a + b, 0);

  const assigned = players
    .map((p) => roleById[p.roleId])
    .filter(Boolean)
    .map((r) => ({ faction: r.faction, alive: true }));
  const counts = countByFaction(assigned);

  const update = (patch) => setSetup((s) => ({ ...s, ...patch }));
  const setPlayers = (fn) => setSetup((s) => ({ ...s, players: fn(s.players) }));

  const addOne = () => {
    const n = name.trim();
    if (!n) return;
    setPlayers((ps) => [...ps, { id: uid(), name: n, roleId: null }]);
    setName('');
  };

  const addBulk = () => {
    const names = bulkText
      .split(/[\n,;]+/)
      .map((x) => x.trim())
      .filter(Boolean);
    setPlayers((ps) => [...ps, ...names.map((n) => ({ id: uid(), name: n, roleId: null }))]);
    setBulkText('');
    setBulkOpen(false);
  };

  const clearAll = () =>
    Alert.alert('Wyczyścić wszystkich graczy?', 'Lista graczy zostanie usunięta.', [
      { text: 'Anuluj', style: 'cancel' },
      { text: 'Wyczyść', style: 'destructive', onPress: () => setPlayers(() => []) },
    ]);

  const randomize = () => {
    const bag = [];
    Object.entries(pool).forEach(([id, n]) => {
      if (roleById[id]) for (let i = 0; i < n; i++) bag.push(id);
    });
    if (bag.length === 0) return Alert.alert('Pusta pula', 'Najpierw ustaw pulę ról do losowania.');
    if (bag.length < players.length) {
      return Alert.alert('Za mało ról', `W puli jest ${bag.length} ról, a graczy ${players.length}. Dodaj role do puli albo usuń graczy.`);
    }
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    setPlayers((ps) => ps.map((p, i) => ({ ...p, roleId: bag[i] })));
  };

  const start = () => {
    if (players.length === 0) return Alert.alert('Brak graczy', 'Najpierw dodaj graczy.');
    const missing = players.filter((p) => !roleById[p.roleId]);
    if (missing.length) return Alert.alert('Brak ról', `Nie wszyscy gracze mają przypisaną rolę: ${missing.map((p) => p.name).join(', ')}`);
    const doStart = () => {
      const gp = players.map((p) => {
        const r = roleById[p.roleId];
        return { id: p.id, name: p.name, roleId: r.id, roleName: r.name, faction: r.faction, alive: true, markCount: 0 };
      });
      const initialCounts = countByFaction(gp);
      const night = setup.startWith === 'night';
      setGame({
        players: gp,
        initialCounts,
        phase: night ? 'night' : 'day',
        round: night ? 0 : 1, // Dzień N → Noc N → Dzień N+1; start od nocy = Noc 0
        day: freshDay(),
        night: night ? freshNight(gp, roles) : null,
        nightHistory: [],
        lastReport: null,
        winnerOverride: null,
        dismissedVictory: null,
        log: [
          {
            label: 'Start',
            text: `Gra rozpoczęta: ${gp.length} graczy – ${MAIN_FACTIONS.map((f) => `${f} ${initialCounts[f]}`).join(', ')}${initialCounts.Neutralny ? `, Neutralni ${initialCounts.Neutralny}` : ''}.`,
          },
        ],
      });
      goToGame();
    };
    const confirmOverwrite = () =>
      game
        ? Alert.alert('Trwa gra', 'Rozpocząć nową grę? Obecna zostanie nadpisana.', [
            { text: 'Anuluj', style: 'cancel' },
            { text: 'Nowa gra', style: 'destructive', onPress: doStart },
          ])
        : doStart();
    if (players.length < 3) {
      Alert.alert('Mało graczy', 'Masz mniej niż 3 graczy. Czy na pewno chcesz rozpocząć grę testową?', [
        { text: 'Anuluj', style: 'cancel' },
        { text: 'Rozpocznij', onPress: confirmOverwrite },
      ]);
    } else confirmOverwrite();
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <H>Gracze ({players.length})</H>
        <Row style={{ flexWrap: 'nowrap' }}>
          <Field style={{ flex: 1 }} placeholder="Imię gracza" value={name} onChangeText={setName} onSubmitEditing={addOne} returnKeyType="done" />
          <Btn title="Dodaj" onPress={addOne} />
        </Row>
        <Row style={{ marginVertical: 10 }}>
          <Btn small variant="ghost" title="Dodaj wielu graczy" onPress={() => setBulkOpen(true)} />
          <Btn small variant="ghost" title="Wyczyść wszystkich" onPress={clearAll} disabled={!players.length} />
        </Row>

        <Card>
          <T muted style={{ fontSize: 12, marginBottom: 6 }}>
            Początkowy stan frakcji – przy remisie wygrywa strona, która zaczynała z mniejszą liczbą graczy.
          </T>
          <Row style={{ justifyContent: 'space-between' }}>
            {MAIN_FACTIONS.concat(counts.Neutralny ? ['Neutralny'] : []).map((f) => (
              <T key={f} bold color={FACTION_COLORS[f]}>
                {f}: {counts[f]}
              </T>
            ))}
          </Row>
        </Card>

        {players.map((p, i) => {
          const r = roleById[p.roleId];
          return (
            <Card key={p.id} color={r ? FACTION_COLORS[r.faction] : C.border} style={{ paddingVertical: 10 }}>
              <Row style={{ flexWrap: 'nowrap' }}>
                <T bold style={{ width: 22 }}>{i + 1}.</T>
                <T bold style={{ flex: 1 }} numberOfLines={1}>{p.name}</T>
                <Pressable
                  hitSlop={10}
                  onPress={() => setPlayers((ps) => ps.filter((x) => x.id !== p.id))}
                >
                  <Text style={{ color: C.muted, fontSize: 18 }}>✕</Text>
                </Pressable>
              </Row>
              <Select
                style={{ marginTop: 8 }}
                title={`Rola: ${p.name}`}
                value={p.roleId}
                placeholder="Wybierz rolę…"
                options={roleOptions}
                onChange={(roleId) => setPlayers((ps) => ps.map((x) => (x.id === p.id ? { ...x, roleId } : x)))}
              />
            </Card>
          );
        })}

        <H style={{ marginTop: 16 }}>Losowanie ról</H>
        <Card>
          <T muted>
            Pula: {poolSize} ról / {players.length} graczy. Jeśli ról jest więcej niż graczy, losowanie wybierze z nich tyle, ilu jest graczy.
          </T>
          <Row style={{ marginTop: 10 }}>
            <Btn small variant="ghost" title="Ustaw pulę ról" onPress={() => setPoolOpen(true)} />
            <Btn small title="🎲 Losuj role" onPress={randomize} disabled={!players.length} />
          </Row>
        </Card>

        <H style={{ marginTop: 16 }}>Start</H>
        <Row>
          <T muted>Zaczynamy od:</T>
          <Chip label="☀️ Dnia 1" active={setup.startWith === 'day'} onPress={() => update({ startWith: 'day' })} />
          <Chip label="🌙 Nocy 0 (zerowej)" active={setup.startWith === 'night'} onPress={() => update({ startWith: 'night' })} />
        </Row>
        <Btn title="▶ ROZPOCZNIJ ROZGRYWKĘ" onPress={start} style={{ marginTop: 14 }} />
      </ScrollView>

      <Sheet visible={bulkOpen} onClose={() => setBulkOpen(false)} title="Dodaj wielu graczy">
        <T muted style={{ marginBottom: 8 }}>Jedno imię w linii (albo po przecinku).</T>
        <Field multiline value={bulkText} onChangeText={setBulkText} placeholder={'Ania\nBartek\nKuba'} style={{ minHeight: 160 }} />
        <Btn title="Dodaj" onPress={addBulk} style={{ marginTop: 12, marginBottom: 8 }} />
      </Sheet>

      <Sheet visible={poolOpen} onClose={() => setPoolOpen(false)} title={`Pula ról (${poolSize}/${players.length})`}>
        <ScrollView>
          {alphabetical.map((r) => (
            <Row key={r.id} style={{ justifyContent: 'space-between', paddingVertical: 6, flexWrap: 'nowrap' }}>
              <View style={{ flex: 1 }}>
                <T bold>{r.name}</T>
                <T color={FACTION_COLORS[r.faction]} style={{ fontSize: 11 }}>
                  {r.faction} · {r.wakes ? `Noc #${r.priority}` : 'nie budzi się'}
                </T>
              </View>
              <Stepper
                value={pool[r.id] || 0}
                onChange={(v) => update({ pool: { ...pool, [r.id]: v } })}
              />
            </Row>
          ))}
          <Row style={{ marginTop: 12, marginBottom: 8 }}>
            <Btn variant="ghost" title="Wyzeruj" onPress={() => update({ pool: {} })} />
            <Btn title="Gotowe" onPress={() => setPoolOpen(false)} style={{ flex: 1 }} />
          </Row>
        </ScrollView>
      </Sheet>
    </View>
  );
}
