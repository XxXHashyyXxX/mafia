import {
  FACTION_ORDER,
  MAIN_FACTIONS,
  MARKS_TO_DIE,
  RECRUIT_ROLE_NAME,
  ACTION_LABELS,
} from './constants';

const prio = (r) => (r.wakes ? Number(r.priority) || 0 : 99);

// mode: 'faction' (Miasto → Syndykat → Mafia), 'priority-asc', 'priority-desc', 'name'
export function sortRoles(roles, mode = 'faction') {
  const byFaction = (a, b) => (FACTION_ORDER[a.faction] ?? 9) - (FACTION_ORDER[b.faction] ?? 9);
  const byName = (a, b) => a.name.localeCompare(b.name, 'pl');
  const cmp = {
    faction: (a, b) => byFaction(a, b) || prio(a) - prio(b) || byName(a, b),
    'priority-asc': (a, b) => prio(a) - prio(b) || byFaction(a, b) || byName(a, b),
    'priority-desc': (a, b) => prio(b) - prio(a) || byFaction(a, b) || byName(a, b),
    'faction-name': (a, b) => byFaction(a, b) || byName(a, b),
    name: byName,
  }[mode] || ((a, b) => 0);
  return [...roles].sort(cmp);
}

export function sortPlayers(players) {
  return [...players].sort(
    (a, b) =>
      Number(b.alive) - Number(a.alive) ||
      (FACTION_ORDER[a.faction] ?? 9) - (FACTION_ORDER[b.faction] ?? 9) ||
      a.name.localeCompare(b.name, 'pl')
  );
}

export function markBadge(p) {
  return p.markCount ? ` 💀${p.markCount}/${MARKS_TO_DIE}` : '';
}

export function playerLabel(p) {
  return `${p.name} — ${p.roleName} (${p.faction})${markBadge(p)}${p.alive ? '' : ' ✝'}`;
}

export function countByFaction(players, onlyAlive = true) {
  const counts = { Miasto: 0, Syndykat: 0, Mafia: 0, Neutralny: 0 };
  players.forEach((p) => {
    if (onlyAlive && !p.alive) return;
    counts[p.faction] = (counts[p.faction] || 0) + 1;
  });
  return counts;
}

// Frakcja, która zaczynała z mniejszą liczbą graczy, wygrywa remis.
export function tieBreak(factions, initialCounts) {
  if (factions.length === 0) return null;
  const sorted = [...factions].sort((a, b) => (initialCounts[a] || 0) - (initialCounts[b] || 0));
  const starts = sorted.map((f) => `${f} ${initialCounts[f] || 0}`).join(' vs ');
  if (sorted.length > 1 && (initialCounts[sorted[0]] || 0) === (initialCounts[sorted[1]] || 0)) {
    return { faction: null, reason: `Remis remisowy – frakcje zaczynały z tą samą liczbą graczy (${starts}).` };
  }
  return {
    faction: sorted[0],
    reason: `Zgodnie z zasadą remisu wygrywa ${sorted[0]}, ponieważ zaczynała z mniejszą liczbą graczy (${starts}).`,
  };
}

// Zasady z oryginału:
//  • zostaje jedna frakcja → wygrywa,
//  • zostają dwie frakcje z równą liczbą żywych → wygrywa ta, która zaczynała z mniejszą liczbą graczy.
// Dodatkowo: gdy wszyscy giną naraz (prevPlayers = stan sprzed rozliczenia) → ta sama zasada remisu.
export function checkVictory(players, initialCounts, prevPlayers) {
  const alive = countByFaction(players);
  const remaining = MAIN_FACTIONS.filter((f) => alive[f] > 0);
  if (remaining.length === 1) {
    return { faction: remaining[0], reason: `Frakcja ${remaining[0]} wyeliminowała wszystkie pozostałe frakcje!` };
  }
  if (remaining.length === 2 && alive[remaining[0]] === alive[remaining[1]]) {
    const [f1, f2] = remaining;
    const res = tieBreak(remaining, initialCounts);
    return {
      faction: res.faction,
      reason: `Równa liczba żywych graczy (${f1} ${alive[f1]} vs ${f2} ${alive[f2]}). ` + res.reason,
    };
  }
  if (remaining.length === 0 && prevPlayers) {
    const before = countByFaction(prevPlayers);
    const lastStanding = MAIN_FACTIONS.filter((f) => before[f] > 0);
    return tieBreak(lastStanding, initialCounts);
  }
  return null;
}

