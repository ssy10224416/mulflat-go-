import {useEffect,useMemo,useRef,useState} from 'react';
import {ArrowLeft,BookOpen,Check,ChevronRight,Clock3,Heart,LockKeyhole,RotateCcw,Shield,Sparkles,Swords,Users,Volume2,VolumeX,Zap} from 'lucide-react';
import {getSpecies,species,type Species} from './data';
import {SpeciesImage} from './species-image';
import {playImpactSound} from './audio';

export type BattleProfile={id:string;maxHp:number;attack:number;skillName:string;skillDamage:number;skillDescription:string};
export type BattleLevel={id:number;name:string;zone:string;threat:string;description:string;modifier:string;reward:number;recommendedPower:number;enemies:EnemyBlueprint[]};
export type DailyBattleLevel=BattleLevel&{dailyReward:number;dailyVariant:string;dayKey:string};
export type BattleAction='attack'|'skill';
export type BattleCardState={id:string;species:Species;profile:BattleProfile;hp:number;mp:number;defeated:boolean};

const skillSuffix:Record<Species['type'],string>={'鸟类':'潮汐猎袭','树木':'固沙根系','滩涂生物':'潮沟奇袭'};
export const battleProfiles:Record<string,BattleProfile>=Object.fromEntries(species.map((item,index)=>{
 if(item.id==='spoonbill')return [item.id,{id:item.id,maxHp:100,attack:15,skillName:'琵琶扫食',skillDamage:35,skillDescription:'用长嘴横扫浅滩，精准带走目标。'}];
 const maxHp=78+index*5;
 const attack=10+index*2;
 const skillDamage=24+index*3;
 return [item.id,{id:item.id,maxHp,attack,skillName:`${item.name} · ${skillSuffix[item.type]}`,skillDamage,skillDescription:`借助${item.type==='鸟类'?'迁飞与俯冲':item.type==='树木'?'根系与耐盐':'潮汐与泥滩'}特征发动专属技能。`}];
})) as Record<string,BattleProfile>;

