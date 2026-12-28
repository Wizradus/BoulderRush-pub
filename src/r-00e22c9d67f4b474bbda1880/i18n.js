const en = {
  tagline: 'Gravity puzzle · underground adventure', pause: 'Pause game', sound: 'Toggle sound',
  restart: 'Restart level', language: 'Switch to Czech', code: 'Level code', codeButton: 'Enter level code',
  level: 'LEVEL {number}', level1: 'The old shaft', level2: 'The fault', level3: 'The core',
  board: 'BoulderRush mine and puzzle board', gems: 'Gems', lives: 'Lives', score: 'Score',
  view: 'View', gravity: 'Gravity', next: 'After well', nextView: 'Next view', codeFor: 'Current level code',
  guide: 'How to play', controls: 'Movement', keyboard: 'Arrow keys / WASD · P to pause',
  wellRule: 'Step into a gravity well to randomly change gravity and turn the view. You stay in place. Step off and return after the rocks settle.',
  rockRule: 'Rocks fall automatically. Push them only across gravity, into empty space.',
  goalRule: 'Collect every visible required diamond and reach the exit. Hidden treasures appear on neighboring tiles; the map shard reveals them.',
  moonstone: 'Diamond', gemDesc: 'All required', bonusGem: 'Bonus diamond', bonusDesc: 'Hidden · +200 points', lucky: 'Lucky charm', luckyDesc: 'Hidden · extra life',
  mapShard: 'Map shard', mapDesc: 'Reveals hidden treasures', starstone: 'Starstone', starDesc: 'Hidden · bonus points',
  moveUp: 'Move up', moveDown: 'Move down', moveLeft: 'Move left', moveRight: 'Move right',
  hint1: 'Find a gravity well to move the rock blocking the passage.',
  hint2: 'Use the gravity wells to clear both rock gates.',
  hint3: 'Try gravity shifts to clear three gates. Watch the chain reactions!',
  gemCollected: 'Gem collected.', bonusCollected: 'Bonus diamond! +200 points.', exitOpen: 'All gems collected! The exit is open.',
  specialCollected: 'Starstone! Bonus points.', heartCollected: 'Lucky charm! Extra life.',
  mapCollected: 'Map shard! Hidden diamonds, charms and starstones are revealed.',
  shift: 'Gravity shifted! Watch where the rocks fall.',
  settling: 'Rocks settling…', wellWait: 'Wait for the rocks to settle before entering a well again.',
  wellReady: 'The rocks have settled. The wells are ready.',
  exitLocked: 'Gems remaining: {remaining}. The exit is locked.',
  rockHit: 'A rock hit you! Back at the entrance.',
  pauseTitle: 'PAUSED', pauseText: 'Take a breath. The rocks can wait.', resume: 'RESUME',
  overTitle: 'GAME OVER', overText: 'Try the level again and watch the rocks.', retry: 'RETRY LEVEL',
  winTitle: 'MINE CLEARED', winText: 'Every required gem collected. Well done!', playAgain: 'NEW GAME',
  codeTitle: 'Jump to a level', codeHelp: 'Enter a level code to start that level with three lives and zero score.',
  codePlaceholder: 'BR-…', codeInvalid: 'Unknown level code. Check it and try again.', codeGo: 'START LEVEL', cancel: 'Cancel',
  version: 'v0.3.1', depth: 'Depth',
};
const cs = {
  tagline: 'Gravitační hlavolam · podzemní dobrodružství', pause: 'Pozastavit hru', sound: 'Přepnout zvuk',
  restart: 'Restartovat úroveň', language: 'Přepnout na angličtinu', code: 'Kód úrovně', codeButton: 'Zadat kód úrovně',
  level: 'ÚROVEŇ {number}', level1: 'Stará šachta', level2: 'Zlom', level3: 'Jádro',
  board: 'Herní plocha a důl BoulderRush', gems: 'Drahokamy', lives: 'Životy', score: 'Skóre',
  view: 'Pohled', gravity: 'Gravitace', next: 'Po aktivaci', nextView: 'Příští pohled', codeFor: 'Kód aktuální úrovně',
  guide: 'Jak hrát', controls: 'Pohyb', keyboard: 'Šipky / WASD · P = pauza',
  wellRule: 'Vstup do gravitační studny náhodně změní gravitaci a otočí pohled. Postava zůstane na místě. Až kameny dopadnou, vystup a vstup znovu.',
  rockRule: 'Kameny padají automaticky. Tlačit je lze jen kolmo ke gravitaci, do volného prostoru.',
  goalRule: 'Seber všechny povinné viditelné drahokamy a dojdi k východu. Skryté poklady se objeví vedle postavy; úlomek mapy je odhalí.',
  moonstone: 'Drahokam', gemDesc: 'Povinný', bonusGem: 'Bonusový drahokam', bonusDesc: 'Skrytý · +200 bodů', lucky: 'Amulet štěstí', luckyDesc: 'Skrytý · život navíc',
  mapShard: 'Úlomek mapy', mapDesc: 'Odhalí skryté poklady', starstone: 'Hvězdný kámen', starDesc: 'Skrytý · bonusové body',
  moveUp: 'Pohyb nahoru', moveDown: 'Pohyb dolů', moveLeft: 'Pohyb doleva', moveRight: 'Pohyb doprava',
  hint1: 'Najdi gravitační studnu a přesuň kámen, který blokuje chodbu.',
  hint2: 'Pomocí gravitačních studní uvolni obě kamenné brány.',
  hint3: 'Otoč gravitaci a uvolni tři brány. Pozor na řetězové reakce!',
  gemCollected: 'Drahokam sebrán.', bonusCollected: 'Bonusový drahokam! +200 bodů.', exitOpen: 'Všechny drahokamy sebrány! Východ je otevřen.',
  specialCollected: 'Hvězdný kámen! Bonusové body.', heartCollected: 'Amulet štěstí! Život navíc.',
  mapCollected: 'Úlomek mapy! Skryté drahokamy, amulety a hvězdné kameny jsou odhaleny.',
  shift: 'Gravitace se změnila! Pozor na padající kameny.',
  settling: 'Kameny dopadají…', wellWait: 'Před dalším vstupem do studny počkej, až kameny dopadnou.',
  wellReady: 'Kameny dopadly. Studny jsou opět připravené.',
  exitLocked: 'Zbývá drahokamů: {remaining}. Východ je zamčený.',
  rockHit: 'Zasáhl tě kámen! Zpět u vstupu.',
  pauseTitle: 'PAUZA', pauseText: 'Odpočiň si. Kameny počkají.', resume: 'POKRAČOVAT',
  overTitle: 'KONEC HRY', overText: 'Zkus úroveň znovu a dávej pozor na kameny.', retry: 'ZKUSIT ZNOVU',
  winTitle: 'DŮL VYTĚŽEN', winText: 'Všechny povinné drahokamy jsou tvoje. Výborně!', playAgain: 'NOVÁ HRA',
  codeTitle: 'Přeskočit na úroveň', codeHelp: 'Zadej kód úrovně. Začneš se třemi životy a nulovým skóre.',
  codePlaceholder: 'BR-…', codeInvalid: 'Neznámý kód úrovně. Zkontroluj ho a zkus znovu.', codeGo: 'SPUSTIT ÚROVEŇ', cancel: 'Zrušit',
  version: 'v0.3.1', depth: 'Hloubka',
};
const dictionaries = Object.freeze({ en, cs });
export const languages = Object.freeze(Object.keys(dictionaries));
export function translate(lang, key, values = {}) {
  const text = dictionaries[lang]?.[key] ?? en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? ''));
}
export function initialLanguage(storage, browserLanguage = 'en') {
  let saved;
  try { saved = storage?.getItem('boulderrush.language'); } catch { /* storage disabled */ }
  return languages.includes(saved) ? saved : browserLanguage.toLowerCase().startsWith('cs') ? 'cs' : 'en';
}
