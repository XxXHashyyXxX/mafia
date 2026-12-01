import { useEffect, useState } from 'react';
import { Vibration } from 'react-native';
import { DAY_SECONDS } from './constants';

// Stoper dyskusji – trzymany wyżej niż ekran gry, żeby nie resetował się przy zmianie fazy/zakładki.
export function useDayTimer() {
  const [left, setLeft] = useState(DAY_SECONDS);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (running && left === 0) {
      setRunning(false);
      Vibration.vibrate([0, 600, 250, 600, 250, 900]);
    }
  }, [left, running]);

  return {
    left,
    running,
    toggle: () => left > 0 && setRunning((r) => !r),
    reset: () => {
      setRunning(false);
      setLeft(DAY_SECONDS);
    },
    add: (s) => setLeft((l) => l + s),
  };
}