type EnemyBlueprint={id:string;name:string;shortName:string;maxHp:number;attack:number;skillName:string;skillDamage:number;skillDescription:string;image:string};
const enemy=(id:string,name:string,shortName:string,maxHp:number,attack:number,skillName:string,skillDamage:number,skillDescription:string,image:string):EnemyBlueprint=>({id,name,shortName,maxHp,attack,skillName,skillDamage,skillDescription,image});
export const battleLevels:BattleLevel[]=[
 {id:1,name:'潮痕初探',zone:'福田红树林',threat:'入侵预警',description:'熟悉目标选择与三张卡的行动节奏。',modifier:'潮汐平稳 · 无额外效果',reward:80,recommendedPower:38,enemies:[
  enemy('spartina-core','互花米草（外来入侵植物）','互花米草',120,12,'根系蔓延',18,'根茎向四周扩散，挤压本土湿地空间。','/species/mangrove.jpg'),
  enemy('spartina-seedling','互花米草幼苗','互花米草幼苗',92,10,'潮沟占位',15,'幼苗扎入潮沟，抢占本土植物的生长位置。','/species/mangrove.jpg'),
  enemy('spartina-root','互花米草根团','互花米草根团',138,14,'泥滩固结',20,'根团锁住泥沙，让潮汐生态失去流动性。','/species/mangrove.jpg')
 ]},
 {id:2,name:'贝壳暗礁',zone:'深圳湾公园',threat:'低潮异动',description:'滤食者聚集成墙，目标血量开始明显提升。',modifier:'贝壳护甲 · 首次受击减伤 2',reward:120,recommendedPower:52,enemies:[
  enemy('reef-barnacle','藤壶礁群','藤壶礁群',136,14,'闭壳护甲',20,'潮水退去前闭合外壳，减缓湿地卫士的冲击。','/species/barnacle.jpg'),
  enemy('reef-snail','滩涂螺潮','滩涂螺潮',118,13,'藻痕覆盖',18,'沿着泥滩刮食藻类，留下难以清理的扩散痕迹。','/species/snail.jpg'),
  enemy('reef-worm','沙蚕穴群','沙蚕穴群',150,16,'泥穴回响',22,'密集洞穴改变底质，让潮沟逐渐失去呼吸。','/species/worm.jpg')
 ]},
 {id:3,name:'根系迷阵',zone:'西湾红树林',threat:'林缘扩散',description:'根系会锁住潮沟，敌方攻击力进一步提高。',modifier:'根系反震 · 技能伤害 +3',reward:170,recommendedPower:66,enemies:[
  enemy('maze-root','外来根须','外来根须',158,17,'根须缠绕',24,'根须缠住本土幼苗，阻断潮水进出。','/species/bruguiera.jpg'),
  enemy('maze-thorn','刺叶屏障','刺叶屏障',142,18,'荆棘封潮',26,'刺叶沿林缘生长，把泥滩切成狭窄的水道。','/species/acanthus.jpg'),
  enemy('maze-sapling','盐沼幼株','盐沼幼株',176,19,'盐雾扎根',28,'幼株在盐雾中快速扎根，争夺潮间带空间。','/species/mangrove.jpg')
 ]},
 {id:4,name:'夜潮回声',zone:'东涌湿地',threat:'夜间活跃',description:'夜潮中的敌群更敏捷，生命与伤害同步增加。',modifier:'夜潮回声 · 敌方攻击 +2',reward:230,recommendedPower:80,enemies:[
  enemy('night-anemone','荧光海葵','荧光海葵',180,21,'触手回响',30,'触手在潮池中舒展，持续扰动底栖生态。','/species/anemone.jpg'),
  enemy('night-jelly','月影水母','月影水母',164,22,'月潮漂移',32,'随潮汐漂移，遮蔽幼鱼回到红树林的通道。','/species/jellyfish.jpg'),
  enemy('night-star','暗潮海星','暗潮海星',194,23,'潮池封锁',34,'占据潮池中心，改变小型生物的栖息次序。','/species/starfish.jpg')
 ]},
 {id:5,name:'盐沼高地',zone:'海上田园',threat:'盐度失衡',description:'盐度异常让敌方卡片拥有更高的生命上限。',modifier:'盐度失衡 · 敌方最大生命 +10%',reward:300,recommendedPower:96,enemies:[
  enemy('salt-grass','盐沼草毯','盐沼草毯',214,24,'盐叶增殖',34,'草毯向浅滩铺开，挤压本地植物和鸟类觅食地。','/species/mangrove.jpg'),
  enemy('salt-vine','海漆蔓枝','海漆蔓枝',190,25,'汁液蔓延',36,'蔓枝沿着潮线攀爬，覆盖本土红树幼苗。','/species/excoecaria.jpg'),
  enemy('salt-trunk','盐风枯桩','盐风枯桩',230,26,'枯桩阻潮',38,'倒伏枝干堵住潮沟，让泥滩缺少新鲜水流。','/species/heritiera.jpg')
 ]},
 {id:6,name:'候鸟断航',zone:'深圳湾公园',threat:'迁徙受阻',description:'敌方开始拥有更高的单次反击压力。',modifier:'断航警报 · 敌方技能伤害 +5',reward:380,recommendedPower:114,enemies:[
  enemy('route-reed','断航芦苇带','断航芦苇带',244,28,'航线封锁',42,'高密度植被切断候鸟在浅滩的安全通行线。','/species/pandanus.jpg'),
  enemy('route-mat','漂浮草垫','漂浮草垫',220,29,'漂垫推进',44,'漂浮草垫随风聚拢，覆盖鸟类的浅水觅食区。','/species/mangrove.jpg'),
  enemy('route-wall','潮线草墙','潮线草墙',264,30,'草墙推进',46,'草墙不断向潮沟推进，压缩候鸟停歇的空间。','/species/kandelia.jpg')
 ]},
 {id:7,name:'古树保卫战',zone:'坝光银叶树',threat:'根际危机',description:'古树根际受到围攻，敌方三张卡都十分坚韧。',modifier:'古树庇护 · 敌方受伤后攻击 +1',reward:470,recommendedPower:134,enemies:[
  enemy('old-tree-vine','缠根藤蔓','缠根藤蔓',282,32,'根际攀附',50,'藤蔓缠住古树根际，阻碍根系与潮水交换。','/species/clerodendrum.jpg'),
  enemy('old-tree-mud','固结泥丘','固结泥丘',260,33,'泥丘隆起',52,'泥丘抬高地表，令古树根部失去潮汐湿润。','/species/mangrove.jpg'),
  enemy('old-tree-thorn','刺冠幼林','刺冠幼林',304,34,'刺冠扩张',54,'刺冠幼林向外扩张，遮挡古树与鸟类的生境。','/species/acanthus.jpg')
 ]},
 {id:8,name:'风暴潮前线',zone:'西湾红树林',threat:'风暴潮',description:'强潮推高敌方攻击，错误的目标顺序会付出代价。',modifier:'风暴潮 · 敌方攻击 +4',reward:570,recommendedPower:156,enemies:[
  enemy('storm-surge','风暴草潮','风暴草潮',326,38,'风暴推进',60,'风暴潮把入侵草根推向更深的红树林腹地。','/species/mangrove.jpg'),
  enemy('storm-rhizome','漂移根团','漂移根团',304,39,'根团冲刷',62,'根团随浪冲刷泥滩，破坏幼鱼和底栖动物的藏身处。','/species/bruguiera.jpg'),
  enemy('storm-salt','盐雾草冠','盐雾草冠',348,40,'盐雾压境',64,'盐雾覆盖叶片，使本土植物难以完成光合作用。','/species/excoecaria.jpg')
 ]},
 {id:9,name:'潮沟封锁线',zone:'福田红树林',threat:'生态临界',description:'敌方生命值达到高位，需要更有效地使用专属技能。',modifier:'封锁线 · 敌方最大生命 +15%',reward:690,recommendedPower:182,enemies:[
  enemy('lockline-core','封潮核心','封潮核心',386,44, '潮沟封锁',70,'根系横跨潮沟，阻断整个红树林的水体交换。','/species/mangrove.jpg'),
  enemy('lockline-spine','盐脊棘墙','盐脊棘墙',364,45,'盐脊隆起',72,'棘墙沿泥滩隆起，把潮沟切割成互不相通的孤岛。','/species/acanthus.jpg'),
  enemy('lockline-mass','沉积根垒','沉积根垒',410,46,'沉积压境',74,'根垒吸附沉积物，令潮间带逐渐失去弹性。','/species/heritiera.jpg')
 ]},
 {id:10,name:'红树林终局',zone:'深圳湾核心区',threat:'终极入侵',description:'最终关卡，三张敌方卡拥有最高的生命、攻击与技能伤害。',modifier:'终局警戒 · 全部敌方属性 +10%',reward:850,recommendedPower:214,enemies:[
  enemy('final-spartina','互花米草母巢','互花米草母巢',468,52,'无尽蔓延',84,'母巢持续释放根茎，试图吞没整片潮间带。','/species/mangrove.jpg'),
  enemy('final-reef','侵潮礁脉','侵潮礁脉',442,53,'礁脉封潮',86,'礁脉与根系连成屏障，封住候鸟最后的觅食水面。','/species/barnacle.jpg'),
  enemy('final-root','终局根城','终局根城',496,55,'根城覆岸',90,'巨大的根城覆盖岸线，红树林生态进入最后警戒。','/species/bruguiera.jpg')
 ]}
];
const dailyVariants=['退潮窗口','微风潮沟','候鸟活跃','月相偏移','盐度波动'];
const hashDay=(dayKey:string)=>Array.from(dayKey).reduce((hash,char)=>(hash*31+char.charCodeAt(0))%997,17);
export const battleDayKey=()=>new Date().toLocaleDateString('en-CA');
export const getDailyBattleLevels=(dayKey=battleDayKey()):DailyBattleLevel[]=>{const seed=hashDay(dayKey);return battleLevels.map(level=>({...level,dayKey,dailyReward:level.reward+((seed+level.id*13)%4)*10,dailyVariant:dailyVariants[(seed+level.id)%dailyVariants.length]}))};
const clamp=(value:number,min:number,max:number)=>Math.max(min,Math.min(max,value));
const alive=(card:BattleCardState)=>!card.defeated&&card.hp>0;
const cardFromSpecies=(item:Species):BattleCardState=>{const profile=battleProfiles[item.id];return {id:item.id,species:item,profile,hp:profile.maxHp,mp:0,defeated:false}};
const createEnemyCards=(level:DailyBattleLevel):BattleCardState[]=>level.enemies.map(item=>({id:item.id,species:{id:item.id,no:'INV',name:item.name,latin:'Spartina alterniflora',type:'树木',rarity:'守护级',season:'全年',location:level.zone,image:item.image,imageSource:'湿地卫士敌方卡牌',tagline:item.shortName,habitat:item.skillDescription,route:'',importance:'',color:'#ff9d61'},profile:{id:item.id,maxHp:item.maxHp,attack:item.attack,skillName:item.skillName,skillDamage:item.skillDamage,skillDescription:item.skillDescription},hp:item.maxHp,mp:0,defeated:false}));
const enemyMeta=(level:DailyBattleLevel,id:string)=>level.enemies.find(item=>item.id===id)!;

