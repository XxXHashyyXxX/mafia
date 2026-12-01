import React, { useMemo, useState } from 'react';
import { View, ScrollView, Alert, Text, Pressable } from 'react-native';
import { useKeepAwake } from 'expo-keep-awake';
import { FACTION_COLORS, MAIN_FACTIONS, ACTION_TYPES, ACTION_LABELS, MARKS_TO_DIE } from './constants';
import {
  checkVictory,
  countByFaction,
  freshDay,
  markBadge,
  playerLabel,
  resolveNight,
  sortPlayers,
  syncNight,
  tallyVotes,
  tieBreak,
} from './engine';
import { Btn, Card, Chip, Field, Row, Select, T, C } from './ui';

// Numeracja jak w oryginale: Dzień N → Noc N → Dzień N+1 (start od nocy = Noc 0, „zerowa noc”).
const pushLog = (g, entries) => ({ ...g, log: [...g.log, ...entries] });

// Gdy w jednym rozliczeniu giną wszyscy – zapamiętaj werdykt (liczony ze stanu sprzed rozliczenia).
function withSimultaneousDeath(g, prevPlayers) {
  const alive = countByFaction(g.players);
  if (MAIN_FACTIONS.some((f) => alive[f] > 0)) return g;
  const v = checkVictory(g.players, g.initialCounts, prevPlayers);
  return v ? { ...g, winnerOverride: v } : g;
}

export default function GameScreen({ game, setGame, roles, goToSetup, timer }) {
  useKeepAwake();
  const [view, setView] = useState('game');

  if (!game) {
    return (
      <View style={{ flex: 1, padding: 20, justifyContent: 'center' }}>
        <T bold style={{ textAlign: 'center', fontSize: 20, marginBottom: 6 }}>♟️ Brak aktywnej gry</T>
        <T muted style={{ textAlign: 'center', marginBottom: 16 }}>
          Przejdź do zakładki „Ustawienia”, dodaj graczy i wyznacz role, aby rozpocząć nową partię.
        </T>
        <Btn title="Przejdź do ustawień" onPress={goToSetup} />
      </View>
    );
  }

  const victory = game.winnerOverride || checkVictory(game.players, game.initialCounts);

  const setPhase = (phase) =>
    setGame((g) => {
      if (phase === 'day') {
        if (g.phase === 'nightReport') return startNextDay(g);
        return { ...g, phase: 'day' };
      }
      if (g.phase === 'night' || g.phase === 'nightReport') return g;
      return { ...g, phase: 'night', night: syncNight(g.night, g.players, roles) };
    });

  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 14, paddingTop: 10 }}>
        <StatusBar game={game} setPhase={setPhase} />
        <Row style={{ marginBottom: 8 }}>
          <Chip label="Gra" active={view === 'game'} onPress={() => setView('game')} />
          <Chip label="Gracze" active={view === 'players'} onPress={() => setView('players')} />
          <Chip label={`Dziennik (${game.log.length})`} active={view === 'log'} onPress={() => setView('log')} />
        </Row>
      </View>
      <ScrollView contentContainerStyle={{ padding: 14, paddingTop: 4, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
        {victory && victory.reason !== game.dismissedVictory && (
          <WinnerBanner winner={victory} onClose={() => setGame((g) => ({ ...g, dismissedVictory: victory.reason }))} />
        )}
        {view === 'game' && game.phase === 'day' && <DayPhase game={game} setGame={setGame} setPhase={setPhase} timer={timer} />}
        {view === 'game' && game.phase === 'night' && <NightPhase game={game} setGame={setGame} roles={roles} />}
        {view === 'game' && game.phase === 'nightReport' && <NightReport game={game} onContinue={() => setPhase('day')} />}
        {view === 'players' && <PlayersPanel game={game} setGame={setGame} />}
        {view === 'log' && <LogPanel game={game} />}
        {view === 'game' && <ManualTie game={game} setGame={setGame} victory={victory} />}
      </ScrollView>
    </View>
  );
}

function startNextDay(g) {
  return { ...g, phase: 'day', round: g.round + 1, day: freshDay(), night: null, lastReport: null };
}

