/* 真题快刷：页面逻辑。数据 window.KS_Q（题）、window.KS_CARD（卡），由 _build/kuaishua_build.py 生成。
   记录只存本机：localStorage 'sx_ks_v1' = {r:{id:{a 最后选的, ok 最后一次对没对, c 对的次数, w 错的次数}}, m:{id:1}, s:{设置}} */
(function(){
  var Q=window.KS_Q||[], C=window.KS_CARD||{}, D=document;
  var SUBJ={ds:'数据结构',co:'组成原理',os:'操作系统',net:'计算机网络'}, SS={ds:'数构',co:'组原',os:'OS',net:'网络'};
  var KEY='sx_ks_v1', st={r:{},m:{},s:{}};
  try{ var raw=localStorage.getItem(KEY); if(raw) st=JSON.parse(raw)||st; }catch(e){}
  st.r=st.r||{}; st.m=st.m||{}; st.s=st.s||{};
  var S=st.s; if(!S.subj) S.subj='all'; if(!S.type) S.type='all'; if(!S.state) S.state='all'; if(S.late===undefined) S.late=true;
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(st)); }catch(e){} }
  function $(id){ return D.getElementById(id); }
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function tex(el){ if(!window.katex||!el) return; el.querySelectorAll('.m:not([data-k])').forEach(function(m){ try{ katex.render(m.textContent,m,{throwOnError:false,strict:false,displayMode:m.classList.contains('md')}); }catch(e){} m.setAttribute('data-k',1); }); }
  var BY={}; Q.forEach(function(q){ BY[q.id]=q; });

  /* ── 筛选 ── */
  function pass(q, ignoreState){
    if (S.subj!=='all' && q.s!==S.subj) return false;
    if (S.type!=='all' && q.t!==S.type) return false;
    if (!S.late && q.y>=2024) return false;
    if (ignoreState) return true;
    var r=st.r[q.id];
    if (S.state==='new' && r) return false;
    if (S.state==='wrong' && !(r&&r.w)) return false;
    if (S.state==='last' && !(r&&r.ok===false)) return false;
    if (S.state==='mark' && !st.m[q.id]) return false;
    return true;
  }
  function cnt(f){ var n=0; Q.forEach(function(q){ if(f(q)) n++; }); return n; }

  function ctl(){
    var rs='', rt='';
    [['all','全部']].concat(Object.keys(SUBJ).map(function(k){return [k,SS[k]];})).forEach(function(x){
      var n=cnt(function(q){ return (x[0]==='all'||q.s===x[0]) && (S.late||q.y<2024) && (S.type==='all'||q.t===S.type); });
      rs+='<button class="chip'+(S.subj===x[0]?' on':'')+'" data-subj="'+x[0]+'">'+x[1]+'<small>'+n+'</small></button>';
    });
    rs+='<span style="width:6px"></span>';
    [['all','记+算'],['记','纯记忆'],['算','口算']].forEach(function(x){ rs+='<button class="chip'+(S.type===x[0]?' on':'')+'" data-type="'+x[0]+'">'+x[1]+'</button>'; });
    rt+='<select class="ks-sel" id="state" aria-label="按做题记录筛">'
      +[['all','全部题'],['new','没做过的'],['wrong','做错过的'],['last','最近一次错的'],['mark','标了 ★ 的']].map(function(x){
        return '<option value="'+x[0]+'"'+(S.state===x[0]?' selected':'')+'>'+x[1]+'</option>'; }).join('')+'</select>';
    rt+='<button class="chip tg'+(S.peek?' on':'')+'" data-tg="peek">背题模式</button>';
    rt+='<button class="chip tg'+(S.late?' on':'')+'" data-tg="late">含 2024–2026</button>';
    rt+='<button class="chip tg'+(S.shuf?' on':'')+'" data-tg="shuf">乱序</button>';
    rt+='<span class="ks-prog" id="prog"></span>';
    $('rs').innerHTML=rs; $('rt').innerHTML=rt;
    prog();
  }
  function prog(){
    var pool=Q.filter(function(q){ return pass(q,true); }), done=0, ok=0, bad=0;
    pool.forEach(function(q){ var r=st.r[q.id]; if(r){ done++; if(r.ok) ok++; else bad++; } });
    var el=$('prog'); if(el) el.innerHTML='已做 '+done+' / '+pool.length+' · <i>对 '+ok+'</i> · <s>错 '+bad+'</s>'
      +' <button class="chip" id="reset" style="padding:3px 6px;font-size:11.5px">清记录</button>';
    $('pb').style.width=(pool.length?done/pool.length*100:0)+'%';
  }

  /* ── 题卡 ── */
  function optsHtml(q){
    var long=q.opts.some(function(o){ return o.replace(/<[^>]+>/g,'').length>18; });
    return '<div class="kso'+(long?' long':'')+'">'+q.opts.map(function(o,i){ var L='ABCD'[i];
      return '<button class="ksb" data-o="'+L+'"><b>'+L+'</b><span>'+o+'</span></button>'; }).join('')+'</div>';
  }
  function histTxt(q){ var r=st.r[q.id]; if(!r) return ''; return '对 '+(r.c||0)+' · 错 '+(r.w||0); }
  function card(q){
    return '<article class="ksq" id="q-'+q.id+'" data-id="'+q.id+'"><div class="ksh"><span class="ksy">'+q.y+' · 第 '+q.no+' 题</span>'
      +'<span class="ty'+(q.t==='算'?' s':'')+'">'+(q.t==='算'?'口算':'记忆')+'</span>'
      +(S.subj==='all'||S.shuf?'<span>'+SS[q.s]+'</span>':'')
      +(q.tag?'<span class="tg">'+esc(q.tag)+'</span>':'')
      +'<span class="hist">'+histTxt(q)+'</span><button class="mk'+(st.m[q.id]?' on':'')+'" data-mk title="标记">★</button></div>'
      +'<div class="kss">'+q.stem+'</div>'+optsHtml(q)+'<div class="qxw"></div></article>';
  }
  function cardBtn(id){ var c=C[id]; if(!c) return ''; return '<button class="cb'+(c.k==='tpl'?' tpl':'')+'" data-card="'+esc(id)+'">'+(c.k==='tpl'?'套路 · ':'')+c.t+'</button>'; }
  function xHtml(q, pick){
    var h='<div class="ksx"><div class="ans">答案 '+q.ans+(pick?'<span class="you'+(pick===q.ans?' ok':'')+'">'+(pick===q.ans?'✓ 你选对了':'✗ 你选了 '+pick)+'</span>':'')+'</div>';
    var fast=q.use||q.more||q.sol;
    h+='<div class="xr"><i>秒解</i><div>'+fast+'</div></div>';
    if(q.trap) h+='<div class="xr x-trap"><i>坑</i><div>'+q.trap+'</div></div>';
    if(q.take) h+='<div class="xr x-take"><i>带走</i><div>'+q.take+'</div></div>';
    if(q.mn) h+='<div class="xr"><i>口诀</i><div>'+q.mn+'</div></div>';
    if(q.k&&q.k.length) h+='<div class="cards">'+q.k.map(cardBtn).join('')+'</div>';
    if(q.cue) h+='<details><summary>题眼：题干哪句话该让你想到什么</summary><div>'+q.cue+'</div></details>';
    if(q.sol && fast!==q.sol) h+='<details><summary>原书解析</summary><div>'+q.sol+'</div></details>';
    if(q.tn) h+='<p class="kstn">套卷分档说明：'+q.tn+'</p>';
    var acts='';
    if(q.ep&&q.ep[0]){ var n=(q.ep[0]<10?'0':'')+q.ep[0]; acts+='<a href="ep'+n+'.html'+(q.ep[2]?'#'+encodeURIComponent(q.ep[2]):'')+'" target="_blank" rel="noopener">去讲解：第 '+q.ep[0]+' 话'+(q.ep[3]?' · '+esc(q.ep[3]):'')+'</a>'; }
    acts+='<a href="真题套卷.html#y='+q.y+'&q='+q.no+'" target="_blank" rel="noopener">在套卷里看完整精解</a>';
    if(pick) acts+='<button data-redo>重做这题</button>';
    h+='<div class="acts">'+acts+'</div></div>';
    return h;
  }
  function reveal(el, q, pick){
    el.classList.add('done'); el.classList.remove('ok','bad');
    if(pick) el.classList.add(pick===q.ans?'ok':'bad');
    el.querySelectorAll('.ksb').forEach(function(b){ var L=b.getAttribute('data-o'); b.classList.toggle('right',L===q.ans); b.classList.toggle('wrong',!!pick&&L===pick&&L!==q.ans); });
    var w=el.querySelector('.qxw'); w.innerHTML=xHtml(q,pick); tex(w);
  }

  /* ── 列表 ── */
  var shown=[];
  function shuffle(a){ for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)), t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
  function list(){
    shown=Q.filter(function(q){ return pass(q); });
    if(S.shuf) shuffle(shown);
    draw();
  }
  function draw(){
    var h='', ls='', le='', n=shown.length;
    if(!shown.length) h='<div class="empty">这一栏没有题。'+(S.state==='wrong'||S.state==='last'?'错题清零了 🎉':'换个筛选试试。')+'</div>';
    for(var i=0;i<n;i++){ var q=shown[i];
      if(!S.shuf){
        if(q.s!==ls){ ls=q.s; le=''; var ns=shown.filter(function(x){return x.s===q.s;}).length;
          h+='<div class="ks-part" id="p-'+q.s+'"><h2>'+SUBJ[q.s]+'</h2><p>'+ns+' 道 · 跟着讲义的话排</p></div>'; }
        var ek=q.ep[0]+'|'+q.ep[1];
        if(ek!==le){ le=ek; var ne=shown.filter(function(x){return x.s===q.s&&x.ep[0]===q.ep[0];}).length;
          var nn=(q.ep[0]<10?'0':'')+q.ep[0];
          h+='<div class="ks-ep">'+(q.ep[0]?'第 '+q.ep[0]+' 话《'+esc(q.ep[1])+'》':'其他')+'<small>'+ne+' 道</small>'+(q.ep[0]?'<a href="ep'+nn+'.html" target="_blank" rel="noopener">讲义 ↗</a>':'')+'</div>'; }
      }
      h+=card(q);
    }
    var L=$('list'); L.innerHTML=h;
    for(var j=0;j<n;j++){ var qq=shown[j], el=$('q-'+qq.id), r=st.r[qq.id];
      if(S.peek) reveal(el, qq, ''); }
    tex(L);
    kb();
  }

  /* ── 要背的知识点 ── */
  function kb(){
    var pool=Q.filter(function(q){ return pass(q,true); }), h='', grp={}, order=[];
    pool.slice().sort(function(a,b){ return ({ds:0,co:1,os:2,net:3}[a.s]-{ds:0,co:1,os:2,net:3}[b.s])||(a.ep[0]-b.ep[0])||(a.y-b.y)||(a.no-b.no); }).forEach(function(q){
      var k=q.s+'|'+q.ep[0]; if(!grp[k]){ grp[k]={s:q.s,ep:q.ep,q:[]}; order.push(k); } grp[k].q.push(q); });
    var ls='';
    order.forEach(function(k){ var g=grp[k];
      if(g.s!==ls){ ls=g.s; h+='<div class="kb-subj">'+SUBJ[g.s]+'</div>'; }
      var takes=g.q.filter(function(q){ return q.take; }), ids=[], seen={};
      g.q.forEach(function(q){ (q.k||[]).forEach(function(c){ if(!seen[c]&&C[c]){ seen[c]=1; ids.push(c); } }); });
      h+='<div class="kb-ep"><h3>'+(g.ep[0]?'第 '+g.ep[0]+' 话《'+esc(g.ep[1])+'》':'其他')+'</h3>';
      if(takes.length) h+='<ul>'+takes.map(function(q){ return '<li><span class="tv">'+q.take+'</span><a class="from" href="#q-'+q.id+'" data-jump="'+q.id+'">↑ '+q.y+'-'+q.no+'</a></li>'; }).join('')+'</ul>';
      if(ids.length) h+='<div class="kb-cards">'+ids.map(function(c){ var x=C[c];
        return '<details data-c="'+esc(c)+'"><summary>'+(x.k==='tpl'?'套路 · ':'')+x.t+'</summary><div class="kc">'+x.h+(x.mn?'<div class="mnl">'+x.mn+'</div>':'')+'</div></details>'; }).join('')+'</div>';
      h+='</div>';
    });
    $('kbody').innerHTML=h||'<div class="empty">没有题。</div>';
    $('kbody').querySelectorAll('.tv,summary').forEach(tex);
  }

  /* ── 卡片弹窗 ── */
  function openCard(id){ var c=C[id]; if(!c) return;
    $('mdb').innerHTML='<h3>'+(c.k==='tpl'?'套路 · ':'知识点 · ')+c.t+'</h3><div>'+c.h+'</div>'+(c.mn?'<div class="mnl">'+c.mn+'</div>':'');
    tex($('mdb')); $('md').classList.add('on'); }
  function closeCard(){ $('md').classList.remove('on'); }

  function jump(id, now){
    var el=$('q-'+id);
    if(!el){ var q=BY[id]; if(!q) return; S.state='all'; S.shuf=false; if(S.subj!=='all'&&S.subj!==q.s) S.subj=q.s; if(S.type!=='all'&&S.type!==q.t) S.type='all'; save(); ctl(); list(); el=$('q-'+id); }
    if(el){ el.scrollIntoView({behavior:now?'auto':'smooth',block:'start'}); }
  }

  /* ── 事件 ── */
  D.addEventListener('click', function(e){
    var t=e.target, b;
    if((b=t.closest('[data-subj]'))){ S.subj=b.getAttribute('data-subj'); save(); ctl(); list(); return; }
    if((b=t.closest('[data-type]'))){ S.type=b.getAttribute('data-type'); save(); ctl(); list(); return; }
    if((b=t.closest('[data-tg]'))){ var k=b.getAttribute('data-tg'); S[k]=!S[k]; save(); ctl(); list(); return; }
    if(t.id==='reset'){ if(confirm('清掉全部做题记录和 ★ 标记？（只影响这台设备）')){ st.r={}; st.m={}; save(); ctl(); list(); } return; }
    if(t.id==='kbt'){ var on=D.body.classList.toggle('kbt'); t.textContent=on?'取消遮挡':'遮住自测'; D.querySelectorAll('.tv.show').forEach(function(x){x.classList.remove('show');}); return; }
    if((b=t.closest('.tv')) && D.body.classList.contains('kbt')){ b.classList.toggle('show'); return; }
    if((b=t.closest('[data-jump]'))){ e.preventDefault(); jump(b.getAttribute('data-jump')); return; }
    if((b=t.closest('[data-card]'))||(b=t.closest('.kpb'))){ e.preventDefault(); openCard(b.getAttribute('data-card')||b.getAttribute('data-kp')); return; }
    if(t.id==='mdx'||t.id==='md'){ closeCard(); return; }
    var art=t.closest('.ksq'); if(!art) return;
    var q=BY[art.getAttribute('data-id')];
    if((b=t.closest('[data-mk]'))){ if(st.m[q.id]) delete st.m[q.id]; else st.m[q.id]=1; b.classList.toggle('on',!!st.m[q.id]); save(); return; }
    if(t.closest('[data-redo]')){ art.classList.remove('done','ok','bad'); art.querySelectorAll('.ksb').forEach(function(o){o.classList.remove('right','wrong');}); art.querySelector('.qxw').innerHTML=''; return; }
    if((b=t.closest('.ksb')) && !art.classList.contains('done')){
      var pick=b.getAttribute('data-o'), r=st.r[q.id]||{c:0,w:0}, ok=pick===q.ans;
      r.a=pick; r.ok=ok; if(ok) r.c=(r.c||0)+1; else r.w=(r.w||0)+1; st.r[q.id]=r; save();
      reveal(art,q,pick); art.querySelector('.hist').textContent=histTxt(q); prog();
    }
  });
  $('ctl').addEventListener('change', function(e){ if(e.target.id==='state'){ S.state=e.target.value; save(); prog(); list(); } });
  D.addEventListener('keydown', function(e){ if(e.key==='Escape') closeCard(); });
  /* 卡片正文等展开时再排公式 */
  D.addEventListener('toggle', function(e){ var d=e.target; if(d.open && d.tagName==='DETAILS') tex(d); }, true);

  ctl(); list();
  var h=location.hash.match(/^#q-(\d{4}-\d+)$/); if(h) setTimeout(function(){ jump(h[1], true); }, 120);
})();