type BattleProps={ownedIds:string[];teamIds?:string[];levelId?:number;onBack:()=>void;onOpenAtlas:()=>void;claimedLevelIds?:number[];onComplete?:(levelId:number,reward:number)=>void;audioMuted?:boolean;onToggleAudio?:()=>void};
type LevelSelectProps={unlockedThrough:number;claimedLevelIds?:number[];onBack:()=>void;onOpenLevel:(levelId:number)=>void;onOpenRoster?:()=>void;audioMuted?:boolean;onToggleAudio?:()=>void};
type RosterProps={availableIds:string[];selectedIds:string[];onBack:()=>void;onConfirm:(ids:string[])=>void;audioMuted?:boolean;onToggleAudio?:()=>void};
type BattleResult='win'|'lose'|null;
type MotionKind='player'|'enemy'|null;
type Motion={attackerId:string|null;targetId:string|null;damage:number;kind:MotionKind;key:number};
const emptyMotion:Motion={attackerId:null,targetId:null,damage:0,kind:null,key:0};

export function BattleRosterView({availableIds,selectedIds,onBack,onConfirm,audioMuted=false,onToggleAudio}:RosterProps){
 const available=new Set(availableIds);const [draftIds,setDraftIds]=useState(()=>selectedIds.filter(id=>available.has(id)).slice(0,3));
 const toggle=(id:string)=>{if(!available.has(id))return;setDraftIds(ids=>ids.includes(id)?ids.filter(item=>item!==id):ids.length<3?[...ids,id]:ids)};
 return <section className="battle-roster-page page-enter" aria-label="湿地卫士阵容管理">
  <header className="battle-roster-header"><button className="battle-back" onClick={onBack} aria-label="返回湿地卫士关卡"><ArrowLeft size={18}/><span>返回关卡</span></button><div className="battle-title"><span className="battle-kicker"><Users size={15}/>TEAM BUILDER</span><h1>湿地卫士阵容</h1><small>从图鉴中选择你的三位出战伙伴</small></div><AudioToggle muted={audioMuted} onToggle={onToggleAudio}/></header>
  <div className="battle-roster-summary"><div><span>出战阵容</span><strong>{draftIds.length}<small>/3</small></strong><p>像宝可梦一样管理队伍，战斗中可随时切换当前行动卡。</p></div><button className="primary" disabled={draftIds.length!==3} onClick={()=>onConfirm(draftIds)}><Check size={16}/>确认阵容 <ChevronRight size={16}/></button></div>
  <div className="battle-roster-grid">{species.map(item=>{const profile=battleProfiles[item.id];const locked=!available.has(item.id);const selected=draftIds.includes(item.id);const order=draftIds.indexOf(item.id)+1;return <button data-testid="roster-card" key={item.id} disabled={locked} className={`roster-card ${locked?'is-locked':''} ${selected?'is-selected':''}`} onClick={()=>toggle(item.id)} aria-label={locked?`${item.name}尚未解锁`:`${selected?'取消选择':'选择'}${item.name}`}><span className="roster-image"><SpeciesImage item={item} locked={locked} alt=""/></span><span className="roster-card-copy"><b>{item.name}</b><small>{item.type} · {item.rarity}</small><span className="roster-stats"><em>HP {profile.maxHp}</em><em>ATK {profile.attack}</em></span><i>{profile.skillName}</i></span>{locked?<LockKeyhole className="roster-lock" size={16}/>:selected?<strong className="roster-order">{order}</strong>:null}</button>})}</div>
 </section>;
}