export function buildNightSteps(players, roles) {
  const byRole = new Map();
  // Jak w oryginale: budzimy każdą rolę obecną w grze (także gdy jej gracz nie żyje – żeby nie zdradzać zgonów).
  players
    .forEach((p) => {
      const role = roles.find((r) => r.id === p.roleId);
      if (!role || !role.wakes) return;
      if (!byRole.has(role.id)) {
        byRole.set(role.id, {
          roleId: role.id,
          roleName: role.name,
          faction: role.faction,
          priority: Number(role.priority) || 0,
          description: role.description,
          actionType: role.actionType || 'Brak',
          actorIds: [],
        });
      }
      byRole.get(role.id).actorIds.push(p.id);
    });
  return [...byRole.values()].sort((a, b) => a.priority - b.priority || a.roleName.localeCompare(b.roleName, 'pl'));
}

// Buduje kolejkę nocy; jeśli noc już trwała (np. przełączono się na dzień i z powrotem),
// zachowuje wpisane akcje i notatki.
export function syncNight(oldNight, players, roles) {
  const steps = buildNightSteps(players, roles);
  const actions = steps.map((s) => {
    const k = oldNight ? oldNight.steps.findIndex((o) => o.roleId === s.roleId) : -1;
    return k >= 0 ? oldNight.actions[k] : { type: s.actionType, targetId: null, note: '' };
  });
  const step = Math.max(0, Math.min(oldNight?.step ?? 0, steps.length - 1));
  return { step, steps, actions };
}

export const freshNight = (players, roles) => syncNight(null, players, roles);

export function freshDay() {
  return { votes: {}, revealed: false, candidates: null, voteRound: 1, eliminated: [] };
}

/**
 * Rozlicza noc. Kolejność (jak w oryginale): blokady → ochrona → naznaczenia → rekrutacja → zabicia → sprawdzenia.
 * Zwraca nowych graczy, raport dla Prowadzącego i wpisy do dziennika.
 */
