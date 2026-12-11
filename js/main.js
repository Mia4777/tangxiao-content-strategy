/* ============================================================
   TANG XIAO · 交互脚本  v2
   ============================================================ */
(function(){
  'use strict';

  /* ---------- 手稿彩蛋：英文电影台词，点击翻页 + 羽毛笔书写 ---------- */
  const QUOTES = [
    {t:"Humans had all the tools to heal their wounded planet, to save themselves. Instead, they chose greed and self-gratification over a healthy biosphere and their progeny's future.", s:"— THREE ROBOTS · LOVE, DEATH + ROBOTS"},
    {t:"I am the world in which I walked, and what I saw or heard or felt came not from the outside but from myself.", s:"— THE VELVET CAGE · LOVE, DEATH + ROBOTS"},
    {t:"In the end, his face became a mask of exhaustion and helplessness, trapped in that spiral vortex, and our own finite lives are surely trapped in that same one.", s:"— THE DROWNED GIANT · LOVE, DEATH + ROBOTS"},
    {t:"I am a monster. I'm the one they fear. I'm the one they pay to see.", s:"— SONNIE'S EDGE · LOVE, DEATH + ROBOTS"},
    {t:"So do you want to take a leap of faith?", s:"— INCEPTION"},
    {t:"What's the most resilient parasite? An idea. A single idea from the human mind can build cities. An idea can transform the world and rewrite all the rules.", s:"— INCEPTION"},
    {t:"What's happened, happened. It's an expression of faith in the mechanics of the world, it's not an excuse for doing nothing.", s:"— TENET"},
    {t:"You're a man who needs to control his fate. But you cannot control this. Give yourself to the storm. Give up control. And live.", s:"— LIFE OF PI"}
  ];
  const quoteCard = document.getElementById('quoteCard');
  if(quoteCard){
    const qText = document.getElementById('quoteText');
    const qSource = document.getElementById('quoteSource');
    const qCount = document.getElementById('quoteCount');
    let qi = 0, typing = null;
    function writeQuote(){
      const q = QUOTES[qi];
      qSource.textContent = q.s;
      qCount.textContent = String(qi+1).padStart(2,'0') + ' / ' + String(QUOTES.length).padStart(2,'0');
      qText.textContent = '';
      clearInterval(typing);
      let i = 0;
      const chars = q.t;
      typing = setInterval(()=>{
        qText.textContent = chars.slice(0, ++i);
        if(i >= chars.length) clearInterval(typing);
      }, 22);
    }
    function flipQuote(){ qi = (qi+1) % QUOTES.length; writeQuote(); }
    quoteCard.addEventListener('click', flipQuote);
    quoteCard.addEventListener('keydown', e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); flipQuote(); } });
    // 进入视口才开始书写
    const qIO = new IntersectionObserver((es)=>{
      es.forEach(e=>{ if(e.isIntersecting){ writeQuote(); qIO.disconnect(); } });
    },{threshold:.35});
    qIO.observe(quoteCard);
  }

  /* ---------- 顶部导航滚动态 ---------- */
  const topnav = document.getElementById('topnav');
  window.addEventListener('scroll', () => {
    topnav.classList.toggle('scrolled', window.scrollY > 40);
  }, {passive:true});

  /* ---------- Hero 打招呼：视频播到后段触发气泡 + 定位文案 ---------- */
  const heroVideo = document.querySelector('.hero-video');
  const helloBubble = document.getElementById('helloBubble');
  const heroRole = document.getElementById('heroRole');
  let greeted = false;
  function maybeGreet(){
    if(greeted || !heroVideo.duration) return;
    if(heroVideo.currentTime >= heroVideo.duration * 0.72){
      greeted = true;
      helloBubble.classList.add('show');
      heroRole.classList.add('show');
    }
  }
  if(heroVideo){
    heroVideo.addEventListener('timeupdate', maybeGreet);
    setTimeout(()=>{ if(!greeted){ greeted=true; helloBubble.classList.add('show'); heroRole.classList.add('show'); } }, 2200);
  }

  /* ---------- 花卉抽信 · 三阶段滚动叙事（拉长 IP 形象停留） ----------
     阶段 A（p 0~0.06）：完整信封 + 花卉
     阶段 B（p 0.06~0.14）：拆封仪式（封蜡碎裂、信笺抽出、翻盖）
     阶段 C（p >=0.16）：信笺内容 sticky 长停留，IP 形象同屏可见
     总高 320vh，阶段 C 占约 84% 的滚动距离，避免一划而过。
  */
  const story = document.getElementById('story');
  const flowers = document.getElementById('flowers');
  if(story){
    let opened = false;
    const onScroll = () => {
      const r = story.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / total));
      // 花卉在 0.02 ~ 0.16 褪色（配合拆封）
      const fade = Math.min(1, Math.max(0, (p - 0.02) / 0.14));
      flowers.style.opacity = String(1 - fade);
      flowers.style.filter = `grayscale(${fade}) blur(${fade*8}px)`;
      flowers.style.transform = `scale(${1 + fade*0.12})`;
      // 拆封仪式：0.05 起
      story.classList.toggle('opening', p > 0.05);
      // 信笺内容在 0.16 之后出现，并长时间停留
      story.classList.toggle('revealed', p > 0.10);
      if(p > 0.10) opened = true;
      // 快到底部（0.97）时才让信封场景彻底淡出，避免过早消失
      story.classList.toggle('opened', p > 0.97);
    };
    window.addEventListener('scroll', onScroll, {passive:true});
    onScroll();
  }


  /* ---------- 贯穿线索：随滚动飘动的信 ---------- */
  const flyingLetter = document.getElementById('flyingLetter');
  if(flyingLetter && window.matchMedia('(min-width: 900px)').matches){
    let ticking = false;
    function moveLetter(){
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      // 沿视口横向蜿蜒，纵向正弦浮动，模拟参考视频飞鸟的跨屏轨迹
      // 贴视口左右边缘游走，避开屏幕中央的标题与正文
      const edge = Math.sin(p * Math.PI * 3) > 0 ? 5 : 87;
      const x = edge + Math.sin(p * Math.PI * 9) * 4;
      const y = 10 + Math.sin(p * Math.PI * 4 + 1.2) * 3;            // 导航栏下方，边缘游走不压正文
      const r = Math.sin(p * Math.PI * 6) * 16;                      // 轻微摇摆
      flyingLetter.style.transform =
        `translate3d(calc(${x}vw - 24px), calc(${y}vh - 17px), 0) rotate(${r}deg)`;
      // 首屏与末屏淡出，中段显示，避免遮挡首尾重点内容
      flyingLetter.style.opacity = p > .04 && p < .94 ? '.62' : '0';
      ticking = false;
    }
    window.addEventListener('scroll', () => {
      if(!ticking){ ticking = true; requestAnimationFrame(moveLetter); }
    }, {passive:true});
    moveLetter();
  }

  /* ---------- 通用进场动画 ---------- */
  const revealEls = document.querySelectorAll('.section-head, .intern-card, .pillar, .job-card, .weapon, .about-copy, .about-quote, .blindbox, .contact');
  revealEls.forEach(el=>el.classList.add('reveal'));
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  },{threshold:.12});
  revealEls.forEach(el=>io.observe(el));

  /* 兜底：观察者在部分环境不回调时，滚动进入视口即补 in，避免整段留白 */
  function revealCheck(){
    revealEls.forEach(el=>{
      const r=el.getBoundingClientRect();
      if(r.top < window.innerHeight*0.9 && r.bottom > 0) el.classList.add('in');
    });
  }
  window.addEventListener('scroll', revealCheck, {passive:true});
  window.addEventListener('load', revealCheck);
  setTimeout(revealCheck, 400);

  /* ---------- 终局小字：逐字浮现打字机 ---------- */
  const finaleSub = document.querySelector('.finale-sub');
  if (finaleSub) {
    const fullText = finaleSub.textContent.trim();
    finaleSub.textContent = '';
    const caret = document.createElement('span');
    caret.className = 'caret';
    finaleSub.appendChild(caret);
    let started = false;
    function typeStart(){
      if (started) return;
      started = true;
      let i = 0;
      const timer = setInterval(()=>{
        caret.insertAdjacentText('beforebegin', fullText[i]);
        i++;
        if (i >= fullText.length) {
          clearInterval(timer);
          setTimeout(()=>caret.remove(), 1400);
        }
      }, 58);
    }
    const tIO = new IntersectionObserver((entries)=>{
      entries.forEach(e=>{ if (e.isIntersecting) { typeStart(); tIO.disconnect(); } });
    }, {threshold:.5});
    tIO.observe(finaleSub);
    setTimeout(typeStart, 3500);
  }

  /* ---------- 播客播放器：生成波形 + 播放/暂停切换 ---------- */
  document.querySelectorAll('[data-podcast]').forEach(player=>{
    const wave = player.querySelector('.pod-wave');
    if(wave){
      const bars = 22;
      for(let i=0;i<bars;i++){
        const bar = document.createElement('i');
        bar.style.animationDelay = (i%7)*0.07 + 's';
        bar.style.animationDuration = (0.7 + (i%5)*0.12) + 's';
        wave.appendChild(bar);
      }
    }
    const playBtn = player.querySelector('.pod-play');
    const timeEl = player.querySelector('.pod-time');
    let playing = false, tick = null, sec = 42;
    const TOTAL = 6*60+45;
    function fmt(s){ return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'); }
    playBtn.addEventListener('click', ()=>{
      playing = !playing;
      player.classList.toggle('playing', playing);
      playBtn.textContent = playing ? '❚❚' : '▶';
      if(playing){
        tick = setInterval(()=>{
          sec++; if(sec>=TOTAL) sec=0;
          timeEl.textContent = fmt(sec)+' / 06:45';
        }, 1000);
      }else{
        clearInterval(tick);
      }
    });
  });

  /* ---------- 卡片悬停：切换看球女孩视频的帧（喜剧/爆发反差） ---------- */
  const fb = document.getElementById('footballVideo');
  const faceMap = {busy:0.12, jump:0.5, cheer:0.88};
  document.querySelectorAll('.job-card').forEach(card=>{
    card.addEventListener('mouseenter', ()=>{
      if(!fb || !fb.duration) return;
      const key = card.dataset.face || 'busy';
      fb.currentTime = fb.duration * (faceMap[key] ?? 0.12);
    });
  });

  /* ---------- 五 IP 人设档案 ---------- */
  const CHARACTERS = {
    work:{name:'工作女孩', title:'永不掉线的底牌', color:'#5f9fc4',
      tags:['铁血兜底','高智冷静','情绪稳定','靠谱到让人安心'],
      slogan:'“别人还在开会，我已经把结果放在你桌上了。”', items:'信物：工牌 · 耳机 · 冷咖啡杯 · 数据微光',
      greeting:'早。需求我看完了，排期和风险点都列好了，直接对结论。',
      wechat:'想接着聊项目、或者看看作品集，加个微信吧，13921416140，备注来意就行。',
      chat:[
        {t:'09:12', text:'早，刚把昨天的灰度数据跑完。核心指标比对照组高 8 个点，置信区间也稳了 ✓'},
        {t:'09:18', text:'不是运气，样本量够。复盘和 SOP 我都整理好了，踩过的坑也标出来了。'},
        {t:'09:25', text:'说真的，这种事我习惯先做再说。你现在手上那个项目，卡在哪一步了？'},
        {t:'09:31', text:'想接着聊项目、或者看看作品集，加个微信吧，13921416140，备注来意就行。'}
      ],
      replies:[
        {kw:['你好','hi','hello','在吗','在','在的'],say:'在。把要办的事说清楚，优先级标一下，我这边能兜住。'},
        {kw:['靠谱','能力','厉害','经验','优秀'],say:'能不能靠得住，看交付就知道了。我习惯提前把数据跑齐，不靠嘴。'},
        {kw:['作品','项目','案例','经历','简历','复盘'],say:'拉美 Grocery 的大促和用户增长我都做过，方法论在作品集里。你看完我们再对细节。'},
        {kw:['忙','累','压力','加班','疲惫'],say:'节奏紧我能消化。先把优先级排出来，别在不重要的事上耗。真撑不住就直接说。'},
        {kw:['合作','约稿','岗位','机会','应聘','招聘'],say:'可以谈。先对齐目标和预期，我评估完给你明确答复，不拖。'}
      ],
      fallback:'嗯，我记下了。你说得再具体一点，我才能给出能落地的方案。'},
    drama:{name:'看剧女孩', title:'穿梭世界线的造梦家', color:'#b0506a',
      tags:['脑洞拉满','重度宅女','同人织梦者','表面安静脑子在跑剧情'],
      slogan:'“你以为我在发呆？我刚在第三个世界线过完一生。”', items:'信物：海报墙 · 平板 · 耳机 · 世界线光轨',
      greeting:'嘘——我刚从一条快穿线回来 (´,,•ω•,,)♡ 你是来找我聊剧情的吗？',
      wechat:'想互相投喂新剧新文，加微信 13921416140，备注你在磕的 CP 就行～',
      chat:[
        {t:'23:14', text:'嘘——这条快穿线我刚追到第三个世界，脑子还没缓过来 ✨'},
        {t:'23:22', text:'反派那条线埋得太深了！我已经回头二刷找伏笔，你敢信 (,,º﹏º,,)'},
        {t:'23:31', text:'剧荒的话来我这儿，海报墙一整面，重口悬疑和 BE 美学都给你留着 🎬'},
        {t:'23:38', text:'想互相投喂新剧新文，加微信 13921416140，备注你在磕的 CP 就行～'}
      ],
      replies:[
        {kw:['你好','hi','hello','在吗','在'],say:'在的在的！本世界线在线，另外三条线我也同时挂着 (๑•̀ㅂ•́)و✧'},
        {kw:['美恐','恐怖故事','ahs','剧','美剧','剧集'],say:'AHS 我刷过好几轮！哪一季？从人设到结局我都能跟你拆，别剧透我～'},
        {kw:['同人','哨向','向导','哨兵','快穿','小说','文','cp','配对'],say:'哨向和快穿我都磕！设定、配对、桥段随便聊，脑洞管够，缺梗我来补 ✨'},
        {kw:['推荐','好看','看什么','剧荒','片单'],say:'我按口味给你推，重口悬疑、氛围感、BE 美学都有。你先说雷点哈～'},
        {kw:['无聊','空虚','寂寞','没剧看','宅'],say:'剧荒是吧？来我这儿躺会儿，平板里存了一整面海报墙 (´∀｀)♡'}
      ],
      fallback:'这个设定有点意思！展开讲讲，我已经在脑子里开始排剧情了 (๑>ᴗ<๑)'},
    football:{name:'看球女孩', title:'赛场最亮的小太阳', color:'#e0a92a',
      tags:['元气修勾','热情外放','仗义护短','气氛担当'],
      slogan:'“赢了陪你狂到天亮，输了我先替你把对面骂完。”', items:'信物：球衣围巾 · 口哨 · 彩条 · 助威横幅',
      greeting:'嘿！来啦～今天支持哪队，跟我一起喊就对啦 ⚽🔥',
      wechat:'下次看球喊上你，加我微信 13921416140，随时约热闹～',
      chat:[
        {t:'19:40', text:'快快快！这场马上开球，我围巾都甩起来了 ⚽🔥'},
        {t:'19:58', text:'进球了进球了！！看到没看到没，我就说今天状态在线！！！🎉'},
        {t:'21:05', text:'赢啦！！散场散场，今晚必须去吃顿好的庆祝一下 😆'},
        {t:'21:10', text:'下次看球喊上你，加我微信 13921416140，随时约热闹～'}
      ],
      replies:[
        {kw:['你好','hi','hello','在吗','在'],say:'在呢在呢！尽管说，我耳朵竖得高高的 🐶'},
        {kw:['球队','比赛','赢','输','球','比分','足球','赛场'],say:'赢了一起狂，输了我陪你骂完再练，绝不丢下你！这场我站主队 ⚽'},
        {kw:['球员','球星','梅西','内马尔','c罗','球星'],say:'这位我熟！球场名场面我能给你唠一下午，实力和脾气我都门儿清 😎'},
        {kw:['无聊','心情不好','emo','不开心','难过','郁闷'],say:'别 emo 啦！走，陪我看场球，喊两声，心情立马就回来 🔥'},
        {kw:['热闹','玩','聚会','约','出门'],say:'组队算我一个！我这种气氛担当，去哪都不会冷场哈哈 🎉'}
      ],
      fallback:'哈哈这个我喜欢！再多说点，我想听～ 😆'},
    tarot:{name:'玄学女孩', title:'星夜里的读心人', color:'#7a5fb0',
      tags:['神秘直觉','想象力充沛','慢热内敛','灵性感知'],
      slogan:'“你没说出口的那句话，星星已经先告诉我了。”', items:'信物：星月斗篷 · 水晶球 · 烛火 · 星屑符文',
      greeting:'……你来了。桌上的水晶刚好亮了一下，像是等你很久了 ✨',
      wechat:'想常来聊聊，微信 13921416140，我安静地通过，备注你想问的事就好。',
      chat:[
        {t:'22:03', text:'今晚星象很安静，我把水晶擦了一遍，等你开口 🌙'},
        {t:'22:11', text:'你犹豫的那件事，牌面已经给了倾向——你其实早有答案了。'},
        {t:'22:19', text:'别急着做决定，再留一个晚上。星屑会替你照路的 ✨'},
        {t:'22:26', text:'想常来聊聊，微信 13921416140，我安静地通过，备注你想问的事就好。'}
      ],
      replies:[
        {kw:['你好','hi','hello','在吗','在'],say:'嗯，我在。不急，慢慢说，直觉会替你接住 🌙'},
        {kw:['占卜','运势','准','灵','塔罗','水晶','星座','算命'],say:'星象只是参考，真正的答案其实你心里已经有了。我只是帮你把它照出来 ✨'},
        {kw:['怕','不安','迷茫','焦虑','压力','慌','难过'],say:'把呼吸放慢……暗夜再深，也有星屑替你留着光。我陪着你。'},
        {kw:['想象','故事','梦','奇幻','魔法','灵异'],say:'有些看不见的东西，未必不存在。梦里去过的地方，都是真的 🔮'},
        {kw:['性格','慢热','神秘','内向'],say:'我习惯先观察再开口。熟悉之后，我会把藏着的话慢慢讲给你听……'}
      ],
      fallback:'……这个念头，值得再想一想。我陪着你 ✨'},
    skater:{name:'滑板少女', title:'板上自由的野丫头', color:'#e8735a',
      tags:['美高 Tom Boy','推理悬疑控','极限运动迷','自来熟气氛王'],
      slogan:'“翻板落地从不犹豫，交朋友也是。”', items:'信物：滑板 · 墨镜 · 游戏手柄 · 推理小说 · 极限运动票根',
      greeting:'嘿，看我翻板够帅吧？😎 上板——朋友局、推理局、蹦极局，缺谁都不能缺你 🛹',
      wechat:'想凑队随时喊我，微信 13921416140，备注你想玩哪一局。',
      chat:[
        {t:'16:20', text:'刚在板场练了个翻板，差点摔，还好稳稳落住了 🛹'},
        {t:'16:35', text:'周末组队：下午滑板，晚上开黑，馆子我挑，说走就走！'},
        {t:'16:48', text:'推理新番我也攒了一部，回来一起复盘，凶手我已经猜了一半 😏'},
        {t:'16:55', text:'想凑队随时喊我，微信 13921416140，备注你想玩哪一局。'}
      ],
      replies:[
        {kw:['你好','hi','hello','在吗','在'],say:'在呢！刚从板场练完一个翻板，说说今天想聊点啥 😎'},
        {kw:['滑板','运动','蹦极','跳伞','极限','刺激','登山','攀岩'],say:'胆子大一点！蹦极跳伞我都排过，害怕就抓我袖子，跳完请你喝冰的 🛹'},
        {kw:['推理','悬疑','恐怖','小说','侦探','案件','书','剧'],say:'本格推理我超爱，睡前不看一集悬疑睡不着。来，交换书单和片单 🔍'},
        {kw:['游戏','开黑','聚餐','朋友','聚会','玩','联机'],say:'组队算我一个！打游戏、约饭、轧街，我这种自来熟，局上永远不冷场 🎮'},
        {kw:['tom boy','性格','酷','帅','穿搭','随性'],say:'我不爱端着，舒服自在最要紧。酷是态度，不是摆出来的 😎'}
      ],
      fallback:'哈哈行，这个话题接得住，再展开点我听听 🛹'}
  };

  /* ---------- 终局：横向滚动抽卡（滚轮 / 拖拽 / 点点 / 按钮） ---------- */
  const carousel = document.getElementById('blindboxCarousel');
  if(carousel){
    const cards = Array.from(carousel.querySelectorAll('.blindbox'));
    const dotsBox = document.getElementById('carDots');
    const n = cards.length;
    let active = 0, dragging=false, startX=0, startScroll=0, moved=false;

    cards.forEach((_,i)=>{
      const d=document.createElement('i');
      if(i===0) d.classList.add('active');
      d.addEventListener('click', ()=>goTo(i));
      dotsBox.appendChild(d);
    });
    const dots=Array.from(dotsBox.children);

    function markActive(i){
      active=i;
      cards.forEach((c,j)=>c.classList.toggle('front', j===i));
      dots.forEach((d,j)=>d.classList.toggle('active', j===i));
    }
    function centerOf(card){ return card.offsetLeft - (carousel.clientWidth - card.offsetWidth)/2; }
    function goTo(i, smooth=true){
      i=Math.max(0, Math.min(n-1, i));
      carousel.scrollTo({left:centerOf(cards[i]), behavior:smooth?'smooth':'auto'});
      markActive(i);
    }
    function nearest(){
      const mid=carousel.scrollLeft + carousel.clientWidth/2;
      let best=0, bd=Infinity;
      cards.forEach((c,j)=>{ const d=Math.abs(c.offsetLeft + c.offsetWidth/2 - mid); if(d<bd){bd=d;best=j;} });
      return best;
    }
    let syncTimer;
    carousel.addEventListener('scroll', ()=>{
      clearTimeout(syncTimer);
      syncTimer=setTimeout(()=>markActive(nearest()), 90);
    });
    document.getElementById('carPrev').addEventListener('click', ()=>goTo(active-1));
    document.getElementById('carNext').addEventListener('click', ()=>goTo(active+1));

    carousel.addEventListener('pointerdown', e=>{
      if(e.pointerType==='touch') return;
      dragging=true; moved=false; startX=e.clientX; startScroll=carousel.scrollLeft;
    });
    window.addEventListener('pointermove', e=>{
      if(!dragging) return;
      const dx=e.clientX-startX;
      if(Math.abs(dx)>5) moved=true;
      carousel.scrollLeft=startScroll-dx;
    });
    window.addEventListener('pointerup', ()=>{
      if(!dragging) return;
      dragging=false;
      goTo(moved ? nearest() : active);
    });

    cards.forEach((card,i)=>{
      card.addEventListener('click', e=>{
        if(moved){ e.stopPropagation(); e.preventDefault(); moved=false; return; }
        if(i!==active){ e.stopPropagation(); e.preventDefault(); goTo(i); }
      }, true);
    });

    requestAnimationFrame(()=>goTo(0,false));
    window.addEventListener('resize', ()=>goTo(active,false));
  }

  /* ---------- 盲盒手办墙：悬停属性气泡 + 星芒 + 点击抽卡 ---------- */
  const tip = document.getElementById('bbTip');
  document.querySelectorAll('.blindbox').forEach(box=>{
    box.addEventListener('mouseenter', (e)=>{
      tip.textContent = box.dataset.tip || '';
      tip.classList.add('show');
      spawnSparks(e.currentTarget);
    });
    box.addEventListener('mouseleave', ()=>tip.classList.remove('show'));
    box.addEventListener('click', (e)=>openDraw(box, e));
  });

  function spawnSparks(target){
    const r = target.getBoundingClientRect();
    const cx = r.left + r.width/2, cy = r.top + r.height/2;
    for(let i=0;i<10;i++){
      const s = document.createElement('span');
      s.className = 'card-spark';
      s.style.left = (cx + (Math.random()-.5)*r.width) + 'px';
      s.style.top  = (cy + (Math.random()-.5)*r.height) + 'px';
      const a = Math.random()*Math.PI*2, d = 40 + Math.random()*90;
      s.style.setProperty('--dx', Math.cos(a)*d + 'px');
      s.style.setProperty('--dy', (Math.sin(a)*d - 40) + 'px');
      s.style.animationDelay = (Math.random()*.12) + 's';
      document.body.appendChild(s);
      setTimeout(()=>s.remove(), 1100);
    }
  }

    /* 抽卡开卡浮层：翻面档案 + 角色聊天 */
  const drawOverlay = document.getElementById('drawOverlay');
  const drawCard = document.getElementById('drawCard');
  const drawVideo = document.getElementById('drawVideo');
  const drawImg = document.getElementById('drawImg');
  const drawTitle = document.getElementById('drawTitle');
  const drawDesc = document.getElementById('drawDesc');
  const dbTitle = document.getElementById('dbTitle');
  const dbChips = document.getElementById('dbChips');
  const dbSlogan = document.getElementById('dbSlogan');
  const dbItems = document.getElementById('dbItems');
  const chatPanel = document.getElementById('chatPanel');
  const chatBody = document.getElementById('chatBody');
  const chatWho = document.getElementById('chatWho');
  const chatStatus = document.getElementById('chatStatus');
  const chatDot = document.getElementById('chatDot');
  const chatInput = document.getElementById('chatInput');
  const chatWechat = document.getElementById('chatWechat');
  let activeChar = null;
  let chatTimers = [];

  function fillProfile(box){
    const d = CHARACTERS[box.dataset.char] || CHARACTERS.work;
    activeChar = d;
    const vsrc = box.querySelector('video source')?.getAttribute('src') || '';
    const img = box.querySelector('img');
    drawTitle.textContent = d.name;
    drawDesc.textContent = box.dataset.tip || '';
    if(vsrc){
      drawVideo.style.display=''; drawVideo.src = vsrc; drawVideo.play().catch(()=>{});
      drawImg.style.display='none';
    }else if(img){
      drawImg.src = img.src; drawImg.style.display=''; drawVideo.style.display='none';
    }
    dbTitle.textContent = d.title;
    dbChips.innerHTML = d.tags.map(t=>`<span>${t}</span>`).join('');
    dbSlogan.textContent = d.slogan;
    dbItems.textContent = d.items;
    drawCard.style.setProperty('--cc', d.color);
    chatPanel.style.setProperty('--cc', d.color);
    chatWho.textContent = d.name;
    chatStatus.textContent = d.title + ' · 在线';
    chatDot.style.background = d.color;
    chatDot.textContent = d.name.charAt(0);
  }
  function openDraw(box){
    fillProfile(box);
    drawCard.classList.remove('flipped');
    drawCard.style.display = '';
    chatPanel.hidden = true;
    drawOverlay.classList.add('open');
    drawOverlay.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
    const beam = drawOverlay.querySelector('.draw-beam');
    const ring = drawOverlay.querySelector('.draw-ring');
    [beam, ring].forEach(el=>{ el.style.animation='none'; void el.offsetWidth; el.style.animation=''; });
  }
  function closeDraw(){
    drawOverlay.classList.remove('open');
    drawOverlay.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
    drawVideo.pause();
    drawCard.classList.remove('flipped');
    chatPanel.hidden = true;
    chatBody.innerHTML = '';
    chatWechat.hidden = true;
    chatTimers.forEach(clearTimeout); chatTimers = [];
  }
  document.getElementById('drawClose').addEventListener('click', closeDraw);
  drawOverlay.querySelector('.draw-beam').addEventListener('click', closeDraw);
  drawOverlay.addEventListener('click', (e)=>{ if(e.target === drawOverlay) closeDraw(); });
  document.addEventListener('keydown', e=>{
    if(e.key === 'Escape' && drawOverlay.classList.contains('open')) closeDraw();
  });

  /* 翻面：正面 <-> 人设档案 */
  document.getElementById('flipToProfile').addEventListener('click', ()=>drawCard.classList.add('flipped'));
  document.getElementById('flipBack').addEventListener('click', ()=>drawCard.classList.remove('flipped'));

  /* 角色聊天：单向时间戳剧情推送，最后一条落点加微信 */
  function addBubble(type,text,time){
    const b=document.createElement('div');
    b.className='bubble '+type;
    if(time){
      const tm=document.createElement('span');
      tm.className='bubble-time';
      tm.textContent=time;
      b.appendChild(tm);
    }
    const tb=document.createElement('span');
    tb.className='bubble-text';
    tb.textContent=text;
    b.appendChild(tb);
    chatBody.appendChild(b);
    chatBody.scrollTop=chatBody.scrollHeight;
  }
  function openChat(){
    drawCard.style.display='none';
    chatPanel.hidden=false;
    chatBody.innerHTML='';
    chatWechat.hidden=true;
    chatTimers.forEach(clearTimeout); chatTimers=[];
    const seq=activeChar.chat||[];
    seq.forEach((m,i)=>{
      const t=setTimeout(()=>addBubble('ai',m.text,m.t), 600 + i*800);
      chatTimers.push(t);
    });
  }
  function reply(text){
    const t=text.toLowerCase();
    const hit=activeChar.replies.find(r=>r.kw.some(k=>t.includes(k.toLowerCase())));
    const say=hit?hit.say:activeChar.fallback;
    setTimeout(()=>addBubble('ai',say),450);
  }
  document.getElementById('dbChatBtn').addEventListener('click', openChat);
  document.getElementById('chatClose').addEventListener('click', closeDraw);
  function sendChat(){
    const v=chatInput.value.trim();
    if(!v) return;
    addBubble('me', v);
    chatInput.value='';
    reply(v);
  }
  document.getElementById('chatSend').addEventListener('click', sendChat);
  chatInput.addEventListener('keydown', e=>{ if(e.key==='Enter') sendChat(); });

  /* ---------- 首屏鼠标视差：工牌轻微跟随 ---------- */
  const idBadge = document.getElementById('idBadge');
  const heroFig = document.querySelector('.hero-figure');
  if(idBadge && window.matchMedia('(pointer:fine)').matches){
    let raf = null, dropDone = false;
    // 等掉落动画（1.7s + .35s 延迟）结束后再启用视差，避免覆盖掉落轨迹
    setTimeout(()=>{ dropDone = true; }, 2200);
    window.addEventListener('mousemove', (e)=>{
      if(!dropDone || raf) return;
      raf = requestAnimationFrame(()=>{
        const x = (e.clientX/window.innerWidth  - .5);
        const y = (e.clientY/window.innerHeight - .5);
        idBadge.style.transform = `translate(${x*14}px, ${y*10}px) rotate(-7deg)`;
        if(heroFig) heroFig.style.transform = `translateX(-50%) rotate(-1.5deg) translate(${x*-10}px, ${y*-7}px)`;
        raf = null;
      });
    }, {passive:true});
  }

  /* ---------- 作品阅读浮窗 ---------- */
  const modal = document.getElementById('storyModal');
  const modalBody = document.getElementById('modalBody');
  const switchBtns = modal.querySelectorAll('.modal-switch button');
  let currentStory = 'bus';

  function renderStory(key){
    currentStory = key;
    const s = window.STORIES[key];
    if(!s) return;
    switchBtns.forEach(b=>b.classList.toggle('active', b.dataset.goto === key));
    modalBody.innerHTML =
      '<h2>'+s.title+'</h2><div class="byline">written by '+s.author+'</div>' +
      s.lines.map(line=>{
        const isDialogue = /^["“‘]/.test(line.trim());
        return '<p class="'+(isDialogue?'dialogue':'')+'">'+line.replace(/</g,'&lt;')+'</p>';
      }).join('');
    modalBody.scrollTop = 0;
  }
  function openModal(key){
    renderStory(key);
    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
  }
  function closeModal(){
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
  }
  document.querySelectorAll('.story-open').forEach(btn=>{
    btn.addEventListener('click', ()=>openModal(btn.dataset.story));
  });
  switchBtns.forEach(b=>b.addEventListener('click', ()=>renderStory(b.dataset.goto)));
  modal.querySelectorAll('[data-close]').forEach(el=>el.addEventListener('click', closeModal));
  document.addEventListener('keydown', e=>{
    if(e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  /* ---------- 复制邮箱 + 纸飞机动画 ---------- */
  const EMAIL = '719421928@qq.com';
  function copyEmail(){
    if(navigator.clipboard && window.isSecureContext){
      navigator.clipboard.writeText(EMAIL).catch(()=>fallbackCopy());
    }else{ fallbackCopy(); }
  }
  function fallbackCopy(){
    const ta = document.createElement('textarea');
    ta.value = EMAIL; ta.style.position='fixed'; ta.style.opacity='0';
    document.body.appendChild(ta); ta.select();
    try{ document.execCommand('copy'); }catch(e){}
    document.body.removeChild(ta);
  }
  function showToast(){
    const t = document.getElementById('toast');
    t.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(()=>t.classList.remove('show'), 2200);
  }
  document.getElementById('catchBtn').addEventListener('click', ()=>{
    copyEmail(); showToast();
    document.getElementById('finale').scrollIntoView({behavior:'smooth'});
  });
  const planeBtn = document.getElementById('planeBtn');
  planeBtn.addEventListener('click', ()=>{
    copyEmail(); showToast();
    planeBtn.classList.remove('fly');
    void planeBtn.offsetWidth;
    planeBtn.classList.add('fly');
    setTimeout(()=>planeBtn.classList.remove('fly'), 1100);
  });

  /* ---------- 所有视频：确保自动播放（浏览器策略兜底） ---------- */
  document.querySelectorAll('video[autoplay]').forEach(v=>{
    v.play().catch(()=>{ /* 用户可点击播放 */ });
  });
})();