export function BattleLevelsView({unlockedThrough,claimedLevelIds=[],onBack,onOpenLevel,onOpenRoster,audioMuted=false,onToggleAudio}:LevelSelectProps){
 const dailyLevels=useMemo(()=>getDailyBattleLevels(),[]);
 const cleared=Math.min(Math.max(unlockedThrough-1,0),10);
 return <section className="battle-levels-page page-enter" aria-label="湿地卫士关卡选择">
  <header className="battle-lobby-header"><button className="battle-back" onClick={onBack} aria-label="返回探索地图"><ArrowLeft size={18}/><span>返回地图</span></button><div className="battle-title"><span className="battle-kicker"><Swords size={15}/>BATTLE MODE</span><h1>湿地卫士关卡</h1><small>逐关推进 · 每日刷新 · 守护红树林</small></div><div className="battle-lobby-tools">{onOpenRoster&&<button className="battle-sound-toggle" onClick={onOpenRoster} aria-label="更换阵容"><Users size={16}/><span>更换阵容</span></button>}<AudioToggle muted={audioMuted} onToggle={onToggleAudio}/><div className="battle-lobby-progress"><b>{cleared}<small>/10</small></b><span>已通关</span></div></div></header>
  <div className="battle-lobby-intro"><div><span><Clock3 size={14}/>DAILY STAGES · {dailyLevels[0].dayKey}</span><h2>选择你的守卫任务</h2><p>前一关完成后，下一关才会开放。每天会刷新本日变异和积分奖励。</p></div><div className="daily-refresh"><Sparkles size={15}/><b>今日变异</b><small>{dailyLevels[0].dailyVariant}</small></div></div>
  <section className="battle-level-panel battle-levels-panel" aria-label="十个每日关卡"><div className="battle-level-heading"><div><span><Swords size={14}/>MISSION BOARD</span><h2>十段潮汐防线</h2><p>建议先培养图鉴生物，再挑战后方高危区域。</p></div><div className="battle-lobby-rule"><LockKeyhole size={15}/><span>线性解锁</span><small>完成当前关卡后开放下一关</small></div></div><div className="battle-level-list">{dailyLevels.map(level=>{const locked=level.id>unlockedThrough;const claimed=claimedLevelIds.includes(level.id);return <button key={level.id} disabled={locked} className={`battle-level-card ${locked?'is-locked':''} ${level.id===unlockedThrough?'next':''}`} onClick={()=>onOpenLevel(level.id)} aria-label={locked?`第${level.id}关已锁定`:`进入第${level.id}关 ${level.name}`}><span className="level-number">{String(level.id).padStart(2,'0')}</span><span className="level-card-copy"><b>{level.name}</b><small>{level.zone} · {level.threat}</small><em>{level.modifier}</em></span><span className="level-card-reward"><strong>+{level.dailyReward}</strong><small>积分</small></span>{locked?<i className="level-lock"><LockKeyhole size={13}/></i>:claimed?<i>今日已领</i>:level.id===unlockedThrough?<i className="level-enter">进入 <ChevronRight size={11}/></i>:<i>可挑战</i>}</button>})}</div></section>
 </section>;
}

