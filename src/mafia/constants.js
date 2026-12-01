export const FACTIONS = ['Miasto', 'Syndykat', 'Mafia', 'Neutralny'];
export const MAIN_FACTIONS = ['Miasto', 'Syndykat', 'Mafia'];
export const FACTION_ORDER = { Miasto: 0, Syndykat: 1, Mafia: 2, Neutralny: 3 };

export const FACTION_COLORS = {
  Miasto: '#34d399',
  Syndykat: '#38bdf8',
  Mafia: '#f87171',
  Neutralny: '#c084fc',
};

export const ACTION_TYPES = [
  'Zabicie',
  'Naznaczenie',
  'Ochrona',
  'Rekrutacja',
  'Sprawdzenie',
  'Blokada',
  'Brak',
];

export const ACTION_LABELS = {
  Zabicie: 'Zabicie',
  Naznaczenie: 'Naznaczenie',
  Ochrona: 'Ochrona',
  Rekrutacja: 'Rekrutacja do Syndykatu',
  Sprawdzenie: 'Sprawdzenie / Inne',
  Blokada: 'Blokada',
  Brak: 'Brak (tylko notatka)',
};

export const RECRUIT_ROLE_NAME = 'Członek Syndykatu';
export const MARKS_TO_DIE = 2;
export const DAY_SECONDS = 180;

