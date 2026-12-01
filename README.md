# Mafia – Prowadzący (Expo Go)

Testowane na Expo SDK 58 (React Native 0.88).

## Uruchomienie

    cd ~/mafia/mafia-manager
    npm install        # tylko za pierwszym razem, jeśli nie ma node_modules
    npx expo start -c --tunnel

Zeskanuj kod QR w Expo Go (telefon w tej samej sieci Wi-Fi; jeśli nie łączy: `npx expo start --tunnel`).

## Pliki (src/mafia/)
- `constants.js` – frakcje, kolory, typy akcji, przykładowe role
- `engine.js` – logika: rozliczanie nocy, głosowanie, warunki wygranej
- `storage.js` – zapisywanie stanu w telefonie (AsyncStorage)
- `ui.js` – przyciski, listy wyboru, okna
- `RolesScreen.js`, `SetupScreen.js`, `GameScreen.js`, `MafiaApp.js` – ekrany