export function BattleView({ownedIds,teamIds,levelId=1,onBack,onOpenAtlas,claimedLevelIds=[],onComplete,audioMuted=false,onToggleAudio}:BattleProps){
 const initialPlayerCards=useMemo(()=>{
  const rosterIds=teamIds?.length?teamIds:Array.from(new Set([...ownedIds,'spoonbill','egret','fiddler']));
  return rosterIds.map(id=>species.find(item=>item.id===id)).filter((item):item is Species=>Boolean(item&&battleProfiles[item.id])).slice(0,3).map(cardFromSpecies);
 },[ownedIds,teamIds]);
 const dailyLevels=useMemo(()=>getDailyBattleLevels(),[]);
 const selectedLevel=dailyLevels.find(level=>level.id===levelId)??dailyLevels[0];
 const [playerCards,setPlayerCards]=useState<BattleCardState[]>(initialPlayerCards);
 const [enemyCards,setEnemyCards]=useState<BattleCardState[]>(()=>createEnemyCards(selectedLevel));
 const [activePlayerId,setActivePlayerId]=useState(initialPlayerCards[0].id);
 const [activeEnemyId,setActiveEnemyId]=useState(selectedLevel.enemies[0].id);
 const [actedCardIds,setActedCardIds]=useState<string[]>([]);
 const [turn,setTurn]=useState<'player'|'enemy'>('player');
 const [round,setRound]=useState(1);
 const [focusTransition,setFocusTransition]=useState(false);
 const [switchOpen,setSwitchOpen]=useState(false);
 const [result,setResult]=useState<BattleResult>(null);
 const [motion,setMotion]=useState<Motion>(emptyMotion);
 const [logs,setLogs]=useState<string[]>([`【系统】第${selectedLevel.id}关「${selectedLevel.name}」已载入：${selectedLevel.description}`,`【系统】今日变异：${selectedLevel.dailyVariant} · 通关奖励 +${selectedLevel.dailyReward} 积分。`,'【系统】我方每张卡本回合可行动一次，全部行动后敌方反击一次。']);
 const logRef=useRef<HTMLDivElement>(null);
 const playerRef=useRef(playerCards);const enemyRef=useRef(enemyCards);const resultRef=useRef(result);const activePlayerRef=useRef(activePlayerId);const activeEnemyRef=useRef(activeEnemyId);const actedRef=useRef(actedCardIds);
 const turnTimerRef=useRef<number|null>(null);const motionTimerRef=useRef<number|null>(null);const focusTimerRef=useRef<number|null>(null);const motionSourceRef=useRef<HTMLElement|null>(null);
 useEffect(()=>{playerRef.current=playerCards},[playerCards]);
 useEffect(()=>{enemyRef.current=enemyCards},[enemyCards]);
 useEffect(()=>{resultRef.current=result},[result]);
 useEffect(()=>{activePlayerRef.current=activePlayerId},[activePlayerId]);
 useEffect(()=>{activeEnemyRef.current=activeEnemyId},[activeEnemyId]);
 useEffect(()=>{actedRef.current=actedCardIds},[actedCardIds]);
 useEffect(()=>{if(logRef.current)logRef.current.scrollTop=logRef.current.scrollHeight},[logs]);
 useEffect(()=>()=>{if(turnTimerRef.current)window.clearTimeout(turnTimerRef.current);if(motionTimerRef.current)window.clearTimeout(motionTimerRef.current);if(focusTimerRef.current)window.clearTimeout(focusTimerRef.current)},[]);

 const appendLogs=(entries:string[])=>setLogs(items=>[...items,...entries]);
 const resetBattle=()=>{
  const nextLevel=selectedLevel;
  if(turnTimerRef.current)window.clearTimeout(turnTimerRef.current);if(motionTimerRef.current)window.clearTimeout(motionTimerRef.current);if(focusTimerRef.current)window.clearTimeout(focusTimerRef.current);
  motionSourceRef.current?.style.removeProperty('--attack-x');motionSourceRef.current?.style.removeProperty('--attack-y');motionSourceRef.current?.style.removeProperty('--attack-x-early');motionSourceRef.current?.style.removeProperty('--attack-y-early');motionSourceRef.current?.style.removeProperty('--attack-x-return');motionSourceRef.current?.style.removeProperty('--attack-y-return');motionSourceRef.current?.style.removeProperty('--attack-rotate');motionSourceRef.current=null;
  setPlayerCards(initialPlayerCards.map(card=>({...card,hp:card.profile.maxHp,mp:0,defeated:false})));setEnemyCards(createEnemyCards(nextLevel));setActivePlayerId(initialPlayerCards[0].id);activePlayerRef.current=initialPlayerCards[0].id;setActiveEnemyId(nextLevel.enemies[0].id);activeEnemyRef.current=nextLevel.enemies[0].id;setActedCardIds([]);actedRef.current=[];setTurn('player');setRound(1);setFocusTransition(false);setSwitchOpen(false);setResult(null);setMotion(emptyMotion);setLogs([`【系统】第${nextLevel.id}关「${nextLevel.name}」已载入：${nextLevel.description}`,`【系统】今日变异：${nextLevel.dailyVariant} · 通关奖励 +${nextLevel.dailyReward} 积分。`,'【系统】我方每张卡本回合可行动一次，全部行动后敌方反击一次。']);
 };
 const animate=(attackerId:string,targetId:string,kind:Exclude<MotionKind,null>,damage:number)=>{
  if(motionTimerRef.current)window.clearTimeout(motionTimerRef.current);
  motionSourceRef.current?.style.removeProperty('--attack-x');motionSourceRef.current?.style.removeProperty('--attack-y');motionSourceRef.current?.style.removeProperty('--attack-x-early');motionSourceRef.current?.style.removeProperty('--attack-y-early');motionSourceRef.current?.style.removeProperty('--attack-x-return');motionSourceRef.current?.style.removeProperty('--attack-y-return');motionSourceRef.current?.style.removeProperty('--attack-rotate');
  const source=document.querySelector<HTMLElement>(`.battle-page .team-slot[data-card-id="${attackerId}"]`);
  const target=document.querySelector<HTMLElement>(`.battle-page .team-slot[data-card-id="${targetId}"]`);
  if(source&&target){
   const sourceRect=source.getBoundingClientRect();const targetRect=target.getBoundingClientRect();
   const x=targetRect.left+targetRect.width/2-(sourceRect.left+sourceRect.width/2);const y=targetRect.top+targetRect.height/2-(sourceRect.top+sourceRect.height/2);const direction=x<0?-1:1;
   source.style.setProperty('--attack-x',`${x}px`);source.style.setProperty('--attack-y',`${y}px`);source.style.setProperty('--attack-x-early',`${x*.42}px`);source.style.setProperty('--attack-y-early',`${y*.42}px`);source.style.setProperty('--attack-x-return',`${x*.25}px`);source.style.setProperty('--attack-y-return',`${y*.25}px`);source.style.setProperty('--attack-rotate',`${direction*3}deg`);motionSourceRef.current=source;
  }
  playImpactSound();
  setMotion({attackerId,targetId,damage,kind,key:Date.now()});
  motionTimerRef.current=window.setTimeout(()=>{motionSourceRef.current?.style.removeProperty('--attack-x');motionSourceRef.current?.style.removeProperty('--attack-y');motionSourceRef.current?.style.removeProperty('--attack-x-early');motionSourceRef.current?.style.removeProperty('--attack-y-early');motionSourceRef.current?.style.removeProperty('--attack-x-return');motionSourceRef.current?.style.removeProperty('--attack-y-return');motionSourceRef.current?.style.removeProperty('--attack-rotate');motionSourceRef.current=null;setMotion(emptyMotion)},1060);
 };

 const enemyTurn=()=>{
  if(resultRef.current)return;
  const currentPlayers=playerRef.current.map(card=>({...card}));
  const currentEnemies=enemyRef.current.filter(alive);
  const attacker=currentEnemies.find(card=>card.id===activeEnemyRef.current)||currentEnemies[0];
  const preferredTarget=currentPlayers.find(card=>card.id===activePlayerRef.current&&alive(card));
  const target=preferredTarget||currentPlayers.find(alive);
  if(!attacker||!target){setResult('lose');return}
  const damage=attacker.profile.attack;
  target.hp=clamp(target.hp-damage,0,target.profile.maxHp);
  if(target.hp<=0)target.defeated=true;
  const nextActivePlayerId=target.hp>0?target.id:(currentPlayers.find(alive)?.id??'');
  animate(attacker.id,target.id,'enemy',damage);
  setPlayerCards(currentPlayers);setActivePlayerId(nextActivePlayerId);activePlayerRef.current=nextActivePlayerId;actedRef.current=[];setActedCardIds([]);setFocusTransition(false);
  appendLogs([`【${enemyMeta(selectedLevel,attacker.id).shortName}】攻击【${target.species.name}】，造成了 ${damage} 点伤害！`]);
  if(!currentPlayers.some(alive)){setResult('lose');appendLogs(['【系统】你的湿地伙伴全部倒下了。']);return}
  setRound(value=>value+1);setTurn('player');appendLogs(['【系统】敌方行动结束，轮到我方三张卡行动。']);
 };
 const scheduleEnemyTurn=()=>{setTurn('enemy');appendLogs(['【系统】我方全部卡牌行动完毕，敌方将在 1 秒后反击。']);if(turnTimerRef.current)window.clearTimeout(turnTimerRef.current);turnTimerRef.current=window.setTimeout(enemyTurn,1000)};

 const act=(cardId:string,action:BattleAction)=>{
  if(turn!=='player'||result||focusTransition||cardId!==activePlayerRef.current||actedRef.current.includes(cardId))return;
  const attacker=playerCards.find(card=>card.id===cardId);
  const target=enemyCards.find(card=>card.id===activeEnemyRef.current&&alive(card))||enemyCards.find(alive);
  if(!attacker||!alive(attacker)||!target)return;
  setSwitchOpen(false);
  if(action==='skill'&&attacker.mp<100)return;
  const damage=action==='skill'?attacker.profile.skillDamage:attacker.profile.attack;
  const nextPlayers=playerCards.map(card=>card.id===cardId?{...card,mp:action==='skill'?0:clamp(card.mp+25,0,100)}:card);
  const nextEnemies=enemyCards.map(card=>card.id===target.id?{...card,hp:clamp(card.hp-damage,0,card.profile.maxHp),defeated:card.hp-damage<=0}:card);
  const nextActedIds=[...actedRef.current,cardId];
  actedRef.current=nextActedIds;
  setPlayerCards(nextPlayers);setEnemyCards(nextEnemies);setActedCardIds(nextActedIds);animate(cardId,target.id,'player',damage);
  const nextEnemyTarget=nextEnemies.find(card=>card.id===target.id&&alive(card))||nextEnemies.find(alive);
  activeEnemyRef.current=nextEnemyTarget?.id||'';setActiveEnemyId(nextEnemyTarget?.id||'');
  appendLogs([`【${attacker.species.name}】使用了${action==='skill'?`技能「${attacker.profile.skillName}」`:'普通攻击'}，对【${target.species.name}】造成了 ${damage} 点伤害！`]);
  const nextTarget=nextEnemies.find(alive);
  if(!nextTarget){setResult('win');appendLogs(['【系统】入侵物种扩散队列已全部清除。']);if(!claimedLevelIds.includes(selectedLevel.id))onComplete?.(selectedLevel.id,selectedLevel.dailyReward);return}
  const readyCount=playerCards.filter(alive).length;
  if(nextActedIds.length>=readyCount){scheduleEnemyTurn();return}
  const nextPlayer=nextPlayers.find(card=>alive(card)&&!nextActedIds.includes(card.id));
  if(nextPlayer){
   setFocusTransition(true);
   if(focusTimerRef.current)window.clearTimeout(focusTimerRef.current);
   focusTimerRef.current=window.setTimeout(()=>{setActivePlayerId(nextPlayer.id);activePlayerRef.current=nextPlayer.id;setFocusTransition(false);appendLogs([`【系统】轮到【${nextPlayer.species.name}】行动。`])},980);
  }
 };
 const selectPlayer=(id:string)=>{
  if(turn!=='player'||result||focusTransition)return;
  const card=playerCards.find(item=>item.id===id);if(!card||!alive(card)||actedRef.current.includes(id))return;
  setActivePlayerId(id);activePlayerRef.current=id;
 };
 const switchPlayer=(id:string)=>{
  if(turn!=='player'||result||focusTransition)return;
  const outgoing=playerCards.find(card=>card.id===activePlayerRef.current);
  const incomingSpecies=species.find(item=>item.id===id);
  const incoming=incomingSpecies?cardFromSpecies(incomingSpecies):null;
  if(!ownedIds.includes(id)||!outgoing||!incoming||outgoing.id===incoming.id||!alive(outgoing)||!alive(incoming)||playerCards.some(card=>card.id===incoming.id)||actedRef.current.includes(outgoing.id))return;
  const nextPlayers=playerCards.map(card=>card.id===outgoing.id?incoming:card);
  const nextActedIds=[...actedRef.current,outgoing.id];
  actedRef.current=nextActedIds;
  playerRef.current=nextPlayers;setPlayerCards(nextPlayers);setActedCardIds(nextActedIds);setActivePlayerId(incoming.id);activePlayerRef.current=incoming.id;setSwitchOpen(false);
  appendLogs([`【${outgoing.species.name}】换人下场，【${incoming.species.name}】上场。`,`【系统】换人消耗【${outgoing.species.name}】本回合的行动。`]);
  const readyCount=nextPlayers.filter(alive).length;
  if(nextActedIds.length>=readyCount)scheduleEnemyTurn();
 };
 const selectEnemy=(id:string)=>{
  if(turn!=='player'||result||focusTransition)return;
  const card=enemyCards.find(item=>item.id===id);if(!card||!alive(card))return;
  setActiveEnemyId(id);activeEnemyRef.current=id;
 };
 const activePlayer=playerCards.find(card=>card.id===activePlayerId)||playerCards.find(alive)||playerCards[0];
 const activeEnemy=enemyCards.find(card=>card.id===activeEnemyId)||enemyCards.find(alive)||enemyCards[0];
 const switchCards=ownedIds.map(id=>species.find(item=>item.id===id)).filter((item):item is Species=>Boolean(item&&battleProfiles[item.id]&&!playerCards.some(card=>card.id===item.id))).map(cardFromSpecies);
 const alivePlayerCount=playerCards.filter(alive).length;
 const canSwitch=turn==='player'&&!result&&!focusTransition&&!actedRef.current.includes(activePlayer.id)&&switchCards.length>0;
 const currentStatus=result?'战斗结束':turn==='player'?'我方回合':'敌方回合';
 const actionHint=result?'战斗已结束':turn==='enemy'?'敌方正在准备一次反击…':focusTransition?'攻击动画结束后自动切换下一张卡…':`当前【${activePlayer.species.name}】可行动 · 目标【${activeEnemy.species.name}】 · 已完成 ${actedCardIds.length}/${alivePlayerCount}`;

 return <section className="battle-page page-enter" aria-label="湿地卫士对战模式">
  <header className="battle-header"><button className="battle-back" onClick={onBack} aria-label="返回探索地图"><ArrowLeft size={18}/><span>返回地图</span></button><div className="battle-title"><span className="battle-kicker"><Swords size={15}/>BATTLE MODE</span><h1>湿地卫士对战</h1><small>守护潮间带 · 清除入侵扩散</small></div><div className="battle-header-actions"><AudioToggle muted={audioMuted} onToggle={onToggleAudio}/><button className="battle-atlas" onClick={onOpenAtlas} aria-label="打开湿地图鉴"><BookOpen size={17}/><span>图鉴</span></button><div className="battle-round-board"><span>关卡</span><b>{selectedLevel.id}</b><em>/10</em></div></div></header>
  <div className="battle-status"><span><Clock3 size={14}/>{currentStatus}</span><strong>{actionHint}</strong><em><Users size={13}/>我方 {playerCards.length}/3 · 敌方单次反击</em></div>
  <div className="battle-arena">
   <div className="battle-field">
    <BattleTeam side="player" cards={playerCards} switchCards={switchCards} activeId={activePlayer.id} actedIds={actedCardIds} motion={motion} onSelect={selectPlayer} switchOpen={switchOpen} canSwitch={canSwitch} onToggleSwitch={()=>setSwitchOpen(value=>!value)} onSwitch={switchPlayer}/>
    <div className={`battle-divider ${motion.kind?'is-live':''}`}><span className="battle-vs-mark">VS</span><i/><strong>{motion.kind?motion.kind==='player'?'PLAYER ATTACK':'ENEMY ATTACK':'READY'}</strong>{motion.kind&&<b>-{motion.damage}</b>}</div>
    <BattleTeam side="enemy" cards={enemyCards} activeId={activeEnemy.id} motion={motion} onSelect={selectEnemy}/>
   </div>
   <div className="battle-turn-note"><span>当前行动 <b>{activePlayer.species.name}</b></span><span>攻击目标 <b>{activeEnemy.species.name}</b></span><span>本回合行动 <b>{actedCardIds.length}/{alivePlayerCount}</b></span><small>先点击敌方卡选择目标；每张己方卡每回合只能行动一次。</small></div>
  </div>
  <section className="battle-controls"><div className="battle-log-wrap"><div className="battle-log-heading"><span><Shield size={16}/>BATTLE LOG</span><small>实时战况</small></div><div className="battle-log" ref={logRef} aria-label="实时战斗日志">{logs.map((entry,index)=><p key={`${entry}-${index}`} className={entry.includes('造成了')?'damage-log':''}>{entry}</p>)}</div></div><div className="battle-actions"><div className="battle-actions-title"><span><Zap size={15}/>卡片行动区</span><small>三张卡各行动一次后进入敌方回合</small></div>{playerCards.map(card=><CardActions key={card.id} card={card} active={card.id===activePlayer.id} acted={actedCardIds.includes(card.id)} turn={turn} result={result} motion={motion} onAction={act}/>)}</div></section>
  {result&&<BattleResultModal result={result} reward={claimedLevelIds.includes(selectedLevel.id)?0:selectedLevel.dailyReward} levelName={selectedLevel.name} onExit={onBack} onReplay={resetBattle}/>}</section>;
}

