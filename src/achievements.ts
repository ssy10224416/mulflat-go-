import type {Species} from './data';
export type AchievementMetric='total'|'bird'|'tree'|'mudflat'|'superRare'|'score';
export type Achievement={id:string;title:string;description:string;metric:AchievementMetric;goal:number;reward:number;tier:'青铜'|'白银'|'黄金'|'守护';icon:string};
export const achievements:Achievement[]=[
 {id:'first',title:'初见湿地',description:'解锁第一张生态卡片',metric:'total',goal:1,reward:100,tier:'青铜',icon:'🌱'},
 {id:'rookie',title:'图鉴新手',description:'累计解锁 3 张生态卡片',metric:'total',goal:3,reward:150,tier:'青铜',icon:'🗂️'},
 {id:'birder',title:'观鸟入门',description:'解锁 3 张鸟类卡片',metric:'bird',goal:3,reward:180,tier:'白银',icon:'🪶'},
 {id:'mangrove',title:'红树守护者',description:'解锁 4 张树木卡片',metric:'tree',goal:4,reward:220,tier:'白银',icon:'🌳'},
 {id:'tidal',title:'潮间带侦察员',description:'解锁 4 张滩涂生物卡片',metric:'mudflat',goal:4,reward:220,tier:'白银',icon:'🦀'},
 {id:'guardian',title:'珍稀守望',description:'发现 1 张超稀有卡片',metric:'superRare',goal:1,reward:260,tier:'黄金',icon:'🛡️'},
 {id:'collector',title:'生态收藏家',description:'累计解锁 10 张生态卡片',metric:'total',goal:10,reward:350,tier:'黄金',icon:'✨'},
 {id:'birdmaster',title:'候鸟追踪者',description:'解锁全部 10 张鸟类卡片',metric:'bird',goal:10,reward:500,tier:'黄金',icon:'🧭'},
 {id:'forest',title:'红树林博物学家',description:'解锁全部 10 张树木卡片',metric:'tree',goal:10,reward:500,tier:'黄金',icon:'🔍'},
 {id:'mudmaster',title:'滩涂生命专家',description:'解锁全部 10 张滩涂生物卡片',metric:'mudflat',goal:10,reward:500,tier:'黄金',icon:'🌊'},
 {id:'score',title:'探索能量满格',description:'累计拥有 3000 探索积分',metric:'score',goal:3000,reward:600,tier:'守护',icon:'⚡'},
 {id:'complete',title:'深圳湿地守护者',description:'集齐 30 张深圳湿地图鉴',metric:'total',goal:30,reward:1200,tier:'守护',icon:'🏆'}
];
export function achievementProgress(metric:AchievementMetric,unlocked:string[],score:number,allSpecies:Species[]){
 const owned=allSpecies.filter(item=>unlocked.includes(item.id));
 if(metric==='total')return owned.length;if(metric==='bird')return owned.filter(item=>item.type==='鸟类').length;if(metric==='tree')return owned.filter(item=>item.type==='树木').length;if(metric==='mudflat')return owned.filter(item=>item.type==='滩涂生物').length;if(metric==='superRare')return owned.filter(item=>item.rarity==='超稀有').length;return score;
}
