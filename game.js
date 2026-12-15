// Optional Google Apps Script /exec URL. Logging is disabled by default.
const CONFIG={endpoint:'https://script.google.com/macros/s/AKfycbxqplbNnis0PmzNa2YXGbF72CmZV8orJ1AA5k-exsKTePQxUv_5JzuuxgBMvY7I-QQF/exec',enableLogging:true};
const Q=[
['神秘的来信','💌 🗝️','某天早晨，你收到了一封神秘的来信。\n信封里没有文字，只有一把金色的钥匙。\n你希望它能打开什么？','一扇通往未知世界的门','一间看起来很温馨的小屋'],
['意外的旅伴','🐺 🐱','不远处，有一座亮着暖黄色灯光的小镇。\n\n你遇到了两只可爱的小动物，愿意为你带路。\n\n你想跟着谁走？','一只蹦蹦跳跳的狗狗','一只慢悠悠的小猫'],
['魔法商店','🔮 📖','店主笑着告诉你，\n每一位来到这里的少女，\n都可以带走一件魔法礼物。\n\n你会选择哪一件呢？','一颗可以保存美好瞬间的水晶球','一本可以把想象变成现实的魔法书'],
['消失的时间','🌲 🕰️','原来，这是小镇送给你的另一份礼物：\n一个不会被任何人打扰的小时。\n\n在这段只属于你的时间里，\n你想做些什么呢？','去做一件平时不太敢尝试的事','悠闲地享受这段无人打扰的时光'],
['冬日的香气','🥖 🍲','天色渐渐暗了。\n街道两旁的小店亮起了灯，\n空气中飘来了阵阵食物的香气。\n\n走了一天的你，也有些饿了。\n哪一种香气让你更想停下脚步？','烤面包、蒜香和迷迭香的香气','热腾腾的汤、米饭和香料的香气'],
['最后的礼物','🌟 ❄️','走出小店时，\n小镇已经亮起了星星点点的灯光。\n\n在冒险即将结束的时候，\n你收到了一份来自冬天的礼物。\n\n它可以陪伴你度过以后的每一个冬天。\n\n你希望它是什么呢？','一颗永远不会熄灭的小星星','一片永远不会融化的雪花']];
// Each chapter reacts to the immediately preceding answer, then rejoins the story.
const BRANCHES=[
  null,
  [
  '就在这时，一扇神秘的门突然出现在你面前。\n\n你用金色的钥匙打开了门。\n门的另一边，竟然是一片白茫茫的雪地。',
  '就在这时，一间温馨的小屋突然出现在你面前。\n\n你用金色的钥匙打开了小屋的门。\n没想到，门后等待你的不是温暖的壁炉，而是一片白茫茫的雪地。'
],
  ['狗狗兴奋地在雪地里奔跑，带着你穿过小镇的街道，最后在一家魔法商店前停了下来。','小猫慢悠悠地走着，时不时回头看看你有没有跟上，最后带你来到了一家魔法商店。'],
  ['你捧着水晶球走出商店。\n忽然，水晶球发出柔和的光芒，\n小镇里的时钟也停止了转动。','你迫不及待地翻开了魔法书。\n第一页写着让时间暂停的咒语。\n你轻轻念出咒语，小镇里的时钟竟然真的停了下来。'],
  ['你终于尝试了一件平时不太敢做的事。\n原来，勇敢一点也没有想象中那么难。\n\n就在这时，小镇的钟声再次响起。','你找了一个安静的角落，\n看着窗外的雪花，什么也不用想。\n好像已经很久没有这么悠闲过了。\n\n不知不觉，小镇的钟声再次响起。'],
  ['你循着烤面包的香气走进了一家小餐馆。\n美味的晚餐让这个冬夜变得格外温暖。','你循着香气走进了一家温馨的小店。\n一顿热腾腾的晚餐，\n让你暂时忘记了冬天的寒冷。']
];
function chapterStory(index, choices){
  return index===0?Q[index][2]:BRANCHES[index][choices[index-1]]+'\n\n'+Q[index][2];
}
const R=[['THE ADVENTURER','冬日探险家','🐺 ⛸️','你对世界充满好奇，\n喜欢那些不期而遇的小惊喜。\n比起一成不变的日常，\n你更愿意尝试一些新鲜有趣的事情。','开启一场冬日冰上冒险，'],['THE DREAMER','冬日寻梦者','🐱 🎄','你拥有一双善于发现美好的眼睛。\n一盏温暖的灯，一件可爱的小物，\n都能让平凡的一天变得特别。\n你喜欢慢下来的时光，\n也懂得享受生活中简单的小幸福。','寻找藏在小镇里的圣诞宝藏，'],['THE CREATOR','冬日造梦者','🧸 🕯️','你有着天马行空的想象力，\n喜欢亲手创造一些特别的东西。\n在你的世界里，\n平凡的事物也可以拥有独特的意义。\n比起现成的礼物，\n你更珍惜亲手创造的美好回忆。','亲手制作一份独一无二的冬日纪念品，']];

