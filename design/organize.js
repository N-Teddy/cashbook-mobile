// Categories and tags share actions, but have separate presentation and picker behaviour.
const organize = (() => {
  const catalog = {};
  function register(category, views){
    group(category ? 'Categories' : 'Tags');
    for (const [screen, title] of Object.entries(views)) {
      const id = screen === 'list' ? (category?'categories':'tags') : (category?'cat':'tag')+screen;
      catalog[id] = {category,screen};
      page(id,title,'','app');
    }
  }
  register(true,{
    list:'Categories', defaults:'Default categories', filter:'Income categories',
    search:'Find a category', none:'No matching category', hidden:'Hidden defaults',
    create:'Create category', icons:'Choose icon', colors:'Choose colour',
    custom:'Custom colour', edit:'Edit category', detail:'Category details',
    unused:'No transactions', system:'Default category', menu:'Category options',
    history:'Category history', archive:'Archive category', archived:'Archived categories',
    restore:'Restore category', used:'Category in use', template:'Linked template',
    picker:'Choose category', pickSearch:'Search categories', inline:'Create during entry',
    unavailable:'Unavailable category',
  });
  register(false,{
    list:'Tags', defaults:'Default tags', search:'Find a tag',
    none:'No matching tag', create:'Create tag', edit:'Rename tag',
    detail:'Tag details', unused:'Unused tag', menu:'Tag options',
    history:'Tag history', archived:'Archived tags', remove:'Delete unused tag',
    duplicate:'Existing tag', picker:'Select tags', pickSearch:'Quick create tag',
    entry:'Entry with labels', copy:'Copy to profiles', review:'Review copies',
    verify:'Protected profile', copied:'Copy complete', copies:'Copy history',
  });
  const has = id => Object.hasOwn(catalog,id);
  Object.assign(paths,{
    star:'M12 2l3 6.4 7 .9-5 5 1.2 7L12 18l-6.2 3.3L7 14.3l-5-5 7-.9Z',
    cutlery:'M3 3v5q0 3 4 3t4-3V3M7 3v18M20 21V3q-6 3-5 11h5',
    health:'M12 21S2 15 2 8a5 5 0 0 1 10-1A5 5 0 0 1 22 8c0 7-10 13-10 13ZM6 12h4l1-2 2 4 1-2h4',
    book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    film:'M3 4h18v16H3ZM7 4v16M17 4v16M3 9h4m10 0h4M3 15h4m10 0h4M7 12h10',
    plane:'M2 13l8-4V4a2 2 0 1 1 4 0v5l8 4v3l-8-2v4l2 2v2l-4-1-4 1v-2l2-2v-4l-8 2Z',
    coffee:'M3 8h14v6q0 6-7 6t-7-6ZM17 9h2a3 3 0 1 1 0 6h-2M6 3v2m4-2v2m4-2v2',
    bolt:'M13 2 4 14h7l-1 8 10-12h-8Z',
    wifi:'M2 8q10-9 20 0M5 12q7-6 14 0M8 16q4-4 8 0M12 19v.3',
    basket:'M2 9h20l-3 11H5ZM6 9l4-6m8 6-4-6M9 13v3m6-3v3',
    repeatCopy:'M10 9h10v12H9V9ZM6 15H3V3h11v3',
    hashtag:'M10 3 6 21M18 3l-4 18M4 9h17M3 15h17',
    palette:'M12 2a10 10 0 1 0 0 20q3 0 2-3t3-3Q22 16 22 11A10 9 0 0 0 12 2M6 12h.5M9 7h.5M14 6h.5M18 10h.5',
    sliders:'M3 7h5m4 0h9M3 17h9m4 0h5M12 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M16 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  });
  const colors=['#197654','#3577BE','#8056BC','#CE6837','#BB466A','#A47214','#21878B','#5B7050','#955835','#C04138','#505EB6','#456072'];
  const icons=['basket','cutlery','coffee','home','car','bag','cash','wallet','book','health','film','plane','wifi','bolt','gift','camera','cart','mobile','bank','card','grow','people','shared','place','clock','sun','globe','folder','star','user'].filter(k=>paths[k]);
  const catData=[
    ['Groceries','basket',0],['Internet','wifi',1],['Freelance','bag',2,'Income'],['Coffee','coffee',8],
    ['Education','book',1],['Entertainment','film',2],['Food & Dining','cutlery',9],
    ['Healthcare & Medical','health',4],['Housing & Rent','home',5],['Investments','grow',0,'Both'],
    ['Salary','wallet',0,'Income'],['Shopping','cart',4],['Transportation','car',3],['Utilities','bolt',5],
    ['Air travel','plane',1],['Gym membership','health',2],
  ];
  const tagData=[
    ['Douala trip',1],['Weekend',2],['School fees',5],['Project A',6],['Wedding',4],['Repairs',3],
    ['Business',0],['Family',3],['Personal',2],['Tax Deductible',6],['Urgent',9],['Vacation',1],
    ['Moving day',4],['Yaoundé trip',7],
  ];
  const profiles = {daily:'Personal', family:'Family', shop:'My shop'};
  function sample(id,base='daily') {
    const {category,screen}=catalog[id];
    const defaults=screen==='defaults';
    const categories=catData.map(([name,ico,color,purpose='Expense'],i)=>({
      name,ico,color:colors[color],purpose,system:i>=4&&i<14,archived:i>=14,template:i===1?'Monthly internet':'',
    }));
    const tags=tagData.map(([name,color],i)=>({name,color:colors[color],system:i>=6&&i<12,archived:i>=12}));
    const records=[
      ['Market groceries',-15000,'Cash','17 Dec',0,[0,7,1]],
      ['Taxi to Bonanjo',-2500,'MTN MoMo','17 Dec',12,[0,11]],
      ['Lunch at Akwa',-8500,'Cash','16 Dec',6,[0,1]],
      ['Fruit & vegetables',-7800,'MTN MoMo','15 Dec',0,[7,8]],
      ['Client payment',85000,'Main bank','14 Dec',2,[3,6]],
      ['Dinner with family',-22500,'Main bank','12 Dec',6,[0,7]],
      ['Supermarket',-24300,'Main bank','11 Dec',0,[7]],
      ['Project deposit',30000,'MTN MoMo','10 Dec',2,[0,3]],
      ['Fresh fish',-12000,'Cash','08 Dec',0,[0,1]],
      ['Bread & milk',-3500,'Cash','04 Dec',0,[8]],
      ['Tuition',-65000,'Main bank','02 Dec',4,[2]],
      ['November shopping',-28500,'Cash','29 Nov',0,[7]],
      ['Bus tickets',-4500,'Cash','25 Nov',12,[0]],
    ].map(([label,value,account,date,c,t])=>({
      label,value,account,date,category:categories[defaults&&c<4?6:c],tags:t.filter(i=>!defaults||i>=6).map(i=>tags[i])
    }));
    if(defaults){
      categories.splice(0,4);tags.splice(0,6);
    }
    const list=category?categories:tags;
    const item=list[({unused:category?3:4,remove:category?3:4,template:1,system:category?6:7,restore:list.length-2})[screen]??0];
    const source=base==='home'?'daily':base;
    const targets=Object.keys(profiles).filter(key=>key!==source);
    categories.push(...[['Family support','people','Income'],['Accommodation','home','Expense'],['Transfer fees','mobile','Expense'],['Gifts','gift','Both']].map(([name,ico,purpose],i)=>({name,ico,purpose,color:colors[i+1]})));
    const name=category?'Pet care':'December gifts';
    const draft=screen==='edit'?{...item}:{name:screen==='duplicate'?'Weekend':name,ico:category?'health':null,color:colors[4],purpose:'Expense'};
    const q={search:category?'Food':'We',none:name,pickSearch:name,inline:name}[screen]||'';
    const row=records[0];
    if(screen==='unavailable')row.category=categories.find(x=>x.archived);
    const s={category,screen,categories,tags,records,item,source,targets,chosen:targets.slice(),draft,q,
      editing:screen==='edit',inline:screen==='inline',filter:screen==='filter'?'Income':'All',
      entry:row,selected:[...row.tags],period:'December',error:'',copied:[],returnTo:'list'};
    if(screen==='hidden')categories.filter(x=>x.system).slice(0,2).forEach(x=>x.hidden=true);
    if(screen==='copies'||screen==='copied')item.copies=targets.slice();
    return s;
  }
  const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  const norm=v=>v.trim().toLowerCase();
  const list=s=>s.category?s.categories:s.tags;
  const noun=s=>s.category?'category':'tag';
  const plural=s=>s.category?'Categories':'Tags';
  const active=x=>!x.archived&&!x.hidden;
  const transactions=(s,x)=>s.records.filter(r=>x.ico?r.category===x:r.tags.includes(x));
  const money=(s,v)=>s.hidden?'••••••':Math.abs(v).toLocaleString('en-US')+' '+s.unit;
  const tone=x=>`style="--accent:${x.color}"`;
  const markItem=(x,size=23)=>`<span class="oIcon" ${tone(x)}>${icon(x.ico||'hashtag',size)}</span>`;
  const button=(label,to,cls='primary')=>btn(label,'org:'+to,cls);
  const circle=(symbol,label,to)=>round(symbol,label,'org:'+to);
  const action=(symbol,label,desc,to,tint='mint')=>button(smallIcon(symbol,tint)+`<span>${label}<small>${desc}</small></span>`+icon('next',17),to,'pOption');
  const heading=(text,back='list',extra='')=>`<div class="pHead">${circle('back','Back',back)}<h1>${text}</h1>${extra}</div>`;
  const wrap=(html,bottom='')=>`<div class="pScreen"><div class="pBody">${html}</div>${bottom}</div>`;
  const overlay=(under,body,back)=>`<div class="pUnder" inert>${under}</div><button class="scrim" aria-label="Dismiss" data-go="org:${back}"></button><div class="tray pTray oTray"><i></i>${body}</div>`;
  const search=(q,placeholder)=>`<label class="pFind">${icon('search',19)}<input type="search" value="${esc(q)}" placeholder="${placeholder}" aria-label="${placeholder}"></label>`;
  const chip=(x,to,selected=false)=>button(`<span ${tone(x)}>${icon('hashtag',15)}${esc(x.name)}${selected?icon('close',14):''}</span>`,to,'oChip');
  const status=x=>x.archived?'Archived':x.hidden?'Hidden':x.system?'Default':'Custom';
  const empty=(ico,title,desc)=>`<div class="oEmpty">${smallIcon(ico,'mint')}<h2>${title}</h2><p>${desc}</p></div>`;
  const segment=(choices,val,cmd)=>`<div class="oSegment">${choices.map(n=>button(n,cmd+':'+n,val===n?'selected':'')).join('')}</div>`;
  function grouping(s,items,title){
    if(!items.length)return '';
    const to=x=>'open:'+list(s).indexOf(x);
    const body=s.category?`<div class="pBox">${items.map(x=>{
      const n=transactions(s,x).length;
      return button(markItem(x)+`<span>${esc(x.name)}<small>${x.purpose}</small></span>
        <span class="oCount">${n?n+' entr'+(n===1?'y':'ies'):'Unused'}</span>`+icon('next',16),to(x),'pRow');
    }).join('')}</div>`:`<div class="oCloud">${items.map(x=>chip(x,to(x))).join('')}</div>`;
    return `<section class="oGroup"><h2>${title}<small>${items.length}</small></h2>${body}</section>`;
  }
  function results(s){
    const all=list(s);
    const archive=s.screen==='archived',hidden=s.screen==='hidden';
    const items=all.filter(x=>{
      if(archive||hidden)return archive?x.archived:x.hidden;
      return active(x)&&(!s.category||s.filter==='All'||x.purpose===s.filter||x.purpose==='Both')&&norm(x.name).includes(norm(s.q));
    });
    if(archive||hidden)return grouping(s,items,hidden?'Hidden defaults':'Archived')||empty(hidden?'hide':'archive',hidden?'Nothing hidden':'Nothing archived','Items you set aside will appear here.');
    if(!items.length)return empty('search','No matches','Try another name or create a new '+noun(s)+'.')+button(icon('plus',18)+'Create '+noun(s),'new','secondary');
    const mine=items.filter(x=>!x.system),system=items.filter(x=>x.system);
    const intro=all.some(x=>!x.system&&active(x))||s.q?'':`<div class="oIntro">${smallIcon(s.category?'grid':'tag','gold')}<div>Make it yours<small>Start with these defaults or add your own ${plural(s).toLowerCase()}.</small></div></div>`;
    const frequent=!s.category&&!s.q&&mine.length?items.slice().sort((a,b)=>transactions(s,b).length-transactions(s,a).length).filter(x=>transactions(s,x).length).slice(0,3):[];
    return intro+grouping(s,frequent,'Frequently used')+grouping(s,mine,'My '+plural(s).toLowerCase())+grouping(s,system,'Defaults');
  }
  function library(s){
    const searching=['search','none'].includes(s.screen), archived=['archived','hidden'].includes(s.screen);
    const title=archived?(s.screen==='hidden'?'Hidden ':'Archived ')+plural(s).toLowerCase():plural(s);
    const top=heading(title,searching||archived?'list':'tools',searching||archived?'':circle('search','Search','find')+circle('dotsMore','More options','options'));
    const help=archived?`<p>${s.screen==='hidden'?'Show a default again to use it in this profile.':'Restore an item to use it again. Past entries keep their labels.'}</p>`:'';
    const tabs=s.category&&!archived&&!searching?segment(['All','Income','Expense'],s.filter,'filter'):'';
    const add=archived||searching?'':`<button class="pAdd" aria-label="Create ${noun(s)}" data-go="org:new">${icon('plus',26)}</button>`;
    return wrap(top+help+(searching?search(s.q,'Search '+plural(s).toLowerCase()):'')+tabs+`<div class="oResults">${results(s)}</div>`,add);
  }
  function options(s){
    return overlay(library(s),`<h2>${plural(s)}</h2>`+
      action('archive','Archived '+plural(s).toLowerCase(),'Restore items you created','archived','gold')+
      action('hide','Hidden defaults','Manage visibility in this profile','hidden','sky')+button('Cancel','list','link'),'list');
  }

  const preview=d=>d.ico?`<div class="oPreview">${markItem(d,36)}<h2 data-preview>${esc(d.name)||'Category name'}</h2></div>`:
    `<div class="oPreview"><span class="oChip"><span ${tone(d)}>${icon('hashtag',19)}<b data-preview>${esc(d.name)||'Tag name'}</b></span></span></div>`;
  function palette(s,full){
    const d=s.draft;
    const swatches=colors.slice(0,full?12:5);
    if(!swatches.includes(d.color))swatches[swatches.length-1]=d.color;
    return `<div class="oPalette">${swatches.map(c=>`<button style="--accent:${c}" aria-label="Colour ${c}" aria-pressed="${d.color===c}" data-go="org:colour:${c}">${d.color===c?icon('check',20):''}</button>`).join('')}
    ${full?'':circle('palette','More colours','colors')}</div>`;
  }
  function editor(s){
    const d=s.draft;
    const title=(s.editing?'Edit ':'Create ')+noun(s);
    const back=s.inline?'picker':s.editing?'detail':'list';
    const name=`<label class="field">${s.category?'Category':'Tag'} name<input class="box" maxlength="100" placeholder="${s.category?'e.g. Pet care':'e.g. Douala trip'}" data-name value="${esc(d.name)}"></label>`;
    const label=s.editing?'Save changes':s.inline?'Create and select':title;
    const controls=foot(button(label,'save'),s.category?'':button('Cancel',back,'link'));
    const info=`<small class="oError" role="alert">${s.error}</small>`;
    const note=s.editing&&transactions(s,s.item).length?'<small class="oHint">Changes will also appear on existing entries.</small>':'';
    if(!s.category)return overlay(s.editing?detail(s):library(s),`<h2>${title}</h2><div class="oForm">${preview(d)}${name}${info}<div class="field">Colour${palette(s,false)}</div>${note}</div>`+controls,back);
    return wrap(heading(title,back)+preview(d)+name+info+
      button(markItem(d,20)+'Icon'+icon('next',18),'icons','oIconLine')+
      `<div class="field">Colour${palette(s,false)}</div><div class="field">Use for${segment(['Expense','Income','Both'],d.purpose,'purpose')}</div>`+
      note+(s.inline?'<div class="pNotice">'+icon('check',18)+'Your entry is saved as a draft while you choose.</div>':''),controls);
  }
  const iconGrid=q=>`<div class="oIcons">${icons.filter(k=>k.includes(norm(q))).map(k=>`<button aria-label="${k}" data-go="org:icon:${k}">${icon(k,24)}</button>`).join('')||'<p>No icons found</p>'}</div>`;
  function appearance(s){
    const back='editor';
    const d=s.draft;
    let body;
    if(s.screen==='icons')body='<h2>Choose an icon</h2>'+search('','Search icons')+`<div class="oResults" data-icon="${d.ico}">${iconGrid('')}</div>`;
    if(s.screen==='colors')body='<h2>Choose a colour</h2>'+preview(d)+palette(s,true)+button(icon('palette')+'Custom colour','custom','secondary');
    if(s.screen==='custom')body='<h2>Custom colour</h2>'+preview(d)+
      `<label class="oSpectrum" style="--accent:${d.color}"><input type="color" value="${d.color}" aria-label="Pick colour"><span>Choose colour</span></label>
       <label class="field">Hex colour<input class="box" data-hex value="${d.color}" maxlength="7"></label>`+foot(button('Use colour','useColour'));
    return overlay(s.category?editor(s):library(s),body+button('Cancel',back,'link'),back);
  }
  function timeline(s,rows){
    if(!rows.length)return empty('ledger','No entries yet','Entries with this '+noun(s)+' will appear here.');
    return `<div class="pBox">${rows.map(r=>button(markItem(r.category||{ico:'ledger',color:colors[11]},20)+
      `<span>${esc(r.label)}<small>${r.date} · ${esc(r.account)}</small></span><span class="pValue ${r.value>0?'pGreen':''}">${s.hidden?'':r.value>0?'+':'−'}${money(s,r.value)}</span>`,'record:'+s.records.indexOf(r),'pRow')).join('')}</div>`;
  }
  function detail(s,history=false){
    const x=s.item;
    const all=transactions(s,x);
    const rows=all.filter(r=>s.period==='All time'||s.period.startsWith(r.date.slice(-3)));
    const total=sign=>rows.filter(r=>!r.excludeFromTotals&&r.value*sign>0).reduce((sum,r)=>sum+Math.abs(r.value),0);
    const title=history?'History':s.category?'Category':'Tag';
    const top=heading(title,history?'detail':s.returnTo,history?'':circle('dotsMore','More options','menu'));
    const identity=`<div class="oBio ${history?'oCompact':''}">${markItem(x,history?23:34)}<div><h1>${x.ico?'':'#'}${esc(x.name)}</h1><small>${status(x)}${x.ico?' · '+x.purpose:''}</small></div></div>`;
    const period=all.length?`<div class="oPeriod"><span>${rows.length} ${rows.length===1?'entry':'entries'}</span>${button(s.period+(s.period==='All time'?'':' 2026')+icon('down',15),'period','link')}</div>`:'';
    const sum=(title,value)=>`<div><span>${title}</span>${amount(s.hidden?'••••••':value.toLocaleString('en-US'),s.unit,24,107)}</div>`;
    const summary=history||!rows.length?'':`<div class="oSummary">${x.purpose==='Expense'&&!total(1)?'':sum('Income',total(1))}${x.purpose==='Income'&&!total(-1)?'':sum('Expenses',total(-1))}</div>`;
    const recent=!history&&all.length?sectionLine('Recent entries','View history'+icon('next',15),'org:history'):'';
    const note=!active(x)?`<div class="pNotice">${icon(x.hidden?'hide':'archive',19)}This ${noun(s)} is hidden from new entries.</div>`:'';
    const emptyMonth=all.length&&!rows.length;
    return wrap(top+identity+note+period+summary+recent+(emptyMonth?empty('calendar','No entries this month','Choose a different period to see earlier activity.'):timeline(s,history?rows:rows.slice(0,3))),
      !active(x)&&!history?foot(button(x.hidden?'Show in this profile':'Restore '+noun(s),x.hidden?'show':'restore')):'');
  }
  function menu(s){
    const x=s.item,n=noun(s);
    let html='<h2>'+esc(x.name)+'</h2>';
    if(transactions(s,x).length)html+=action('clock','View history','See all linked entries','history','sky');
    if(x.system) html+=action(x.hidden?'eye':'hide',x.hidden?'Show in this profile':'Hide in this profile','Keep other profiles unchanged',x.hidden?'show':'hide','gold');
    else {
      if(x.archived)html+=action('archive','Restore '+n,'Use it again in new entries','restore');
      else html+=action('edit','Edit '+n,s.category?'Name, icon, colour and purpose':'Name and colour','edit')+
        action('repeatCopy','Copy to profiles','Create independent copies','copy','lilac')+
        action('archive','Archive '+n,'Keep existing entries','archive','gold');
      if(x.copies?.length)html+=action('people','Copy history','View previous destinations','copies','sky');
      html+=action('bin','Delete '+n,'Remove from this profile','remove','rose');
    }
    return overlay(detail(s),html+button('Cancel','detail','link'),'detail');
  }
  function confirm(s){
    const x=s.item,name=esc(x.name),n=noun(s);
    const settings={
      archive:['archive','Archive '+name+'?','It will disappear from new entries. Your existing entries and history will stay intact.','Archive '+n,'doArchive'],
      restore:['archive','Restore '+name+'?','You’ll be able to choose it again when recording an entry.','Restore '+n,'doRestore'],
      remove:['bin','Delete '+name+'?','No transactions use this '+n+'. Deleting it here won’t affect copies in other profiles.','Delete '+n,'doDelete'],
      used:['ledger','This '+n+' is in use','Past entries still reference '+name+'. You can keep their history by archiving it.',x.archived?'View history':'Archive instead',x.archived?'history':'archive'],
      hide:['hide','Hide '+name+'?','This default will stay in your history. You can show it again from Hidden defaults.','Hide in this profile','doHide'],
      template:['list','Used by a template','“'+esc(x.template)+'” uses this category. Remove it from the template before continuing.','Remove from template','unlink'],
    };
    const [ico,title,desc,label,target]=settings[s.screen];
    return overlay(detail(s),smallIcon(ico,s.screen==='remove'?'rose':'gold')+`<h2>${title}</h2><p>${desc}</p>`+
      foot(button(label,target,s.screen==='remove'?'primary pDanger':'primary'),button('Cancel','detail','link')),'detail');
  }
  function duplicate(s){
    const x=s.match||s.tags[1];
    return overlay(s.category?editor(s):library(s),smallIcon(x.archived?'archive':'tag','gold')+
      `<h2>${x.archived?'Already archived':x.hidden?'Hidden in this profile':'Already exists'}</h2><p>“${esc(x.name)}” is already in your ${plural(s).toLowerCase()}.</p>`+
      foot(button(x.archived?'Restore and use':x.hidden?'Show and use':s.inline?'Use existing '+noun(s):'View '+noun(s),'existing'),button('Choose another name',s.quick?'picker':'editor','link')),'editor');
  }

  function pickerItems(s){
    const choices=list(s).filter(x=>active(x)&&norm(x.name).includes(norm(s.q)));
    const name=esc(s.q.trim());
    const match=list(s).find(x=>norm(x.name)===norm(s.q)&&active(x));
    if(s.category){
      const available=choices.filter(x=>s.filtering||x.purpose!==(s.entry.value<0?'Income':'Expense'));
      const grid=(title,items)=>items.length?`<h3>${title}</h3><div class="oGrid">${items.map(x=>button(markItem(x)+esc(x.name)+(s.entry.category===x?icon('check',15):''),'select:'+list(s).indexOf(x),'oChoice')).join('')}</div>`:'';
      const recent=s.q?[]:[...new Set(s.records.map(r=>r.category))].filter(x=>available.includes(x)).slice(0,3);
      return grid('Recently used',recent)+grid(s.q?'Matching categories':'More categories',available.filter(x=>!recent.includes(x)))+
        (!available.length?empty('search','No matches',match||s.filtering?'Try another name.':'Create a new category for this entry.'):'')+
        (!match&&!s.filtering?button(icon('plus',18)+(name?'Create “'+name+'”':'New category'),'inline','secondary'):'');
    }
    const selected=s.selected;
    const add=name&&!match&&!s.filtering?button(icon('plus',18)+'Create “'+name+'”','quick','oQuick'):'';
    const other=choices.filter(x=>!selected.includes(x));
    const frequent=s.q?[]:other.filter(x=>transactions(s,x).length).sort((a,b)=>transactions(s,b).length-transactions(s,a).length).slice(0,3);
    const more=other.filter(x=>!frequent.includes(x));
    const cloud=items=>`<div class="oCloud">${items.map(x=>chip(x,'select:'+list(s).indexOf(x),selected.includes(x))).join('')}</div>`;
    return (selected.length?`<div class="oPeriod"><h3>Selected · ${selected.length}</h3>${button('Clear all','clearTags','link')}</div>`+cloud(selected):'')+
      add+(frequent.length?'<h3>Frequently used</h3>'+cloud(frequent):'')+
      (more.length?'<h3>Available tags</h3>'+cloud(more):s.filtering&&!choices.length?'<p>No matching tags.</p>':'');
  }
  function picker(s,under=entry(s)){
    const title=s.category?'Choose category':'Select tags';
    return overlay(under,`<div class="oPicker">
      <div class="oPickHead"><h2>${title}</h2>${circle('close','Cancel selection','entry')}</div>
      ${search(s.q,s.category?'Search categories':s.filtering?'Search tags':'Search or create a tag')}
      <div class="oResults">${pickerItems(s)}</div>
      ${s.category?button('Remove category','clearCategory','link'):button('Done · '+s.selected.length,'doneTags')}
      </div>`,'entry');
  }
  function entry(s){
    const r=s.entry;
    const x=r.category;
    const unavailable=x&&!active(x);
    const category=button((x?markItem(x,20)+esc(x.name):'Select category')+icon('next',17),'categories','oEntryField');
    const tags=`<div class="oCloud">${r.tags.map(t=>chip(t,'tags')).join('')}${button(icon('plus',16)+'Add','tags','oMore')}</div>`;
    return wrap(heading('Transaction details',s.entryBack||'tools')+
      `<div class="oReceipt">${smallIcon(r.value>0?'incoming':'outgoing',r.value>0?'mint':'gold')}<h2>${esc(r.label)}</h2>
      ${amount(s.hidden?'••••••':Math.abs(r.value).toLocaleString('en-US'),s.unit,32,230)}
      <small>${r.date} 2026 · ${esc(r.account)}</small></div>
      ${r.purposeType===''?'':'<div class="field">Category'+category+'</div>'}
      ${unavailable?`<div class="pNotice">${icon('archive',18)}This category is archived. Keep it here or choose another.</div>`:''}
      <div class="oPeriod"><b>Tags</b>${button('Edit tags','tags','link')}</div>${tags}${collections.field(r)}${places.field(r)}`,
      foot(button('Done',s.entryBack||'tools')));
  }
  function copyView(s){
    const x=s.item,kind=noun(s);
    const intro=`<div class="oCopyItem">${markItem(x)}<div>${esc(x.name)}<small>From ${profiles[s.source]}</small></div></div>`;
    const success=s.screen==='copied', log=s.screen==='copies', choosing=s.screen==='copy';
    const options=log?x.copies||[]:choosing?s.targets:s.chosen;
    const rows=options.map(key=>{
      const locked=key==='shop', previous=x.copies?.includes(key), picked=s.chosen.includes(key);
      const name=profiles[key];
      const info=log?'Copied · 17 Dec 2026':previous&&!success?'Previously copied':success?'Copy created':locked?'Fingerprint or PIN':'No lock';
      const tick=choosing&&!previous?`<span class="pTick">${picked?icon('check',14):''}</span>`:icon('check',18);
      return button(smallIcon(locked?'bag':key==='family'?'people':'user',locked?'gold':'sky')+
        `<span>${name} ${locked?icon('lock',13):''}<small>${info}</small></span>`+tick,choosing&&!previous?'target:'+key:'noop','pRow'+(picked?' picked':''));
    }).join('');
    const title=log?'Copy history':choosing?'Copy to profiles':'Review copies';
    if(success)return wrap(`<div class="oSuccess">${badge('check')}<h1>Copied to ${options.length} profile${options.length>1?'s':''}</h1>
       <p>Each profile now has its own copy of ${esc(x.name)}.</p></div><div class="pBox">${rows}</div>`,foot(button('Done','detail'),button('View copy history','copies','link')));
    if(s.screen==='verify'||s.screen==='pin'){
      const fingerprint=s.screen==='verify';
      const content=fingerprint?button(icon('finger',62),'finish','scan')+'<p>Touch the fingerprint sensor</p>':
        `<div class="pin">${Array.from({length:4},(_,i)=>`<i class="${i<(s.digits||0)?'filled':''}"></i>`).join('')}</div><div class="keys">${[1,2,3,4,5,6,7,8,9,'',0,icon('delete')].map((key,i)=>key===''?'<span></span>':button(key,i===11?'erasePin':'digit','key')).join('')}</div>`;
      return wrap(heading('Verify profile','review')+`<div class="oVerify">${smallIcon('bag','gold')}<h1>Unlock My shop</h1><p>Verify before copying ${esc(x.name)} into this protected profile.</p>${content}</div>`,
        foot(button(fingerprint?'Use PIN instead':'Use fingerprint',fingerprint?'pin':'verify','link')));
    }
    return wrap(heading(title,choosing||log?'detail':'copy')+intro+
      `<p>${log?'Copies are independent. Changes here won’t update other profiles.':choosing?'Choose where to copy this '+kind+'.':'Check the destination profiles before copying.'}</p>
      <div class="pBox">${rows}</div>`+
      (log?'':`<div class="pNotice">${icon('repeatCopy',20)}${choosing?'Each profile gets an independent copy. No transactions are copied.':'You can’t revoke a copy. Each profile can edit or delete its own version.'}</div>`),
      log?'':foot(button(choosing?'Continue · '+s.chosen.length:'Copy to '+s.chosen.length+' profile'+(s.chosen.length>1?'s':''),choosing?'review':'copyNow')));
  }
  function surface(s){
    switch(s.screen){
      case 'list':case 'defaults':case 'filter':case 'search':case 'none':case 'hidden':case 'archived':return library(s);
      case 'options':return options(s);
      case 'create':case 'edit':case 'inline':return editor(s);
      case 'colors':case 'custom':case 'icons':return appearance(s);
      case 'detail':case 'unused':case 'system':return detail(s);
      case 'menu':return menu(s);
      case 'history':return detail(s,true);
      case 'period':return overlay(detail(s,s.periodBack==='history'),'<h2>Choose period</h2>'+['December','November','October','All time'].map(m=>button(m+(m===s.period?icon('check'):''),'month:'+m,'pRow')).join(''),s.periodBack);
      case 'duplicate':return duplicate(s);
      case 'picker':case 'pickSearch':return picker(s);
      case 'unavailable':case 'entry':return entry(s);
      case 'copy':case 'copies':case 'review':case 'verify':case 'pin':case 'copied':return copyView(s);
      default:return confirm(s);
    }
  }
  let live;
  function view(id,state){
    const s=mode==='gallery'?sample(id):(live??=sample(id,state.base));
    if(mode==='view'&&['categories','tags'].includes(id)&&s.screen==='list') Object.assign(s,tx.library());
    s.unit=state.unit;s.hidden=state.hidden;
    return `<div class="pRoot organize">${surface(s)}</div>`;
  }

  function choose(s,x){
    s.q='';
    if(s.category){s.entry.category=x;return 'entry';}
    if(!s.selected.includes(x))s.selected.push(x);
    return 'picker';
  }
  function save(s){
    const name=s.draft.name.trim();
    if(!name){s.error='Enter a name to continue.';return s.screen;}
    const match=list(s).find(x=>norm(x.name)===norm(name)&&(!s.editing||x!==s.item));
    if(match){s.match=match;return 'duplicate';}
    if(s.editing){Object.assign(s.item,s.draft,{name});return 'detail';}
    const x={...s.draft,name};
    list(s).unshift(x);
    if(s.inline)return choose(s,x);
    s.item=x;
    return 'list';
  }
  function change(s,cmd,arg){
    const x=s.item;
    const items=list(s);
    s.error='';
    switch(cmd){
      case 'find':s.q='';s.filter='All';return 'search';
      case 'filter':s.filter=arg;return 'list';
      case 'open':s.returnTo=s.screen;s.item=items[+arg];s.period='December';return 'detail';
      case 'new':case 'inline':case 'edit':case 'quick':
        s.quick=cmd==='quick';s.editing=cmd==='edit';s.inline=cmd==='inline'||s.quick;
        s.draft=s.editing?{...x}:{name:s.q.trim(),color:colors[items.length%colors.length],
          ...(s.category?{ico:'basket',purpose:s.inline&&s.entry.value>0?'Income':'Expense'}:{})};
        if(s.quick)return save(s);
        return s.inline?'inline':s.editing?'edit':'create';
      case 'editor':return s.editing?'edit':s.inline?'inline':'create';
      case 'purpose':s.draft.purpose=arg;return s.screen;
      case 'icon':s.draft.ico=arg;return change(s,'editor');
      case 'colour':s.draft.color=arg;return change(s,'editor');
      case 'custom':s.tint=s.draft.color;return 'custom';
      case 'useColour':s.draft.color=s.tint||s.draft.color;return change(s,'editor');
      case 'save':return save(s);
      case 'existing':{
        const found=s.match||s.tags[1];
        found.archived=false;found.hidden=false;
        if(s.inline)return choose(s,found);
        s.item=found;s.returnTo='list';return 'detail';
      }
      case 'archive':case 'remove':
        if(cmd==='remove'&&transactions(s,x).length)return 'used';
        if(x.template){s.pending=cmd;return 'template';}
        return cmd;
      case 'unlink':x.template='';return s.pending||'archive';
      case 'doArchive':x.archived=true;return 'list';
      case 'doRestore':x.archived=false;s.returnTo='list';return 'detail';
      case 'doHide':x.hidden=true;return 'list';
      case 'show':x.hidden=false;s.returnTo='list';return 'detail';
      case 'doDelete':items.splice(items.indexOf(x),1);return 'list';
      case 'period':s.periodBack=s.screen==='history'?'history':'detail';return 'period';
      case 'month':s.period=arg;return s.periodBack;
      case 'record':
        s.entry=s.records[+arg];s.entryBack=s.screen;s.entryCategory=s.category;return 'entry';
      case 'categories':case 'tags':
        s.category=cmd==='categories';s.q='';s.selected=[...s.entry.tags];return 'picker';
      case 'select':{
        const chosen=items[+arg];
        if(s.category)return choose(s,chosen);
        if(s.selected.includes(chosen))s.selected=s.selected.filter(t=>t!==chosen);
        else s.selected.push(chosen);
        return 'picker';
      }
      case 'clearCategory':s.entry.category=null;return 'entry';
      case 'clearTags':s.selected=[];return 'picker';
      case 'doneTags':s.entry.tags=[...s.selected];return 'entry';
      case 'copy':
        if(s.screen!=='review')s.chosen=[];
        return 'copy';
      case 'target':s.chosen=s.chosen.includes(arg)?s.chosen.filter(k=>k!==arg):[...s.chosen,arg];return 'copy';
      case 'copyNow':return s.chosen.includes('shop')?'verify':change(s,'finish');
      case 'pin':s.digits=0;return 'pin';
      case 'digit':s.digits++;return s.digits===4?change(s,'finish'):'pin';
      case 'erasePin':s.digits=Math.max(0,s.digits-1);return 'pin';
      case 'finish':x.copies=[...new Set([...(x.copies||[]),...s.chosen])];return 'copied';
      default:return cmd;
    }
  }
  function route(to,inside){
    if(!inside||!has(current)){live=null;return to;}
    if(!to.startsWith('org:'))return to;
    const [,cmd,arg]=to.split(':');
    const s=live;
    if(cmd==='tools')return 'tools';
    if(s.screen==='entry'&&s.entryBack===cmd){s.category=s.entryCategory;s.q='';}
    s.screen=change(s,cmd,arg);
    if(s.screen==='list'&&cmd!=='filter'){s.filter='All';s.q='';}
    const match=Object.keys(catalog).find(id=>catalog[id].screen===s.screen&&catalog[id].category===s.category);
    return match||current;
  }
  function bind(phone,s=live){
    const root=phone.querySelector('.oTray')||phone.querySelector('.organize');
    const find=selector=>root.querySelector(selector);
    const input=find('[data-name]');
    if(input)input.oninput=()=>{
      s.draft.name=input.value;
      find('[data-preview]').textContent=input.value.trim()||(s.category?'Category name':'Tag name');
      find('.oError').textContent='';
    };
    const field=find('input[type=search]');
    if(field){
      field.oninput=()=>{
        const output=find('.oResults');
        if(s.screen==='icons')output.innerHTML=iconGrid(field.value);
        else {
          s.q=field.value;
          output.innerHTML=find('.oPicker')?pickerItems(s):results(s);
        }
        output.scrollTop=0;
      };
      if(s.screen==='icons')find('[aria-label="'+s.draft.ico+'"]')?.setAttribute('aria-pressed','true');
    }
    const hex=find('[data-hex]');
    if(hex){
      const spectrum=find('input[type=color]');
      const refresh=value=>{
        const ok=/^#[a-f0-9]{6}$/i.test(value);
        find('[data-go="org:useColour"]').disabled=!ok;
        if(!ok)return;
        s.tint=value;
        spectrum.value=value;
        root.querySelectorAll('[style*="--accent"]').forEach(el=>el.style.setProperty('--accent',value));
      };
      spectrum.oninput=()=>{hex.value=spectrum.value;refresh(hex.value);};
      hex.oninput=()=>refresh(hex.value);
    }
    root.querySelectorAll('[data-go="org:noop"]').forEach(el=>el.disabled=true);
    if(s.screen==='copy')find('[data-go="org:review"]').disabled=!s.chosen.length;
  }
  return {has,view,route,bind,sample,markItem,picker,surface,change};
})();