function BattleTeam({side,cards,switchCards=[],activeId,actedIds=[],motion,onSelect,switchOpen=false,canSwitch=false,onToggleSwitch,onSwitch}:{side:'player'|'enemy';cards:BattleCardState[];switchCards?:BattleCardState[];activeId:string;actedIds?:string[];motion:Motion;onSelect?:(id:string)=>void;switchOpen?:boolean;canSwitch?:boolean;onToggleSwitch?:()=>void;onSwitch?:(id:string)=>void}){
 return <div className={`battle-team ${side}`}><div className="battle-team-heading"><span>{side==='enemy'?'敌方入侵队':'我方湿地卫士'}</span><b>{side==='enemy'?'点击选择目标':'依次行动'} · {cards.filter(alive).length}/3</b></div><div className="battle-team-slots">{cards.map(card=><TeamSlot key={card.id} card={card} active={card.id===activeId} attacking={motion.attackerId===card.id} hit={motion.targetId===card.id} damage={motion.damage} motionKey={motion.key} side={side} onSelect={onSelect}/>)}</div>{side==='player'&&onToggleSwitch&&onSwitch&&<BattleSwitchDock cards={switchCards} activeId={activeId} actedIds={actedIds} open={switchOpen} canSwitch={canSwitch} onToggle={onToggleSwitch} onSwitch={onSwitch}/>}</div>;
}

