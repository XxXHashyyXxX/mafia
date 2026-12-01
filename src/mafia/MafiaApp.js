import React, { useState } from 'react';
import { View, Text, Pressable, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { DEFAULT_ROLES } from './constants';
import { usePersistentState } from './storage';
import { useDayTimer } from './timer';
import { C } from './ui';
import RolesScreen from './RolesScreen';
import SetupScreen from './SetupScreen';
import GameScreen from './GameScreen';

const TABS = [
  { key: 'roles', label: 'Baza ról', icon: '📖' },
  { key: 'setup', label: 'Ustawienia', icon: '👥' },
  { key: 'game', label: 'Prowadzenie gry', icon: '♟️' },
];

export default function MafiaApp() {
  const [roles, setRoles, l1] = usePersistentState('mafia.roles.v2', DEFAULT_ROLES);
  const [setup, setSetup, l2] = usePersistentState('mafia.setup.v1', { players: [], pool: {}, startWith: 'day' });
  const [game, setGame, l3] = usePersistentState('mafia.game.v2', null);
  const [tab, setTab] = useState('setup');
  const timer = useDayTimer();

  const loaded = l1 && l2 && l3;

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top', 'bottom']}>
        <View style={{ paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.border }}>
          <Text style={{ color: C.gold, fontSize: 20, fontWeight: '900', letterSpacing: 2 }}>🕵️ MAFIA MASTER</Text>
          <Text style={{ color: C.muted, fontSize: 12 }}>Panel Prowadzącego Rozgrywkę</Text>
        </View>

        <View style={{ flex: 1 }}>
          {!loaded ? (
            <ActivityIndicator style={{ marginTop: 40 }} color={C.accent} />
          ) : tab === 'roles' ? (
            <RolesScreen roles={roles} setRoles={setRoles} />
          ) : tab === 'setup' ? (
            <SetupScreen roles={roles} setup={setup} setSetup={setSetup} game={game} setGame={setGame} goToGame={() => setTab('game')} />
          ) : (
            <GameScreen game={game} setGame={setGame} roles={roles} timer={timer} goToSetup={() => setTab('setup')} />
          )}
        </View>

        <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: C.border, backgroundColor: C.card }}>
          {TABS.map((t) => (
            <Pressable key={t.key} onPress={() => setTab(t.key)} style={{ flex: 1, alignItems: 'center', paddingVertical: 10 }}>
              <Text style={{ fontSize: 20 }}>{t.icon}</Text>
              <Text style={{ color: tab === t.key ? C.accent : C.muted, fontWeight: tab === t.key ? '700' : '500', fontSize: 12 }}>
                {t.label}
                {t.key === 'game' && game ? ' •' : ''}
              </Text>
            </Pressable>
          ))}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
