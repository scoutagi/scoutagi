(function(){
  const cfg = window.SCOUT_CONFIG || {};
  const $ = (sel)=>document.querySelector(sel);

  ['btnWatch','btnWatch2'].forEach(id=>{
    const el = document.getElementById(id);
    if(el && cfg.watchLiveHref && cfg.watchLiveHref !== '#'){ el.href = cfg.watchLiveHref; }
  });

  function get(path){ return fetch((cfg.apiBase||'') + '/' + path).then(r=>r.json()); }

  function setLive(live){
    const dot = document.getElementById('liveDot');
    const txt = document.getElementById('liveText');
    const chip = document.getElementById('statusChip');
    if(live){ dot.classList.add('live'); txt.textContent='live'; chip.textContent='live'; }
    else { dot.classList.remove('live'); txt.textContent='initializing'; chip.textContent='initializing'; }
  }

  function stepper(state){
    const steps = ['DETECT','SIZE','ROUTE FEES','BUYBACK','VERIFY'];
    document.querySelectorAll('.stepper .step').forEach((el,i)=>{
      el.style.color = '#9a9a9a'; el.style.borderColor = '#2a2a2a';
      if(steps[i] === state) { el.style.color='#00ff88'; el.style.borderColor='#00ff88'; }
    });
  }

  function load(){
    get('status.json').then(s=>{
      setLive(!!s.live);
      if(cfg.contract==="" && s.contract){ cfg.contract = s.contract; }
      ['contract','contract2'].forEach(id=>{ const el=document.getElementById(id); if(el) el.textContent = cfg.contract || s.contract || '—'; });
    }).catch(()=>{});

    get('engine.json').then(e=>{
      stepper((e.state||'').toUpperCase());
      const since = document.getElementById('stateSince');
      if(since) since.textContent = e.since || '—';
      if((e.state||'').toUpperCase()==='BUYBACK'){
        const node = document.getElementById('buybackNode');
        node && (node.classList.add('pulse'), setTimeout(()=>node.classList.remove('pulse'), 900));
      }
    }).catch(()=>{});

    get('buybacks.json').then(b=>{
      const bal = document.getElementById('poolBalance');
      if(bal) bal.textContent = (b.pool_balance_sol!=null ? b.pool_balance_sol : '—') + ' SOL';
      const ul = document.getElementById('recentBuybacks');
      if(ul){
        ul.innerHTML='';
        (b.recent||[]).slice(0,5).forEach(x=>{
          const li = document.createElement('li');
          li.textContent = `${x.ts} • ${x.amount_sol} SOL • ${x.tx||''}`;
          ul.appendChild(li);
        });
      }
    }).catch(()=>{});

    get('trades.json').then(t=>{
      const tb = document.querySelector('#tradeTable tbody');
      if(tb){
        tb.innerHTML='';
        (t.trades||[]).slice(0,20).forEach(x=>{
          const tr = document.createElement('tr');
          tr.innerHTML = `<td>${x.ts}</td><td>${x.side}</td><td>${x.size_sol}</td><td>${x.avg_price}</td><td>${x.tx||''}</td>`;
          tb.appendChild(tr);
        });
      }
    }).catch(()=>{});

    get('wallets.json').then(w=>{
      const set = (id,val)=>{ const el=document.getElementById(id); if(el&&val) el.textContent=val; };
      set('contract',''+(w.contract||'')); set('contract2',''+(w.contract||''));
      set('wExec', w.executor||'<addr>'); set('wPool', w.fee_pool||'<addr>'); set('wCold', w.ops_cold||'<addr>');
    }).catch(()=>{});

    get('logs.json').then(l=>{
      const list = document.getElementById('logList');
      if(list){
        list.innerHTML='';
        (l.logs||[]).forEach(x=>{
          const div = document.createElement('div');
          div.textContent = `${x.ts} ${x.level} — ${x.msg} ${x.tx?('('+x.tx+')'):''}`;
          list.appendChild(div);
        });
      }
    }).catch(()=>{});
  }

  load();
  setInterval(load, 5000);
})();
