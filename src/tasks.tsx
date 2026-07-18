import {useEffect,useMemo,useState} from 'react';
import {Bell,ChevronRight,Gift,LocateFixed,MapPin,Navigation,RefreshCw,Settings,ShieldCheck,Smartphone} from 'lucide-react';
import {getSpecies,wetlands,type Wetland} from './data';

type Position={lat:number;lng:number};
type GeoState={status:'locating'|'ready'|'blocked';position:Position|null;message:string};

const distanceKm=(from:Position,to:Position)=>{const radius=6371;const dLat=(to.lat-from.lat)*Math.PI/180;const dLng=(to.lng-from.lng)*Math.PI/180;const a=Math.sin(dLat/2)**2+Math.cos(from.lat*Math.PI/180)*Math.cos(to.lat*Math.PI/180)*Math.sin(dLng/2)**2;return radius*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a))};
const formatDistance=(value:number)=>value<1?`${Math.round(value*1000)} m`:`${value.toFixed(1)} km`;

export function TasksView({onOpen}:{onOpen:(item:Wetland)=>void}){
 const [geo,setGeo]=useState<GeoState>({status:'locating',position:null,message:'正在读取当前位置'});
 const locate=()=>{if(!navigator.geolocation){setGeo({status:'blocked',position:null,message:'无法识别位置，已显示全市可完成任务'});return}setGeo({status:'locating',position:null,message:'正在读取当前位置'});navigator.geolocation.getCurrentPosition(position=>setGeo({status:'ready',position:{lat:position.coords.latitude,lng:position.coords.longitude},message:'已按当前位置生成任务'}),()=>setGeo({status:'blocked',position:null,message:'无法识别位置，已显示全市可完成任务'}),{enableHighAccuracy:true,timeout:9000,maximumAge:30000})};
 useEffect(locate,[]);
 const ranked=useMemo(()=>wetlands.map(item=>({item,distance:geo.position?distanceKm(geo.position,{lat:item.lat,lng:item.lng}):Number.POSITIVE_INFINITY})).sort((a,b)=>a.distance-b.distance),[geo.position]);
 return <section className="task-page page-enter"><div className="task-hero"><span className="eyebrow"><LocateFixed size={14}/>GPS TASK BOARD</span><h1>附近可完成任务</h1><p>{geo.message}</p><button className="secondary" onClick={locate}><RefreshCw size={16}/>重新定位</button></div>{geo.status==='blocked'&&<div className="gps-empty task-warning"><LocateFixed/><b>无法识别位置</b><span>仍然显示 6 个深圳湿地任务；到达点位后再完成 GPS 校验与拍照识别。</span></div>}<div className="task-list">{ranked.map(({item,distance},index)=><TaskCard key={item.id} item={item} distance={distance} rank={index+1} onOpen={()=>onOpen(item)}/>)}</div></section>
}

function TaskCard({item,distance,rank,onOpen}:{item:Wetland;distance:number;rank:number;onOpen:()=>void}){
 const target=getSpecies(item.species[0]);const unknown=!Number.isFinite(distance);const onsite=distance<=.5;const reachable=distance<=3;const status=unknown?'无法识别位置':onsite?'现场可完成':reachable?'附近可抵达':'到达后解锁';const task=unknown?'先选择湿地点位，现场打开相机即可完成任务':onsite?'完成 GPS 校验并拍摄目标物种':reachable?'前往点位，锁定一张推荐图鉴':'规划路线，到达湿地后完成捕捉';
 return <article className={`task-card ${onsite?'ready':''} ${unknown?'unknown':''}`}><div className="task-rank">{rank}</div><div className="task-copy"><header><b>{item.name}</b><span>{unknown?'位置未知':formatDistance(distance)}</span></header><p>{task}</p><div><em>{status}</em><small>推荐目标：{target.name} · {item.limited}</small></div></div><button onClick={onOpen} aria-label={`查看${item.name}任务`}><Navigation size={16}/><ChevronRight size={16}/></button></article>
}

export function SettingsView({score,collected,giftClaimed,onClaimGift}:{score:number;collected:number;giftClaimed:boolean;onClaimGift:()=>void}){
 return <section className="settings-page page-enter"><div className="settings-hero"><span className="eyebrow"><Settings size={14}/>DEMO SETTINGS</span><h1>演示设定</h1><p>把路演需要解释的状态放在这里，底部不再展示“数据”入口。</p></div><div className="settings-grid"><Setting icon={<Smartphone/>} title="真实相机" value="启动时请求权限；拒绝立即退出"/><Setting icon={<MapPin/>} title="地图服务" value="探索页使用高德地图真实点位"/><Setting icon={<LocateFixed/>} title="GPS 任务" value="按当前位置计算点位距离"/><Setting icon={<ShieldCheck/>} title="本地进度" value={`${collected}/30 图鉴 · ${score.toLocaleString()} 积分`}/></div><div className="daily-gift"><Gift/><div><b>今日生态礼包</b><span>{giftClaimed?'今天已领取，明天刷新。':'领取一次补给，随机解锁下一张未收集卡。'}</span></div><button disabled={giftClaimed} onClick={onClaimGift}>{giftClaimed?'已领取':'领取'}</button></div><div className="settings-note"><Bell size={17}/>路演设备请使用 HTTPS 链接打开，摄像头与 GPS 权限才会稳定弹出。</div></section>
}

function Setting({icon,title,value}:{icon:React.ReactNode;title:string;value:string}){return <div className="setting-item"><span>{icon}</span><b>{title}</b><small>{value}</small></div>}
