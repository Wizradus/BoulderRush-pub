const en = {
  tagline: 'Gravity puzzle · underground adventure', pause: 'Pause game', sound: 'Toggle sound',
  restart: 'Restart level', language: 'Switch to Czech', code: 'Level code', codeButton: 'Enter level code',
  level: 'LEVEL {number}', level1: 'The old shaft', level2: 'The fault', level3: 'The core',
  board: 'BoulderRush mine and puzzle board', gems: 'Gems', lives: 'Lives', score: 'Score',
  view: 'View', gravity: 'Gravity', next: 'After portal', nextView: 'Next view', codeFor: 'Current level code',
  guide: 'How to play', controls: 'Movement', keyboard: 'Arrow keys / WASD · P to pause',
  portalRule: 'Enter either portal to rotate the view and randomly change gravity. Wait for the rocks to settle, then try another direction.',
  rockRule: 'Rocks fall automatically. Push them only across gravity, into empty space.',
  goalRule: 'Collect every gem and reach the exit. Restart the level if you get stuck.',
  moonstone: 'Gem', gemDesc: 'Collect every one', lucky: 'Lucky charm', luckyDesc: 'Extra life',
  mapShard: 'Map shard', mapDesc: 'Reveals buried gems', starstone: 'Starstone', starDesc: 'Bonus points',
  moveUp: 'Move up', moveDown: 'Move down', moveLeft: 'Move left', moveRight: 'Move right',
  hint1: 'Find the portal to move the rock blocking the passage.',
  hint2: 'Try different gravity directions to clear both rock gates.',
  hint3: 'Try gravity shifts to clear three gates. Watch the chain reactions!',
  gemCollected: 'Gem collected.', exitOpen: 'All gems collected! The exit is open.',
  specialCollected: 'Starstone! Bonus points.', heartCollected: 'Lucky charm! Extra life.',
  mapCollected: 'Map shard! Buried gems are highlighted.',
  shift: 'Gravity shifted! Watch where the rocks fall.',
  settling: 'Rocks settling…', portalWait: 'Wait for the rocks to settle before using a portal again.',
  portalReady: 'The rocks have settled. The portals are ready.',
  exitLocked: 'Gems remaining: {remaining}. The exit is locked.',
  rockHit: 'A rock hit you! Back at the entrance.',
  pauseTitle: 'PAUSED', pauseText: 'Take a breath. The rocks can wait.', resume: 'RESUME',
  overTitle: 'GAME OVER', overText: 'Try the level again and watch the rocks.', retry: 'RETRY LEVEL',
  winTitle: 'MINE CLEARED', winText: 'Every required gem collected. Well done!', playAgain: 'NEW GAME',
  codeTitle: 'Jump to a level', codeHelp: 'Enter a level code to start that level with three lives and zero score.',
  codePlaceholder: 'BR-…', codeInvalid: 'Unknown level code. Check it and try again.', codeGo: 'START LEVEL', cancel: 'Cancel',
  version: 'v0.2.2', depth: 'Depth',
};
const cs = {
  tagline: 'Gravitační hlavolam · podzemní dobrodružství', pause: 'Pozastavit hru', sound: 'Přepnout zvuk',
  restart: 'Restartovat úroveň', language: 'Přepnout na angličtinu', code: 'Kód úrovně', codeButton: 'Zadat kód úrovně',
  level: 'ÚROVEŇ {number}', level1: 'Stará šachta', level2: 'Zlom', level3: 'Jádro',
  board: 'Herní plocha a důl BoulderRush', gems: 'Drahokamy', lives: 'Životy', score: 'Skóre',
  view: 'Pohled', gravity: 'Gravitace', next: 'Po portálu', nextView: 'Příští pohled', codeFor: 'Kód aktuální úrovně',
  guide: 'Jak hrát', controls: 'Pohyb', keyboard: 'Šipky / WASD · P = pauza',
  portalRule: 'Portál otočí pohled a náhodně změní směr gravitace. Počkej, až kameny dopadnou, a zkus další směr.',
  rockRule: 'Kameny padají automaticky. Tlačit je lze jen kolmo ke gravitaci, do volného prostoru.',
  goalRule: 'Seber všechny drahokamy a dojdi k východu. Pokud uvízneš, restartuj úroveň.',
  moonstone: 'Drahokam', gemDesc: 'Seber všechny', lucky: 'Amulet štěstí', luckyDesc: 'Život navíc',
  mapShard: 'Úlomek mapy', mapDesc: 'Zvýrazní ukryté drahokamy', starstone: 'Hvězdný kámen', starDesc: 'Bonusové body',
  moveUp: 'Pohyb nahoru', moveDown: 'Pohyb dolů', moveLeft: 'Pohyb doleva', moveRight: 'Pohyb doprava',
  hint1: 'Najdi portál a přesuň kámen, který blokuje chodbu.',
  hint2: 'Zkoušej různé směry gravitace a uvolni obě kamenné brány.',
  hint3: 'Otoč gravitaci a uvolni tři brány. Pozor na řetězové reakce!',
  gemCollected: 'Drahokam sebrán.', exitOpen: 'Všechny drahokamy sebrány! Východ je otevřen.',
  specialCollected: 'Hvězdný kámen! Bonusové body.', heartCollected: 'Amulet štěstí! Život navíc.',
  mapCollected: 'Úlomek mapy! Ukryté drahokamy jsou zvýrazněné.',
  shift: 'Gravitace se změnila! Pozor na padající kameny.',
  settling: 'Kameny dopadají…', portalWait: 'Před dalším průchodem počkej, až kameny dopadnou.',
  portalReady: 'Kameny dopadly. Portály jsou opět připravené.',
  exitLocked: 'Zbývá drahokamů: {remaining}. Východ je zamčený.',
  rockHit: 'Zasáhl tě kámen! Zpět u vstupu.',
  pauseTitle: 'PAUZA', pauseText: 'Odpočiň si. Kameny počkají.', resume: 'POKRAČOVAT',
  overTitle: 'KONEC HRY', overText: 'Zkus úroveň znovu a dávej pozor na kameny.', retry: 'ZKUSIT ZNOVU',
  winTitle: 'DŮL VYTĚŽEN', winText: 'Všechny povinné drahokamy jsou tvoje. Výborně!', playAgain: 'NOVÁ HRA',
  codeTitle: 'Přeskočit na úroveň', codeHelp: 'Zadej kód úrovně. Začneš se třemi životy a nulovým skóre.',
  codePlaceholder: 'BR-…', codeInvalid: 'Neznámý kód úrovně. Zkontroluj ho a zkus znovu.', codeGo: 'SPUSTIT ÚROVEŇ', cancel: 'Zrušit',
  version: 'v0.2.2', depth: 'Hloubka',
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
