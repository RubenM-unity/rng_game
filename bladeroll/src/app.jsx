// BLADEROLL v3 — Full game with mutations, CSS stickmen, HP combat, injury system
const { useState, useEffect, useCallback, useRef } = React;

// ═══════════════════════════════════════════════════════════
// CHARACTER DATA — edit this to add/modify characters easily
// ═══════════════════════════════════════════════════════════
const CHARACTERS = []

// ═══════════════════════════════════════════════════════════
// BOSS DATA — edit to add/modify bosses
// ═══════════════════════════════════════════════════════════
const BOSSES = [
  { id:"crag_thug",          name:"Crag Thug",           title:"Gatekeeper of the Pit",   tier:"bronze",   diff:1,  hp:200,  str:30, spd:28, agi:20, bsk:12, attacks:["slash","shove"],                                             coins:[40,80],    packChance:0.10, packTier:"basic_pack",   desc:"The first wall. Barely one.",                   secret:false, sprite:"b1",  ac:"#cc8844" },
  { id:"blade_sergeant",     name:"Blade Sergeant",      title:"The Drill Killer",         tier:"bronze",   diff:2,  hp:280,  str:42, spd:38, agi:32, bsk:20, attacks:["slash","lunge","shove"],                                     coins:[70,130],   packChance:0.10, packTier:"basic_pack",   desc:"Trained a thousand men to die properly.",       secret:false, sprite:"b2",  ac:"#88cc44" },
  { id:"iron_warden",        name:"Iron Warden",         title:"The Gate Crusher",         tier:"silver",   diff:3,  hp:380,  str:55, spd:45, agi:40, bsk:30, attacks:["slash","overhead_smash","lunge","shove"],                    coins:[120,200],  packChance:0.08, packTier:"basic_pack",   desc:"Never let anyone through. Not yet.",            secret:false, sprite:"b3",  ac:"#4488cc" },
  { id:"the_revenant",       name:"The Revenant",        title:"Death's Left Hand",        tier:"silver",   diff:4,  hp:480,  str:62, spd:60, agi:65, bsk:45, attacks:["slash","lunge","jump_slash","riposte","spin_sweep"],          coins:[180,300],  packChance:0.08, packTier:"warrior_pack", desc:"He died once. Didn't take the hint.",          secret:false, sprite:"b4",  ac:"#8844cc" },
  { id:"gale_executioner",   name:"Gale Executioner",    title:"The Storm Reaper",         tier:"gold",     diff:5,  hp:620,  str:75, spd:75, agi:72, bsk:58, attacks:["slash","lunge","jump_slash","riposte","spin_sweep","overhead_smash"], coins:[280,480],  packChance:0.06, packTier:"warrior_pack", desc:"Every swing ends a bloodline.",                secret:false, sprite:"b5",  ac:"#00ffcc" },
  { id:"obsidian_sovereign", name:"Obsidian Sovereign",  title:"The Black Throne",         tier:"gold",     diff:6,  hp:760,  str:82, spd:68, agi:75, bsk:65, attacks:["slash","lunge","jump_slash","riposte","spin_sweep","overhead_smash","shove"], coins:[400,650],  packChance:0.05, packTier:"elite_pack",   desc:"Stone grew around his throne.",                secret:false, sprite:"b6",  ac:"#ffaa00" },
  { id:"apex_dreadlord",     name:"Apex Dreadlord",      title:"The Final Wall",           tier:"platinum", diff:8,  hp:980,  str:90, spd:85, agi:82, bsk:80, attacks:["slash","lunge","jump_slash","riposte","spin_sweep","overhead_smash","shove"], coins:[700,1100], packChance:0.04, packTier:"elite_pack",   desc:"The last boss most players ever see.",         secret:false, sprite:"b7",  ac:"#ff44ff" },
  { id:"iron_warlord",       name:"Iron Warlord",        title:"The Undefeated",           tier:"secret",   diff:10, hp:1400, str:95, spd:90, agi:88, bsk:90, attacks:["slash","lunge","jump_slash","riposte","spin_sweep","overhead_smash","shove"], coins:[2500,4000],packChance:0.03, packTier:"mythic_pack",  desc:"No record of defeat. No record of mercy.",     secret:true,  sprite:"bs1", ac:"#ffffff", secretDrop:"jack_douglas",  dropChance:0.08, unlock:"Beat Apex Dreadlord 3 times" },
  { id:"void_titan",         name:"Void Titan",          title:"The Endless Dark",         tier:"secret",   diff:10, hp:1600, str:92, spd:95, agi:95, bsk:88, attacks:["slash","lunge","jump_slash","riposte","spin_sweep","overhead_smash"],          coins:[3000,5000],packChance:0.03, packTier:"mythic_pack",  desc:"Came from nothing. Returns everything to it.", secret:true,  sprite:"bs2", ac:"#00ffcc", secretDrop:"alex_parkinson",     dropChance:0.06, unlock:"Collect all Legendary cards" },
  { id:"the_final_arbiter",  name:"The Final Arbiter",   title:"End of All Things",        tier:"secret",   diff:10, hp:2000, str:98, spd:92, agi:94, bsk:96, attacks:["slash","lunge","jump_slash","riposte","spin_sweep","overhead_smash","shove"], coins:[5000,9000],packChance:0.02, packTier:"mythic_pack",  desc:"The game was not meant to reach this point.",  secret:true,  sprite:"bs3", ac:"#ff0000", secretDrop:"ruben_mathey",dropChance:0.01, unlock:"Own any 2 ??? cards" },
  // ── THE INSANE FINAL BOSS ──
  { id:"omega_prime",        name:"ΩMEGA PRIME",         title:"The Absolute End",         tier:"omega",    diff:11, hp:10000, str:200,spd:98, agi:98, bsk:100,attacks:["slash","lunge","jump_slash","riposte","spin_sweep","overhead_smash","shove"],
    coins:[15000,30000], packChance:1.0, packTier:"mythic_pack",
    desc:"The universe made flesh. Every galaxy a weapon. Every star a wound. There is no strategy. There is no hope. Only the attempt.",
    secret:true, sprite:"omega", ac:"#ff0000",
    secretDrop:"ruben_mathey", dropChance:0.5,
    unlock:"Beat The Final Arbiter once",
    specialAttacks:[
      { name:"ANNIHILATE",  dmg:300, msg:"⚡ OMEGA charges a beam of pure destruction!" },
      { name:"VOID PULSE",  dmg:180, msg:"🌀 Reality tears open around you!" },
      { name:"WORLD ENDER", dmg:500, msg:"💀 THE HEAVENS CRACK. THE EARTH SCREAMS." },
    ],
    specialFreq:0.35,
    phaseThreshold:0.5,
    phaseMsg:"💀 OMEGA PRIME ENTERS PHASE 2 — THE REAL FIGHT BEGINS",
    phase2MultStr:1.4, phase2MultSpd:1.3,
  },
];

// ═══════════════════════════════════════════════════════════
// PACKS
// ═══════════════════════════════════════════════════════════
const PACKS = [
  { id:"basic_pack",   name:"Basic Pack",   cost:500,  count:3, emoji:"📦", ac:"#8888aa", odds:{ npc:.55,common:.35,uncommon:.08,rare:.02,legendary:.00,mythic:.00 }, desc:"Low odds. Good for grinding." },
  { id:"warrior_pack", name:"Warrior Pack", cost:3000,  count:4, emoji:"⚔️", ac:"#ff8833", odds:{ npc:.20,common:.42,uncommon:.28,rare:.09,legendary:.01,mythic:.00 }, desc:"Uncommon guaranteed minimum." },
  { id:"elite_pack",   name:"Elite Pack",   cost:10000, count:5, emoji:"💎", ac:"#4488ff", odds:{ npc:.00,common:.22,uncommon:.42,rare:.28,legendary:.07,mythic:.01 }, desc:"Rare guaranteed. Worth every coin." },
  { id:"mythic_pack",  name:"Mythic Pack",  cost:40000, count:5, emoji:"🔮", ac:"#cc44ff", odds:{ npc:.00,common:.00,uncommon:.15,rare:.48,legendary:.30,mythic:.07 }, desc:"Only legends open this." },
];

// ═══════════════════════════════════════════════════════════
// ATTACKS
// ═══════════════════════════════════════════════════════════
const ATTACKS = {
  slash:          { name:"Slash",          cost:12, dmg:18, cd:1800, icon:"⚔️",  desc:"Clean horizontal cut." },
  lunge:          { name:"Lunge",          cost:22, dmg:28, cd:2400, icon:"🗡️",  desc:"Full body thrust." },
  jump_slash:     { name:"Jump Slash",     cost:32, dmg:40, cd:3000, icon:"💥",  desc:"Aerial downward strike." },
  spin_sweep:     { name:"Spin Sweep",     cost:28, dmg:32, cd:2800, icon:"🌀",  desc:"Full rotation sweep." },
  overhead_smash: { name:"Overhead Smash", cost:40, dmg:55, cd:3500, icon:"🔨",  desc:"Devastating downward blow." },
  shove:          { name:"Shove",          cost:10, dmg:8,  cd:1400, icon:"👊",  desc:"Pure disruption." },
  riposte:        { name:"Riposte",        cost:18, dmg:35, cd:2200, icon:"⚡",  desc:"Counter strike. Devastating." },
};

const RARITY = {
  npc:       { label:"NPC",       color:"#777788" },
  common:    { label:"COMMON",    color:"#aaaacc" },
  uncommon:  { label:"UNCOMMON",  color:"#33ffaa" },
  rare:      { label:"RARE",      color:"#3399ff" },
  legendary: { label:"LEGENDARY", color:"#ffaa00" },
  mythic:    { label:"MYTHIC",    color:"#cc33ff" },
  unknown:   { label:"???",       color:"#ffffff" },
};

const TIER_COLORS = { bronze:"#cc8844",silver:"#aabbcc",gold:"#ffaa00",platinum:"#cc44ff",secret:"#ff3333",omega:"#ff0000" };
const MAX_INVENTORY_CARDS = 30;

function inventoryCount(collection=[]) {
  return collection.reduce((sum,e)=>sum+(e.count||1),0);
}

const UPGRADES = [
  { id:"luck",       name:"Luck",          icon:"🍀", desc:"Better odds on rolls and pack pulls.",              max:5, base:500,   mult:3.0 },
  { id:"energy_up",  name:"Vitality",      icon:"⚡", desc:"All your chars gain +8 max energy per level.",      max:5, base:800,   mult:2.8 },
  { id:"dodge_up",   name:"Reflexes",      icon:"💨", desc:"Increases auto-dodge chance in combat.",            max:5, base:1200,  mult:2.5 },
  { id:"crit_up",    name:"Fury",          icon:"🔥", desc:"Boosts crit & flurry trigger rates.",               max:5, base:1500,  mult:2.8 },
  { id:"hp_up",      name:"Constitution",  icon:"❤️", desc:"All your chars gain +40 max HP per level.",         max:5, base:1000,  mult:2.6 },
  { id:"autoroller", name:"Auto-Roller",   icon:"🔄", desc:"Automatically rolls and keeps cards while you're on the Roll screen. Higher levels = faster rolls. Sells duplicates automatically.", max:3, base:5000, mult:4.0 },
];
const TEMP_UPGRADES = [
  { id:"lucky_charm", name:"Lucky Charm", icon:"LC", cost:1, rolls:5, desc:"+3 luck for rolls.", luck:3, color:"#33ffaa" },
  { id:"god_luck", name:"God Luck", icon:"GL", cost:3, rolls:3, desc:"+7 luck for rolls.", luck:7, color:"#ffaa00" },
  { id:"mutation_spark", name:"Mutation Spark", icon:"MS", cost:2, rolls:5, desc:"+10% mutation chance.", mutationChance:0.10, color:"#33ffaa" },
  { id:"mutation_storm", name:"Mutation Storm", icon:"MT", cost:5, rolls:3, desc:"+25% mutation chance.", mutationChance:0.25, color:"#cc44ff" },
  { id:"shard_magnet", name:"Shard Magnet", icon:"SM", cost:2, rolls:8, desc:"+15% shard chance.", shardChance:0.15, color:"#cc44ff" },
  { id:"quick_hands", name:"Quick Hands", icon:"QH", cost:1, rolls:6, desc:"Roll animation is 35% faster.", speedMult:0.65, color:"#4488ff" },
  { id:"sell_surge", name:"Sell Surge", icon:"SS", cost:2, rolls:10, desc:"+50% sell value from rolled cards.", sellMult:1.5, color:"#ffaa00" },
  { id:"pity_pressure", name:"Pity Pressure", icon:"PP", cost:2, rolls:5, desc:"Low-tier rolls count double for pity.", pityExtra:1, color:"#ff8844" },
  { id:"rare_radar", name:"Rare Radar", icon:"RR", cost:3, rolls:5, desc:"NPC/Common rolls become Uncommon.", minRarity:"uncommon", color:"#3399ff" },
  { id:"mythic_whisper", name:"Mythic Whisper", icon:"MW", cost:4, rolls:5, desc:"Pity has a 60% Mythic chance.", pityMythicChance:0.6, color:"#cc33ff" },
];

// ═══════════════════════════════════════════════════════════
// SAVE / LOAD
// ═══════════════════════════════════════════════════════════
const DEFAULT_SAVE = { coins:500, shards:0, totalRolls:0, pityCount:0, collection:[], upgrades:{}, tempBoosts:{}, coinVaultLv:0, bossKills:{}, injuries:{}, dailyDate:null };