// Domyślna baza ról (z Mafia Master). Wszystkie można edytować w zakładce „Role”.
export const DEFAULT_ROLES = [
  // --- MIASTO ---
  {id: "r16",name: "Detektyw Cattani",faction: "Miasto",wakes: true,priority: 2,actionType: "Sprawdzenie",description: "Budzi się każdej nocy i poznaje frakcję osoby, którą wybierze."},
  {id: "r17",name: "Szeryf",faction: "Miasto",wakes: false,priority: 99,actionType: "Brak",description: "Po śmierci Cattaniego przejmuje jego funkcję."},
  {id: "r18",name: "Lekarz",faction: "Miasto",wakes: true,priority: 4,actionType: "Ochrona",description: "Każdej nocy wybiera osobę, którą ratuje od zabicia przez mafię."},
  {id: "r19",name: "Urzędnik",faction: "Miasto",wakes: true,priority: 12,actionType: "Sprawdzenie",description: "Na początku gry sprawdza dokładną tożsamość jednej osoby. Ta osoba poznaje również jego."},
  {id: "r20",name: "Szybki (Miasto)",faction: "Miasto",wakes: false,priority: 99,actionType: "Brak",description: "Wygrywa pojedynki."},
  {id: "r21",name: "Sędzia",faction: "Miasto",wakes: false,priority: 99,actionType: "Brak",description: "Decyduje o odbywaniu się pojedynków i rozstrzyga remisy. Sprawiedliwość jest ślepa - wszyscy w tym czasie zamykają oczy."},
  {id: "r22",name: "Twardziel",faction: "Miasto",wakes: false,priority: 99,actionType: "Brak",description: "Po zabiciu przez mafię przeżywa jeszcze jedną kolejkę."},
  {id: "r23",name: "Emo",faction: "Miasto",wakes: false,priority: 99,actionType: "Brak",description: "Ma dwa życia."},
  {id: "r24",name: "Adwokat",faction: "Miasto",wakes: false,priority: 99,actionType: "Brak",description: "Może raz w ciągu gry oddalić od głosowania kandydaturę dowolnej osoby. Nie można w tym dniu na nią głosować."},
  {id: "r25",name: "Grabarz",faction: "Miasto",wakes: false,priority: 99,actionType: "Brak",description: "Kiedy zginie w głosowaniu w dzień, może zabrać ze sobą do grobu jedną osobę."},
  {id: "r26",name: "Julia",faction: "Miasto",wakes: false,priority: 99,actionType: "Brak",description: "Gdy Romeo zginie, ona umiera następnej nocy."},
  {id: "r27",name: "Lichwiarz",faction: "Miasto",wakes: false,priority: 99,actionType: "Brak",description: "W wypadku sprawdzenia przez miasto ukazuje się jako zły."},
  {id: "r28",name: "Szklarz",faction: "Miasto",wakes: false,priority: 99,actionType: "Brak",description: "Przed szklarzem stoi szyba. W razie strzału szyba odbija strzał na pierwszą osobę na prawo, ale działa tylko jeden raz."},
  {id: "r29",name: "Ochroniarz",faction: "Miasto",wakes: true,priority: 5,actionType: "Ochrona",description: "Każdej nocy wybiera osobę, którą będzie chronił. Jeśli wybrana osoba musi umrzeć, ochroniarz ginie zamiast niej (ma pierwszeństwo przed lekarzem)."},
  {id: "r30",name: "Kolejarz",faction: "Miasto",wakes: true,priority: 13,actionType: "Blokada",description: "Każdej nocy może wywieźć jedną osobę z miasta. Ta osoba nie może zostać zabita przez mafię i następnego dnia nie może się odzywać."},
  {id: "r31",name: "Sniper",faction: "Miasto",wakes: true,priority: 14,actionType: "Zabicie",description: "Raz w ciągu gry w nocy może zabić dowolną osobę. Jeżeli zabił kogoś z miasta, to sam również ginie."},
  {id: "r32",name: "Hazardzista",faction: "Miasto",wakes: true,priority: 15,actionType: "Sprawdzenie",description: "Każdej nocy prowadzący rzuca kością. Jeżeli wypadnie '1', hazardzista traci życie. Jeżeli '6', to otrzymuje dodatkowe (może mieć tylko jedno dodatkowe życie)."},
  {id: "r33",name: "Burmistrz",faction: "Miasto",wakes: false,priority: 99,actionType: "Brak",description: "W dowolnym momencie gry może się ujawnić – od tej chwili jego głosy są liczone jako trzy."},
  {id: "r34",name: "Plotkara",faction: "Miasto",wakes: true,priority: 16,actionType: "Sprawdzenie",description: "Zerowej nocy poznaje kartę wybranej osoby. Każdej kolejnej nocy jest pytana, czy chce wypuścić plotkę (jeśli potwierdzi, prowadzący podaje poznaną kartę przy porannych statystykach)."},
  {id: "r35",name: "Dostawca pizzy",faction: "Miasto",wakes: false,priority: 99,actionType: "Brak",description: "Mafia poznaje go zerowej nocy. Dopóki w mafii są przynajmniej dwie osoby, mafia nie może go zabić w głosowaniu nocnym."},
  {id: "r36",name: "Sklepikarz",faction: "Miasto",wakes: false,priority: 99,actionType: "Brak",description: "Zerowej nocy sklepikarze się poznają."},
  {id: "r37",name: "Miastowy",faction: "Miasto",wakes: false,priority: 99,actionType: "Brak",description: "Zwykły obywatel."},
  // --- SYNDYKAT ---
  {id: "r38",name: "Szef syndykatu",faction: "Syndykat",wakes: false,priority: 99,actionType: "Brak",description: "Zna wszystkich członków syndykatu."},
  {id: "r39",name: "Święty",faction: "Syndykat",wakes: false,priority: 99,actionType: "Brak",description: "Gdy zginie na skutek głosowania, giną z nim wszyscy głosujący na niego."},
  {id: "r40",name: "Czasowstrzymywacz",faction: "Syndykat",wakes: true,priority: 17,actionType: "Blokada",description: "Raz w ciągu gry może natychmiastowo zakończyć dzień."},
  {id: "r41",name: "Charon",faction: "Syndykat",wakes: true,priority: 18,actionType: "Zabicie",description: "Raz w ciągu gry może wywieźć dwie osoby – wraz z nimi opuszcza rozgrywkę."},
  {id: "r42",name: "Wariat",faction: "Syndykat",wakes: false,priority: 99,actionType: "Brak",description: "Raz w ciągu gry może się ujawnić za dnia i zabić dowolną osobę (sam przy tym nie ginie)."},
  {id: "r43",name: "Anioł śmierci",faction: "Syndykat",wakes: true,priority: 19,actionType: "Naznaczenie",description: "Każdej nocy naznacza jedną osobę. Jeżeli jakaś osoba dostanie dwa naznaczenia, to jest usuwana z gry."},
  {id: "r44",name: "Wampir",faction: "Syndykat",wakes: true,priority: 20,actionType: "Rekrutacja",description: "Zerowej nocy wybiera jedną osobę. Jeżeli ta osoba zginie w nocy, przechodzi do syndykatu (traci swoją dotychczasową funkcję)."},
  {id: "r45",name: "Listonosz",faction: "Syndykat",wakes: false,priority: 99,actionType: "Brak",description: "Zerowej nocy poznaje wszystkich miastowych."},
  {id: "r46",name: "Iluzjonista",faction: "Syndykat",wakes: false,priority: 99,actionType: "Brak",description: "Wygrywa bezwarunkowo pierwszy pojedynek, w którym bierze udział (pokonuje nawet szybkiego)."},
  {id: "r47",name: "Diabolistka",faction: "Syndykat",wakes: true,priority: 21,actionType: "Rekrutacja",description: "Może raz na grę w nocy przed wywołaniem pierwszej nocnej funkcji wydać diaboliczny śmiech i wskazać osobę, która staje się zwykłym członkiem syndykatu."},
  {id: "r48",name: "Barman",faction: "Syndykat",wakes: true,priority: 22,actionType: "Blokada",description: "Raz na grę w nocy może przesunąć strzał mafii, wskazując wtedy, o ile osób i w którą stronę."},
  {id: "r49",name: "Kosiarz",faction: "Syndykat",wakes: false,priority: 99,actionType: "Brak",description: "Jeżeli zostanie zabity, w następnej fazie gry nikt nie ginie (np. jeśli zginie w nocy, nikt nie umiera w dzień, i na odwrót)."},
  {id: "r50",name: "Sprzątacz",faction: "Syndykat",wakes: true,priority: 23,actionType: "Zabicie",description: "Budzi się po lekarzu i wybiera jedną osobę, którą chce dobić."},
  // --- MAFIA ---
  {id: "r1",name: "Szef Mafii",faction: "Mafia",wakes: true,priority: 6,actionType: "Zabicie",description: "Ma najwyższą rangę w swojej mafii. W razie niezgody decyduje samodzielnie."},
  {id: "r2",name: "Ojciec Chrzestny",faction: "Mafia",wakes: true,priority: 3,actionType: "Sprawdzenie",description: "W wypadku sprawdzenia ukazuje się jako dobry. W wyniku sprawdzenia przez detektywa jest pokazywana jako mafia."},
  {id: "r3",name: "Szantażysta",faction: "Mafia",wakes: true,priority: 1,actionType: "Naznaczenie",description: "Osoba, którą wybierze na początku gry, nie może robić nic na jego niekorzyść. Jeżeli ta osoba jednak zrobi coś na niekorzyść szantażysty, ginie następnej nocy."},
  {id: "r4",name: "Szybki (Mafia)",faction: "Mafia",wakes: false,priority: 99,actionType: "Brak",description: "Wygrywa pojedynki. Pojedynek między dwoma szybkimi jest rozgrywany normalnie."},
  {id: "r5",name: "Terrorysta",faction: "Mafia",wakes: false,priority: 99,actionType: "Brak",description: "Gdy zostanie zabity, giną z nim jego sąsiedzi (osoby po jego obu stronach)."},
  {id: "r6",name: "Dealer",faction: "Mafia",wakes: true,priority: 7,actionType: "Blokada",description: "Każdej nocy wskazuje jedną osobę, która w następnym dniu nie może się odzywać."},
  {id: "r7",name: "Romeo",faction: "Mafia",wakes: true,priority: 8,actionType: "Sprawdzenie",description: "Zerowej nocy poznaje Julię. Gdy ona zginie, on umiera następnej nocy."},
  {id: "r8",name: "Fryzjer",faction: "Mafia",wakes: false,priority: 99,actionType: "Brak",description: "Gdy miasto go sprawdzi, dostaje jeszcze jedno sprawdzenie."},
  {id: "r9",name: "Syn szefa",faction: "Mafia",wakes: false,priority: 99,actionType: "Brak",description: "Następnej nocy po tym, jak zginie, mafii przysługują dwa strzały."},
  {id: "r10",name: "Truciciel",faction: "Mafia",wakes: true,priority: 9,actionType: "Zabicie",description: "Raz w ciągu gry w trakcie fazy mafii może wskazać jedną osobę. Osoba ta umiera dwie noce później. Jeżeli w nocy, kiedy trucizna ma zadziałać, czuwa przy niej lekarz, osoba ta przeżywa."},
  {id: "r11",name: "Oligarcha",faction: "Mafia",wakes: false,priority: 99,actionType: "Brak",description: "Jeżeli w trakcie dnia zostanie przegołosowana jego śmierć, nic mu się nie dzieje. Działa to tylko jeden raz."},
  {id: "r12",name: "Nocny stróż",faction: "Mafia",wakes: false,priority: 99,actionType: "Brak",description: "Jeśli sprawdzi go detektyw, sprawdzający natychmiast ginie."},
  {id: "r13",name: "Agent",faction: "Mafia",wakes: true,priority: 10,actionType: "Sprawdzenie",description: "Budzi się z drugą mafią, udając, że jest jej członkiem."},
  {id: "r14",name: "Fałszerz",faction: "Mafia",wakes: true,priority: 11,actionType: "Naznaczenie",description: "Co noc podrabia dokumenty jednej osobie. Następnego dnia podczas sprawdzania przez miasto ta osoba zostanie uznana za mafię."},
  {id: "r15",name: "Mafiozo",faction: "Mafia",wakes: false,priority: 99,actionType: "Brak",description: "Zwykły członek mafii."},
];
