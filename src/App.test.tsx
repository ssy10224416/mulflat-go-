import {fireEvent,render,screen,waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe,expect,it,vi} from 'vitest';
import App from './App';
import {CollectionView} from './atlas';
import {makeBaiduScanResult,makeScanResult,recognizeSpecies} from './capture-game';
import {species} from './data';
import {TasksView} from './tasks';
import {BattleLevelsView,BattleRosterView,BattleView,battleLevels,battleProfiles,getDailyBattleLevels} from './battle';

describe('Mudflat Go demo flow',()=>{
  it('shows six Shenzhen wetland locations',()=>{
    render(<App/>);
    expect(screen.getAllByTestId('map-location')).toHaveLength(6);
  });

  it('opens Battle Mode with an owned multi-card team and live combat log',async()=>{
    const user=userEvent.setup();
    render(<App/>);
    await user.click(screen.getByRole('button',{name:'湿地卫士对战'}));
    expect(screen.getByRole('heading',{name:'选择你的守卫任务'})).toBeInTheDocument();
    await user.click(screen.getByRole('button',{name:'进入第1关 潮痕初探'}));
    expect(screen.getByRole('heading',{name:'湿地卫士对战'})).toBeInTheDocument();
     expect(screen.getAllByText('互花米草（外来入侵植物）').length).toBeGreaterThan(0);
     expect(screen.getAllByText('白鹭').length).toBeGreaterThan(0);
    expect(screen.getAllByText('招潮蟹').length).toBeGreaterThan(0);
    expect(screen.getByText(/83\/83/)).toBeInTheDocument();
    expect(screen.getByRole('button',{name:'白鹭 释放技能'})).toBeDisabled();
    expect(screen.getByRole('button',{name:'白鹭 普通攻击'})).not.toBeDisabled();
    expect(screen.getByRole('button',{name:'招潮蟹 普通攻击'})).toBeDisabled();
    await user.click(screen.getByRole('button',{name:/互花米草幼苗/}));
    await user.click(screen.getByRole('button',{name:'白鹭 普通攻击'}));
    expect(screen.getByText('【白鹭】使用了普通攻击，对【互花米草幼苗】造成了 12 点伤害！')).toBeInTheDocument();
    expect(screen.getByRole('button',{name:'白鹭 普通攻击'})).toBeDisabled();
    await waitFor(()=>expect(screen.getByRole('button',{name:'招潮蟹 普通攻击'})).not.toBeDisabled(),{timeout:1200});
    await user.click(screen.getByRole('button',{name:/互花米草根团/}));
    await user.click(screen.getByRole('button',{name:'招潮蟹 普通攻击'}));
    expect(screen.getByText(`【招潮蟹】使用了普通攻击，对【互花米草根团】造成了 ${battleProfiles.fiddler.attack} 点伤害！`)).toBeInTheDocument();
    await waitFor(()=>expect(screen.getByRole('button',{name:'黑脸琵鹭 普通攻击'})).not.toBeDisabled(),{timeout:1200});
    await user.click(screen.getByRole('button',{name:/互花米草根团/}));
    await user.click(screen.getByRole('button',{name:'黑脸琵鹭 普通攻击'}));
    await waitFor(()=>expect(screen.getByText('【互花米草根团】攻击【黑脸琵鹭】，造成了 14 点伤害！')).toBeInTheDocument(),{timeout:1700});
    expect(screen.getAllByText(/攻击【黑脸琵鹭】，造成了/)).toHaveLength(1);
    expect(battleProfiles.spoonbill.skillDamage).toBe(35);
  });

  it('allows only the focused card to act and advances focus after the attack',async()=>{
    const user=userEvent.setup();
    render(<App/>);
    await user.click(screen.getByRole('button',{name:'湿地卫士对战'}));
    await user.click(screen.getByRole('button',{name:'进入第1关 潮痕初探'}));
    expect(screen.getByRole('button',{name:'白鹭 普通攻击'})).not.toBeDisabled();
    expect(screen.getByRole('button',{name:'招潮蟹 普通攻击'})).toBeDisabled();
    await user.click(screen.getByRole('button',{name:'招潮蟹'}));
    expect(screen.getByRole('button',{name:'白鹭 普通攻击'})).toBeDisabled();
    expect(screen.getByRole('button',{name:'招潮蟹 普通攻击'})).not.toBeDisabled();
    await user.click(screen.getByRole('button',{name:/互花米草幼苗/}));
    await user.click(screen.getByRole('button',{name:'招潮蟹 普通攻击'}));
    expect(screen.getAllByText(`【招潮蟹】使用了普通攻击，对【互花米草幼苗】造成了 ${battleProfiles.fiddler.attack} 点伤害！`)).toHaveLength(1);
    expect(screen.getByRole('button',{name:'白鹭 普通攻击'})).toBeDisabled();
    await waitFor(()=>expect(screen.getByRole('button',{name:'白鹭 普通攻击'})).not.toBeDisabled(),{timeout:1200});
    await user.click(screen.getByRole('button',{name:'白鹭 普通攻击'}));
    await waitFor(()=>expect(screen.getByRole('button',{name:'黑脸琵鹭 普通攻击'})).not.toBeDisabled(),{timeout:1200});
    await user.click(screen.getByRole('button',{name:/互花米草根团/}));
    await user.click(screen.getByRole('button',{name:'黑脸琵鹭 普通攻击'}));
    await waitFor(()=>expect(screen.getByText('【互花米草根团】攻击【黑脸琵鹭】，造成了 14 点伤害！')).toBeInTheDocument(),{timeout:1700});
  });

  it('opens all three actions for a three-card lineup before the enemy turn',async()=>{
    const user=userEvent.setup();
    render(<BattleView ownedIds={['spoonbill','egret','fiddler']} onBack={vi.fn()} onOpenAtlas={vi.fn()}/>);
    expect(screen.getByRole('button',{name:'黑脸琵鹭 普通攻击'})).not.toBeDisabled();
    expect(screen.getByRole('button',{name:'白鹭 普通攻击'})).toBeDisabled();
    expect(screen.getByRole('button',{name:'招潮蟹 普通攻击'})).toBeDisabled();
    await user.click(screen.getByRole('button',{name:/互花米草（外来入侵植物）/}));
    await user.click(screen.getByRole('button',{name:'黑脸琵鹭 普通攻击'}));
    expect(screen.getByText('【黑脸琵鹭】使用了普通攻击，对【互花米草（外来入侵植物）】造成了 15 点伤害！')).toBeInTheDocument();
    await waitFor(()=>expect(screen.getByRole('button',{name:'白鹭 普通攻击'})).not.toBeDisabled(),{timeout:1200});
    await user.click(screen.getByRole('button',{name:/互花米草幼苗/}));
    await user.click(screen.getByRole('button',{name:'白鹭 普通攻击'}));
    expect(screen.getByText('【白鹭】使用了普通攻击，对【互花米草幼苗】造成了 12 点伤害！')).toBeInTheDocument();
    await waitFor(()=>expect(screen.getByText(/当前【招潮蟹】可行动.*已完成 2\/3/)).toBeInTheDocument(),{timeout:1200});
    expect(screen.queryByText('敌方正在准备一次反击…')).not.toBeInTheDocument();
    await waitFor(()=>expect(screen.getByRole('button',{name:'招潮蟹 普通攻击'})).not.toBeDisabled(),{timeout:1200});
    await user.click(screen.getByRole('button',{name:/互花米草根团/}));
    await user.click(screen.getByRole('button',{name:'招潮蟹 普通攻击'}));
    expect(screen.getByText(`【招潮蟹】使用了普通攻击，对【互花米草根团】造成了 ${battleProfiles.fiddler.attack} 点伤害！`)).toBeInTheDocument();
    await waitFor(()=>expect(screen.getByText('【互花米草根团】攻击【招潮蟹】，造成了 14 点伤害！')).toBeInTheDocument(),{timeout:1500});
  });

  it('switches to an owned atlas partner without leaving the battle',async()=>{
    const user=userEvent.setup();
    render(<BattleView ownedIds={['spoonbill','egret','fiddler','anemone']} teamIds={['spoonbill','egret','fiddler']} onBack={vi.fn()} onOpenAtlas={vi.fn()}/>);
    expect(screen.getByRole('heading',{name:'湿地卫士对战'})).toBeInTheDocument();
    await user.click(screen.getByRole('button',{name:'换人'}));
    expect(screen.getAllByTestId('battle-switch-target')).toHaveLength(1);
    expect(screen.getByRole('button',{name:'海葵换人上场'})).toBeInTheDocument();
    expect(screen.queryByRole('button',{name:'白鹭换人上场'})).not.toBeInTheDocument();
    await user.click(screen.getByRole('button',{name:'海葵换人上场'}));
    expect(screen.getByRole('heading',{name:'湿地卫士对战'})).toBeInTheDocument();
    expect(screen.getByRole('button',{name:'海葵 普通攻击'})).not.toBeDisabled();
    expect(screen.getByText('【黑脸琵鹭】换人下场，【海葵】上场。')).toBeInTheDocument();
    expect(screen.getByText('【系统】换人消耗【黑脸琵鹭】本回合的行动。')).toBeInTheDocument();
    expect(screen.queryByRole('button',{name:'海葵换人上场'})).not.toBeInTheDocument();
  });

  it('gives every atlas species unique battle stats and a skill',()=>{
    expect(Object.keys(battleProfiles)).toHaveLength(species.length);
    expect(new Set(Object.values(battleProfiles).map(profile=>profile.maxHp)).size).toBe(species.length);
    expect(new Set(Object.values(battleProfiles).map(profile=>profile.attack)).size).toBe(species.length);
    expect(new Set(Object.values(battleProfiles).map(profile=>profile.skillName)).size).toBe(species.length);
  });

  it('renders all thirty species as selectable roster cards',async()=>{
    const user=userEvent.setup();
    render(<BattleRosterView availableIds={species.map(item=>item.id)} selectedIds={['spoonbill']} onBack={vi.fn()} onConfirm={vi.fn()}/>);
    expect(screen.getAllByTestId('roster-card')).toHaveLength(species.length);
    expect(screen.getByText(`HP ${battleProfiles.spoonbill.maxHp}`)).toBeInTheDocument();
    expect(screen.getByText(`ATK ${battleProfiles.spoonbill.attack}`)).toBeInTheDocument();
    await user.click(screen.getByRole('button',{name:'选择白鹭'}));
    await user.click(screen.getByRole('button',{name:'选择招潮蟹'}));
    expect(screen.getByText('出战阵容').parentElement?.textContent).toContain('3/3');
  });

  it('uses the saved three-card roster in battle',()=>{
    render(<BattleView ownedIds={species.map(item=>item.id)} teamIds={['mudskipper','anemone','barnacle']} onBack={vi.fn()} onOpenAtlas={vi.fn()}/>);
    expect(screen.getAllByText('弹涂鱼').length).toBeGreaterThan(0);
    expect(screen.getAllByText('海葵').length).toBeGreaterThan(0);
    expect(screen.getAllByText('藤壶').length).toBeGreaterThan(0);
    expect(screen.queryByText('黑脸琵鹭')).not.toBeInTheDocument();
  });

  it('provides ten distinct difficulty stages with daily variants and scaling rewards',()=>{
    expect(battleLevels).toHaveLength(10);
    expect(new Set(battleLevels.map(level=>level.name)).size).toBe(10);
    expect(new Set(battleLevels.map(level=>level.enemies.map(enemy=>enemy.name).join('|'))).size).toBe(10);
    expect(battleLevels[9].reward).toBeGreaterThan(battleLevels[0].reward);
    const firstDay=getDailyBattleLevels('2026-07-17');
    const nextDay=getDailyBattleLevels('2026-07-18');
    expect(firstDay).toHaveLength(10);
    expect(firstDay[0].dayKey).toBe('2026-07-17');
    expect(new Set(firstDay.map(level=>level.dailyVariant)).size).toBeGreaterThan(1);
    expect(nextDay[0].dayKey).toBe('2026-07-18');
    expect(firstDay.map(level=>level.dailyReward)).not.toEqual(nextDay.map(level=>level.dailyReward));
  });

  it('locks later stages until the previous stage is cleared',()=>{
    render(<BattleLevelsView unlockedThrough={1} claimedLevelIds={[]} onBack={vi.fn()} onOpenLevel={vi.fn()}/>);
    expect(screen.getByRole('button',{name:'进入第1关 潮痕初探'})).not.toBeDisabled();
    expect(screen.getByRole('button',{name:'第2关已锁定'})).toBeDisabled();
    expect(screen.getByRole('button',{name:'第10关已锁定'})).toBeDisabled();
  });

  it('opens a location and starts a target capture',async()=>{
    const user=userEvent.setup();
    render(<App/>);
    await user.click(screen.getByRole('button',{name:'进入福田红树林'}));
    expect(screen.getByText('这里可能遇见它们')).toBeInTheDocument();
    await user.click(screen.getByRole('button',{name:/锁定黑脸琵鹭/}));
    expect(screen.getByRole('button',{name:'开始生态捕捉'})).toBeInTheDocument();
  });

  it('moves the map focus when choosing another wetland',async()=>{
    const user=userEvent.setup();
    render(<App/>);
    await user.click(screen.getAllByRole('button',{name:/定位到深圳湾公园/})[0]);
    expect(screen.getByRole('button',{name:'进入深圳湾公园'})).toBeInTheDocument();
  });

  it('offers a thirty-card atlas and claimable achievements',async()=>{
    const user=userEvent.setup();
    render(<App/>);
    await user.click(screen.getByRole('button',{name:'图鉴'}));
    expect(screen.getAllByTestId('collection-card')).toHaveLength(30);
    await user.click(screen.getByRole('button',{name:'成就'}));
    expect(screen.getAllByTestId('achievement-card')).toHaveLength(12);
    await user.click(screen.getByRole('button',{name:/领取.*初见湿地/}));
    expect(screen.getByText('1,380')).toBeInTheDocument();
  });

  it('uses a local atlas image when the remote species image fails',()=>{
    render(<CollectionView unlocked={['spoonbill']} score={0} claimed={[]} giftClaimed={false} onSelect={vi.fn()} onUnlockDemo={vi.fn()} onClaim={vi.fn()}/>);
    const image=screen.getAllByTestId('collection-card')[0].querySelector('img')!;
    fireEvent.error(image);
    expect(image.getAttribute('src')).toBe('/species/bird-1.jpg');
  });

  it('shows locked atlas names, info and matching species images',()=>{
    render(<CollectionView unlocked={[]} score={0} claimed={[]} giftClaimed={false} onSelect={vi.fn()} onUnlockDemo={vi.fn()} onClaim={vi.fn()}/>);
    const first=screen.getAllByTestId('collection-card')[0];
    expect(screen.getByText('黑脸琵鹭')).toBeInTheDocument();
    expect(screen.getByText('全球珍稀的“黑面舞者”')).toBeInTheDocument();
    expect(screen.queryByText('鸟类轮廓')).not.toBeInTheDocument();
    expect(first.querySelector('img')?.getAttribute('src')).toBe('/species/spoonbill.jpg');
  });

  it('uses only three visible rarity levels after data normalization',()=>{
    expect(new Set(species.map(item=>item.rarity))).toEqual(new Set(['常见','稀有','超稀有']));
    render(<CollectionView unlocked={[]} score={0} claimed={[]} giftClaimed={false} onSelect={vi.fn()} onUnlockDemo={vi.fn()} onClaim={vi.fn()}/>);
    expect([...screen.getByLabelText('稀有度筛选').querySelectorAll('option')].map(option=>option.textContent)).toEqual(['全部','常见','稀有','超稀有']);
  });

  it('still shows GPS tasks when location cannot be identified',async()=>{
    Object.defineProperty(navigator,'geolocation',{configurable:true,value:{getCurrentPosition:vi.fn((_:unknown,error:(reason?:unknown)=>void)=>error(new Error('blocked')))}});
    const {container}=render(<TasksView onOpen={vi.fn()}/>);
    await waitFor(()=>expect(screen.getAllByText('无法识别位置').length).toBeGreaterThan(0));
    expect(container.querySelectorAll('.task-card')).toHaveLength(6);
    expect(screen.getAllByText('位置未知')).toHaveLength(6);
  });

  it('recognizes every atlas species when it is the selected target',()=>{
    for(const target of species){
      const result=makeScanResult(target,`capture:${target.id}`);
      expect(result.item.id).toBe(target.id);
      expect(result.matched).toBe(true);
      expect(result.referenceImage).toBe(target.image);
    }
  });

  it('marks scan results as unmatched when they are not the locked target',()=>{
    const target=species.find(item=>item.id==='spoonbill')!;
    const detected=recognizeSpecies(target,'mismatch:other-bird');
    const result=makeScanResult(target,'mismatch:other-bird');
    expect(detected.id).not.toBe(target.id);
    expect(result.matched).toBe(false);
    expect(result.hint).toContain('未匹配到当前目标');
  });

  it('recognizes any atlas species instead of comparing everything to the selected target',()=>{
    const target=species.find(item=>item.id==='spoonbill')!;
    const matched=makeBaiduScanResult(target,[{name:'琵鹭',score:.96}]);
    const otherSpecies=makeBaiduScanResult(target,[{name:'白鹭',score:.97}]);
    const unknown=makeBaiduScanResult(target,[{name:'完全不在图鉴里的动物',score:.97}]);
    expect(matched.matched).toBe(true);
    expect(matched.confidence).toBe(96);
    expect(otherSpecies.matched).toBe(true);
    expect(otherSpecies.item.id).toBe('egret');
    expect(unknown.matched).toBe(false);
    expect(unknown.hint).toContain('图鉴物种');
  });

  it('maps Baidu aliases without collapsing results into the spoonbill',()=>{
    const fiddler=species.find(item=>item.id==='fiddler')!;
    const anemone=species.find(item=>item.id==='anemone')!;
    const crabResult=makeBaiduScanResult(fiddler,[{name:'沙蟹',score:.98}]);
    const anemoneResult=makeBaiduScanResult(anemone,[{name:'海葵',score:.97}]);
    expect(crabResult.matched).toBe(true);
    expect(crabResult.item.id).toBe('fiddler');
    expect(anemoneResult.matched).toBe(true);
    expect(anemoneResult.item.id).toBe('anemone');
  });

  it('keeps the selected atlas target when using the quick capture entry',async()=>{
    const user=userEvent.setup();
    render(<App/>);
    await user.click(screen.getByRole('button',{name:'进入福田红树林'}));
    await user.click(screen.getByRole('button',{name:/锁定白鹭/}));
    await user.click(screen.getByRole('button',{name:'快速拍摄'}));
    expect(screen.getByText('白鹭')).toBeInTheDocument();
  });

  it('uses species-specific local images for all atlas birds',()=>{
    const birdImages=species.filter(item=>item.type==='鸟类').map(item=>item.image);
    expect(birdImages).toEqual(['/species/spoonbill.jpg','/species/egret.jpg','/species/heron.jpg','/species/cormorant.jpg','/species/grey-heron.jpg','/species/avocet.jpg','/species/stilt.jpg','/species/gull.jpg','/species/kingfisher.jpg','/species/white-throat.jpg']);
  });

  it('keeps distinct local references for the five mudflat species',()=>{
    const mudflatIds=['fiddler','worm','snail','anemone','barnacle'];
    const images=mudflatIds.map(id=>species.find(item=>item.id===id)?.image);
    expect(images).toEqual(['/species/fiddler.jpg','/species/worm.jpg','/species/snail.jpg','/species/anemone.jpg','/species/barnacle.jpg']);
    expect(new Set(images).size).toBe(mudflatIds.length);
  });

  it('requests the real rear camera before capture',async()=>{
    const user=userEvent.setup();
    const getUserMedia=vi.fn().mockResolvedValue({getTracks:()=>[{stop:vi.fn()}]});
    Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia}});
    render(<App/>);
    await user.click(screen.getByRole('button',{name:'进入福田红树林'}));
    await user.click(screen.getByRole('button',{name:/锁定黑脸琵鹭/}));
    await user.click(screen.getByRole('button',{name:'开始生态捕捉'}));
    await user.click(screen.getByRole('button',{name:'启动真实相机'}));
    expect(getUserMedia).toHaveBeenCalledWith(expect.objectContaining({video:expect.objectContaining({facingMode:expect.anything()})}));
    expect(screen.getByRole('button',{name:'拍照识别'})).toBeInTheDocument();
    expect(screen.getByText('识别图鉴物种')).toBeInTheDocument();
    expect(screen.queryByText('正在寻找')).not.toBeInTheDocument();
    expect(screen.queryByText('黑脸琵鹭')).not.toBeInTheDocument();
  });

  it('exits capture immediately when camera permission is denied',async()=>{
    const user=userEvent.setup();
    Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia:vi.fn().mockRejectedValue(new DOMException('Denied','NotAllowedError'))}});
    render(<App/>);
    await user.click(screen.getByRole('button',{name:'进入福田红树林'}));
    await user.click(screen.getByRole('button',{name:/锁定黑脸琵鹭/}));
    await user.click(screen.getByRole('button',{name:'开始生态捕捉'}));
    await user.click(screen.getByRole('button',{name:'启动真实相机'}));
    await waitFor(()=>expect(screen.getByRole('button',{name:'开始生态捕捉'})).toBeInTheDocument());
    expect(screen.queryByText(/演示镜头|降级模式/)).not.toBeInTheDocument();
  });
});