// Cumulative level bonus — shared between combat and collection display
// lv1=+20%, lv2=+30%, lv3=+35%, lv4=+37.5%, lv5+=+38.5%
function calcLevelBonus(lv) {
  const steps=[0.20,0.10,0.05,0.025,0.01];
  let total=0;
  for(let i=0;i<Math.min(lv,steps.length);i++) total+=steps[i];
  if(lv>steps.length) total+=(lv-steps.length)*0.01;
  return total;
}

function loadSave() {
  try {
    const keys = ['bladeroll_v3','bladeroll_save']; // check both old and new key
    for(const key of keys) {
      const r = localStorage.getItem(key);
      if(!r) continue;
      const parsed = JSON.parse(r);
      // MIGRATION: cap card levels at 5 to nerf old Lv30 exploits
      if(parsed.collection) {
        parsed.collection = parsed.collection.map(e=>({
          ...e,
          level: Math.min(e.level||0, 5),
          mutated: e.mutated===true, // normalise to strict boolean
          mutatedStat: e.mutated===true ? (e.mutatedStat||null) : null,
          mutatedValue: e.mutated===true ? (e.mutatedValue||null) : null,
        }));
      }
      // If loaded from old key, migrate to new key
      if(key==='bladeroll_save') {
        const migrated = {...DEFAULT_SAVE,...parsed};
        localStorage.setItem('bladeroll_v3', JSON.stringify(migrated));
        return migrated;
      }
      return {...DEFAULT_SAVE,...parsed};
    }
  } catch(e){}
  return {...DEFAULT_SAVE};
}
function writeSave(s) { try { localStorage.setItem('bladeroll_v3',JSON.stringify(s)); } catch(e){} }

// ═══════════════════════════════════════════════════════════
// GACHA ENGINE
// ═══════════════════════════════════════════════════════════
function rollRarity(odds, luckLv=0) {
  const boost = luckLv * 0.012;
  const adj = {
    npc:       Math.max(0,(odds.npc||0)      - boost*1.2),
    common:    Math.max(0,(odds.common||0)   - boost*1.0),
    uncommon:  Math.max(0,(odds.uncommon||0) + boost*0.65),
    rare:      Math.max(0,(odds.rare||0)     + boost*0.9),
    legendary: Math.max(0,(odds.legendary||0)+ boost*0.75),
    mythic:    Math.max(0,(odds.mythic||0)   + boost*0.3),
  };
  const total = Object.values(adj).reduce((a,b)=>a+b,0);
  let r = Math.random()*total, cum=0;
  for(const [rar,v] of Object.entries(adj)){ cum+=v; if(r<=cum) return rar; }
  return 'npc';
}

function rollCard(rarity) {
  const pool = CHARACTERS.filter(c=>c.rarity===rarity);
  if(!pool.length) return CHARACTERS.find(c=>c.rarity==='npc');
  return pool[Math.floor(Math.random()*pool.length)];
}

function rollPityRarity(mythicChance=0.3) {
  return Math.random() < (1-mythicChance) ? 'legendary' : 'mythic';
}

function advancePityCount(current, rarity, extra=0) {
  return ['npc','common','uncommon'].includes(rarity) ? Math.min(10, (current||0)+1+extra) : 0;
}

// MUTATION — 12% chance. Boost scales with card rarity, all are dramatic
function applyMutation(card, extraChance=0) {
  if(Math.random() > Math.min(0.75,0.12+extraChance)) return {...card, mutated:false, mutatedStat:null, mutatedValue:null, mutatedOriginal:null, mutatedPct:null, mutatedTier:null};
  const stats = ['strength','speed','agility','berserker','energy','hp'];
  const stat = stats[Math.floor(Math.random()*stats.length)];
  // Boost range scales with card rarity — so an NPC mutation is still big but a mythic mutation is godly
  const rarityBoost = { npc:2.0, common:2.5, uncommon:3.5, rare:4.5, legendary:5.5, mythic:7.0, unknown:9.0 };
  const baseBoost = rarityBoost[card.rarity] || 3.0;
  const boost = baseBoost + Math.random() * 2.0; // e.g. mythic = 7x–9x = +600–800%
  const originalValue = card[stat];
  const mutatedValue = Math.round(originalValue * boost);
  const pct = Math.round((boost - 1) * 100);
  const tierName = pct >= 700 ? '☠️ GODLIKE ' : pct >= 450 ? '💥 INSANE ' : pct >= 250 ? '⚡ WILD ' : '✦ ';
  return { ...card, mutated:true, mutatedStat:stat, mutatedValue, mutatedOriginal:originalValue, mutatedPct:pct, mutatedTier:tierName, [stat]:mutatedValue };
}

function openPack(pack, luckLv) {
  return Array.from({length:pack.count}, ()=>{
    const base = rollCard(rollRarity(pack.odds, luckLv));
    return applyMutation({...base});
  });
}

function addCards(collection, cards) {
  const col = collection.map(e=>({...e}));
  cards.forEach(card=>{
    if(inventoryCount(col) >= MAX_INVENTORY_CARDS) return;
    const isCardMutated = card.mutated === true;
    const idx = isCardMutated
      // Mutated cards: match on id + exact mutated stat + value (each mutation is unique)
      ? col.findIndex(c=>c.mutated===true && c.id===card.id && c.mutatedStat===card.mutatedStat && c.mutatedValue===card.mutatedValue)
      // Non-mutated cards: stack all copies together, just match on id
      : col.findIndex(c=>!c.mutated && c.id===card.id);
    if(idx>=0) col[idx].count++;
    else col.push({
      id:card.id, count:1, level:0, mutated:isCardMutated,
      mutatedStat:card.mutatedStat||null, mutatedValue:card.mutatedValue||null,
      mutatedOriginal:card.mutatedOriginal||null, mutatedPct:card.mutatedPct||null,
      statOverrides: isCardMutated ? {[card.mutatedStat]:card.mutatedValue} : {}
    });
  });
  return col;
}

function getActiveTempBoosts(save={}) {
  const active = save.tempBoosts||{};
  return TEMP_UPGRADES.filter(b=>(active[b.id]||0)>0);
}

function getTempBonus(save={}, key, fallback=0) {
  const active = getActiveTempBoosts(save);
  if(key==='speedMult') return active.reduce((best,b)=>Math.min(best,b.speedMult||1),1);
  if(key==='minRarity') return active.some(b=>b.minRarity==='uncommon') ? 'uncommon' : null;
  return active.reduce((sum,b)=>sum+(b[key]||0),fallback);
}

function decrementTempBoosts(tempBoosts={}) {
  const next={};
  Object.entries(tempBoosts).forEach(([id,rolls])=>{
    const left=(rolls||0)-1;
    if(left>0) next[id]=left;
  });
  return next;
}

function applyMinRarity(rarity, minRarity) {
  if(minRarity==='uncommon' && ['npc','common'].includes(rarity)) return 'uncommon';
  return rarity;
}

function vaultSellBonus(save={}) {
  return Math.min(2, (save.coinVaultLv||0)*0.01);
}

// ═══════════════════════════════════════════════════════════
// COMBAT ENGINE
// ═══════════════════════════════════════════════════════════
function calcDmg(attacker, attackId, upgrades={}) {
  const atk = ATTACKS[attackId];
  const strMod = 0.5 + (attacker.strength/100)*1.0;
  const critUp = upgrades.crit_up||0;
  return Math.round(atk.dmg * strMod);
}
function checkCrit(char, critUp=0) { return Math.random() < ((char.berserker+(critUp*5))/100)*0.42; }
function checkDodge(char, dodgeUp=0) { return Math.random() < ((char.agility+(dodgeUp*5))/100)*0.20; }
function checkFlurry(char) { return Math.random() < (char.berserker/100)*0.16; }

