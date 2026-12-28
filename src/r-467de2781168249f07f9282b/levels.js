import { WIDTH, HEIGHT } from './config.js';

// Level codes select a difficulty; a seed selects a particular generated mine.
const metadata = [
  { code: 'BR-VEIN', name: 'level1', hint: 'hint1', viewTurn: 1 },
  { code: 'BR-FAULT', name: 'level2', hint: 'hint2', viewTurn: 2 },
  { code: 'BR-CORE', name: 'level3', hint: 'hint3', viewTurn: 3 },
];

export function levelFromCode(code) {
  if (typeof code !== 'string') return null;
  const normalized = code.trim().toUpperCase();
  const index = metadata.findIndex(m => m.code === normalized);
  if (index >= 0) return index + 1;
  if (!/^BR-\d+$/.test(normalized)) return null;
  const level = Number(normalized.slice(3));
  return validLevel(level) ? level : null;
}

export function validLevel(level) {
  return Number.isSafeInteger(level) && level >= 1;
}

export function levelDifficulty(level) {
  if (!validLevel(level)) throw new RangeError('Unknown level');
  const tier = Math.min(level, 3);
  const counts = [[5,4],[3,3,3],[3,3,3,2]][tier-1];
  const extra = Math.min(4, Math.max(0, Math.ceil((level-3)/2)));
  for (let i=0;i<extra;i++) counts[i % counts.length]++;
  return { tier, counts, rocks: [4,7,10][tier-1]+extra, bonus: Math.min(6,level+1) };
}

// A separate seeded generator makes layout generation independent of gravity draws.
export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let n = state;
    n = Math.imul(n ^ n >>> 15, n | 1);
    n ^= n + Math.imul(n ^ n >>> 7, n | 61);
    return ((n ^ n >>> 14) >>> 0) / 4294967296;
  };
}

export function newMapSeed() {
  if (globalThis.crypto?.getRandomValues) return globalThis.crypto.getRandomValues(new Uint32Array(1))[0];
  return Math.floor(Math.random() * 4294967296);
}

export function createLevel(level, seed = 0) {
  const difficulty = levelDifficulty(level);
  // A denser mine may need another deterministic placement attempt.
  for (let attempt=0;attempt<128;attempt++) {
    try { return generateLevel(level, seed, difficulty, attempt); }
    catch (error) {
      if (!error.message.startsWith('Insufficient space') && error.message !== 'Insufficient trail space') throw error;
      if (attempt===127) throw error;
    }
  }
}

