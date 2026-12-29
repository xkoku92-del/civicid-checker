(function(){
  const $ = id => document.getElementById(id);
  const input = $('identifiers'), dialog = $('guide-dialog');
  const examples = ['U74900DL2015PTC282029','L17110MH1973PLC019786','AAA-1234','U74900DL20X5PTC282029'];
  let rows = [], filter = 'all', expanded = new Set(), sampleMode = true;
  const note = document.createElement('p');
  note.className = 'input-note';
  note.setAttribute('role','status');
  document.querySelector('.action-row').after(note);
  function make(tag, className, value) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (value !== undefined) el.textContent = value;
    return el;
  }
  function lines() { return input.value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean); }
  function updateInput() {
    const count = lines().length;
    $('line-count').textContent = count + (count === 1 ? ' identifier' : ' identifiers');
    const lineCount = Math.min(input.value.split('\n').length, 1000);
    $('line-numbers').replaceChildren(...Array.from({length:lineCount},(_,i)=>{
      const el = make('div','',String(i+1)); return el;
    }));
    $('line-numbers').scrollTop = input.scrollTop;
  }
  function showNote(message) { note.textContent = message; note.hidden = !message; }
  function render() {
    const valid = rows.filter(r=>r.valid).length;
    $('results-title').textContent = sampleMode ? 'Sample results' : 'Check results';
    const stats = [['Total checked',rows.length,''],['Valid format',valid,'good'],['Invalid',rows.length-valid,'bad']];
    $('summary').replaceChildren(...stats.map(([label,n,cls])=>{
      const box=make('div','stat'), dot=make('span','stat-dot '+cls);
      const text=make('div','stat-text'); text.append(make('div','stat-number',String(n)),make('div','stat-label',label));
      box.append(dot,text); return box;
    }));
    $('export').disabled = rows.length === 0;
    document.querySelectorAll('[data-filter]').forEach(b=>{
      b.classList.toggle('selected',b.dataset.filter===filter);
      b.setAttribute('aria-pressed',String(b.dataset.filter===filter));
    });
    const results=$('results'); results.replaceChildren();
    const visible=rows.map((r,i)=>({r,i})).filter(({r})=>filter==='all' || (filter==='valid' ? r.valid : !r.valid));
    if (!visible.length) {
      results.append(make('div','empty',rows.length ? 'No results match this filter.' : 'Paste identifiers above and select Check identifiers to see results.'));
      return;
    }
    const header=make('div','result-header');
    ['Identifier','Company type','Listing','State / territory','Year',''].forEach(s=>header.append(make('span','',s)));
    results.append(header);
    visible.forEach(({r,i})=>{
      const item=make('div','result-item');
      const row=make('button','result-row'); row.type='button';
      row.setAttribute('aria-expanded',String(expanded.has(i)));
      row.setAttribute('aria-controls','detail-'+i);
      const id=make('span','identifier',r.id.length > 120 ? r.id.slice(0,120)+'…' : r.id);
      const entity=make('span','entity',r.valid ? r.type : r.kind);
      const listing=make('span','listing',r.listing), state=make('span','state',r.state), year=make('span','year',r.year);
      const status=make('span','status '+(r.valid?'':'invalid'),r.valid?'✓ Valid format':'! Invalid');
      const arrow=make('span','chevron','›'); arrow.setAttribute('aria-hidden','true');
      row.append(id,entity,listing,state,year,arrow);
      // Status is shown alongside the identifier and in the expanded details.
      const idWrap=make('span','id-wrap'), badges=make('span','row-badges');
      badges.append(make('span','kind-tag',r.kind),status);
      idWrap.append(id,badges); row.replaceChildren(idWrap,entity,listing,state,year,arrow);
      const detail=make('div','detail'); detail.id='detail-'+i; detail.hidden=!expanded.has(i);
      if (!r.valid) {
        const list=make('ul','error-list');
        r.errors.forEach(e=>list.append(make('li','',e))); detail.append(list);
      } else {
        const dl=make('dl','detail-grid');
        const fields=r.kind==='LLPIN' ? [['Identifier type','LLPIN'],['Entity','Limited liability partnership'],['Encoded details','State, year and listing are not encoded']] :
          [['Identifier type','CIN'],['Company type',r.type+' ('+r.typeCode+')'],['Listing',r.listing],['State / territory',r.state+' ('+r.stateCode+')'],['Incorporation year',r.year],['Industry code',r.industry],['ROC registration number',r.registration]];
        fields.forEach(([k,v])=>{const group=make('div');group.append(make('dt','',k),make('dd','',v));dl.append(group);});
        detail.append(dl);
      }
      row.addEventListener('click',()=>{
        if (expanded.has(i)) expanded.delete(i); else expanded.add(i);
        row.setAttribute('aria-expanded',String(expanded.has(i))); detail.hidden=!expanded.has(i);
      });
      item.append(row,detail); results.append(item);
    });
  }
  function check(isSample=false) {
    const values=lines();
    if (values.length>1000 || input.value.length>100000) {
      showNote('Please check up to 1,000 identifiers or 100,000 characters at a time.'); return;
    }
    rows=values.map(v=>CivicChecker.validate(v)); filter='all'; expanded.clear(); sampleMode=isSample;
    showNote(values.length ? '' : 'Enter at least one CIN or LLPIN to check.'); render();
  }
  input.addEventListener('input',()=>{updateInput();showNote('Input changed. Check identifiers to update the results.');});
  input.addEventListener('scroll',()=>{$('line-numbers').scrollTop=input.scrollTop;});
  input.addEventListener('keydown',e=>{if ((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();check();}});
  $('check').addEventListener('click',()=>check());
  $('sample').addEventListener('click',()=>{input.value=examples.join('\n');updateInput();check(true);});
  $('clear').addEventListener('click',()=>{input.value='';updateInput();check();showNote('');input.focus();});
  document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;render();}));
  ['guide-open','guide-open-2'].forEach(id=>$(id).addEventListener('click',()=>dialog.showModal()));
  $('guide-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();}});
  $('export').addEventListener('click',()=>{
    const cell=v=>{let s=String(v);if (/^[=+@\-\t\r]/.test(s)) s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
    const data=[['Identifier','Format status','Identifier type','Company type','Listing','State','Year','Errors'],
      ...rows.map(r=>[r.id,r.valid?'Valid format':'Invalid',r.kind,r.type,r.listing,r.state,r.year,r.errors.join('; ')])];
    const blob=new Blob(['\ufeff'+data.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
    const url=URL.createObjectURL(blob), a=document.createElement('a');a.href=url;a.download='civicid-results.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  input.value=examples.join('\n'); updateInput(); check(true);
})();