export function resolveNight(players, night, roles, nightNo) {
  const byId = Object.fromEntries(players.map((p) => [p.id, { ...p }]));
  const name = (id) => byId[id]?.name ?? '?';
  const moderator = [];
  const notes = [];
  const historyEntries = [];

  const entries = night.steps.map((s, i) => ({ step: s, ...night.actions[i] }));

  entries.forEach(({ step, type, targetId, note }) => {
    historyEntries.push({
      roleName: step.roleName,
      faction: step.faction,
      type,
      targetName: targetId ? name(targetId) : null,
      note: note?.trim() || '',
    });
    if (note?.trim()) {
      notes.push(`${step.roleName}${targetId ? ` → ${name(targetId)}` : ''}: ${note.trim()}`);
    }
  });

  // 1. Blokady
  const blocked = new Set(
    entries.filter((e) => e.type === 'Blokada' && e.targetId).map((e) => e.targetId)
  );
  entries
    .filter((e) => e.type === 'Blokada' && e.targetId)
    .forEach((e) => moderator.push(`🚫 ${e.step.roleName} zablokował(a): ${name(e.targetId)}`));

  const effective = entries.filter((e) => {
    if (!e.targetId || e.type === 'Brak' || e.type === 'Blokada') return false;
    const allBlocked = e.step.actorIds.length > 0 && e.step.actorIds.every((id) => blocked.has(id));
    if (allBlocked) {
      moderator.push(`🚫 Akcja „${ACTION_LABELS[e.type]}” roli ${e.step.roleName} nie zadziałała (zablokowana).`);
      return false;
    }
    return true;
  });

  // 2. Ochrona
  const protectedIds = new Set();
  effective
    .filter((e) => e.type === 'Ochrona')
    .forEach((e) => {
      protectedIds.add(e.targetId);
      moderator.push(`🛡️ ${e.step.roleName} chroni: ${name(e.targetId)}`);
    });

  const deaths = [];
  const kill = (id, why) => {
    if (byId[id] && byId[id].alive) {
      byId[id].alive = false;
      deaths.push(id);
      moderator.push(`☠️ ${name(id)} (${byId[id].roleName}, ${byId[id].faction}) ginie – ${why}.`);
    }
  };

  // 3. Naznaczenia
  effective
    .filter((e) => e.type === 'Naznaczenie')
    .forEach((e) => {
      const t = byId[e.targetId];
      if (!t || !t.alive) return;
      t.markCount = (t.markCount || 0) + 1;
      if (t.markCount >= MARKS_TO_DIE) {
        kill(t.id, `${MARKS_TO_DIE}. naznaczenie (${e.step.roleName})`);
      } else {
        moderator.push(`💀 ${t.name} naznaczony(a) przez: ${e.step.roleName} (${t.markCount}/${MARKS_TO_DIE}).`);
      }
    });

  // 4. Rekrutacja (zrekrutowany gracz może jeszcze zginąć tej nocy)
  const recruitRole = roles.find((r) => r.name === RECRUIT_ROLE_NAME);
  effective
    .filter((e) => e.type === 'Rekrutacja')
    .forEach((e) => {
      const t = byId[e.targetId];
      if (!t || !t.alive) {
        moderator.push(`🔗 Rekrutacja ${name(e.targetId)} nieudana – gracz nie żyje.`);
        return;
      }
      if (t.faction === 'Syndykat') {
        moderator.push(`🔗 ${t.name} już należy do Syndykatu – bez zmian.`);
        return;
      }
      moderator.push(`🔗 ${t.name} zrekrutowany(a): ${t.roleName} (${t.faction}) → ${RECRUIT_ROLE_NAME} (Syndykat). Dyskretnie poinformuj tego gracza!`);
      t.roleId = recruitRole?.id ?? null;
      t.roleName = RECRUIT_ROLE_NAME;
      t.faction = 'Syndykat';
    });

  // 5. Zabicia
  effective
    .filter((e) => e.type === 'Zabicie')
    .forEach((e) => {
      if (!byId[e.targetId]?.alive) return;
      if (protectedIds.has(e.targetId)) {
        moderator.push(`✨ ${name(e.targetId)} został(a) zaatakowany(a) przez: ${e.step.roleName}, ale Lekarz/Ochroniarz go uratował(a).`);
      } else {
        kill(e.targetId, `zabity(a) przez: ${e.step.roleName}`);
      }
    });

  // 6. Sprawdzenia (stan sprzed nocy)
  const before = Object.fromEntries(players.map((p) => [p.id, p]));
  effective
    .filter((e) => e.type === 'Sprawdzenie')
    .forEach((e) => {
      const t = before[e.targetId];
      if (t) moderator.push(`🔍 ${e.step.roleName} sprawdza ${t.name}: ${t.roleName} (${t.faction}).`);
    });

  const announce =
    deaths.length === 0
      ? ['Tej nocy nikt nie zginął.']
      : deaths.map((id) => `Tej nocy zginął/zginęła: ${name(id)}.`);

  const newPlayers = players.map((p) => byId[p.id]);
  const log = [
    ...moderator.map((t) => ({ label: `Noc ${nightNo}`, text: t })),
    ...notes.map((t) => ({ label: `Noc ${nightNo}`, text: `📝 ${t}` })),
  ];
  if (log.length === 0) log.push({ label: `Noc ${nightNo}`, text: 'Spokojna noc – brak akcji.' });

  return {
    players: newPlayers,
    report: { nightNo, announce, moderator, notes },
    history: { night: nightNo, entries: historyEntries },
    log,
  };
}

export function tallyVotes(votes) {
  const tally = {};
  Object.values(votes).forEach((t) => {
    if (!t || t === 'abstain') return;
    tally[t] = (tally[t] || 0) + 1;
  });
  const entries = Object.entries(tally).sort((a, b) => b[1] - a[1]);
  const top = entries[0]?.[1] || 0;
  const leaders = entries.filter(([, n]) => n === top && top > 0).map(([id]) => id);
  return { entries, leaders, top };
}
