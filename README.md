# Mafia Master – jak uruchomić (instrukcja krok po kroku)

Aplikacja działa tak: **komputer** uruchamia „serwer”, a **telefon** łączy się z nim przez darmową aplikację **Expo Go**.
Komputer musi być włączony i mieć otwarte okno serwera przez całą grę.

Potrzebujesz:
- komputera z Windowsem i internetem,
- telefonu (Android albo iPhone) z internetem – **nie musi** być w tej samej sieci Wi-Fi co komputer.

Kroki 1–3 robisz **tylko raz**. Przy każdej kolejnej grze zaczynasz od kroku 4.

---

## Krok 1. Telefon: zainstaluj Expo Go *(jednorazowo)*

1. Otwórz **Sklep Play** (Android) albo **App Store** (iPhone).
2. Wyszukaj **Expo Go** i zainstaluj (ikonka: biała/czarna strzałka w kształcie litery „A”, autor: *Expo* lub *650 Industries*).
3. Zakładanie konta **nie jest potrzebne** – jeśli aplikacja o nie prosi, możesz to pominąć.

## Krok 2. Komputer: zainstaluj Node.js *(jednorazowo)*

1. Wejdź na stronę **https://nodejs.org**
2. Kliknij duży przycisk pobierania wersji **LTS** (instalator dla Windows, plik kończący się na `.msi`).
3. Otwórz pobrany plik i klikaj **Next / Dalej** aż do końca, nic nie zmieniając.
   - Jeśli zobaczysz pole „*Automatically install the necessary tools…*” – **nie zaznaczaj** go.
   - Jeśli Windows zapyta „Czy zezwolić tej aplikacji na wprowadzanie zmian?” – kliknij **Tak**.
4. Gdy instalator skończy, kliknij **Finish**.

## Krok 3. Komputer: rozpakuj folder z aplikacją *(jednorazowo)*

1. Dostałeś plik **`mafia-manager-windows.zip`**. Kliknij go **prawym** przyciskiem → **Wyodrębnij wszystkie…**
2. Jako miejsce wpisz samo **`C:\`** i kliknij **Wyodrębnij**. Powstanie folder **`C:\mafia-manager`**.
   - Ważne: nie uruchamiaj niczego „z wnętrza” zipa – najpierw rozpakuj.
   - Lepiej nie wypakowywać na Pulpit, jeśli Pulpit jest w OneDrive – będzie wolniej.

---

## Krok 4. Uruchom serwer *(przy każdej grze)*

1. Otwórz folder `C:\mafia-manager` i **kliknij dwukrotnie** plik **`START.bat`**.
2. Możliwe okienka przy pierwszym uruchomieniu:
   - **„System Windows ochronił ten komputer”** → kliknij **Więcej informacji** → **Uruchom mimo to**.
   - **Zapora systemu Windows / Windows Defender** pyta o dostęp dla „Node.js” → kliknij **Zezwól na dostęp**.
3. Za **pierwszym** razem program pobiera pliki – to może potrwać **kilka minut**. Nie zamykaj okna.
4. Gdy w czarnym oknie pojawi się **kod QR** (kwadrat z kropek) – serwer działa. Przejdź do kroku 5.

> ⚠️ **Nie zamykaj czarnego okna**, dopóki gracie. Zamknięcie okna = wyłączenie serwera.

## Krok 5. Połącz telefon

- **Android:** otwórz **Expo Go** → kliknij **Scan QR code** → skieruj aparat na kod QR na ekranie komputera.
- **iPhone:** otwórz zwykły **Aparat**, skieruj go na kod QR → kliknij pojawiający się napis **„Otwórz w Expo Go”**.

Aplikacja ładuje się chwilę (przy pierwszym razie nawet do minuty – na ekranie widać pasek postępu). Gotowe!

## Krok 6. Koniec gry

Zamknij czarne okno na komputerze (krzyżykiem albo `Ctrl + C`, a potem `T` i Enter).

**Role, gracze i stan gry zapisują się w telefonie**, więc po ponownym połączeniu wszystko będzie na swoim miejscu.

---

## Coś nie działa?

| Co widzisz | Co zrobić |
|---|---|
| W oknie: **„Na tym komputerze nie ma programu Node.js”** | Zrób krok 2. Potem **zamknij okno** i uruchom `START.bat` ponownie. |
| W oknie: **„Node.js jest za stary”** | Zainstaluj aktualną wersję LTS ze strony nodejs.org (krok 2) – zastąpi starą. |
| W oknie: **„Instalacja nie powiodła się”** | Sprawdź internet i uruchom `START.bat` jeszcze raz. |
| W oknie błąd ze słowem **ngrok** / **tunnel** (np. „*tunnel took too long*”) | Zamknij okno i uruchom `START.bat` ponownie. Jeśli dalej nie działa – wyłącz na chwilę antywirusa (innego niż Windows Defender) albo zezwól mu na „ngrok”. |
| Okno **znika od razu** po kliknięciu | Kliknij w pasek adresu folderu, wpisz `cmd` i Enter, a w nowym oknie wpisz `START.bat` i Enter – teraz zobaczysz komunikat błędu. |
| Expo Go: **„incompatible”**, **„SDK”**, **„not supported”** | Zaktualizuj Expo Go w Sklepie Play / App Store. Jeśli nie ma aktualizacji – napisz do autora aplikacji. |
| Telefon kręci się w nieskończoność / „*Something went wrong*” | Sprawdź, czy czarne okno na komputerze nadal jest otwarte. W Expo Go kliknij **Reload**, ewentualnie zeskanuj kod QR jeszcze raz. |
| Czerwony ekran z błędem w aplikacji | Potrząśnij telefonem → **Reload**. Jeśli wraca – zrób zrzut ekranu i wyślij autorowi aplikacji. |
| Telefon się wygasił / wyszedłeś z aplikacji | Otwórz Expo Go – projekt jest na liście „*Recently opened*”. Jeśli nie działa – zeskanuj kod QR ponownie. |

Przy każdym innym problemie: zrób zdjęcie czarnego okna i ekranu telefonu i wyślij je autorowi aplikacji.

---

## Dla programisty

Expo SDK 58 (React Native 0.88), wymaga Node.js ≥ 22.13. Ręczne uruchomienie (np. na Linuksie):

    npm install
    npm install -g @expo/ngrok     # jednorazowo, potrzebne do --tunnel
    npx expo start --tunnel --clear

`START.bat` robi dokładnie to samo na Windowsie (sprawdza Node.js, instaluje zależności i ngrok przy pierwszym uruchomieniu). Używa `cmd`, więc nie przeszkadza mu blokada skryptów PowerShella.

Pliki aplikacji (`src/mafia/`):
- `constants.js` – frakcje, kolory, typy akcji, domyślna baza ról
- `engine.js` – logika: rozliczanie nocy, głosowanie, warunki wygranej
- `storage.js` – zapisywanie stanu w telefonie (AsyncStorage)
- `timer.js` – stoper dyskusji
- `ui.js` – przyciski, listy wyboru, okna
- `RolesScreen.js`, `SetupScreen.js`, `GameScreen.js`, `MafiaApp.js` – ekrany