let step=0, answers=[], invitationTimer=null;
const game=document.getElementById('game');
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
const chapterArts=['letter','animals','magic','clock','food','gift'];
const resultArts=['husky','cat','bear'];
const artDescriptions={
  town:'雪中的圣诞小镇', letter:'信封与金色钥匙', animals:'戴红围巾的哈士奇和白色布偶猫',
  magic:'发光的水晶球和魔法书', clock:'雪中的小镇钟楼', food:'烤面包、热汤和米饭',
  gift:'礼物盒上方发光的星星与雪花', husky:'在冰上滑行的哈士奇',
  cat:'在圣诞小店里寻找宝藏的白色布偶猫', bear:'制作香氛蜡烛的小棕熊',
  invite:'带爱心蜡封的圣诞邀请函', ending:'哈士奇和白色布偶猫一起看圣诞树'
};
function result(){
  let a=(answers[0]===0?2:0)+(answers[1]===0?2:0)+(answers[3]===0?1:0),
      d=(answers[0]===1?2:0)+(answers[1]===1?2:0)+(answers[2]===0?1:0)+(answers[3]===1?1:0),
      c=(answers[2]===1?3:0)+(answers[3]===0?1:0);
  return c>=a&&c>=d?2:a>=d?0:1;
}
function art(name){
  return `<div class="art"><img src="assets/${name}.webp" alt="${artDescriptions[name]}" width="358" height="358" decoding="async"></div>`;
}
function particles(stars=false, celebrate=false){
  const container=document.getElementById('particles');
  container.className=(stars?'stars ':'')+(celebrate?'celebrate':'');
  const count=celebrate?42:24;
  container.innerHTML=Array.from({length:count},(_,i)=>
    `<span class="flake" style="left:${i*37%100}%;font-size:${celebrate?10+i%6*3:5+i%4*3}px;animation-duration:${8+i%7}s;animation-delay:-${i*.7}s">${stars?(i%3===0?'✦':'✧'):(i%3===0?'❄':'·')}</span>`).join('');
}
function send(status){
  if(!CONFIG.enableLogging||!CONFIG.endpoint)return;
  fetch(CONFIG.endpoint,{method:'POST',mode:'no-cors',keepalive:true,body:JSON.stringify({
    answers:answers.slice(0,6).map(x=>x===0?'A':'B'),personality:R[result()][0],
    dinner:answers[4]===0?'Western':'Asian',effect:answers[5]===0?'Stars':'Snow',status
  })}).catch(console.error);
}
function render(){
  clearTimeout(invitationTimer);
  let h='', kind='';
  if(step===0){
    kind='home';
    h=`<div class="small">✧ A LITTLE CHRISTMAS STORY ✧</div>${art('town')}<h1>圣诞小镇的秘密</h1><div class="story">在一个遥远的小镇里，\n藏着一个秘密，\n等待着一位18岁的少女前来寻找。<button class="primary" data-act="next">开启冒险 ✧</button><div class="small">A little Christmas magic awaits.</div>`;
  }else if(step<=6){
    kind='chapter';
    const q=Q[step-1];
    h=`<div class="small">CHAPTER 0${step} · 06</div><div class="progress" aria-label="第 ${step} 题，共 6 题">${Array.from({length:6},(_,i)=>`<span class="${i<step?'done':''}" aria-hidden="true"></span>`).join('')}</div>${art(chapterArts[step-1])}<h1>${q[0]}</h1><div class="story">${chapterStory(step-1,answers).split('\n\n').map(p=>`<p>${p}</p>`).join('')}</div><button class="answer" data-answer="0"><span>${q[3]}</span></button><button class="answer" data-answer="1"><span>${q[4]}</span></button><button class="back" data-act="back">← 返回上一页</button>`;
  }else if(step===7){
    kind='result';
    const r=R[result()];
    h=`<div class="small">YOUR WINTER PERSONALITY</div>${art(resultArts[result()])}<div class="small">${r[0]}</div><h1>${r[1]}</h1><div class="story">${r[3]}</div><button class="primary" data-act="next">揭开小镇的秘密 ✧</button>`;
  }else if(step===8){
    kind='invite';
    h=`<div class="small">ONE LAST QUESTION</div>${art('invite')}<h1>圣诞冒险邀请函</h1><div class="story"><p>原来，小镇里藏着的秘密，\n是一份来自 Joe 的邀请。</p><p>那么……\n这位18岁的少女，\n愿意和 Joe 一起度过\n一个开开心心的周末吗？</p></div><div class="choices"><button class="yes" data-act="accept">接受邀请</button><button class="no" disabled>不接受</button><img class="santa" src="assets/santa.webp" alt="" aria-hidden="true"></div>`;
  }else if(step===9){
    kind='final'; h=art('ending')+'<p>See you this weekend</p>';
    particles(answers[5]===0,true);
  }else{
    kind='final declined'; h=art('town');
  }
  game.innerHTML=`<section class="screen ${kind}">${h}</section>`;
  window.scrollTo(0,0);
  if(step>0){
    const heading=game.querySelector('h1')||game.querySelector('p')||game.querySelector('section');
    heading.setAttribute('tabindex','-1');
    heading.focus({preventScroll:true});
  }
  if(step===8&&!motion.matches){
    const choices=game.querySelector('.choices');
    // A focused refusal button is never removed from keyboard users.
    choices.classList.add('animate');
    invitationTimer=setTimeout(()=>{
      if(step!==8)return;
      if(motion.matches||document.activeElement===choices.querySelector('.no')){
        choices.classList.remove('animate');
      }else{
        choices.classList.remove('animate');
        choices.classList.add('stolen');
      }
    },4000);
    choices.querySelector('.no').addEventListener('focus',()=>{
      clearTimeout(invitationTimer);
      choices.classList.remove('animate');
    },{once:true});
  }
}
game.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.answer!==undefined&&step>=1&&step<=6){
    answers[step-1]=Number(b.dataset.answer); step++;
  }else if(b.dataset.act==='next'&&(step===0||step===7)){
    step++;
  }else if(b.dataset.act==='back'&&step>=1&&step<=6){
    step--;
  }else if(b.dataset.act==='accept'&&step===8){
    send('accepted'); step=9;
  }else if(b.dataset.act==='decline'&&step===8){
    send('declined'); step=10;
  }else return;
  render();
});
// Escape remains a refusal option even after Santa takes the button.
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&step===8){
    send('declined'); step=10; render();
  }
});
motion.addEventListener?.('change',()=>{
  if(step===8&&motion.matches){
    clearTimeout(invitationTimer);
    game.querySelector('.choices').classList.remove('animate','stolen');
  }
});
particles();
render();