function BattleSwitchDock({cards,activeId,actedIds=[],open,canSwitch,onToggle,onSwitch}:{cards:BattleCardState[];activeId:string;actedIds?:string[];open:boolean;canSwitch:boolean;onToggle:()=>void;onSwitch:(id:string)=>void}){
 return <div className="battle-switch-dock"><button className="battle-switch-toggle" data-testid="battle-switch-control" onClick={onToggle} disabled={!canSwitch} aria-label="换人" aria-expanded={open}><Users size={15}/><span>换人</span><small>{canSwitch?'图鉴候选 · 消耗当前卡行动':'暂无图鉴候选'}</small></button>{open&&<div className="battle-switch-menu" aria-label="选择图鉴伙伴">{cards.map(card=><button key={card.id} data-testid="battle-switch-target" aria-label={`${card.species.name}换人上场`} onClick={()=>onSwitch(card.id)} disabled={!alive(card)||card.id===activeId||actedIds.includes(card.id)}><SpeciesImage item={card.species} alt=""/><span><b>{card.species.name}</b><small>{actedIds.includes(card.id)?'本回合已行动':`HP ${card.hp}/${card.profile.maxHp}`}</small></span><ChevronRight size={14}/></button>)}</div>}</div>;
}

function TeamSlot({card,active,attacking,hit,damage,motionKey,side,onSelect}:{card:BattleCardState;active:boolean;attacking:boolean;hit:boolean;damage:number;motionKey:number;side:'player'|'enemy';onSelect?:(id:string)=>void}){return <button data-card-id={card.id} className={`team-slot ${active?'active':''} ${card.defeated?'defeated':''} ${attacking?'is-attacking':''} ${hit?'is-hit':''}`} disabled={card.defeated} onClick={()=>onSelect?.(card.id)} aria-label={`${card.species.name}${active?(side==='enemy'?'当前攻击目标':'当前行动'):side==='enemy'?'选择为攻击目标':''}`}><span className="slot-image">{side==='player'?<SpeciesImage item={card.species} alt=""/>:<img src={card.species.image} alt=""/>}</span><span className="slot-copy"><b>{card.species.name}</b><small>{card.species.type}</small></span><span className="slot-hp"><span><Heart size={12}/>HP {card.hp}/{card.profile.maxHp}</span><span className="slot-hp-bar"><b style={{width:`${card.hp/card.profile.maxHp*100}%`}}/></span></span><span className="slot-attack"><Swords size={12}/>ATK {card.profile.attack}</span>{attacking&&<i key={`speed-${motionKey}`} className="slot-speed-lines" aria-hidden="true"/>}{hit&&<b key={`damage-${motionKey}`} className="slot-impact-pop">-{damage}</b>}{active&&<em>{side==='enemy'?'攻击目标':'当前行动'}</em>}</button>}
function CardActions({card,active,acted,turn,result,motion,onAction}:{card:BattleCardState;active:boolean;acted:boolean;turn:'player'|'enemy';result:BattleResult;motion:Motion;onAction:(id:string,action:BattleAction)=>void}){
 const disabled=turn!=='player'||Boolean(result)||!active||acted||card.defeated;
 const status=card.defeated?'已倒下':acted?'本回合已行动':active?'当前行动':'点击切换';
 return <div className={`card-actions ${active?'active':''} ${acted?'acted':''} ${motion.attackerId===card.id?'is-acting':''}`}><div className="card-actions-label"><b>{card.species.name}</b><span>{status}</span></div><div className="card-actions-buttons"><button aria-label={`${card.species.name} 普通攻击`} onClick={()=>onAction(card.id,'attack')} disabled={disabled}><Swords size={15}/><span>普通攻击</span><small>{card.profile.attack} 伤害 · MP +25</small></button><button aria-label={`${card.species.name} 释放技能`} onClick={()=>onAction(card.id,'skill')} disabled={disabled||card.mp<100}><Sparkles size={15}/><span>{card.profile.skillName}</span><small>{card.mp<100?`未充能 ${card.mp}/100`:`${card.profile.skillDamage} 伤害 · READY`}</small></button></div></div>
}
function BattleResultModal({result,reward,levelName,onExit,onReplay}:{result:Exclude<BattleResult,null>;reward:number;levelName:string;onExit:()=>void;onReplay:()=>void}){const win=result==='win';return <div className="battle-result-backdrop"><div className={`battle-result-modal ${win?'is-win':'is-lose'}`} role="dialog" aria-modal="true" aria-label={win?'战斗胜利':'战斗失败'}><div className="result-icon">{win?<Sparkles size={30}/>:<RotateCcw size={30}/>}</div><span>{win?'BATTLE CLEAR':'BATTLE OVER'}</span><h2>{win?'🎉 战斗胜利！':'💀 战斗失败'}</h2><p>{win?`你成功完成「${levelName}」，守护了红树林！`:'快去升级你的湿地伙伴吧！'}</p>{win&&<strong className="result-reward">{reward?`+${reward} 积分`:'今日奖励已领取'}</strong>}<div className="result-actions"><button className="secondary" onClick={onExit}><ArrowLeft size={16}/>退出对战</button><button className="primary" onClick={onReplay}><RotateCcw size={16}/>再战一次</button></div></div></div>}

function AudioToggle({muted,onToggle}:{muted:boolean;onToggle?:()=>void}){if(!onToggle)return null;return <button className="battle-sound-toggle" onClick={onToggle} aria-label={muted?'开启游戏音乐':'关闭游戏音乐'} title={muted?'开启游戏音乐':'关闭游戏音乐'}>{muted?<VolumeX size={16}/>:<Volume2 size={16}/>}<span>{muted?'静音':'音乐'}</span></button>}

export function BattleLaunchTransition(){return <div className="battle-launch-overlay" role="status" aria-live="polite"><div className="battle-launch-rings" aria-hidden="true"><i/><i/><i/></div><div className="battle-launch-copy"><span><Swords size={16}/>BATTLE MODE</span><strong>潮汐防线启动</strong><small>湿地卫士集结中</small></div></div>}