function generateLevel(level, seed, {tier,counts,rocks,bonus}, attempt) {
  const random = seededRandom((seed >>> 0) ^ Math.imul(level, 0x9E3779B9) ^ Math.imul(attempt, 0x85EBCA6B));
  const integer = (a, b) => a + Math.floor(random() * (b - a + 1));
  const take = list => list.splice(integer(0, list.length - 1), 1)[0];
  const map = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill('wall'));
  const items = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill(''));
  const reserved = new Set();
  const key = ({x,y}) => y * WIDTH + x;
  const put = (x, y, tile = 'dirt') => { map[y][x] = tile; };
  const cell = (x,y) => map[y]?.[x] ?? 'wall';
  const protect = (...points) => points.forEach(p => reserved.add(key(p)));
  const area = (x1,y1,x2,y2) => {
    const points = [];
    for (let y=y1;y<=y2;y++) for (let x=x1;x<=x2;x++) {
      put(x,y); points.push({x,y});
    }
    return points;
  };

  // Large rectangular chambers separated by only one tile of bedrock.
  // Their dimensions and openings vary; no decorative walls inside rooms.
  const sx = integer(7,8), sy = integer(7,8);
  const chambers = tier === 1
    ? [area(1,1,sx-1,14), area(sx+1,1,14,14)]
    : tier === 2
      ? [area(1,1,sx-1,14), area(sx+1,1,14,sy-1), area(sx+1,sy+1,14,14)]
      : [area(1,1,sx-1,sy-1), area(sx+1,1,14,sy-1),
          area(sx+1,sy+1,14,14), area(1,sy+1,sx-1,14)];

  const spawn = {x:1,y:1};
  const wells = [{x:2,y:2}], wellPads = [{x:2,y:1}];
  const exitCandidates = chambers.at(-1).filter(p => p.y >= 12 && (tier === 3 ? p.x <= 3 : p.x >= 12));
  const exit = {...take(exitCandidates)};
  for (const p of [spawn,...wells,...wellPads,exit]) put(p.x,p.y,'empty');
  protect(spawn,...wells,...wellPads,exit);

  const gates = [], gatePads = [];
  // A gate lies in a seam with a small pocket along that seam. Dirt on
  // both room-facing sides initially supports it. A shift pulls it into
  // a pocket rather than requiring arbitrary rock pushes.
  function gate(x,y,dx,dy,preferredGravity,stones=1) {
    gates.push({x,y,preferredGravity});
    for (let i=0;i<stones*2;i++) {
      put(x+i*dx,y+i*dy,i<stones?'rock':'empty');
      protect({x:x+i*dx,y:y+i*dy});
      // Enclose the pocket itself in stone so it cannot bypass the gate.
      // Only the gate's actual crossing has room-facing dirt on both sides.
      for (const side of [-1,1]) {
        const a=x+i*dx+side*dy, b=y+i*dy+side*dx;
        if (cell(a,b)==='dirt') {
          if(i>0) put(a,b,'wall');
          else gatePads.push({x:a,y:b});
          protect({x:a,y:b});
        }
      }
    }
  }
  gate(sx,integer(4,5),0,-1,2);
  if (tier>=2) gate(integer(sx+2,11),sy,1,0,1,tier===3?2:1);
  if (tier===3) gate(sx,integer(sy+3,13),0,-1,2);

  const neighbors = ({x,y})=>[{x:x-1,y},{x:x+1,y},{x,y:y-1},{x,y:y+1}];
  // Each chamber has an independent well. A reinforced neighboring tile
  // lets a player step off and back on safely; no destination or pairing.
  for(const room of chambers.slice(1)) {
    const member=new Set(room.map(key));
    const pairs=room.flatMap(p=> {
      if(reserved.has(key(p))||cell(p.x,p.y)!=='dirt') return [];
      return neighbors(p).filter(q=>member.has(key(q))&&!reserved.has(key(q))&&cell(q.x,q.y)==='dirt')
        .map(q=>({well:p,pad:q}));
    });
    // Prefer a boundary, and never put a well in a chokepoint whose
    // activation would be unavoidable on the ordinary walking route.
    function remainsConnected(well) {
      const allowed=new Set(room.filter(p=>cell(p.x,p.y)!=='wall'&&key(p)!==key(well)).map(key));
      const first=room.find(p=>allowed.has(key(p)));
      const queue=[first],seen=new Set([key(first)]);
      for(let i=0;i<queue.length;i++) for(const q of neighbors(queue[i])){
        if(allowed.has(key(q))&&!seen.has(key(q))){seen.add(key(q));queue.push(q);}
      }
      return seen.size===allowed.size;
    }
    const edge=pairs.filter(({well})=>neighbors(well).some(q=>cell(q.x,q.y)==='wall'));
    let pair;
    while(edge.length&&!pair){const candidate=take(edge);if(remainsConnected(candidate.well))pair=candidate;}
    while(pairs.length&&!pair){const candidate=take(pairs);if(remainsConnected(candidate.well))pair=candidate;}
    if(!pair)throw new Error('Insufficient space for gravity well');
    const {well,pad}=pair;
    wells.push(well);wellPads.push(pad);
    put(well.x,well.y,'empty');put(pad.x,pad.y,'empty');protect(well,pad);
  }
  const wellKeys=new Set(wells.map(key));
  const trail = new Set([...wells.map(key),...gates.map(key)]);
  // Excavate a connected network within each chamber. Required gems are
  // scattered along it; optional treasure invites digging beyond it.
  // Leave the network and its immediate rock-supporting margins clear of
  // free boulders so a safe initial solution always exists.
  function connect(room,from,to) {
    const allowed=new Set(room.filter(p=>cell(p.x,p.y)!=='wall' &&
      !wellKeys.has(key(p))).map(key));
    const queue=[from], prev=new Map([[key(from),null]]);
    for(let i=0;i<queue.length;i++) {
      const p=queue[i];
      if(key(p)===key(to)) {
        for(let k=key(p);k!==null;k=prev.get(k)) trail.add(k);
        return;
      }
      for(const q of neighbors(p)) {
        const k=key(q);
        if(allowed.has(k)&&!prev.has(k)){prev.set(k,key(p));queue.push(q);}
      }
    }
    throw new Error('Generated chamber is not connected');
  }
  chambers.forEach((room,i)=>{
    const valid=room.filter(p=>cell(p.x,p.y)!=='wall' && !wellKeys.has(key(p)));
    const center=valid[Math.floor(valid.length/2)];
    const anchors=[spawn,...wellPads,...gatePads,exit].filter(p=>valid.some(q=>key(q)===key(p)));
    for(const p of anchors) connect(room,p,center);
    const candidates=valid.filter(p=>!reserved.has(key(p)));
    // Add branching corridors towards randomly sampled ore locations.
    while(valid.filter(p=>trail.has(key(p))&&!reserved.has(key(p))).length<counts[i]+2) {
      if(!candidates.length) throw new Error('Insufficient trail space');
      connect(room,take(candidates),center);
    }
    // A little additional irregular excavation wherever there is space.
    if(candidates.length) connect(room,take(candidates),center);
    for(const p of valid) if(trail.has(key(p))) put(p.x,p.y,'empty');
  });
  const loot = (chamber,kind,count) => {
    const available=chamber.filter(p=>!reserved.has(key(p)) &&
      (kind==='gem'?trail.has(key(p))&&cell(p.x,p.y)==='empty':cell(p.x,p.y)==='dirt'&&!trail.has(key(p))));
    for(let i=0;i<count;i++) {
      if(!available.length) throw new Error('Insufficient space for loot');
      const p=take(available);
      items[p.y][p.x]=kind; put(p.x,p.y,'dirt'); protect(p);
    }
  };
  chambers.forEach((room,i)=>loot(room,'gem',counts[i]));
  loot(chambers[0],'map',1);
  loot(chambers[0],'heart',1);
  loot(chambers.at(-1),'special',1);
  for(let i=0;i<bonus;i++) loot(chambers[i%chambers.length],'bonus',1);
  // Trail cells are deliberately protected from INITIAL placement of free
  // rocks, not from gravity after the miner excavates other terrain.
  const trailPoints=chambers.flat().filter(p=>trail.has(key(p)));
  for(const p of trailPoints) protect(p,...neighbors(p));

  // Scatter free rocks away from initial passages, well pads, and other
  // stones. They become dynamic obstacles as the miner excavates.
  const free = chambers.flat();
  const rockCount = rocks - map.flat().filter(t=>t==='rock').length;
  for(let i=0;i<rockCount;i++) {
    const candidates=free.filter(p=>!reserved.has(key(p)) && cell(p.x,p.y)==='dirt' &&
      neighbors(p).every(q=>!['empty','rock'].includes(cell(q.x,q.y)) && !items[q.y]?.[q.x]));
    if(!candidates.length) throw new Error('Insufficient space for rocks');
    const gems=free.filter(p=>items[p.y][p.x]==='gem');
    const spacious=candidates.filter(p=>gems.every(q=>Math.abs(p.x-q.x)+Math.abs(p.y-q.y)>2));
    const p=take(spacious.length?spacious:candidates); put(p.x,p.y,'rock'); protect(p,...neighbors(p));
  }

  // Irregular open patches make the mine feel excavated rather than a maze.
  // Keep the rock supports and gated seams intact until the player digs.
  const clearings=free.filter(p=>!reserved.has(key(p)) && cell(p.x,p.y)==='dirt');
  for(let i=0;i<tier+13 && clearings.length;i++) {
    const p=take(clearings); put(p.x,p.y,'empty');
    for(const q of neighbors(p)) {
      if(random()<.28 && !reserved.has(key(q)) && cell(q.x,q.y)==='dirt') put(q.x,q.y,'empty');
    }
  }

  return {
    map,items,spawn,player:{...spawn},wells,wellPads,exit,gates,gatePads,
    total:counts.reduce((a,b)=>a+b,0),mapSeed:seed>>>0,solutionTrail:[...trail],
    levelInfo:metadata[level-1] ? {...metadata[level-1]} : {
      code: 'BR-'+String(level).padStart(2,'0'), name: 'levelDeep', hint: 'hintDeep',
      viewTurn: ((level-1)%3)+1,
    },
  };
}