// ═══════════════════════════════════════════════════════════
// CSS STICKMAN COMPONENT
// ═══════════════════════════════════════════════════════════
function Stickman({ color="#ffffff", flipped=false, animation="", label="", energy=100, maxEnergy=100, isEnemy=false }) {
  const wrapStyle = {
    color: color,
    transform: flipped ? 'scaleX(-1)' : 'none',
    display: 'inline-block',
    position: 'relative',
  };
  const engPct = Math.max(0, (energy/maxEnergy)*100);
  const engColor = engPct > 50 ? '#33ffaa' : engPct > 25 ? '#ffaa00' : '#ff2244';

  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
      <div style={{ fontSize:9, fontFamily:'var(--font-m)', color:'var(--text-sec)', letterSpacing:1, opacity:.7 }}>{label}</div>
      <div className={`stickman ${animation}`} style={wrapStyle}>
        <div className="sm-stickman" style={{ position:'relative', width:56, height:112 }}>
          <div className="sm-stickman-inner" style={{ position:'absolute', inset:0 }}>
            {/* Head with face */}
            <div className="sm-head" style={{ position:'absolute', width:22, height:22, border:`3px solid ${color}`, borderRadius:'50%', top:0, left:'50%', transform:'translateX(-50%)' }}>
              <div className="sm-eye-l" style={{ position:'absolute', width:4, height:4, background:color, borderRadius:'50%', top:7, left:3 }} />
              <div className="sm-eye-r" style={{ position:'absolute', width:4, height:4, background:color, borderRadius:'50%', top:7, right:3 }} />
              <div style={{ position:'absolute', bottom:5, left:'50%', transform:'translateX(-50%)', width:8, height:3, borderBottom:`2px solid ${color}`, borderRadius:'0 0 4px 4px' }} />
            </div>
            {/* Neck */}
            <div style={{ position:'absolute', width:3, height:6, background:color, top:22, left:'50%', transform:'translateX(-50%)', borderRadius:2 }} />
            {/* Torso */}
            <div className="sm-torso" style={{ position:'absolute', width:3, height:34, background:color, top:28, left:'50%', transform:'translateX(-50%)', borderRadius:2 }} />
            {/* Left shoulder + arm */}
            <div style={{ position:'absolute', width:16, height:3, background:color, top:30, right:'calc(50% + 1px)', borderRadius:2, transformOrigin:'right center' }} />
            <div className="sm-uarm l" style={{ position:'absolute', width:3, height:16, background:color, top:32, right:'calc(50% + 15px)', borderRadius:2, transformOrigin:'top center', transform:'rotate(25deg)' }} />
            <div className="sm-farm l" style={{ position:'absolute', width:3, height:14, background:color, top:46, right:'calc(50% + 14px)', borderRadius:2, transformOrigin:'top center', transform:'rotate(15deg)' }} />
            {/* Right shoulder + arm */}
            <div style={{ position:'absolute', width:16, height:3, background:color, top:30, left:'calc(50% - 1px)', borderRadius:2, transformOrigin:'left center' }} />
            <div className="sm-uarm r" style={{ position:'absolute', width:3, height:16, background:color, top:32, left:'calc(50% + 13px)', borderRadius:2, transformOrigin:'top center', transform:'rotate(-25deg)' }} />
            <div className="sm-farm r" style={{ position:'absolute', width:3, height:14, background:color, top:46, left:'calc(50% + 11px)', borderRadius:2, transformOrigin:'top center', transform:'rotate(-15deg)' }} />
            {/* Sword */}
            <div className="sm-sword" style={{ position:'absolute', width:3, height:30, background:'linear-gradient(180deg,#f0f0f0,#aaa,#888)', borderRadius:2, top:57, left:'calc(50% + 18px)', transformOrigin:'top center', transform:'rotate(-10deg)' }}>
              <div style={{ position:'absolute', top:2, left:-5, width:13, height:3, background:'#bbb', borderRadius:1 }} />
              <div style={{ position:'absolute', bottom:-2, left:'50%', transform:'translateX(-50%)', width:3, height:5, background:'rgba(200,220,255,.9)', borderRadius:'0 0 2px 2px', filter:'blur(1px)' }} />
            </div>
            {/* Hips */}
            <div style={{ position:'absolute', width:16, height:3, background:color, top:62, left:'50%', transform:'translateX(-50%)', borderRadius:2 }} />
            {/* Legs */}
            <div className="sm-uleg l" style={{ position:'absolute', width:3, height:22, background:color, top:64, left:'calc(50% - 8px)', borderRadius:2, transformOrigin:'top center', transform:'rotate(-14deg)' }} />
            <div className="sm-lleg l" style={{ position:'absolute', width:3, height:20, background:color, top:83, left:'calc(50% - 10px)', borderRadius:2, transformOrigin:'top center', transform:'rotate(-10deg)' }} />
            <div className="sm-uleg r" style={{ position:'absolute', width:3, height:22, background:color, top:64, left:'calc(50% + 5px)', borderRadius:2, transformOrigin:'top center', transform:'rotate(14deg)' }} />
            <div className="sm-lleg r" style={{ position:'absolute', width:3, height:20, background:color, top:83, left:'calc(50% + 6px)', borderRadius:2, transformOrigin:'top center', transform:'rotate(10deg)' }} />
            {/* Feet */}
            <div style={{ position:'absolute', height:3, background:color, borderRadius:2, bottom:0, width:10, left:'calc(50% - 16px)' }} />
            <div style={{ position:'absolute', height:3, background:color, borderRadius:2, bottom:0, width:10, left:'calc(50% + 4px)' }} />
          </div>
        </div>
      </div>
      {/* Energy bar */}
      <div style={{ width:54, height:3, background:'rgba(255,255,255,.1)', borderRadius:2, overflow:'hidden', transform: flipped ? 'scaleX(-1)' : 'none' }}>
        <div style={{ height:'100%', borderRadius:2, background:engColor, width:`${engPct}%`, transition:'width .3s' }} />
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// FX PARTICLES
// ═══════════════════════════════════════════════════════════
function FxLayer({ effects }) {
  return (
    <div style={{ position:'absolute', inset:0, pointerEvents:'none', zIndex:20, overflow:'hidden' }}>
      {effects.map(fx => {
        if(fx.type === 'ring') return (
          <div key={fx.id} style={{
            position:'absolute', left:fx.x, top:fx.y,
            width:fx.size||60, height:fx.size||60,
            border:`3px solid ${fx.color||'#ffaa00'}`,
            borderRadius:'50%',
            animation:`impact-ring .45s ease-out forwards`,
            marginLeft:-(fx.size||60)/2, marginTop:-(fx.size||60)/2,
          }} />
        );
        if(fx.type === 'particle') return (
          <div key={fx.id} style={{
            position:'absolute', left:fx.x, top:fx.y,
            width:fx.size||6, height:fx.size||6,
            background:fx.color||'#ffaa00',
            borderRadius:'50%',
            '--dx':`${fx.dx}px`, '--dy':`${fx.dy}px`, '--dur':`${fx.dur||500}ms`,
            animation:`fx-particle-fly var(--dur) ease-out forwards`,
          }} />
        );
        if(fx.type === 'num') return (
          <div key={fx.id} style={{
            position:'absolute', left:fx.x, top:fx.y,
            fontFamily:'var(--font-d)', fontSize:fx.big?40:24,
            color:fx.color||'#ffaa00', letterSpacing:2,
            '--dur':`${fx.dur||900}ms`,
            animation:`dmg-num var(--dur) ease-out forwards`,
            whiteSpace:'nowrap', textShadow:`0 0 20px ${fx.color||'#ffaa00'}`,
          }}>{fx.text}</div>
        );
        if(fx.type === 'slash') return (
          <div key={fx.id} style={{
            position:'absolute', left:fx.x-30, top:fx.y-30,
            width:60, height:60,
            border:`3px solid ${fx.color||'#ffffff'}`,
            borderRadius:'50%',
            borderBottomColor:'transparent', borderLeftColor:'transparent',
            animation:`slash-arc .35s ease-out forwards`,
            transformOrigin:'center',
          }} />
        );
        return null;
      })}
    </div>
  );
}

function spawnHitFx(x, y, color, isCrit, dmg) {
  const id = ()=>Date.now()+Math.random();
  const fx = [];
  // Impact ring
  fx.push({ id:id(), type:'ring', x, y, size:isCrit?90:55, color });
  // Slash arc
  fx.push({ id:id(), type:'slash', x, y, color });
  // Particles
  const count = isCrit ? 14 : 7;
  for(let i=0;i<count;i++) {
    const angle = (Math.PI*2/count)*i + Math.random()*0.5;
    const dist = 30+Math.random()*(isCrit?90:50);
    fx.push({ id:id(), type:'particle', x, y, color,
      dx: Math.cos(angle)*dist, dy: Math.sin(angle)*dist - 20,
      size: 4+Math.random()*6, dur:300+Math.random()*300 });
  }
  // Damage number
  fx.push({ id:id(), type:'num', x, y:y-20, text:isCrit?`💥${dmg}`:`${dmg}`, color, big:isCrit, dur:900 });
  return fx;
}

// ═══════════════════════════════════════════════════════════
// UI COMPONENTS
// ═══════════════════════════════════════════════════════════
function StatBar({ value, color }) {
  return (
    <div className="stat-bar-track">
      <div className="stat-bar-fill" style={{ width:`${Math.min(100,Math.max(0,value))}%`, background:color }} />
    </div>
  );
}

function CharacterCard({ char, entry, onClick, selected, compact, forceStickman=false }) {
  const rarCfg = RARITY[char.rarity]||RARITY.npc;
  const mutated = entry?.mutated || char.mutated;
  const [imgFailed, setImgFailed] = useState(false);
  const stats = [
    {k:'energy',label:'ENE',color:'#33ffaa'},{k:'strength',label:'STR',color:'#ff5555'},
    {k:'speed',label:'SPD',color:'#3399ff'},{k:'agility',label:'AGI',color:'#ffaa00'},
    {k:'berserker',label:'BSK',color:'#cc44ff'},
  ];
  const cardStyle = {
    '--card-accent': char.color,
    cursor: onClick?'pointer':'default',
    outline: selected ? `2px solid ${char.color}` : 'none',
    outlineOffset: '3px',
    boxShadow: mutated
      ? `0 0 20px rgba(51,255,170,.5), 0 0 40px rgba(51,255,170,.15), inset 0 0 20px rgba(51,255,170,.05)`
      : undefined,
    border: mutated ? '1px solid rgba(51,255,170,.5)' : undefined,
  };

  const lv = entry?.level||0;
  const getVal = (k) => {
    const base = char[k]||0;
    const mut = (entry?.mutatedStat===k) ? (entry.mutatedValue||base) : base;
    return Math.round(mut * (1 + lv*0.08));
  };

  // Image path based on character id
  const imgSrc = `assets/characters/${char.id}.png`;
  const showImg = !forceStickman && !imgFailed;

  return (
    <div className={`character-card card-rarity-${char.rarity}`} style={cardStyle} onClick={()=>onClick&&onClick(char,entry)}>
      <div className="card-rarity-bar" style={{ background:rarCfg.color }} />
      <div className="card-art-area" style={{ background:'var(--bg-void)' }}>
        <div className="card-art-bg" />
        {mutated && (
          <div style={{ position:'absolute', top:4, left:4, background:'rgba(51,255,170,.2)', border:'1px solid rgba(51,255,170,.6)', borderRadius:3, padding:'2px 5px', fontSize:8, fontFamily:'var(--font-m)', color:'#33ffaa', letterSpacing:1, zIndex:3 }}>
            ✦ MUTATED
          </div>
        )}
        {lv>0 && <div className="card-level-badge">LV {lv}</div>}
        {showImg ? (
          <img
            src={imgSrc}
            alt={char.name}
            onError={()=>setImgFailed(true)}
            style={{ width:'100%', height:'100%', objectFit:'cover', position:'absolute', inset:0 }}
          />
        ) : (
          <div style={{ transform:'scale(.7)', transformOrigin:'center', pointerEvents:'none' }}>
            <Stickman color={char.color} />
          </div>
        )}
      </div>
      <div className="card-info">
        <div className="card-rarity-label" style={{ color:rarCfg.color }}>{rarCfg.label}</div>
        <div className="card-name" style={{ fontSize:15 }}>{char.name}</div>
        <div className="card-title">{char.title}</div>
        {!compact && (
          <div className="card-stats">
            {stats.map(s=>(
              <div className="stat-row" key={s.k}>
                <span className="stat-label">{s.label}</span>
                <StatBar value={getVal(s.k)} color={mutated&&entry?.mutatedStat===s.k?'#33ffaa':s.color} />
                <span className="stat-value" style={{ color:mutated&&entry?.mutatedStat===s.k?'#33ffaa':undefined }}>{getVal(s.k)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Toast({ toasts }) {
  return (
    <div className="toast-container">
      {toasts.map(t=><div key={t.id} className={`toast ${t.type||''}`}>{t.msg}</div>)}
    </div>
  );
}

function Modal({ onClose, children }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-panel" onClick={e=>e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        {children}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// MUTATION REVEAL — confetti + shake + flip animation
// ═══════════════════════════════════════════════════════════
const CONFETTI_COLORS = ['#33ffaa','#ffaa00','#cc44ff','#ff2244','#4488ff','#ffffff','#ff44aa','#00ffee'];

function MutationReveal({ card, onKeep, onSell, mustSell=false }) {
  const [phase, setPhase] = useState(card.mutated ? 'shaking' : 'reveal'); // shaking → flipping → confetti → reveal
  const [confetti, setConfetti] = useState([]);
  const rarCfg = RARITY[card.rarity]||RARITY.npc;

  useEffect(()=>{
    if(!card.mutated){ setPhase('reveal'); return; }
    // Phase 1: shake for 600ms
    const t1 = setTimeout(()=>setPhase('flipping'), 600);
    // Phase 2: flip 400ms
    const t2 = setTimeout(()=>{
      setPhase('confetti');
      // Spawn confetti particles
      const pieces = Array.from({length:40},(_,i)=>({
        id:i, color:CONFETTI_COLORS[i%CONFETTI_COLORS.length],
        x: 40+Math.random()*520, y:-10,
        vx:(Math.random()-0.5)*6, vy:2+Math.random()*5,
        rot:Math.random()*360, size:6+Math.random()*10,
        shape:Math.random()<0.5?'rect':'circle',
      }));
      setConfetti(pieces);
    }, 1000);
    return ()=>{ clearTimeout(t1); clearTimeout(t2); };
  },[card.mutated]);

  const panelStyle = {
    background:'var(--bg-deep)', border:`1px solid ${card.mutated?'rgba(51,255,170,.6)':'var(--border-lit)'}`,
    borderRadius:'var(--r-md)', padding:'16px 24px',
    display:'flex', flexDirection:'column', alignItems:'center', gap:12,
    position:'relative', overflow:'visible',
    boxShadow: card.mutated ? '0 0 60px rgba(51,255,170,.5), 0 0 120px rgba(51,255,170,.2)' :
      card.rarity==='mythic' ? '0 0 40px rgba(204,51,255,.5)' :
      card.rarity==='legendary' ? '0 0 30px rgba(255,170,0,.5)' : undefined,
    animation:
      phase==='shaking' ? 'mutation-shake 0.6s ease' :
      phase==='flipping' ? 'mutation-flip 0.4s ease' :
      phase==='confetti' ? 'mutation-reveal 0.5s cubic-bezier(.34,1.56,.64,1)' :
      card.rarity==='legendary'||card.rarity==='mythic' ? 'rare-reveal 0.5s ease' : 'pop-in 0.3s ease',
  };

  return (
    <div style={{ position:'relative', width:'100%', display:'flex', justifyContent:'center' }}>
      {/* Confetti layer */}
      {confetti.map(p=>(
        <div key={p.id} style={{
          position:'absolute', left:p.x, top:p.y,
          width:p.shape==='rect'?p.size:p.size, height:p.shape==='rect'?p.size*0.4:p.size,
          background:p.color, borderRadius:p.shape==='circle'?'50%':'2px',
          transform:`rotate(${p.rot}deg)`,
          animation:`confetti-fall ${0.8+Math.random()*0.8}s ease-out ${Math.random()*0.3}s forwards`,
          pointerEvents:'none', zIndex:10,
          '--vx':`${p.vx*40}px`, '--vy':`${150+p.vy*30}px`,
        }} />
      ))}
      <div style={panelStyle}>
        {card.mutated && (
          <div style={{ fontFamily:'var(--font-d)', fontSize:22, letterSpacing:4, color:'#33ffaa', textShadow:'0 0 20px #33ffaa', textAlign:'center' }}>
            {phase==='shaking'||phase==='flipping' ? '⚠ MUTATION ⚠' : `${card.mutatedTier||'⚡ '}MUTATION!`}
          </div>
        )}
        {!card.mutated && (
          <div style={{ fontFamily:'var(--font-m)', fontSize:11, color:'var(--text-sec)', letterSpacing:2 }}>
            {card.rarity==='mythic'?'🌟 MYTHIC CARD!':card.rarity==='legendary'?'✨ LEGENDARY!':'YOU ROLLED:'}
          </div>
        )}
        <div style={{ display:'flex', alignItems:'center', gap:16,
          filter: phase==='shaking'||phase==='flipping' ? 'blur(2px)' : 'none',
          transition:'filter 0.3s' }}>
          <CharacterCard char={card} entry={card} owned compact />
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {card.mutated && (phase==='confetti'||phase==='reveal') && (
              <div style={{ fontFamily:'var(--font-m)', fontSize:11, color:'#33ffaa', letterSpacing:1, textShadow:'0 0 10px #33ffaa' }}>
                {card.mutatedStat?.toUpperCase()} +{card.mutatedPct||0}%<br/>
                <span style={{ fontSize:9, color:'var(--text-dim)' }}>{card.mutatedOriginal} → {card.mutatedValue}</span>
              </div>
            )}
            {mustSell && (
              <div style={{ fontFamily:'var(--font-m)', fontSize:9, color:'var(--red)', letterSpacing:1, maxWidth:140 }}>
                INVENTORY FULL: 30/30
              </div>
            )}
            <button className="btn btn-green" onClick={onKeep} disabled={mustSell}>KEEP</button>
            <button className="btn btn-ghost" onClick={onSell}>SELL — {card.sell}🪙</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// SCREEN: GACHA — FREE ROLL with lateral conveyor
// ═══════════════════════════════════════════════════════════
const ROLL_CARD_COUNT = 28; // cards in the conveyor strip

function buildConveyorDeck(winCard, winIndex) {
  const deck = [];
  for(let i=0;i<ROLL_CARD_COUNT;i++) {
    if(i===winIndex) { deck.push(winCard); continue; }
    const pool = CHARACTERS.filter(c=>c.rarity!=='unknown');
    deck.push(pool[Math.floor(Math.random()*pool.length)]);
  }
  return deck;
}

function MiniCardFace({ char, isWinner }) {
  const rarCfg = RARITY[char.rarity]||RARITY.npc;
  const [imgFailed, setImgFailed] = useState(false);
  return (
    <div className={`conv-card ${isWinner?'landing':''}`} style={{
      borderColor: rarCfg.color,
      boxShadow: isWinner ? `0 0 30px ${rarCfg.color}` : undefined,
      background:'var(--bg-card)',
    }}>
      <div style={{ fontSize:8, fontFamily:'var(--font-m)', color:rarCfg.color, letterSpacing:2 }}>{rarCfg.label}</div>
      <div style={{ height:70, display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden', width:'100%', position:'relative' }}>
        {!imgFailed ? (
          <img src={`assets/characters/${char.id}.png`} alt={char.name}
            onError={()=>setImgFailed(true)}
            style={{ width:'100%', height:'100%', objectFit:'cover' }} />
        ) : (
          <div style={{ transform:'scale(.55)', transformOrigin:'center' }}>
            <Stickman color={char.color} />
          </div>
        )}
      </div>
      <div style={{ fontFamily:'var(--font-d)', fontSize:13, letterSpacing:1, textAlign:'center', padding:'0 6px', lineHeight:1.1 }}>{char.name}</div>
    </div>
  );
}

function GachaScreen({ save, onUpdate, addToast }) {
  const [rolling, setRolling] = useState(false);
  const [convOffset, setConvOffset] = useState(0);
  const [deck, setDeck] = useState(null);
  const [winIdx, setWinIdx] = useState(null);
  const [landed, setLanded] = useState(false);
  const [pendingCard, setPendingCard] = useState(null);
  const [revealData, setRevealData] = useState(null);
  const animRef = useRef(null);
  const autoTimerRef = useRef(null);
  const progressBarRef = useRef(null); // direct DOM ref for progress bar
  const tempLuck = getTempBonus(save,'luck');
  const tempMutationChance = getTempBonus(save,'mutationChance');
  const tempShardChance = getTempBonus(save,'shardChance');
  const tempSellMult = getTempBonus(save,'sellMult') || 0;
  const tempPityExtra = getTempBonus(save,'pityExtra');
  const tempPityMythicChance = getTempBonus(save,'pityMythicChance') || 0.3;
  const tempSpeedMult = getTempBonus(save,'speedMult') || 1;
  const tempMinRarity = getTempBonus(save,'minRarity');
  const luckLv = (save.upgrades?.luck||0) + tempLuck + Math.floor((save.coinVaultLv||0)/25);
  const autoLv = save.upgrades?.autoroller||0;
  const AUTO_DELAY = autoLv===3 ? 3000 : autoLv===2 ? 5000 : 8000;

  const CARD_W = 154+14; // width+gap
  const WIN_IDX = 20;
  // Centre of track is at half of max-width (680px) ≈ 340px
  // We want WIN_IDX card centred there
  const FINAL_OFFSET = -(WIN_IDX * CARD_W - 340 + CARD_W/2);

  const doRoll = (auto=false) => {
    if(rolling) return;
    // Pick winning card
    const pityReady = (save.pityCount||0) >= 10;
    const rawRar = pityReady ? rollPityRarity(tempPityMythicChance) : rollRarity(PACKS[0].odds, luckLv); // basic odds for free roll
    const rar = applyMinRarity(rawRar, tempMinRarity);
    const base = rollCard(rar);
    const won = applyMutation({...base}, tempMutationChance);
    const convDeck = buildConveyorDeck(won, WIN_IDX);
    setDeck(convDeck);
    setWinIdx(WIN_IDX);
    setLanded(false);
    setRolling(true);
    if(progressBarRef.current) progressBarRef.current.style.width = '0%';
    setPendingCard(null);

    const DURATION = 5200 * tempSpeedMult; // ms total
    const START_OFFSET = CARD_W * 2; // start a bit to the right
    const start = performance.now();

    const animate = (now) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed/DURATION);
      const eased = 1 - Math.pow(1-t, 3.5);
      const offset = START_OFFSET + (FINAL_OFFSET - START_OFFSET) * eased;
      setConvOffset(offset);
      // Update progress bar directly via DOM — no setState, no re-render glitch
      if(progressBarRef.current) progressBarRef.current.style.width = `${t*100}%`;

      if(t < 1) {
        animRef.current = requestAnimationFrame(animate);
      } else {
        setConvOffset(FINAL_OFFSET);
        if(progressBarRef.current) progressBarRef.current.style.width = '100%';
        setRolling(false);
        setLanded(true);
        // Brief pause then show keep/sell
        setTimeout(()=>{
          // Auto-roller: auto-keep new cards, auto-sell duplicates
          if(auto) {
            onUpdate(s=>{
              const alreadyHave = s.collection.some(e=>e.id===won.id && !e.mutated && !won.mutated);
              const pityCount = advancePityCount(s.pityCount||0, won.rarity, tempPityExtra);
              const sellValue = Math.round(won.sell * Math.max(1,tempSellMult) * (1+vaultSellBonus(s)));
              if(inventoryCount(s.collection) >= MAX_INVENTORY_CARDS) {
                const ns={...s, coins:s.coins+sellValue, totalRolls:(s.totalRolls||0)+1, pityCount, tempBoosts:decrementTempBoosts(s.tempBoosts)};
                writeSave(ns); return ns;
              }
              if(!alreadyHave || won.mutated) {
                // Keep it
                const ns={...s, collection:addCards(s.collection,[won]), totalRolls:(s.totalRolls||0)+1, pityCount, tempBoosts:decrementTempBoosts(s.tempBoosts)};
                writeSave(ns); return ns;
              } else {
                // Sell it
                const ns={...s, coins:s.coins+sellValue, totalRolls:(s.totalRolls||0)+1, pityCount, tempBoosts:decrementTempBoosts(s.tempBoosts)};
                writeSave(ns); return ns;
              }
            });
            setPendingCard(null); setLanded(false); setDeck(null);
            if(Math.random()<0.08+tempShardChance) {
              onUpdate(s=>{ const ns={...s, shards:(s.shards||0)+1}; writeSave(ns); return ns; });
            }
            return;
          }
          setPendingCard(won);
          onUpdate(s=>{
            const ns={...s, totalRolls:(s.totalRolls||0)+1, pityCount:advancePityCount(s.pityCount||0, won.rarity, tempPityExtra), tempBoosts:decrementTempBoosts(s.tempBoosts)};
            writeSave(ns); return ns;
          });
          if(pityReady) addToast('PITY HIT: guaranteed high-tier roll!', 'mythic');
          if(Math.random()<0.08+tempShardChance) {
            onUpdate(s=>{ const ns={...s, shards:(s.shards||0)+1}; writeSave(ns); return ns; });
            addToast('✦ UPGRADE SHARD FOUND!', 'mythic');
          }
        }, 600);
      }
    };
    animRef.current = requestAnimationFrame(animate);
  };

  useEffect(()=>()=>{ if(animRef.current) cancelAnimationFrame(animRef.current); },[]);

  // Auto-roller: when not rolling and no pending card, auto-trigger
  useEffect(()=>{
    if(!autoLv) return;
    if(rolling || pendingCard) return;
    autoTimerRef.current = setTimeout(()=>{ doRoll(true); }, AUTO_DELAY);
    return ()=>clearTimeout(autoTimerRef.current);
  },[autoLv, rolling, pendingCard]); // eslint-disable-line

  const keepCard = () => {
    if(!pendingCard) return;
    if(inventoryCount(save.collection) >= MAX_INVENTORY_CARDS) {
      addToast('Inventory full: you must sell this roll.','error');
      return;
    }
    onUpdate(s=>{ const ns={...s, collection:addCards(s.collection,[pendingCard])}; writeSave(ns); return ns; });
    addToast(`Kept ${pendingCard.name}!`, pendingCard.mutated?'mythic':'success');
    setPendingCard(null); setLanded(false); setDeck(null);
  };

  const sellCard = () => {
    if(!pendingCard) return;
    onUpdate(s=>{ const sellValue=Math.round(pendingCard.sell*Math.max(1,tempSellMult)*(1+vaultSellBonus(s))); const ns={...s, coins:s.coins+sellValue}; writeSave(ns); return ns; });
    addToast(`Sold ${pendingCard.name}!`, 'gold');
    setPendingCard(null); setLanded(false); setDeck(null);
  };

  const buyTempUpgrade = (boost) => {
    if((save.shards||0)<boost.cost) { addToast('Not enough shards!','error'); return; }
    onUpdate(s=>{
      const ns={...s, shards:(s.shards||0)-boost.cost, tempBoosts:{...(s.tempBoosts||{}), [boost.id]:boost.rolls}};
      writeSave(ns); return ns;
    });
    addToast(`${boost.name} active for ${boost.rolls} rolls!`,'mythic');
  };
  const buyPack = (pack) => {
    if(save.coins < pack.cost) { addToast('Not enough coins!','error'); return; }
    if(inventoryCount(save.collection) + pack.count > MAX_INVENTORY_CARDS) { addToast(`Not enough inventory space (${inventoryCount(save.collection)}/${MAX_INVENTORY_CARDS}).`,'error'); return; }
    const cards = openPack(pack, luckLv);
    onUpdate(s=>{ const ns={...s, coins:s.coins-pack.cost, collection:addCards(s.collection,cards)}; writeSave(ns); return ns; });
    setRevealData({ cards, name:pack.name });
  };

  const dailyUsed = save.dailyDate===new Date().toDateString();
  const doDaily = () => {
    if(dailyUsed) { addToast('Daily already used!','error'); return; }
    if(inventoryCount(save.collection) + PACKS[0].count > MAX_INVENTORY_CARDS) { addToast(`Not enough inventory space (${inventoryCount(save.collection)}/${MAX_INVENTORY_CARDS}).`,'error'); return; }
    const cards = openPack(PACKS[0], luckLv);
    onUpdate(s=>{ const ns={...s, collection:addCards(s.collection,cards), dailyDate:new Date().toDateString()}; writeSave(ns); return ns; });
    setRevealData({ cards, name:'Daily Pack' });
  };

  return (
    <div className="gacha-screen">
      <h1 className="gacha-title">THE ROLL</h1>
      <div style={{ display:'grid', gridTemplateColumns:'minmax(0,1fr) 300px', gap:16, width:'100%', alignItems:'start' }}>
        <div style={{ minWidth:0 }}>

      {/* Conveyor roll machine */}
      <div className="roll-stage">
        <div className="roll-stage-pointer" />
        <div className="conveyor-track">
          <div className="conveyor-inner" style={{ transform:`translateX(${convOffset}px)`, transition:'none' }}>
            {deck ? deck.map((c,i)=>(
              <MiniCardFace key={i} char={c} isWinner={landed && i===winIdx} />
            )) : (
              // placeholder row
              Array.from({length:8},(_,i)=>(
                <div key={i} className="conv-card" style={{ background:'var(--bg-card)', opacity:.3 }}>
                  <div style={{ color:'var(--text-dim)', fontFamily:'var(--font-m)', fontSize:11 }}>?</div>
                </div>
              ))
            )}
          </div>
        </div>
        {/* Progress bar — driven via DOM ref to avoid re-render glitch */}
        <div className="roll-progress-bar">
          <div ref={progressBarRef} className="roll-progress-fill" style={{ width:'0%' }} />
        </div>
        {/* Keep/Sell choice */}
        {pendingCard && (
          <MutationReveal
            card={pendingCard}
            onKeep={keepCard}
            onSell={()=>sellCard()}
            mustSell={inventoryCount(save.collection) >= MAX_INVENTORY_CARDS}
          />
        )}
        {!rolling && !pendingCard && !landed && (
          <button className="btn btn-gold" onClick={()=>doRoll(false)} style={{ fontSize:15, padding:'11px 40px' }}>
            FREE ROLL ▶
          </button>
        )}
        {autoLv>0 && !pendingCard && (
          <div style={{ fontFamily:'var(--font-m)', fontSize:9, color:'#33ffaa', letterSpacing:2, opacity:.8 }}>
            🔄 AUTO-ROLLER ACTIVE · LV{autoLv} · {AUTO_DELAY/1000}s CYCLE · SELLS DUPES
          </div>
        )}
        {rolling && (
          <div style={{ fontFamily:'var(--font-m)', fontSize:11, color:'var(--text-dim)', letterSpacing:2 }}>ROLLING...</div>
        )}
        <div style={{ fontFamily:'var(--font-m)', fontSize:10, color:'var(--text-dim)', letterSpacing:1 }}>
          TOTAL ROLLS: {(save.totalRolls||0).toLocaleString()}
        </div>
        <div style={{ fontFamily:'var(--font-m)', fontSize:10, color:(save.pityCount||0)>=8?'var(--gold)':'var(--text-dim)', letterSpacing:1 }}>
          PITY: {Math.min(save.pityCount||0,10)}/10 LOW-TIER ROLLS
        </div>
      </div>

      {/* Pack shop */}
      <div style={{ width:'100%' }}>
        <h2 className="shop-section-title">BUY PACKS</h2>
        <div style={{ color:inventoryCount(save.collection)>=MAX_INVENTORY_CARDS?'var(--red)':'var(--text-dim)', fontFamily:'var(--font-m)', fontSize:10, marginBottom:8, letterSpacing:1 }}>
          INVENTORY: {inventoryCount(save.collection)}/{MAX_INVENTORY_CARDS}
        </div>
        <div style={{ color:'var(--text-dim)', fontFamily:'var(--font-m)', fontSize:10, marginBottom:12, letterSpacing:1 }}>
          12% CHANCE OF MUTATION ON ANY CARD · 8% CHANCE OF UPGRADE SHARD PER ROLL
        </div>
        <div className="pack-grid">
          {PACKS.map(pack=>{
            const can = save.coins >= pack.cost && inventoryCount(save.collection)+pack.count <= MAX_INVENTORY_CARDS;
            return (
              <div className="pack-card" key={pack.id} style={{ borderColor:can?'var(--border)':'rgba(255,34,68,.12)' }}>
                <div style={{ position:'absolute',inset:0,background:`radial-gradient(circle at 50% 30%,${pack.ac}12,transparent 65%)`,pointerEvents:'none',borderRadius:'inherit' }} />
                <div className="pack-art">{pack.emoji}</div>
                <div className="pack-name" style={{ color:pack.ac }}>{pack.name}</div>
                <div className="pack-cost">🪙 {pack.cost.toLocaleString()}</div>
                <div className="pack-desc">{pack.desc}</div>
                <div style={{ fontSize:9,color:'var(--text-dim)',textAlign:'center',lineHeight:1.7 }}>
                  {pack.count} cards &nbsp;·&nbsp;
                  {Object.entries(pack.odds).filter(([,v])=>v>0).map(([r,v])=>(
                    <span key={r} style={{ color:RARITY[r]?.color,marginRight:4 }}>{RARITY[r]?.label} {Math.round(v*100)}%</span>
                  ))}
                </div>
                <button className="btn btn-gold" style={{ width:'100%' }} disabled={!can} onClick={()=>buyPack(pack)}>OPEN PACK</button>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop:12, display:'flex', justifyContent:'center' }}>
          <button className="btn btn-ghost" onClick={doDaily} disabled={dailyUsed}>
            {dailyUsed ? '✓ DAILY CLAIMED' : '🎁 FREE DAILY PACK'}
          </button>
        </div>
      </div>

        </div>
        <aside style={{ position:'sticky', top:82, alignSelf:'start', background:'var(--bg-panel)', border:'1px solid var(--border)', borderRadius:8, padding:12, maxHeight:'calc(100vh - 110px)', overflowY:'auto' }}>
          <div style={{ fontFamily:'var(--font-d)', fontSize:22, letterSpacing:2, color:'var(--purp)', marginBottom:6 }}>TEMP BOOSTS</div>
          <div style={{ fontFamily:'var(--font-m)', fontSize:9, color:'var(--text-dim)', letterSpacing:1, marginBottom:10 }}>Spend shards. Effects tick down after each roll.</div>
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {TEMP_UPGRADES.map(boost=>{
              const active=(save.tempBoosts||{})[boost.id]||0;
              const can=(save.shards||0)>=boost.cost;
              return (
                <div key={boost.id} style={{ border:`1px solid ${active?boost.color+'88':'var(--border)'}`, background:active?`${boost.color}12`:'rgba(255,255,255,.025)', borderRadius:8, padding:9 }}>
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:8 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <span style={{ width:28, height:28, display:'grid', placeItems:'center', borderRadius:6, background:`${boost.color}22`, color:boost.color, fontFamily:'var(--font-m)', fontSize:9, border:`1px solid ${boost.color}55` }}>{boost.icon}</span>
                      <div>
                        <div style={{ fontFamily:'var(--font-d)', fontSize:15, letterSpacing:1, color:'var(--text-pri)' }}>{boost.name}</div>
                        <div style={{ fontSize:10, color:'var(--text-dim)' }}>{boost.desc}</div>
                      </div>
                    </div>
                    {active>0 && <span style={{ fontFamily:'var(--font-m)', fontSize:10, color:boost.color }}>{active}</span>}
                  </div>
                  <button className="btn btn-purp" onClick={()=>buyTempUpgrade(boost)} disabled={!can} style={{ width:'100%', marginTop:8, padding:'6px 10px', fontSize:10 }}>
                    {active>0?'REFRESH':'BUY'} - {boost.cost} SHARD{boost.cost>1?'S':''}
                  </button>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
      {revealData && (
        <div className="pack-reveal-overlay" onClick={()=>setRevealData(null)}>
          <div className="pack-reveal-title">📦 {revealData.name.toUpperCase()}</div>
          <div className="pack-reveal-cards">
            {revealData.cards.map((c,i)=>(
              <div key={i} className="reveal-card-wrap" onClick={e=>e.stopPropagation()}>
                <CharacterCard char={c} entry={c} />
              </div>
            ))}
          </div>
          <button className="btn btn-ghost" onClick={()=>setRevealData(null)}>COLLECT ALL</button>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// SCREEN: COLLECTION
// ═══════════════════════════════════════════════════════════
function CollectionScreen({ save, onUpdate, addToast }) {
  const [filter,setFilter]=useState('all');
  const [sel,setSel]=useState(null); // {char, entry}
  const [fuseMode,setFuseMode]=useState(false);
  const [fuseSel,setFuseSel]=useState([]); // save.collection indexes
  const order=['unknown','mythic','legendary','rare','uncommon','common','npc'];

  const owned = save.collection.map((e,idx)=>{
    const c=CHARACTERS.find(x=>x.id===e.id);
    return c?{char:c,entry:e,idx}:null;
  }).filter(Boolean).sort((a,b)=>order.indexOf(a.char.rarity)-order.indexOf(b.char.rarity));

  const shown = filter==='all'?owned:owned.filter(o=>o.char.rarity===filter);

  const sellOne = (char, entry) => {
    const idx=save.collection.findIndex(e=>e===entry||JSON.stringify(e)===JSON.stringify(entry));
    if(idx<0) return;
    const nc=save.collection.map(e=>({...e}));
    if(nc[idx].count>1) nc[idx].count--;
    else nc.splice(idx,1);
    onUpdate(s=>{const ns={...s,coins:s.coins+char.sell,collection:nc};writeSave(ns);return ns;});
    addToast(`Sold ${char.name} for ${char.sell}🪙`,'gold');
    setSel(null);
  };

  const sellAll = (char, entry) => {
    const idx=save.collection.findIndex(e=>JSON.stringify(e)===JSON.stringify(entry));
    if(idx<0) return;
    const count = save.collection[idx].count;
    const total = char.sell * count;
    const nc=save.collection.map(e=>({...e}));
    nc.splice(idx,1);
    onUpdate(s=>{const ns={...s,coins:s.coins+total,collection:nc};writeSave(ns);return ns;});
    addToast(`Sold all ${count}× ${char.name} for ${total.toLocaleString()}🪙`,'gold');
    setSel(null);
  };

  const upgCard = (char, entry) => {
    if((save.shards||0)<1){addToast('No upgrade shards!','error');return;}
    const idx=save.collection.findIndex(e=>JSON.stringify(e)===JSON.stringify(entry));
    if(idx<0) return;
    const nc=save.collection.map(e=>({...e}));
    nc[idx].level=(nc[idx].level||0)+1;
    onUpdate(s=>{const ns={...s,shards:s.shards-1,collection:nc};writeSave(ns);return ns;});
    const bonusPct=[20,10,5,2.5,1][Math.min(nc[idx].level-1,4)];
    addToast(`${char.name} → Lv${nc[idx].level}! (+${bonusPct}% this level)`,'mythic');
    setSel(null);
  };

  const fuseCard = (char, entry) => {
    const nextTier = { npc:'common', common:'uncommon', uncommon:'rare', rare:'legendary', legendary:'mythic' }[char.rarity];
    if(!nextTier) { addToast('This tier cannot be fused.','error'); return; }
    if(entry.mutated) { addToast('Mutated cards cannot be fused.','error'); return; }
    if((entry.count||1) < 3) { addToast('You need 3 copies to fuse.','error'); return; }
    const idx=save.collection.findIndex(e=>JSON.stringify(e)===JSON.stringify(entry));
    if(idx<0) return;
    const resultBase = rollCard(nextTier);
    const fusedCard = {...resultBase, mutated:false, mutatedStat:null, mutatedValue:null, mutatedOriginal:null, mutatedPct:null, mutatedTier:null};
    const nc=save.collection.map(e=>({...e}));
    nc[idx].count -= 3;
    if(nc[idx].count<=0) nc.splice(idx,1);
    const fusedCollection = addCards(nc,[fusedCard]);
    onUpdate(s=>{const ns={...s,collection:fusedCollection};writeSave(ns);return ns;});
    addToast(`Fused 3 ${RARITY[char.rarity]?.label} cards into ${resultBase.name}!`,'mythic');
    setSel(null);
  };

  const canFuseEntry = (o) => {
    if(!o || o.entry.mutated) return false;
    return ['npc','common','uncommon','rare','legendary'].includes(o.char.rarity);
  };

  const toggleFuseMode = () => {
    setFuseMode(v=>!v);
    setFuseSel([]);
    setSel(null);
  };

  const toggleFusePick = (o) => {
    if(!canFuseEntry(o)) { addToast('Mutated, Mythic and ??? cards cannot be fused.','error'); return; }
    if(fuseSel.includes(o.idx)) {
      setFuseSel(p=>p.filter(idx=>idx!==o.idx));
      return;
    }
    const picked = fuseSel.map(idx=>{
      const entry=save.collection[idx];
      const char=CHARACTERS.find(c=>c.id===entry?.id);
      return char?{char,entry,idx}:null;
    }).filter(Boolean);
    if(picked.length && picked[0].char.rarity!==o.char.rarity) {
      addToast('Pick cards from the same tier.','error');
      return;
    }
    if(fuseSel.length>=3) {
      addToast('You can only select 3 cards.','error');
      return;
    }
    setFuseSel(p=>[...p,o.idx]);
  };

  const fuseSelectedCards = () => {
    if(fuseSel.length!==3) { addToast('Select exactly 3 cards to fuse.','error'); return; }
    const picked = fuseSel.map(idx=>{
      const entry=save.collection[idx];
      const char=CHARACTERS.find(c=>c.id===entry?.id);
      return char?{char,entry,idx}:null;
    }).filter(Boolean);
    if(picked.length!==3 || picked.some(o=>!canFuseEntry(o))) {
      addToast('Only non-mutated NPC to Legendary cards can be fused.','error');
      return;
    }
    const rarity = picked[0].char.rarity;
    if(!picked.every(o=>o.char.rarity===rarity)) {
      addToast('All 3 cards must be the same tier.','error');
      return;
    }
    const nextTier = { npc:'common', common:'uncommon', uncommon:'rare', rare:'legendary', legendary:'mythic' }[rarity];
    const resultBase = rollCard(nextTier);
    const fusedCard = {...resultBase, mutated:false, mutatedStat:null, mutatedValue:null, mutatedOriginal:null, mutatedPct:null, mutatedTier:null};
    const removeCounts = fuseSel.reduce((m,idx)=>({...m,[idx]:(m[idx]||0)+1}),{});
    const nc=save.collection.map(e=>({...e}));
    Object.entries(removeCounts).sort((a,b)=>Number(b[0])-Number(a[0])).forEach(([idx,count])=>{
      const i=Number(idx);
      nc[i].count -= count;
      if(nc[i].count<=0) nc.splice(i,1);
    });
    const fusedCollection = addCards(nc,[fusedCard]);
    onUpdate(s=>{const ns={...s,collection:fusedCollection};writeSave(ns);return ns;});
    addToast(`Fused 3 ${RARITY[rarity]?.label} cards into ${resultBase.name}!`,'mythic');
    setFuseSel([]);
    setFuseMode(false);
  };

  const getVal=(char,entry,k)=>{
    const base=char[k]||0;
    const mut=(entry?.mutatedStat===k)?(entry.mutatedValue||base):base;
    return Math.round(mut*(1+calcLevelBonus(Math.min(entry?.level||0,5))));
  };

  const isInjured = (entry) => {
    const inj = save.injuries?.[entry.id+JSON.stringify(entry.mutatedStat)];
    return inj && Date.now() < inj;
  };

  return (
    <div className="inventory-screen">
      <div className="inventory-header">
        <h1 className="screen-title">COLLECTION</h1>
        <div style={{ textAlign:'right', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', justifyContent:'flex-end' }}>
          <button className={`btn ${fuseMode?'btn-red':'btn-gold'}`} onClick={toggleFuseMode} style={{ padding:'7px 14px', fontSize:11 }}>
            {fuseMode?'Cancel Fusion':'Fuse Cards'}
          </button>
          {fuseMode && (
            <button className="btn btn-purp" onClick={fuseSelectedCards} disabled={fuseSel.length!==3} style={{ padding:'7px 14px', fontSize:11 }}>
              Fuse Selected ({fuseSel.length}/3)
            </button>
          )}
          <div>
          <div style={{ fontFamily:'var(--font-m)', fontSize:11, color:inventoryCount(save.collection)>=MAX_INVENTORY_CARDS?'var(--red)':'var(--text-dim)' }}>
            INVENTORY {inventoryCount(save.collection)}/{MAX_INVENTORY_CARDS}
          </div>
          <div style={{ fontFamily:'var(--font-m)', fontSize:11, color:'var(--text-dim)' }}>
            {new Set(owned.filter(o=>o.char.rarity!=='unknown').map(o=>o.char.id)).size}/{CHARACTERS.filter(c=>c.rarity!=='unknown').length} FOUND
          </div>
          {owned.some(o=>o.char.rarity==='unknown') && (
            <div style={{ fontFamily:'var(--font-m)', fontSize:10, color:'#fff', textShadow:'0 0 10px #fff', letterSpacing:2 }}>??? UNLOCKED</div>
          )}
          </div>
        </div>
      </div>
      {fuseMode && (
        <div style={{ marginBottom:12, padding:'10px 12px', border:'1px solid rgba(204,51,255,.25)', background:'rgba(204,51,255,.08)', borderRadius:8, fontFamily:'var(--font-m)', fontSize:10, color:'var(--text-sec)', letterSpacing:1 }}>
          Select 3 non-mutated cards from the same tier. Mythic and ??? cannot be fused.
        </div>
      )}
      <div className="filter-bar">
        <button className={`filter-btn ${filter==='all'?'active':''}`} onClick={()=>setFilter('all')}>ALL</button>
        {order.map(r=>{
          const cfg=RARITY[r]; const has=owned.some(o=>o.char.rarity===r);
          return <button key={r} className={`filter-btn ${filter===r?'active':''}`} onClick={()=>setFilter(r)}
            style={{ borderColor:filter===r?cfg.color:undefined, color:filter===r?cfg.color:has?'var(--text-sec)':'var(--text-dim)', opacity:has?1:.4 }}>{cfg.label}</button>;
        })}
      </div>
      <div className="card-grid">
        {shown.length===0 && <div className="empty-collection">{filter==='all'?'No cards yet. Start rolling!':'No cards of this rarity.'}</div>}
        {shown.map((o,i)=>{
          const injured = isInjured(o.entry);
          return (
            <div key={i} style={{ position:'relative' }}>
              <CharacterCard char={o.char} entry={o.entry} onClick={(_c,_e)=>fuseMode?toggleFusePick(o):setSel(o)} />
              {o.entry.count>1 && <div style={{ position:'absolute',top:8,right:8,background:'var(--bg-void)',border:'1px solid var(--border-lit)',borderRadius:3,padding:'1px 6px',fontSize:10,fontFamily:'var(--font-m)',color:'var(--text-sec)' }}>×{o.entry.count}</div>}
              {fuseMode && (
                <div style={{ position:'absolute',inset:0,borderRadius:'inherit',pointerEvents:'none',border:fuseSel.includes(o.idx)?'3px solid var(--gold)':canFuseEntry(o)?'1px dashed rgba(255,255,255,.22)':'1px solid rgba(255,34,68,.22)',background:fuseSel.includes(o.idx)?'rgba(255,170,0,.14)':canFuseEntry(o)?'rgba(255,255,255,.03)':'rgba(255,34,68,.10)',display:'flex',alignItems:'flex-start',justifyContent:'flex-start',padding:8 }}>
                  <span style={{ background:fuseSel.includes(o.idx)?'var(--gold)':'var(--bg-void)',color:fuseSel.includes(o.idx)?'#160b00':'var(--text-dim)',border:'1px solid var(--border)',borderRadius:4,padding:'2px 6px',fontFamily:'var(--font-m)',fontSize:9 }}>
                    {fuseSel.includes(o.idx)?'SELECTED':canFuseEntry(o)?'FUSE':'LOCKED'}
                  </span>
                </div>
              )}
              {injured && <div style={{ position:'absolute',inset:0,background:'rgba(255,34,68,.15)',borderRadius:'inherit',display:'flex',alignItems:'center',justifyContent:'center',border:'1px solid rgba(255,34,68,.4)' }}>
                <span style={{ fontFamily:'var(--font-m)',fontSize:9,color:'var(--red)',letterSpacing:1 }}>INJURED</span>
              </div>}
            </div>
          );
        })}
      </div>

      {sel && (
        <Modal onClose={()=>setSel(null)}>
          <div style={{ display:'flex',gap:16,alignItems:'flex-start',flexWrap:'wrap' }}>
            <CharacterCard char={sel.char} entry={sel.entry} compact />
            <div style={{ flex:1,minWidth:200 }}>
              <div style={{ fontFamily:'var(--font-d)',fontSize:24,letterSpacing:2,marginBottom:2 }}>{sel.char.name}</div>
              <div style={{ fontFamily:'var(--font-m)',fontSize:10,color:RARITY[sel.char.rarity]?.color,letterSpacing:3,marginBottom:8 }}>{RARITY[sel.char.rarity]?.label}{sel.entry.mutated?' · ✦ MUTATED':''}</div>
              <div style={{ fontSize:12,color:'var(--text-dim)',fontStyle:'italic',marginBottom:12 }}>{sel.char.desc}</div>
              {['hp','energy','strength','speed','agility','berserker'].map(k=>(
                <div className="modal-stat-row" key={k}>
                  <span className="modal-stat-label">{k}</span>
                  <div className="modal-stat-bar"><div className="modal-stat-fill" style={{ width:`${Math.min(100,getVal(sel.char,sel.entry,k)/(k==='hp'?20:1))}%`, background:sel.entry.mutatedStat===k?'#33ffaa':RARITY[sel.char.rarity]?.color }} /></div>
                  <span className="modal-stat-value" style={{ color:sel.entry.mutatedStat===k?'#33ffaa':undefined }}>{getVal(sel.char,sel.entry,k)}</span>
                </div>
              ))}
              <div style={{ marginTop:10,fontSize:10,color:'var(--text-dim)',fontFamily:'var(--font-m)',marginBottom:6 }}>ATTACKS</div>
              <div className="modal-attacks">{sel.char.attacks.map(a=><div className="attack-chip" key={a}>{ATTACKS[a]?.icon} {ATTACKS[a]?.name||a}</div>)}</div>
              {sel.entry.mutated && <div style={{ marginTop:10,fontSize:10,color:'#33ffaa',fontFamily:'var(--font-m)',letterSpacing:1 }}>✦ {sel.entry.mutatedStat?.toUpperCase()} MUTATED +{sel.entry.mutatedPct||0}%</div>}
              <div style={{ marginTop:6,fontSize:10,color:'var(--text-dim)',fontFamily:'var(--font-m)' }}>LV {sel.entry.level||0} · OWNED ×{sel.entry.count}</div>
            </div>
          </div>
          <div style={{ display:'flex',gap:8,marginTop:8,flexWrap:'wrap' }}>
            <button className="btn btn-purp" disabled={(save.shards||0)<1} onClick={()=>upgCard(sel.char,sel.entry)}>
              UPGRADE ✦ 1 SHARD ({save.shards||0} left)
            </button>
            {!sel.entry.mutated && sel.entry.count>=3 && ['npc','common','uncommon','rare','legendary'].includes(sel.char.rarity) && (
              <button className="btn btn-gold" onClick={()=>fuseCard(sel.char,sel.entry)}>
                Fuse 3 -> {RARITY[{npc:'common',common:'uncommon',uncommon:'rare',rare:'legendary',legendary:'mythic'}[sel.char.rarity]]?.label}
              </button>
            )}
            <button className="btn btn-red" onClick={()=>sellOne(sel.char,sel.entry)}>Sell 1 — {sel.char.sell}🪙</button>
            {sel.entry.count>1&&(
              <button className="btn btn-red" onClick={()=>sellAll(sel.char,sel.entry)}
                style={{ background:'linear-gradient(135deg,#cc0000,#880000)' }}>
                Sell All ×{sel.entry.count} — {(sel.char.sell*sel.entry.count).toLocaleString()}🪙
              </button>
            )}
            <button className="btn btn-ghost" onClick={()=>setSel(null)}>Close</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// SCREEN: COMBAT — HP system, CSS stickmen, real animations
// ═══════════════════════════════════════════════════════════
function CombatScreen({ save, onUpdate, addToast }) {
  const [phase,setPhase]=useState('boss');
  const [boss,setBoss]=useState(null);
  const [fighter,setFighter]=useState(null);
  const [fEntry,setFEntry]=useState(null);
  const [fs,setFsState]=useState(null);
  const [log,setLog]=useState([]);
  const [critShow,setCritShow]=useState(null);
  const [slowmo,setSlowmo]=useState(false);
  const [pAnim,setPAnim]=useState('');
  const [eAnim,setEAnim]=useState('');
  const [effects,setEffects]=useState([]);
  const [flash,setFlash]=useState('');
  const [shaking,setShaking]=useState(false);
  const [cdMap,setCdMap]=useState({}); // attackId -> expiresAt
  const [result,setResult]=useState(null);
  const [phase2,setPhase2]=useState(false);
  const fsRef=useRef(null); const bossRef=useRef(null); const fighterRef=useRef(null);
  const phaseRef=useRef('boss'); const timerRef=useRef(null); const cdIntervalRef=useRef(null);
  const [,forceUpdate]=useState(0);

  const syncFs=(v)=>{ fsRef.current=v; setFsState(v); };
  const syncPhase=(v)=>{ phaseRef.current=v; setPhase(v); };
  const clearTimer=()=>{ if(timerRef.current){clearTimeout(timerRef.current);timerRef.current=null;} };
  useEffect(()=>()=>{clearTimer(); if(cdIntervalRef.current)clearInterval(cdIntervalRef.current);},[]);

  const ownedChars = save.collection
    .map(e=>{const c=CHARACTERS.find(x=>x.id===e.id);return c?{char:c,entry:e}:null;})
    .filter(Boolean);

  const isInjured=(entry)=>{
    const key=entry.id+(entry.mutatedStat||'');
    const inj=save.injuries?.[key];
    return inj&&Date.now()<inj;
  };

  const isSecretUnlocked=(b)=>{
    if(!b.secret) return true;
    const k=save.bossKills||{};
    if(b.id==='iron_warlord') return (k['apex_dreadlord']||0)>=3;
    if(b.id==='void_titan') return CHARACTERS.filter(c=>c.rarity==='legendary').every(c=>save.collection.some(e=>e.id===c.id));
    if(b.id==='the_final_arbiter') return new Set(save.collection.filter(e=>CHARACTERS.find(c=>c.id===e.id)?.rarity==='unknown').map(e=>e.id)).size >= 2;
    if(b.id==='omega_prime') return (k['the_final_arbiter']||0)>=1;
    return false;
  };

  const addLog=(msg,type='')=>setLog(p=>[...p.slice(-9),{msg,type,id:Date.now()+Math.random()}]);

  const addFx=(newFx)=>setEffects(p=>[...p,...newFx].slice(-40));
  const clearOldFx=()=>setEffects(p=>p.filter(f=>f._ts&&Date.now()-f._ts<1000));

  const doShake=()=>{setShaking(true);setTimeout(()=>setShaking(false),350)};
  const doFlash=(c)=>{setFlash(c);setTimeout(()=>setFlash(''),220)};

  const showCrit=(msg,dur=1200)=>{
    setCritShow(msg); setSlowmo(true);
    setTimeout(()=>{setCritShow(null);setSlowmo(false);},dur);
  };

  const animP=(a,d=550)=>{setPAnim(a);setTimeout(()=>setPAnim(''),d)};
  const animE=(a,d=550)=>{setEAnim(a);setTimeout(()=>setEAnim(''),d)};

  const getCharStats=(char,entry,upg={})=>{
    const lv=Math.min(entry?.level||0, 5); // hard cap at 5
    const enUp=upg.energy_up||0; const hpUp=upg.hp_up||0;
    const bonus=calcLevelBonus(lv);
    const get=(k)=>{
      const base=char[k]||0;
      const mut=(entry?.mutatedStat===k)?(entry.mutatedValue||base):base;
      return Math.round(mut*(1+bonus));
    };
    return {
      ...char,
      hp: get('hp') + hpUp*40,
      energy: get('energy') + enUp*8,
      strength: get('strength'),
      speed: get('speed'),
      agility: get('agility'),
      berserker: get('berserker'),
    };
  };

  const startFight=()=>{
    if(!fighter||!boss) return;
    bossRef.current=boss; fighterRef.current=fighter;
    const upg=save.upgrades||{};
    const fStats=getCharStats(fighter,fEntry,upg);
    const fs0={
      playerHp:fStats.hp, playerMaxHp:fStats.hp,
      playerEnergy:fStats.energy, playerMaxEnergy:fStats.energy,
      enemyHp:boss.hp, enemyMaxHp:boss.hp,
      enemyEnergy:100, enemyMaxEnergy:100,
      dodgeUp:upg.dodge_up||0, critUp:upg.crit_up||0,
      over:false,
    };
    syncFs(fs0); setLog([]); setResult(null); setCdMap({}); setPhase2(false);
    syncPhase('fight');
    addLog(`⚔️ ${fighter.name} vs ${boss.name} — FIGHT!`,'sys');
    // Start CD ticker
    if(cdIntervalRef.current) clearInterval(cdIntervalRef.current);
    cdIntervalRef.current=setInterval(()=>forceUpdate(n=>n+1),100);
    scheduleEnemy(fs0, 2200);
  };

  const withEnergyRegen=(fst)=>({
    ...fst,
    playerEnergy: Math.min(fst.playerMaxEnergy, fst.playerEnergy + Math.round(fst.playerMaxEnergy*0.14)),
  });

  const scheduleEnemy=(fst, delay)=>{
    clearTimer();
    timerRef.current=setTimeout(()=>{
      const cur=fsRef.current;
      if(!cur||cur.over||phaseRef.current!=='fight') return;
      runEnemyTurn(cur);
    }, delay||(1800+Math.random()*1000));
  };

  const runEnemyTurn=(fst)=>{
    const b=bossRef.current; const f=fighterRef.current;
    if(!b||!f||fst.over) return;

    // Phase 2 transition
    if(b.phaseThreshold && fst.enemyHp/fst.enemyMaxHp <= b.phaseThreshold && !phase2) {
      setPhase2(true);
      addLog(b.phaseMsg||'⚡ PHASE 2!','death');
      showCrit('PHASE 2',1800);
      doShake(); doFlash('white');
      scheduleEnemy(fst,2500);
      return;
    }

    // Omega special attacks
    if(b.specialAttacks && Math.random()<b.specialFreq) {
      const sp=b.specialAttacks[Math.floor(Math.random()*b.specialAttacks.length)];
      const ph2mult=phase2?(b.phase2MultStr||1.4):1;
      const rawDmg=Math.round(sp.dmg*ph2mult);
      addLog(sp.msg,'death');
      showCrit(sp.name,1600);
      doShake(); doFlash('red');
      animE(`sm-attacking-overhead_smash`); animP('sm-hit',500);

      const newHp=fst.playerHp-rawDmg;
      const fx=spawnHitFx(140,160,'#ff0000',true,rawDmg);
      addFx(fx);

      if(newHp<=0){ const nfs={...fst,playerHp:0,over:true}; syncFs(nfs); endFight(false); return; }
      const nfs=withEnergyRegen({...fst,playerHp:newHp});
      syncFs(nfs); scheduleEnemy(nfs,2800);
      return;
    }

    const avail=b.attacks.filter(a=>ATTACKS[a]);
    const attackId=avail[Math.floor(Math.random()*avail.length)];
    const atk=ATTACKS[attackId];
    const ph2StrMult=phase2?(b.phase2MultStr||1.3):1;
    const bossStats={strength:Math.round(b.str*ph2StrMult), agility:b.agi, berserker:b.bsk};

    // dodge
    if(checkDodge({agility:f.agility}, fst.dodgeUp)){
      animE(`sm-attacking-${attackId}`); animP('sm-dodge',550);
      addLog(`💨 Dodged ${b.name}'s ${atk.name}!`,'dodge');
      const nfs=withEnergyRegen({...fst});
      syncFs(nfs); scheduleEnemy(nfs); return;
    }

    const isCrit=checkCrit(bossStats);
    const rawDmg=calcDmg(bossStats, attackId);
    const finalDmg=isCrit?Math.round(rawDmg*2):rawDmg;

    if(isCrit){ showCrit('CRITICAL HIT!',1300); doShake(); doFlash('red'); }
    addLog(`${b.name} uses ${atk.name}${isCrit?' — CRITICAL!':''}`, isCrit?'crit':'enemy');

    animE(`sm-attacking-${attackId}`); animP('sm-hit',500);
    const fx=spawnHitFx(140,160,b.ac||'#ff4444',isCrit,finalDmg);
    addFx(fx);

    const newHp=fst.playerHp-finalDmg;
    if(newHp<=0){ const nfs={...fst,playerHp:0,over:true}; syncFs(nfs); endFight(false); return; }
    const nfs=withEnergyRegen({...fst,playerHp:newHp});
    syncFs(nfs); scheduleEnemy(nfs);
  };

  const doPlayerAttack=(attackId)=>{
    const fst=fsRef.current; if(!fst||fst.over) return;
    const atk=ATTACKS[attackId]; if(!atk) return;
    const now=Date.now();
    if((cdMap[attackId]||0)>now){ addToast('Still on cooldown!','error'); return; }
    if(fst.playerEnergy<atk.cost){ addToast('Not enough energy!','error'); return; }
    clearTimer();

    const f=fighterRef.current; const b=bossRef.current;
    const fStats=getCharStats(f,fEntry,save.upgrades||{});

    // enemy dodge
    if(checkDodge({agility:b.agi})){
      animP(`sm-attacking-${attackId}`); animE('sm-dodge',550);
      addLog(`${b.name} dodged your ${atk.name}!`,'enemy');
      const nfs={...fst,playerEnergy:Math.max(0,fst.playerEnergy-atk.cost)};
      syncFs(nfs);
      setCdMap(m=>({...m,[attackId]:now+atk.cd}));
      scheduleEnemy(nfs); return;
    }

    const isCrit=checkCrit(fStats,fst.critUp);
    const isFlurry=!isCrit&&checkFlurry(fStats);
    const rawDmg=calcDmg(fStats,attackId);
    const finalDmg=isCrit?Math.round(rawDmg*2.2):isFlurry?Math.round(rawDmg*1.5):rawDmg;

    if(isCrit){ showCrit('CRITICAL!',1300); doShake(); doFlash('white'); }
    else if(isFlurry){ showCrit('FLURRY!',1100); doFlash('gold'); }

    addLog(`${atk.name} hits ${b.name} for ${finalDmg}${isCrit?' — CRIT!':isFlurry?' — FLURRY!':''}`, isCrit||isFlurry?'crit':'player');
    animP(`sm-attacking-${attackId}`); animE('sm-hit',500);
    const fx=spawnHitFx(560,160, f.color||'#3399ff', isCrit, finalDmg);
    addFx(fx);

    const newEHp=fst.enemyHp-finalDmg;
    const newEnergy=Math.max(0,fst.playerEnergy-atk.cost);
    setCdMap(m=>({...m,[attackId]:now+atk.cd}));

    if(newEHp<=0){
      animE('sm-dead');
      doShake(); doFlash('white');
      addLog(`💀 ${b.name} IS DEFEATED!`,'death');
      const nfs={...fst,enemyHp:0,playerEnergy:newEnergy,over:true};
      syncFs(nfs);
      setTimeout(()=>endFight(true),900);
      return;
    }
    const nfs={...fst,enemyHp:newEHp,playerEnergy:newEnergy};
    syncFs(nfs); scheduleEnemy(nfs);
  };

  const endFight=(victory)=>{
    clearTimer();
    if(cdIntervalRef.current){clearInterval(cdIntervalRef.current);cdIntervalRef.current=null;}
    if(victory){
      const b=bossRef.current;
      const coins=b.coins[0]+Math.floor(Math.random()*(b.coins[1]-b.coins[0]));
      const newKills={...(save.bossKills||{}), [b.id]:((save.bossKills||{})[b.id]||0)+1};
      let droppedCard=null;
      if(b.secretDrop&&Math.random()<b.dropChance){
        if(!save.collection.some(e=>e.id===b.secretDrop))
          droppedCard=CHARACTERS.find(c=>c.id===b.secretDrop);
      }
      let packDrop=null, packCards=[];
      if(Math.random()<b.packChance){
        packDrop=PACKS.find(p=>p.id===b.packTier)||PACKS[0];
        packCards=openPack(packDrop,save.upgrades?.luck||0);
      }
      // Shard reward for bosses
      const shardGain = b.tier==='omega'?5:b.tier==='secret'?2:b.diff>=6?1:0;
      let nc=save.collection.map(e=>({...e}));
      let shownDroppedCard=droppedCard;
      let shownPackCards=[];
      if(droppedCard) {
        const before=inventoryCount(nc);
        nc=addCards(nc,[droppedCard]);
        if(inventoryCount(nc)===before) shownDroppedCard=null;
      }
      if(packCards.length) {
        for(const card of packCards) {
          const before=inventoryCount(nc);
          nc=addCards(nc,[card]);
          if(inventoryCount(nc)>before) shownPackCards.push(card);
        }
      }
      onUpdate(s=>{const ns={...s,coins:s.coins+coins,bossKills:newKills,collection:nc,shards:(s.shards||0)+shardGain};writeSave(ns);return ns;});
      setResult({victory:true,coins,droppedCard:shownDroppedCard,packDrop,packCards:shownPackCards,shardGain});
    } else {
      // LOSS PUNISHMENT: lose 15% coins, injure fighter for 5 min
      const b=bossRef.current; const f=fighterRef.current; const fe=fEntry;
      const coinLoss=Math.round((save.coins||0)*0.15);
      const injKey=(fe?.id||f?.id)+(fe?.mutatedStat||'');
      const injExpiry=Date.now()+5*60*1000;
      onUpdate(s=>{
        const ns={...s, coins:Math.max(0,s.coins-coinLoss), injuries:{...(s.injuries||{}), [injKey]:injExpiry}};
        writeSave(ns); return ns;
      });
      setResult({victory:false,coinLoss});
    }
    syncPhase('result');
  };

  const resetCombat=()=>{
    clearTimer();
    if(cdIntervalRef.current){clearInterval(cdIntervalRef.current);cdIntervalRef.current=null;}
    syncPhase('boss'); setBoss(null); setFighter(null); setFEntry(null);
    syncFs(null); setLog([]); setResult(null); setCdMap({}); setEffects([]);
    bossRef.current=null; fighterRef.current=null;
  };

  // ── Boss select ──
  if(phase==='boss') return (
    <div className="combat-screen">
      <h1 className="screen-title">FIGHT</h1>
      <div className="boss-list">
        {BOSSES.map(b=>{
          const unlocked=isSecretUnlocked(b);
          const tc=TIER_COLORS[b.tier]||'#888';
          const kills=(save.bossKills||{})[b.id]||0;
          return (
            <div key={b.id} className={`boss-card ${!unlocked?'locked':''}`}
              style={{ borderColor:unlocked?`${tc}44`:'rgba(255,34,68,.12)', cursor:unlocked?'pointer':'default',
                       boxShadow:b.id==='omega_prime'&&unlocked?'0 0 30px rgba(255,0,0,.4)':undefined }}
              onClick={()=>{if(unlocked){setBoss(b);setPhase('fighter');}}}
            >
              <div className="boss-tier-badge" style={{ background:`${tc}22`,color:tc }}>{b.tier.toUpperCase()}</div>
              <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                <Stickman color={b.ac||'#888'} />
                <div>
                  <div className="boss-name" style={{ color:b.secret&&!unlocked?'#ff4444':'var(--text-pri)', fontSize:b.id==='omega_prime'?24:22, textShadow:b.id==='omega_prime'?'0 0 20px #ff0000':undefined }}>{b.secret&&!unlocked?'???':b.name}</div>
                  <div className="boss-title">{b.secret&&!unlocked?'LOCKED':b.title}</div>
                </div>
              </div>
              <div className="boss-desc" style={{ color:b.secret&&!unlocked?'var(--red)':'var(--text-dim)' }}>
                {b.secret&&!unlocked?`🔒 ${b.unlock}`:b.desc}
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:6, flexWrap:'wrap' }}>
                <span style={{ fontFamily:'var(--font-m)', fontSize:9, color:'var(--text-dim)' }}>HP: {b.hp.toLocaleString()}</span>
                <span style={{ fontFamily:'var(--font-m)', fontSize:9, color:'var(--text-dim)' }}>DIFF: {b.diff}/10</span>
              </div>
              <div className="boss-rewards">
                <span className="reward-chip">🪙 {b.coins[0].toLocaleString()}–{b.coins[1].toLocaleString()}</span>
                {b.secret&&unlocked&&<span className="reward-chip" style={{ color:'#ff4444' }}>??? DROP</span>}
              </div>
              {kills>0&&<div style={{ fontFamily:'var(--font-m)', fontSize:9, color:'var(--text-dim)' }}>DEFEATED ×{kills}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );

  // ── Fighter select ──
  if(phase==='fighter') return (
    <div className="combat-screen">
      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:10 }}>
        <button className="btn btn-ghost" onClick={()=>setPhase('boss')}>← Back</button>
        <h1 className="screen-title">Choose Your Fighter</h1>
      </div>
      <div style={{ fontFamily:'var(--font-m)', fontSize:11, color:'var(--text-dim)', marginBottom:16 }}>
        Challenging: <span style={{ color:TIER_COLORS[boss.tier] }}>{boss.name}</span> · HP: {boss.hp.toLocaleString()} · Difficulty {boss.diff}/10
      </div>
      {ownedChars.length===0
        ? <div className="empty-collection">No fighters! Roll for cards first.</div>
        : <div className="card-grid">
            {ownedChars.map((o,i)=>{
              const inj=isInjured(o.entry);
              return (
                <div key={i} style={{ position:'relative', opacity:inj?.5:1 }}>
                  <CharacterCard char={o.char} entry={o.entry}
                    onClick={inj?undefined:()=>{setFighter(o.char);setFEntry(o.entry);}}
                    selected={fighter?.id===o.char.id&&fEntry===o.entry} />
                  {inj&&<div style={{ position:'absolute',inset:0,background:'rgba(255,34,68,.15)',borderRadius:'inherit',display:'flex',alignItems:'center',justifyContent:'center' }}>
                    <span style={{ fontFamily:'var(--font-m)',fontSize:9,color:'var(--red)',letterSpacing:1 }}>INJURED</span>
                  </div>}
                </div>
              );
            })}
          </div>
      }
      {fighter&&(
        <div style={{ marginTop:16,display:'flex',justifyContent:'center' }}>
          <button className="btn btn-red" style={{ fontSize:16,padding:'13px 40px' }} onClick={startFight}>
            ⚔️ FIGHT — {fighter.name} vs {boss.name}
          </button>
        </div>
      )}
    </div>
  );

  // ── Arena ──
  if(phase==='fight'&&fs) {
    const now=Date.now();
    const pHpPct=Math.max(0,(fs.playerHp/fs.playerMaxHp)*100);
    const eHpPct=Math.max(0,(fs.enemyHp/fs.enemyMaxHp)*100);
    const pEngPct=Math.max(0,(fs.playerEnergy/fs.playerMaxEnergy)*100);
    const eEngPct=Math.max(0,(fs.enemyEnergy/fs.enemyMaxEnergy)*100);
    const fStats=getCharStats(fighter,fEntry,save.upgrades||{});

    return (
      <div className={`arena-screen ${shaking?'arena-shaking':''}`}>
        {flash&&<div className={`hit-flash ${flash}`} />}
        {critShow&&(
          <>
            <div className="slowmo-vignette on" />
            <div className="crit-overlay">
              <div className={`crit-text ${critShow.includes('CRITICAL')||critShow.includes('ANNIHILATE')||critShow.includes('VOID')||critShow.includes('WORLD')||critShow.includes('PHASE')?'':critShow.includes('FLURRY')?'flurry':critShow.includes('DEATH')||critShow.includes('DEAD')?'death-blow':''}`}>{critShow}</div>
            </div>
          </>
        )}

        <div style={{ width:'100%',maxWidth:860,display:'flex',justifyContent:'space-between',fontFamily:'var(--font-m)',fontSize:10 }}>
          <span style={{ color:'var(--blue)' }}>YOU: {fighter.name} {fEntry?.mutated?'✦':''}</span>
          <span style={{ color:'var(--red)', textShadow:boss.id==='omega_prime'?'0 0 10px #ff0000':undefined }}>{boss.name}</span>
        </div>

        <div className="arena-platform" style={{ boxShadow:boss.id==='omega_prime'?'inset 0 0 60px rgba(255,0,0,.15)':undefined }}>
          <div className="arena-bg-lines" />
          <div className="arena-bg-glow" style={{ background:boss.id==='omega_prime'?'radial-gradient(ellipse at center bottom,rgba(120,0,0,.5) 0%,transparent 70%)':undefined }} />
          <div className="arena-floor" />
          <FxLayer effects={effects} />

          {/* HP bars */}
          <div className="arena-hp-bars">
            <div className="hp-bar-wrap">
              <div className="hp-bar-label">{fighter.name} HP: {Math.max(0,fs.playerHp)}/{fs.playerMaxHp}</div>
              <div className="hp-bar-track">
                <div className="hp-bar-fill player" style={{ width:`${pHpPct}%` }} />
              </div>
            </div>
            <div className="hp-vs">VS</div>
            <div className="hp-bar-wrap" style={{ textAlign:'right' }}>
              <div className="hp-bar-label">{boss.name} HP: {Math.max(0,fs.enemyHp)}/{fs.enemyMaxHp}</div>
              <div className="hp-bar-track">
                <div className="hp-bar-fill enemy" style={{ width:`${eHpPct}%` }} />
              </div>
            </div>
          </div>

          {/* Fighter stickmen */}
          <div className="stickman-wrap" style={{ left:'18%', bottom:16 }}>
            <Stickman color={fighter.color||'#3399ff'} animation={pAnim} label="YOU" energy={fs.playerEnergy} maxEnergy={fs.playerMaxEnergy} />
          </div>
          <div className="stickman-wrap" style={{ right:'18%', bottom:16 }}>
            <Stickman color={boss.ac||'#ff4444'} flipped animation={eAnim} label={boss.name} energy={fs.enemyEnergy} maxEnergy={fs.enemyMaxEnergy} isEnemy />
          </div>
        </div>

        {/* Energy bar */}
        <div className="energy-display" style={{ maxWidth:860 }}>
          <div className="energy-label">⚡ ENERGY</div>
          <div className="energy-track">
            <div className="energy-fill" style={{ width:`${pEngPct}%` }} />
          </div>
          <div style={{ fontFamily:'var(--font-m)',fontSize:10,color:'var(--text-sec)',whiteSpace:'nowrap' }}>{fs.playerEnergy}/{fs.playerMaxEnergy}</div>
        </div>

        {/* Attack buttons */}
        <div className="attack-panel">
          <div className="attack-panel-title">CHOOSE ATTACK · ENERGY REGENS EACH TURN</div>
          <div className="attack-buttons">
            {fStats.attacks.map(aid=>{
              const atk=ATTACKS[aid]; if(!atk) return null;
              const cdExpiry=cdMap[aid]||0;
              const cdLeft=Math.max(0,cdExpiry-now);
              const onCd=cdLeft>0;
              const noEnergy=fs.playerEnergy<atk.cost;
              const disabled=onCd||noEnergy;
              const cdPct=onCd?(cdLeft/atk.cd)*100:0;
              return (
                <button key={aid} className={`attack-btn ${onCd?'on-cd':''}`} disabled={disabled} onClick={()=>doPlayerAttack(aid)} title={atk.desc}>
                  <span className="attack-btn-icon">{atk.icon}</span>
                  <span className="attack-btn-name">{atk.name}</span>
                  <span className="attack-btn-cost" style={{ color:noEnergy?'var(--red)':onCd?'var(--text-dim)':'var(--green)' }}>
                    {onCd?`${(cdLeft/1000).toFixed(1)}s`:`−${atk.cost}⚡`}
                  </span>
                  {onCd&&<div className="attack-cd-bar" style={{ width:`${cdPct}%` }} />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Log */}
        <div className="combat-log">
          {log.map(e=><div key={e.id} className={`log-entry ${e.type}`}>{e.msg}</div>)}
        </div>
        <button className="btn btn-ghost" onClick={resetCombat} style={{ opacity:.5 }}>Flee (forfeit — no loss penalty)</button>
      </div>
    );
  }

  // ── Result ──
  if(phase==='result'&&result) return (
    <div className="result-overlay">
      <div className={`result-title ${result.victory?'victory':'defeat'}`}>{result.victory?'VICTORY':'DEFEATED'}</div>
      {result.victory&&(
        <div className="result-rewards">
          <div>+{result.coins.toLocaleString()}🪙</div>
          {result.shardGain>0&&<div style={{ color:'var(--purp)' }}>+{result.shardGain} ✦ UPGRADE SHARD{result.shardGain>1?'S':''}</div>}
          {result.droppedCard&&<div className="result-secret">⁉️ ??? CARD: {result.droppedCard.name}</div>}
          {result.packDrop&&(
            <>
              <div style={{ color:'var(--blue)', fontFamily:'var(--font-m)', fontSize:12 }}>📦 {result.packDrop.name} dropped!</div>
              {result.packCards&&result.packCards.length>0&&(
                <div style={{ display:'flex', gap:10, flexWrap:'wrap', justifyContent:'center', marginTop:8 }}>
                  {result.packCards.map((c,i)=>(
                    <div key={i} className="reveal-card-wrap" style={{ animationDelay:`${i*0.12}s` }}>
                      <CharacterCard char={c} entry={c} compact />
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
      {!result.victory&&(
        <div className="result-punishment">
          ☠️ DEFEATED<br/>
          −{result.coinLoss?.toLocaleString()}🪙 lost (15%)<br/>
          Your fighter is INJURED for 5 minutes
        </div>
      )}
      <div style={{ display:'flex',gap:10,flexWrap:'wrap',justifyContent:'center' }}>
        <button className="btn btn-gold" style={{ fontSize:16,padding:'12px 32px' }} onClick={resetCombat}>{result.victory?'CONTINUE':'TRY AGAIN'}</button>
      </div>
    </div>
  );

  return null;
}

// ═══════════════════════════════════════════════════════════
// SCREEN: UPGRADES
// ═══════════════════════════════════════════════════════════
function ShopScreen({ save, onUpdate, addToast }) {
  const getLv=(id)=>save.upgrades?.[id]||0;
  const getCost=(u)=>Math.round(u.base*Math.pow(u.mult,getLv(u.id)));
  const isMax=(u)=>getLv(u.id)>=u.max;
  const vaultLv=save.coinVaultLv||0;
  const vaultCost=Math.round(25000*Math.pow(1.18,vaultLv));
  const buy=(u)=>{
    if(isMax(u)) return;
    const c=getCost(u);
    if(save.coins<c){addToast('Not enough coins!','error');return;}
    onUpdate(s=>{const ns={...s,coins:s.coins-c,upgrades:{...(s.upgrades||{}),[u.id]:getLv(u.id)+1}};writeSave(ns);return ns;});
    addToast(`${u.name} upgraded!`,'success');
  };
  const buyVault=()=>{
    if(save.coins<vaultCost){addToast('Not enough coins!','error');return;}
    onUpdate(s=>{const ns={...s,coins:s.coins-vaultCost,coinVaultLv:(s.coinVaultLv||0)+1};writeSave(ns);return ns;});
    addToast(`Vault Offering -> Lv${vaultLv+1}!`,'gold');
  };  return (
    <div className="shop-screen">
      <h1 className="screen-title">UPGRADES</h1>
      <div style={{ color:'var(--text-dim)',fontFamily:'var(--font-m)',fontSize:10,marginBottom:12 }}>Permanent buffs. Stack with card levels and mutations.</div>
      <div className="upgrade-grid">
        {UPGRADES.map(u=>{
          const lv=getLv(u.id), maxed=isMax(u), cost=getCost(u), can=save.coins>=cost;
          return (
            <div className="upgrade-card" key={u.id} style={{ borderColor:maxed?'rgba(255,170,0,.25)':'var(--border)' }}>
              <div className="upgrade-icon">{u.icon}</div>
              <div className="upgrade-name">{u.name}</div>
              <div className="upgrade-desc">{u.desc}</div>
              <div className="upgrade-level">
                {Array.from({length:u.max}).map((_,i)=><div key={i} className={`upgrade-pip ${i<lv?'filled':''}`} />)}
                <span style={{ fontFamily:'var(--font-m)',fontSize:9,color:'var(--text-dim)',marginLeft:8 }}>{lv}/{u.max}</span>
              </div>
              {maxed
                ? <div style={{ fontFamily:'var(--font-m)',fontSize:11,color:'var(--gold)',letterSpacing:2 }}>✓ MAXED</div>
                : <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',gap:8 }}>
                    <div className="upgrade-cost" style={{ color:can?'var(--gold)':'var(--red)' }}>🪙 {cost.toLocaleString()}</div>
                    <button className="btn btn-gold" onClick={()=>buy(u)} disabled={!can} style={{ padding:'5px 14px',fontSize:11 }}>UPGRADE</button>
                  </div>
              }
            </div>
          );
        })}
      </div>
      <div style={{ marginTop:16, background:'var(--bg-panel)', border:'1px solid rgba(255,170,0,.22)', borderRadius:8, padding:14 }}>
        <h2 className="shop-section-title">ENDLESS COIN SINK</h2>
        <div style={{ display:'grid', gridTemplateColumns:'1fr auto', gap:12, alignItems:'center' }}>
          <div>
            <div style={{ fontFamily:'var(--font-d)', fontSize:22, color:'var(--gold)', letterSpacing:2 }}>Vault Offering Lv{vaultLv}</div>
            <div style={{ fontSize:11, color:'var(--text-dim)', marginTop:4 }}>
              Permanent long-term dump for spare coins. Each level gives +1% sell value from rolled cards. Every 25 levels also gives +1 roll luck.
            </div>
            <div style={{ fontFamily:'var(--font-m)', fontSize:10, color:'var(--text-sec)', marginTop:8 }}>
              Current: +{Math.round(vaultSellBonus(save)*100)}% sell value � +{Math.floor(vaultLv/25)} roll luck
            </div>
          </div>
          <button className="btn btn-gold" onClick={buyVault} disabled={save.coins<vaultCost} style={{ minWidth:150 }}>
            OFFER {vaultCost.toLocaleString()}
          </button>
        </div>
      </div>      <div style={{ marginTop:16 }}>
        <h2 className="shop-section-title">HOW TO EARN UPGRADE SHARDS ✦</h2>
        <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:10,marginTop:10 }}>
          {[
            ['Rolling','8% chance per free roll'],
            ['Boss kills','Diff 6+: 1 shard. Secret bosses: 2 shards. Omega: 5 shards'],
            ['Usage','Spend shards in Cards screen to level a character +8% all stats'],
          ].map(([t,d])=>(
            <div key={t} style={{ background:'var(--bg-panel)',border:'1px solid var(--border)',borderRadius:8,padding:'12px 14px' }}>
              <div style={{ fontFamily:'var(--font-d)',fontSize:17,color:'var(--purp)',letterSpacing:2,marginBottom:4 }}>{t}</div>
              <div style={{ fontSize:11,color:'var(--text-dim)' }}>{d}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// ROOT APP
// ═══════════════════════════════════════════════════════════
function App() {
  const [screen,setScreen]=useState('gacha');
  const [save,setSave]=useState(()=>loadSave());
  const [toasts,setToasts]=useState([]);

  const addToast=useCallback((msg,type='')=>{
    const id=Date.now()+Math.random();
    setToasts(p=>[...p.slice(-4),{id,msg,type}]);
    setTimeout(()=>setToasts(p=>p.filter(t=>t.id!==id)),3100);
  },[]);

  // onUpdate accepts either a new save object or an updater function
  const onUpdate=useCallback((valOrFn)=>{
    if(typeof valOrFn==='function'){
      setSave(prev=>{const next=valOrFn(prev); writeSave(next); return next;});
    } else {
      setSave(valOrFn); writeSave(valOrFn);
    }
  },[]);

  const NAV=[{id:'gacha',label:'ROLL'},{id:'collection',label:'CARDS'},{id:'combat',label:'FIGHT'},{id:'shop',label:'UPGRADES'}];

  return (
    <div className="game-wrap">
      <nav className="nav">
        <div className="nav-logo">BLADEROLL</div>
        {NAV.map(n=><button key={n.id} className={`nav-btn ${screen===n.id?'active':''}`} onClick={()=>setScreen(n.id)}>{n.label}</button>)}
        <div className="nav-right">
          <div className="nav-stat coins">🪙 {(save.coins||0).toLocaleString()}</div>
          <div className="nav-stat shards">✦ {save.shards||0}</div>
        </div>
      </nav>
      <div className="main-content">
        {screen==='gacha'      && <GachaScreen     save={save} onUpdate={onUpdate} addToast={addToast} />}
        {screen==='collection' && <CollectionScreen save={save} onUpdate={onUpdate} addToast={addToast} />}
        {screen==='combat'     && <CombatScreen    save={save} onUpdate={onUpdate} addToast={addToast} />}
        {screen==='shop'       && <ShopScreen      save={save} onUpdate={onUpdate} addToast={addToast} />}
      </div>
      <Toast toasts={toasts} />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
