// The same symbols are used on the game board and in the legend.
export const ITEM_ICONS = Object.freeze({gem:'💎',bonus:'💎',heart:'✦',map:'◈',special:'★'});
export const BONUS_GEM_SCORE = 200;

export function visibleItem(item, x, y, player, revealed) {
  if (!Object.hasOwn(ITEM_ICONS,item)) return '';
  if (item==='gem') return item;
  // Only horizontal/vertical neighbors count, matching movement controls.
  // The fragment reveals the other hidden treasures for this whole level.
  return (revealed && item!=='map') || Math.abs(player.x-x)+Math.abs(player.y-y)<=1 ? item : '';
}