function StatusBar({ game, setPhase }) {
  const alive = countByFaction(game.players);
  const isDay = game.phase === 'day';
  const title = isDay ? `☀️ Dzień ${game.round}` : `🌙 Noc ${game.round}`;
  return (
    <Card style={{ paddingVertical: 10 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <T bold style={{ fontSize: 18 }} color={isDay ? C.gold : '#a5b4fc'}>{title}</T>
        <T muted>Żywi: {game.players.filter((p) => p.alive).length} / {game.players.length}</T>
      </Row>
      <Row style={{ marginTop: 6, gap: 12 }}>
        {MAIN_FACTIONS.concat(game.initialCounts.Neutralny ? ['Neutralny'] : []).map((f) => (
          <T key={f} style={{ fontSize: 13 }}>
            <T color={FACTION_COLORS[f]} bold>{f} {alive[f]}</T>
            <T muted style={{ fontSize: 11 }}> (start: {game.initialCounts[f] || 0})</T>
          </T>
        ))}
      </Row>
      <Row style={{ marginTop: 10, flexWrap: 'nowrap' }}>
        <PhaseButton label="☀️ FAZA DNIA" active={isDay} color={C.accent} onPress={() => setPhase('day')} />
        <PhaseButton label="🌙 FAZA NOCY" active={!isDay} color={C.night} onPress={() => setPhase('night')} />
      </Row>
    </Card>
  );
}

function PhaseButton({ label, active, color, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={{ flex: 1, paddingVertical: 9, borderRadius: 8, alignItems: 'center', backgroundColor: active ? color : C.card2 }}
    >
      <Text style={{ color: active ? (color === C.accent ? C.bg : '#fff') : C.muted, fontWeight: '800', fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

function WinnerBanner({ winner, onClose }) {
  const color = winner.faction ? FACTION_COLORS[winner.faction] : C.gold;
  return (
    <Card style={{ borderColor: C.gold, borderWidth: 2, backgroundColor: C.accent + '22' }}>
      <T bold style={{ fontSize: 20, textAlign: 'center' }} color={color}>
        🏆 {winner.faction ? `WYGRYWA FRAKCJA: ${winner.faction.toUpperCase()}!` : 'REMIS REMISOWY!'}
      </T>
      <T style={{ textAlign: 'center', marginVertical: 6 }}>{winner.reason}</T>
      <Btn small variant="ghost" title="Zamknij powiadomienie" onPress={onClose} />
    </Card>
  );
}

// ---------------- DZIEŃ ----------------

function Timer({ timer }) {
  const { left, running } = timer;
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  return (
    <Card>
      <T bold color={C.gold} style={{ fontSize: 12, textAlign: 'center', letterSpacing: 1 }}>STOPER DYSKUSJI DNIA (3 MINUTY)</T>
      <Text style={{ color: left === 0 ? '#f87171' : left <= 30 ? C.warn : C.text, fontSize: 56, fontWeight: '800', textAlign: 'center', fontVariant: ['tabular-nums'] }}>
        {mm}:{ss}
      </Text>
      <Row style={{ justifyContent: 'center' }}>
        <Btn small title={running ? '⏸ Pauza' : '▶ Start'} onPress={timer.toggle} disabled={left === 0} />
        <Btn small variant="ghost" title="↺ Reset" onPress={timer.reset} />
        <Btn small variant="ghost" title="+30s" onPress={() => timer.add(30)} />
      </Row>
    </Card>
  );
}

function DayPhase({ game, setGame, setPhase, timer }) {
  const day = game.day;
  const alive = sortPlayers(game.players.filter((p) => p.alive));
  const byId = Object.fromEntries(game.players.map((p) => [p.id, p]));
  const candidates = day.candidates ? day.candidates.map((id) => byId[id]).filter((p) => p && p.alive) : alive;
  const runoff = !!day.candidates;

  const setDay = (patch) => setGame((g) => ({ ...g, day: { ...g.day, ...patch } }));
  const options = [
    { value: 'abstain', label: '— Wstrzymuje się / brak głosu —', color: C.muted },
    ...candidates.map((p) => ({ value: p.id, label: `Głos na: ${playerLabel(p)}`, color: FACTION_COLORS[p.faction] })),
  ];

  const { entries, leaders, top } = tallyVotes(day.votes);
  const votersFor = (id) => alive.filter((v) => day.votes[v.id] === id).map((v) => v.name);

  const reveal = () => {
    if (!Object.values(day.votes).some((v) => v && v !== 'abstain')) return Alert.alert('Brak głosów', 'Nie oddano żadnych głosów!');
    setDay({ revealed: true });
  };

  const execute = (targetId) => {
    const t = byId[targetId];
    setGame((g) => {
      const prev = g.players;
      const voteLines = Object.entries(g.day.votes)
        .filter(([, tId]) => tId && tId !== 'abstain')
        .map(([v, tId]) => `${byId[v]?.name} → ${byId[tId]?.name}`)
        .join(', ');
      const ng = pushLog(
        {
          ...g,
          players: g.players.map((p) => (p.id === targetId ? { ...p, alive: false } : p)),
          day: { ...freshDay(), eliminated: [...(g.day.eliminated || []), t.name] },
        },
        [
          { label: `Dzień ${g.round}`, text: `🗳️ Głosy${g.day.voteRound > 1 ? ' (dogrywka)' : ''}: ${voteLines}` },
          { label: `Dzień ${g.round}`, text: `⚖️ Gracz ${t.name} (${t.roleName}, ${t.faction}) został wyeliminowany w głosowaniu dnia!` },
        ]
      );
      return withSimultaneousDeath(ng, prev);
    });
    Alert.alert('Wyeliminowano', `Gracz ${t.name} został wyeliminowany! Czy chcesz przejść do Nocy ${game.round}?`, [
      { text: 'Zostań w dniu', style: 'cancel' },
      { text: '🌙 Przejdź do nocy', onPress: () => setPhase('night') },
    ]);
  };

  return (
    <View>
      <Timer timer={timer} />

      {day.eliminated?.length > 0 && (
        <Card>
          <T>⚖️ Wyeliminowani dziś: <T bold>{day.eliminated.join(', ')}</T></T>
        </Card>
      )}

      <Card style={runoff ? { borderColor: '#f87171' } : null}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T bold color={C.gold} style={{ fontSize: 16 }}>🗳️ Tajne głosowanie dnia</T>
          {runoff && <T bold color="#f87171" style={{ fontSize: 12 }}>DOGRYWKA REMISOWA</T>}
        </Row>
        <T muted style={{ fontSize: 12, marginTop: 2 }}>
          Wprowadź tajnie głos każdego gracza. Po ujawnieniu wszyscy poznają wyniki.
        </T>
        {runoff && (
          <T color="#fca5a5" style={{ fontSize: 12, marginTop: 6 }}>
            ⚠️ Remis w poprzednim głosowaniu! W dogrywce głosujemy wyłącznie na: {candidates.map((p) => p.name).join(', ')}.
          </T>
        )}
      </Card>

      {!day.revealed ? (
        <>
          {alive.map((p) => (
            <Card key={p.id} color={FACTION_COLORS[p.faction]} style={{ paddingVertical: 10 }}>
              <T bold>
                {p.name} <T muted style={{ fontSize: 12 }}>({p.roleName}){markBadge(p)}</T>
              </T>
              <Select
                style={{ marginTop: 6 }}
                title={`Głos: ${p.name}`}
                value={day.votes[p.id] || 'abstain'}
                options={options}
                onChange={(v) => setDay({ votes: { ...day.votes, [p.id]: v } })}
              />
            </Card>
          ))}
          <Btn title="👁 Ujawnij głosy i przelicz" onPress={reveal} />
          <Btn small variant="ghost" title="Wyczyść oddane głosy" onPress={() => setDay({ votes: {} })} style={{ marginTop: 8 }} />
        </>
      ) : (
        <>
          <Card>
            <T bold color={C.gold} style={{ marginBottom: 6 }}>Wyniki głosowania (jawna rozpiska):</T>
            {entries.map(([id, n]) => (
              <View key={id} style={{ marginBottom: 6 }}>
                <T bold color={leaders.includes(id) ? C.gold : undefined}>
                  {byId[id]?.name}: {n} głos(ów)
                </T>
                <T muted style={{ fontSize: 12 }}>Głosujący: {votersFor(id).join(', ')}</T>
              </View>
            ))}
            {alive.filter((v) => !day.votes[v.id] || day.votes[v.id] === 'abstain').length > 0 && (
              <T muted style={{ fontSize: 12 }}>
                Wstrzymali się: {alive.filter((v) => !day.votes[v.id] || day.votes[v.id] === 'abstain').map((v) => v.name).join(', ')}
              </T>
            )}
          </Card>
          {leaders.length === 1 && (
            <Btn variant="danger" title={`☠️ Wyeliminuj: ${byId[leaders[0]].name}`} onPress={() => execute(leaders[0])} />
          )}
          {leaders.length > 1 && (
            <Card style={{ borderColor: '#f87171' }}>
              <T bold color="#fca5a5">⚖️ REMIS POMIĘDZY: {leaders.map((id) => byId[id].name).join(', ')} ({top} głosów)</T>
              <T muted style={{ fontSize: 12, marginVertical: 6 }}>
                Remis powoduje, że głosowanie odbywa się ponownie, ale głosujemy wyłącznie pomiędzy opcjami remisowymi.
              </T>
              <Btn
                variant="danger"
                title="Rozpocznij dogrywkę remisową"
                onPress={() => setDay({ candidates: leaders, votes: {}, revealed: false, voteRound: day.voteRound + 1 })}
              />
            </Card>
          )}
          <Row style={{ marginTop: 8 }}>
            <Btn small variant="ghost" title="← Popraw głosy" onPress={() => setDay({ revealed: false })} />
            <Btn small variant="ghost" title="Wyczyść oddane głosy" onPress={() => setDay({ votes: {}, revealed: false })} />
          </Row>
        </>
      )}
    </View>
  );
}

function ManualTie({ game, setGame, victory }) {
  if (victory) return null;
  const declare = () => {
    const alive = countByFaction(game.players);
    const res = tieBreak(MAIN_FACTIONS.filter((f) => alive[f] > 0), game.initialCounts);
    if (!res) return;
    Alert.alert('Ogłosić remis?', res.reason, [
      { text: 'Anuluj', style: 'cancel' },
      { text: 'Ogłoś', onPress: () => setGame((g) => pushLog({ ...g, winnerOverride: res }, [{ label: 'Koniec', text: `🤝 ${res.reason}` }])) },
    ]);
  };
  return <Btn small variant="ghost" title="🤝 Ogłoś remis ręcznie (wg liczebności startowej)" onPress={declare} style={{ marginTop: 24 }} />;
}

// ---------------- NOC ----------------

function NightPhase({ game, setGame, roles }) {
  const [showHistory, setShowHistory] = useState(false);
  const night = game.night;
  const steps = night.steps;
  const i = night.step;
  const step = steps[i];
  const action = night.actions[i];
  const byId = Object.fromEntries(game.players.map((p) => [p.id, p]));

  const targetOptions = useMemo(
    () =>
      sortPlayers(game.players.filter((p) => p.alive)).map((p) => ({
        value: p.id,
        label: playerLabel(p),
        color: FACTION_COLORS[p.faction],
      })),
    [game.players]
  );

  const setNight = (patch) => setGame((g) => ({ ...g, night: { ...g.night, ...patch } }));
  const setAction = (patch) =>
    setGame((g) => ({
      ...g,
      night: { ...g.night, actions: g.night.actions.map((a, k) => (k === g.night.step ? { ...a, ...patch } : a)) },
    }));

  const finish = () =>
    setGame((g) => {
      const res = resolveNight(g.players, g.night, roles, g.round);
      const ng = pushLog(
        { ...g, players: res.players, lastReport: res.report, nightHistory: [...g.nightHistory, res.history], phase: 'nightReport', night: null },
        res.log
      );
      return withSimultaneousDeath(ng, g.players);
    });

  const confirmFinish = () =>
    Alert.alert('Zakończyć noc?', 'Akcje zostaną przeliczone (zgony, ochrona, rekrutacja, naznaczenia).', [
      { text: 'Anuluj', style: 'cancel' },
      { text: 'Zakończ noc', onPress: finish },
    ]);

  const clearActions = () =>
    Alert.alert('Wyczyścić akcje tej nocy?', 'Cele i notatki wszystkich ról tej nocy zostaną usunięte.', [
      { text: 'Anuluj', style: 'cancel' },
      { text: 'Wyczyść', style: 'destructive', onPress: () => setGame((g) => ({ ...g, night: { ...syncNight(null, g.players, roles), step: g.night.step } })) },
    ]);

  return (
    <View>
      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <T bold color="#a5b4fc">🌙 Asystent przebiegu nocy</T>
          <T muted>{steps.length ? `Krok ${i + 1} z ${steps.length}` : 'Brak ról'}</T>
        </Row>
        <Row style={{ marginTop: 8, gap: 4 }}>
          {steps.map((st, k) => (
            <Pressable
              key={st.roleId}
              onPress={() => setNight({ step: k })}
              hitSlop={6}
              style={{ height: 8, flex: 1, minWidth: 6, borderRadius: 4, backgroundColor: k === i ? '#fff' : k < i ? FACTION_COLORS[st.faction] : C.card2 }}
            />
          ))}
        </Row>
      </Card>

      {!step && (
        <Card>
          <T muted>Brak aktywnych ról budzących się w nocy. Możesz od razu zakończyć noc.</T>
        </Card>
      )}

      {step && (
        <Card color={FACTION_COLORS[step.faction]}>
          <T muted style={{ fontSize: 12 }}>Priorytet nocy: #{step.priority}</T>
          <T bold style={{ fontSize: 22 }}>{step.roleName}</T>
          <T bold color={FACTION_COLORS[step.faction]} style={{ fontSize: 12 }}>{step.faction}</T>
          <View style={{ backgroundColor: C.card2, borderRadius: 8, padding: 10, marginVertical: 10 }}>
            <T bold color={C.gold} style={{ fontSize: 11 }}>📜 INSTRUKCJA / DZIAŁANIE ROLI</T>
            <T style={{ marginTop: 4 }}>{step.description || 'Brak opisu.'}</T>
          </View>
          <T muted>
            Gracz(e) z tą rolą: {step.actorIds.map((id) => `${byId[id]?.name}${byId[id]?.alive ? '' : ' (martwy)'}`).join(', ')}
          </T>
          {step.actorIds.every((id) => !byId[id]?.alive) && (
            <T color={C.warn} style={{ marginTop: 4 }}>
              Brak żyjących graczy z tą rolą – wywołaj ją dla pozoru i nie wybieraj celu.
            </T>
          )}

          <T muted style={{ marginTop: 12 }}>Typ akcji / efektu</T>
          <Row style={{ marginTop: 6 }}>
            {ACTION_TYPES.map((a) => (
              <Chip key={a} label={ACTION_LABELS[a]} color={C.night} active={action.type === a} onPress={() => setAction({ type: a })} />
            ))}
          </Row>

          <T muted style={{ marginTop: 12 }}>Cel (gracz)</T>
          <Row style={{ flexWrap: 'nowrap', marginTop: 6 }}>
            <Select
              style={{ flex: 1 }}
              title={`Cel: ${step.roleName}`}
              value={action.targetId}
              placeholder="-- Wybierz cel --"
              options={targetOptions}
              onChange={(targetId) => setAction({ targetId })}
            />
            {action.targetId && <Btn small variant="ghost" title="✕" onPress={() => setAction({ targetId: null })} />}
          </Row>
          {action.targetId && byId[action.targetId]?.markCount > 0 && (
            <T color={C.warn} style={{ marginTop: 6 }}>
              💀 {byId[action.targetId].name} był(a) już naznaczony(a) ({byId[action.targetId].markCount}/{MARKS_TO_DIE}).
            </T>
          )}

          <T muted style={{ marginTop: 12 }}>Notatka moderatora (trafi do raportu i dziennika)</T>
          <Field
            multiline
            value={action.note}
            onChangeText={(note) => setAction({ note })}
            placeholder="np. Gracz X wywieziony na czas dnia"
          />
        </Card>
      )}

      <Row style={{ flexWrap: 'nowrap' }}>
        <Btn variant="ghost" title="← Poprzedni" disabled={i === 0 || !step} onPress={() => setNight({ step: i - 1 })} style={{ flex: 1 }} />
        {i < steps.length - 1 ? (
          <Btn variant="night" title="Następny krok →" onPress={() => setNight({ step: i + 1 })} style={{ flex: 1 }} />
        ) : (
          <Btn variant="night" title="✨ Zakończ noc" onPress={confirmFinish} style={{ flex: 1 }} />
        )}
      </Row>

      <CurrentNightSummary night={night} byId={byId} onClear={clearActions} />

      <Btn variant="night" title="✨ ZAKOŃCZ NOC I PRZELICZ AKCJE" onPress={confirmFinish} style={{ marginTop: 8 }} />

      <Btn
        small
        variant="ghost"
        title={showHistory ? 'Ukryj historię poprzednich nocy' : `🕘 Historia i notatki z poprzednich nocy (${game.nightHistory.length})`}
        onPress={() => setShowHistory((v) => !v)}
        style={{ marginTop: 16 }}
      />
      {showHistory && <NightHistory history={game.nightHistory} />}
      <Btn
        small
        variant="ghost"
        title="↻ Odśwież kolejkę nocy (po zmianie ról)"
        onPress={() => setGame((g) => ({ ...g, night: syncNight(g.night, g.players, roles) }))}
        style={{ marginTop: 8 }}
      />
    </View>
  );
}

function CurrentNightSummary({ night, byId, onClear }) {
  const rows = night.steps
    .map((st, k) => ({ st, a: night.actions[k] }))
    .filter(({ a }) => a.targetId || a.note?.trim());
  return (
    <Card style={{ marginTop: 16 }}>
      <Row style={{ justifyContent: 'space-between', marginBottom: 6 }}>
        <T bold>📋 Zapisane akcje bieżącej nocy</T>
        {rows.length > 0 && (
          <Pressable onPress={onClear} hitSlop={8}>
            <T color="#f87171" style={{ fontSize: 12 }}>Wyczyść</T>
          </Pressable>
        )}
      </Row>
      {rows.length === 0 && <T muted>Brak zapisanych akcji tej nocy.</T>}
      {rows.map(({ st, a }) => (
        <View key={st.roleId} style={{ marginBottom: 4 }}>
          <T color={FACTION_COLORS[st.faction]}>
            {st.roleName} [{ACTION_LABELS[a.type]}]: {a.targetId ? `${byId[a.targetId]?.name} (${byId[a.targetId]?.roleName})` : 'brak celu'}
          </T>
          {a.note?.trim() ? <T muted>📝 „{a.note.trim()}”</T> : null}
        </View>
      ))}
    </Card>
  );
}

function NightHistory({ history }) {
  if (!history.length) return <T muted style={{ marginTop: 8 }}>Brak historii z poprzednich nocy.</T>;
  return (
    <View style={{ marginTop: 8 }}>
      {[...history].reverse().map((h, k) => (
        <Card key={k}>
          <T bold color="#a5b4fc">Noc {h.night}</T>
          {h.entries.filter((e) => e.targetName || e.note).length === 0 && <T muted>Brak akcji.</T>}
          {h.entries
            .filter((e) => e.targetName || e.note)
            .map((e, j) => (
              <View key={j} style={{ marginTop: 4 }}>
                <T color={FACTION_COLORS[e.faction]}>
                  • {e.roleName} [{ACTION_LABELS[e.type] || e.type}] ➔ {e.targetName || 'brak celu'}
                </T>
                {e.note ? <T color={C.gold}>  📝 „{e.note}”</T> : null}
              </View>
            ))}
        </Card>
      ))}
    </View>
  );
}

function NightReport({ game, onContinue }) {
  const r = game.lastReport;
  return (
    <View>
      <T bold style={{ fontSize: 18, marginBottom: 8 }} color={C.gold}>📜 Raport Nocy {r.nightNo} dla Moderatora</T>
      <Card style={{ borderColor: C.accent }}>
        <T bold style={{ fontSize: 16, marginBottom: 6 }}>📣 Do ogłoszenia graczom</T>
        {r.announce.map((t, k) => (
          <T key={k} style={{ fontSize: 16 }}>{t}</T>
        ))}
      </Card>
      <Card>
        <T bold style={{ marginBottom: 6 }}>🕵️ Co się wydarzyło</T>
        {r.moderator.length === 0 && <T muted>Spokojna noc – brak skutecznych akcji.</T>}
        {r.moderator.map((t, k) => (
          <T key={k} style={{ marginBottom: 4 }}>{t}</T>
        ))}
      </Card>
      {r.notes.length > 0 && (
        <Card>
          <T bold style={{ marginBottom: 6 }}>📝 Notatki moderatora</T>
          {r.notes.map((t, k) => (
            <T key={k} style={{ marginBottom: 4 }} color={C.gold}>{t}</T>
          ))}
        </Card>
      )}
      <Btn title={`☀️ Rozpocznij Dzień ${game.round + 1}`} onPress={onContinue} />
    </View>
  );
}

// ---------------- GRACZE / DZIENNIK ----------------

function PlayersPanel({ game, setGame }) {
  const toggle = (p) =>
    setGame((g) =>
      pushLog(
        {
          ...g,
          winnerOverride: null,
          players: g.players.map((x) => (x.id === p.id ? { ...x, alive: !x.alive } : x)),
        },
        [{ label: 'Ręczna zmiana', text: `✋ Ręcznie zmieniono status gracza ${p.name} na ${p.alive ? 'Martwy' : 'Żywy'}.` }]
      )
    );
  const clearMarks = (p) => setGame((g) => ({ ...g, players: g.players.map((x) => (x.id === p.id ? { ...x, markCount: 0 } : x)) }));

  return (
    <View>
      <T muted style={{ marginBottom: 8 }}>Ręczna zmiana stanu graczy.</T>
      {sortPlayers(game.players).map((p) => (
        <Card key={p.id} color={FACTION_COLORS[p.faction]} style={{ opacity: p.alive ? 1 : 0.55, paddingVertical: 10 }}>
          <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
            <View style={{ flex: 1 }}>
              <T bold style={{ textDecorationLine: p.alive ? 'none' : 'line-through' }} color={p.alive ? undefined : '#f87171'}>
                {p.name}{markBadge(p)}
              </T>
              <T color={FACTION_COLORS[p.faction]} style={{ fontSize: 13 }}>
                {p.roleName} [{p.faction}]
              </T>
            </View>
            {p.markCount > 0 && <Btn small variant="ghost" title="Zdejmij 💀" onPress={() => clearMarks(p)} />}
            <Btn small variant={p.alive ? 'danger' : 'ghost'} title={p.alive ? '☠️ Uśmierć' : '❤️ Ożyw'} onPress={() => toggle(p)} />
          </Row>
        </Card>
      ))}
    </View>
  );
}

function LogPanel({ game }) {
  const groups = [];
  game.log.forEach((e) => {
    const last = groups[groups.length - 1];
    if (last && last.label === e.label) last.items.push(e.text);
    else groups.push({ label: e.label, items: [e.text] });
  });
  return (
    <View>
      {[...groups].reverse().map((g, k) => (
        <Card key={k}>
          <T bold color={C.gold} style={{ marginBottom: 4 }}>[{g.label}]</T>
          {g.items.map((t, j) => (
            <T key={j} style={{ marginBottom: 3 }}>{t}</T>
          ))}
        </Card>
      ))}
    </View>
  );
}
