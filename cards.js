/* CUTTING TABLE — the whole table, zoomed out, top down (B,
   2026-12-14: "i want a zoomed out view like the evidence board,
   but it's top down view"). Only runs on html.ct-cards (?straight /
   narrow mouse), so the Evidence Board never sees it. No-JS keeps
   the plain flow spread from cards.css.

   Every mixed-media card, the eight loose prints, the header and
   the footer lie on one top-down cutting table in table
   coordinates, hand-placed per display shape (wide / tall / phone),
   and a camera moves over it like the Evidence Board's: opening is
   the whole table with no scrolling, click or tap a card and the
   camera comes down close, whole container in frame, neighbours'
   beginnings showing; back / Esc returns to the whole table.
   Header tags zoom to their container. Cards still drag anywhere
   (a small movement threshold tells a drag from a click, and with
   no page scroll touch can drag a card by its body), dragging the
   empty table pans when zoomed, and a paper cutting knife lies on
   the table itself: pick it up, thin / regular / wide, draw a line
   across a card. The camera never goes past 1:1, so a print is
   never rendered bigger than its live cap. Positions are the
   visitor's own, in localStorage; cuts are session-only; the tag
   in the corner puts it all back. */
(function(){
  if(!document.documentElement.classList.contains('ct-cards'))return;
  var main=document.querySelector('main.wrap');
  if(!main)return;
  var root=document.documentElement;
  /* Phone Back keeps your place + tab title (2026-12-16): the
     browser's own scroll restoration fought the handler, so
     restoration is ours and the place rides in the history entry
     -- pixels plus the section being read and how far into it,
     so a rotate still lands on the same writing. */
  try{history.scrollRestoration='manual'}catch(e){}
  var baseTitle=document.title;
  var TITLES={lead:'2027 Season',work:'The Work',schedule:'Schedule',
    'show-history':'Show History',notes:'Field Notes',about:'About',
    track:'Track Record','recent-awards':'Latest Honors',awards:'Awards',
    contact:'Contact',appreciation:'Appreciation',bitcoin:'Bitcoin'};
  function syncTitle(c){
    var n=c&&(TITLES[c.id]||(c.querySelector('figcaption')||{}).textContent);
    document.title=n?n.trim()+' — BeYouGene':baseTitle;
  }
  /* PHONE LIKE THE CHALKBOARD (B, 2026-12-14: "optimize the site
     for the phone like you did with the Chalkboard site, and when
     the user click the desktop site in the browser will it show
     the desktop version"). Same gate as the Evidence Board: a
     coarse touch pointer up to 980 (portrait, sideways, unfolded)
     or any window up to 640 gets the readable phone version, never
     a tiny PC table. Brave/Chrome "Desktop site" is the exception
     the head gate already marks __ctDesk / html.ct-desk -- coarse
     touch carrying a desktop user agent, ~980px viewport -- and
     that gets the real desktop table, small, which is the point.
     If a browser's desktop toggle keeps a mobile UA (Android /
     Mobile / iPhone in it, or userAgentData.mobile), nothing can
     tell it from a normal phone and it stays on the phone version,
     exactly as on the chalkboard. */
  function deskMode(){return !!window.__ctDesk}
  function coarsePtr(){return matchMedia('(pointer:coarse)').matches}
  function phoneFlow(){return !deskMode()&&(innerWidth<=640||(innerWidth<=980&&coarsePtr()))}
  /* the photos come off the sheet (B, 2026-12-14): eight loose
     prints on the table, each its own card to drag and cut. The
     Work sheet stays behind as a small label, so the Work link
     still lands on the prints. No-JS keeps the sheet as it was. */
  var work=document.getElementById('work');
  if(work){var anchor=work;
    [].slice.call(work.querySelectorAll('.work figure')).forEach(function(f,i){
      var s=document.createElement('section');
      s.className='ct-print p'+(i+1);
      s.id='print-'+f.querySelector('figcaption').textContent.trim()
        .toLowerCase().replace(/[^a-z0-9]+/g,'-');
      s.appendChild(f);
      anchor.parentNode.insertBefore(s,anchor.nextSibling); anchor=s;});
    var sheet=work.querySelector('.work'); if(sheet)sheet.remove();}
  /* the header and footer join the table as cards of their own */
  var head=document.createElement('section'); head.id='ct-head';
  var hdr=document.querySelector('header.site'), nav=document.querySelector('nav.main');
  if(hdr)head.appendChild(hdr); if(nav)head.appendChild(nav);
  main.insertBefore(head,main.firstChild);
  var foot=document.createElement('section'); foot.id='ct-footer';
  var ft=document.querySelector('footer.bygft'); if(ft)foot.appendChild(ft);
  /* Bitcoin gets its own container (B, 2026-12-14: "Bitcoin
     should have it's own Container") — the footer's two Bitcoin
     lines move onto their own flyer, words and links exactly as
     they were; the footer keeps the copyright. The header's
     Bitcoin tag zooms to the flyer like every other tag, and the
     flyer's own links go to the Bitcoin page. */
  var btc=document.createElement('section'); btc.id='bitcoin';
  if(ft){var ps=ft.querySelectorAll('p'), a0=ps[0]&&ps[0].querySelector('a');
    var href=a0?a0.getAttribute('href'):'/bitcoin/';
    /* The education belongs in the container (B, 2026-12-14:
       "I see the bitcoin container, but i don't see the
       education?") — the six resources, links and descriptions
       exactly as they stand on /bitcoin/. No QR here; that stays
       on Appreciation. */
    btc.innerHTML='<div class="btc-panel">'+
     '<div class="btc-head"><div class="btc-coin" aria-hidden="true">⚡</div>'+
     '<div><h2><a></a></h2><p class="btc-line"></p></div></div>'+
     '<h3>Bitcoin Educational Resources</h3>'+
     '<p class="btc-intro">New to Bitcoin, or going deeper? These are the resources I recommend.</p>'+
     '<ul class="btc-resources">'+
     '<li><a href="https://bitulator.xyz/" target="_blank" rel="noopener">Bitulator — BTC/SATs Calculator</a><div class="d">A handy Bitcoin calculator: live BTC price, sats converter, live chart, historical prices, and a DCA calculator.</div></li>'+
     '<li><a href="https://bitcoin.org/bitcoin.pdf" target="_blank" rel="noopener">Bitcoin White Paper</a><div class="d">Satoshi Nakamoto’s original 2008 paper — “Bitcoin: A Peer-to-Peer Electronic Cash System.” Start where it all started.</div></li>'+
     '<li><a href="https://bitcoin.rocks/" target="_blank" rel="noopener">Bitcoin Rocks</a><div class="d">Why Bitcoin matters, explained with simple infographics. A friendly first stop for the curious.</div></li>'+
     '<li><a href="https://21lessons.com/" target="_blank" rel="noopener">21 Lessons</a><div class="d">Gigi\'s “21 Lessons” — what he learned falling down the Bitcoin rabbit hole, across philosophy, economics, and technology.</div></li>'+
     '<li><a href="https://nakamotoinstitute.org/" target="_blank" rel="noopener">Nakamoto Institute</a><div class="d">The essential archive: Satoshi’s writings and the research library on Bitcoin’s history, economics, and ideas.</div></li>'+
     '<li><a href="https://lopp.net/" target="_blank" rel="noopener">Lopp.net</a><div class="d">Jameson Lopp’s massive curated library — guides and resources on every Bitcoin topic, beginner to advanced.</div></li>'+
     '</ul><p class="btc-support"></p></div>';
    var ha=btc.querySelector('h2 a'); ha.href=href; ha.textContent='Bitcoin';
    btc.querySelector('.btc-line').textContent=
      'reading list, tools, and Lightning donations';
    if(ps[1])btc.querySelector('.btc-support').innerHTML=ps[1].innerHTML;
    if(ps[1])ps[1].remove(); if(ps[0])ps[0].remove();
    main.appendChild(btc);
    if(nav)nav.querySelectorAll('a').forEach(function(a){
      if(/\/bitcoin\//.test(a.getAttribute('href')||''))a.href='#bitcoin'});}
  main.appendChild(foot);
  /* the stage: bench under everything, camera over it */
  var stage=document.createElement('div'); stage.className='ct-stage';
  main.parentNode.insertBefore(stage,main); stage.appendChild(main);
  root.classList.add('ct-zoom','ct-table');
  var vb=document.querySelector('.ctViewBtn'); if(vb)document.body.appendChild(vb);

  var cards=[].slice.call(main.querySelectorAll(':scope > section'));
  cards.forEach(function(c){ if(!c.id)c.id='appreciation';
    c.querySelectorAll('img').forEach(function(i){i.draggable=false;i.loading='eager'})});
  function byId(id){return document.getElementById(id)}
  var PRINTS=cards.filter(function(c){return c.classList.contains('ct-print')})
    .map(function(c){return c.id});
  /* die-cut shapes mixed in (B, 2026-12-14: "mix in some different
     shapes, circles and ovals") — Track Record and The Work are
     circles, the EDM lead, Latest Honors and Field Notes ovals.
     cards.css cuts the paper; this class tells the knife the real
     curved edge, so a cut piece keeps its curve. */
  ['lead','work','track','recent-awards','notes'].forEach(function(id){
    var c=byId(id); if(c)c.classList.add('ct-diecut')});

  /* ---- art festival posters and flyers (B, 2026-12-14: "look at
     art festival flyers and posters and design all the containers
     after them") ----------------------------------------------------
     Looked at real ones first: Cherry Creek commemorative posters
     (featured artwork nearly the whole sheet, name and year in a
     clean band under it), Winter Park Sidewalk posters (pale poster
     margin, flat-colour street scene, small credit; one year a
     postage stamp with a postmark), Ann Arbor Street Art Fair
     (linocut tower, tree line, a row of white booth tents along the
     bottom, banner planes), Brookside Art Annual (big name over
     featured art, small annual credit at the foot), Sausalito
     woodcut waterfront, Jazz Fest silkscreen ovals, Columbus Arts
     Festival modern promo flyer (overlapping circles, QR, sponsor
     strip), and festival programme maps (numbered booth rows,
     paths, trees). All art here is original CSS/SVG — no real
     poster's artwork, logo or name, and no invented dates, venues
     or shows. */
  /* Five fairs looked at on their own sites, 2026-12-14, for
     INSPIRATION ONLY (B: "look at the art but don't use it, just get
     inspiration") — every scene below is original SVG drawn here.
     Brookside: Tudor shopfronts, steep roofs, striped awnings,
     cream lettering on brown/terracotta bands, featured art most
     of the sheet. Cherry Creek: commemorative poster, artwork
     nearly the whole sheet, mountains/skyline/lake, quiet white
     margin and text band. Old Town: vintage cream sheets, red and
     blue abstract swirls, brick row houses, trees, distant skyline,
     a yellow disc. Coconut Grove: turquoise bay and tiles, palms,
     pastel buildings, sailboats, citrus, black or blue text band.
     Bayou City: split bold-text / featured-art panels, big park
     oak, green lawn, Houston skyline, butterflies and ribbons.
     No logos, no copied artwork, no fair names on B's posters,
     no invented dates, venues or shows. */
  function F(s){return s}
  function rect(x,y,w,h,c,o){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"'+(o?' opacity="'+o+'"':'')+'/>'}
  function circ(x,y,r,c,o){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"'+(o?' opacity="'+o+'"':'')+'/>'}
  function poly(p,c,o){return '<polygon points="'+p+'" fill="'+c+'"'+(o?' opacity="'+o+'"':'')+'/>'}
  function path(d,c,w,f){return '<path d="'+d+'" '+(f?'fill="'+c+'"':'fill="none" stroke="'+c+'" stroke-width="'+(w||4)+'" stroke-linecap="round"')+'/>'}
  function windows(x,y,w,h,c,n,m){var s='';for(var i=0;i<n;i++)for(var j=0;j<m;j++)
    if((i*3+j*7)%5)s+=rect(x+i*(w/n),y+j*(h/m),Math.max(5,w/n*.45),Math.max(7,h/m*.5),c,.9);return s}
  function tent(x,y,w,c,d){var h=w*.6;return '<g>'+poly(x+','+y+' '+(x+w/2)+','+(y-h)+' '+(x+w)+','+y,c)+
    path('M'+x+' '+y+' L'+(x+w/2)+' '+(y-h)+' L'+(x+w)+' '+y,d,3)+
    path('M'+(x+6)+' '+y+' V'+(y+h*.75)+' M'+(x+w-6)+' '+y+' V'+(y+h*.75)+' M'+(x+w/2)+' '+y+' V'+(y+h*.75),d,3)+
    rect(x+w*.16,y+h*.18,w*.28,h*.4,d,.85)+rect(x+w*.58,y+h*.14,w*.24,h*.46,'#f7efda')+'</g>'}
  function tentRow(y,c,d,n){var s='';for(var i=0;i<n;i++)s+=tent(6+i*(588/n),y,588/n-12,c,d);return s}
  function tree(x,y,s,c,d){return '<g>'+rect(x-5*s,y,10*s,130*s,d)+
    circ(x,y-30*s,62*s,c)+circ(x-52*s,y+8*s,44*s,c)+circ(x+52*s,y+8*s,44*s,c)+
    circ(x-18*s,y-58*s,34*s,'#ffffff',.14)+'</g>'}
  function palm(x,y,s,c){var d='M'+x+' '+y+' C'+(x+8*s)+' '+(y-90*s)+' '+(x+22*s)+' '+(y-170*s)+' '+(x+44*s)+' '+(y-230*s);
    var s2=path(d,'#5a4630',9*s);var tx=x+44*s,ty=y-230*s;
    [[-130,-28],[-104,-72],[-48,-96],[22,-102],[88,-78],[132,-30],[112,22],[-118,26]].forEach(function(p){
     s2+=path('M'+tx+' '+ty+' Q'+(tx+p[0]*s*.55)+' '+(ty+p[1]*s-34*s)+' '+(tx+p[0]*s)+' '+(ty+p[1]*s+28*s),c,7*s)});
    return s2+circ(tx-10*s,ty+12*s,10*s,'#6b4a22')+circ(tx+12*s,ty+14*s,9*s,'#6b4a22')}
  function skyline(y,c,win,hs){var s='';hs.forEach(function(h,i){var x=i*(600/hs.length)-4,w=600/hs.length-8;
    s+=rect(x,y-h,w,h,Array.isArray(c)?c[i%c.length]:c)+windows(x+7,y-h+14,w-14,h-24,win,3,7);
    if(i%3===1)s+=path('M'+(x+w/2)+' '+(y-h)+' V'+(y-h-34),Array.isArray(c)?c[i%c.length]:c,5)});return s}
  function mountains(y,c,snow){var p='0,'+y+' 70,'+(y-170)+' 145,'+(y-70)+' 230,'+(y-230)+' 320,'+(y-90)+' 405,'+(y-205)+' 490,'+(y-80)+' 600,'+(y-180)+' 600,'+y;
    var s=poly(p,c);[[70,170],[230,230],[405,205],[600,180]].forEach(function(q){
     s+=poly((q[0]-38)+','+(y-q[1]+58)+' '+q[0]+','+(y-q[1])+' '+(q[0]+40)+','+(y-q[1]+60)+' '+(q[0]+14)+','+(y-q[1]+42)+' '+q[0]+','+(y-q[1]+66)+' '+(q[0]-16)+','+(y-q[1]+44),snow)});
    return s}
  function tudorHouse(x,y,w,h,wall,roof,awn){var s=rect(x,y,w,h,wall);
    s+=poly((x-10)+','+y+' '+(x+w/2)+','+(y-h*.52)+' '+(x+w+10)+','+y,roof);
    s+=poly((x+w*.18)+','+y+' '+(x+w/2)+','+(y-h*.34)+' '+(x+w*.82)+','+y,wall);
    s+=path('M'+x+' '+y+' H'+(x+w)+' M'+(x+w/2)+' '+(y-h*.34)+' V'+(y+h)+
      ' M'+(x+w*.18)+' '+y+' L'+(x+w*.5)+' '+(y+h*.34)+' M'+(x+w*.82)+' '+y+' L'+(x+w*.5)+' '+(y+h*.34)+
      ' M'+x+' '+(y+h*.36)+' H'+(x+w),'#3a2a1c',6);
    s+=rect(x+w*.38,y-h*.2,w*.24,h*.18,'#24384a')+rect(x+w*.1,y+h*.1,w*.24,h*.2,'#2c4a5e')+rect(x+w*.66,y+h*.1,w*.24,h*.2,'#2c4a5e');
    for(var i=0;i<6;i++)s+=poly((x+6+i*(w-12)/6)+','+(y+h*.58)+' '+(x+6+(i+1)*(w-12)/6)+','+(y+h*.58)+' '+(x+12+(i+1)*(w-24)/6)+','+(y+h*.72)+' '+(x+12+i*(w-24)/6)+','+(y+h*.72),i%2?'#f3e3bd':awn);
    s+=rect(x+w*.12,y+h*.74,w*.3,h*.26,'#1f303c')+rect(x+w*.6,y+h*.72,w*.2,h*.28,'#4a2c18');
    return s}
  function sceneBrookside(){return rect(0,0,600,700,'#9fc8c4')+circ(512,76,52,'#f2c14e')+
    circ(110,70,34,'#f7efda')+circ(152,62,26,'#f7efda')+circ(350,52,28,'#f7efda',.85)+
    tudorHouse(-18,185,170,340,'#e8d3a8','#40566b','#b83a1e')+
    tudorHouse(138,155,176,370,'#cfe0d2','#6b3a24','#1d5f7a')+
    tudorHouse(302,180,168,345,'#f0dfba','#31536e','#c8401e')+
    tudorHouse(456,145,170,380,'#d9c6e0','#4a3a5e','#1d7a6e')+
    tree(70,390,1,'#2e6b3e','#3a2a1c')+tree(548,380,.9,'#b8541e','#3a2a1c')+
    rect(0,548,600,152,'#7a5a3c')+rect(0,548,600,18,'#e8d3a8')+
    path('M0 626 H600','#f3e3bd',6)+tentRow(612,'#fff8e6','#6b3a24',5)}
  function sceneCherry(){return rect(0,0,600,700,'#f07818')+
    rect(0,0,600,90,'#f2a81c')+circ(92,92,58,'#ffd23c')+
    mountains(360,'#4a2c7a','#ffffff')+mountains(410,'#2c3a7a','#dfeaf5')+
    skyline(590,['#173a63','#c8401e','#e8a71c','#1d7a8a','#6b2c5e','#24384a','#d95d12'],'#ffe9a8',[190,300,230,360,260,330,210,290,240])+
    rect(0,590,600,110,'#2e6b3e')+tree(52,560,.75,'#174a2a','#2a1c10')+tree(560,556,.8,'#174a2a','#2a1c10')+
    tentRow(640,'#ffffff','#173a63',6)}
  function sceneCherryLake(){return rect(0,0,600,700,'#9fc4c8')+circ(520,70,42,'#f7e3ae')+
    mountains(330,'#5a6b74','#ffffff')+mountains(385,'#33474a','#e8f0ee')+
    [30,78,500,552].map(function(x){return poly((x-30)+',470 '+x+',300 '+(x+30)+',470','#174a3a')+poly((x-22)+',390 '+x+',260 '+(x+22)+',390','#1d5a44')}).join('')+
    rect(0,450,600,130,'#2e7a8a')+
    [480,512,544].map(function(y){return path('M20 '+y+' Q90 '+(y-12)+' 170 '+y+' T330 '+y+' T500 '+y+' T620 '+y,'#bfe0e2',5)}).join('')+
    poly('0,700 90,580 190,640 290,570 410,650 500,585 600,645 600,700','#6b6258')+
    poly('40,700 130,620 220,680 330,615 450,690 600,625 600,700','#8a7a68')+
    circ(120,656,34,'#a89a86')+circ(430,664,42,'#97876f')+circ(300,682,28,'#b5a48c')}
  var otN=0;function sceneOldTown(){var cid='otc'+(++otN);var s=rect(0,0,600,700,'#f1ead8');
    /* vintage abstract swirl block, original */
    s+='<clipPath id="'+cid+'"><rect x="26" y="22" width="548" height="210" rx="34"/></clipPath><g clip-path="url(#'+cid+')">'+rect(26,22,548,210,'#f7f2e4');
    for(var i=0;i<9;i++){s+=path('M-20 '+(40+i*24)+' C120 '+(0+i*30)+' 180 '+(210-i*12)+' 300 '+(70+i*16)+' S500 '+(10+i*24)+' 630 '+(90+i*18),i%2?'#1d3a8a':'#c81e2e',13)}
    s+='</g>'+circ(516,286,46,'#f2c14e')+skyline(470,'#8aa3b8','#e8eef2',[150,220,180,270,200,240,170]);
    var cols=['#8a3a28','#6b2c20','#a85434','#74382a','#5e2c22'];
    for(var j=0;j<5;j++){var x=j*122-8;s+=rect(x,400+(j%2)*26,116,230,cols[j])+
      poly((x-6)+','+(402+(j%2)*26)+' '+(x+58)+','+(348+(j%2)*26)+' '+(x+122)+','+(402+(j%2)*26),'#3a2c2c')+
      windows(x+14,440+(j%2)*26,88,130,'#f2d492',3,4)+rect(x+44,580,30,62,'#241818')}
    s+=tree(66,500,.95,'#2e6b3e','#33241a')+tree(548,492,1,'#35744a','#33241a')+
      rect(0,640,600,60,'#4a4038')+path('M0 670 H600','#f2c14e',5);return s}
  function sceneCoconut(){var s=rect(0,0,600,700,'#37b8b0');
    for(var i=0;i<10;i++)for(var j=0;j<7;j++)s+=rect(i*60,j*52,58,50,['#4cc4b8','#2ea8a8','#7ad0c0','#37a8c4'][(i+j*3)%4],.9);
    s+=circ(520,82,54,'#ffd23c');
    var cols=['#f2e3c2','#e8a88a','#f7efda','#d97a5e','#efe0b8'];
    for(var k=0;k<5;k++){var x=k*124-10,h=190+(k%3)*46;s+=rect(x,415-h,112,h,cols[k])+
      rect(x,415-h,112,18,'#b85434')+windows(x+12,437-h,88,h-50,'#1d4a5e',3,5)}
    s+=palm(36,470,1.15,'#145a3a')+palm(470,480,1.25,'#0f4a34')+palm(250,450,.8,'#1d6b44')+
      rect(0,500,600,200,'#147a9e')+
      [540,584,630].map(function(y){return path('M0 '+y+' Q75 '+(y-16)+' 150 '+y+' T300 '+y+' T450 '+y+' T600 '+y,'#9fe0e2',6)}).join('')+
      poly('360,610 470,610 438,646 388,646','#7a2c14')+path('M414 610 V470','#3a2a1c',6)+
      poly('420,478 420,600 492,600','#ffffff')+poly('408,492 408,600 352,600','#f2c14e')+
      circ(76,648,26,'#f07818')+circ(128,664,20,'#e86a10')+circ(540,656,24,'#f07818')+
      path('M76 622 q18 -22 38 -8 q-8 22 -38 8','#1d6b3e',0,1);
    return s}
  function sceneBayou(){var s=rect(0,0,600,700,'#7ec0dc')+circ(84,78,48,'#ffd23c')+
    skyline(430,['#2c5f7a','#3a7a94','#24506e'],'#dfeef5',[170,260,200,320,230,280,190,240])+
    rect(0,420,600,280,'#2e8a3e')+poly('0,700 180,500 340,500 600,700','#37a04a')+
    path('M0 650 C150 590 260 680 400 620 S560 590 600 620','#1d6b8a',26);
    /* the big park oak */
    s+=path('M430 640 C420 500 400 420 350 340 M430 640 C450 490 490 400 550 330 M430 640 V360','#33241a',30)+
      circ(430,250,170,'#145a2e')+circ(300,310,105,'#1d6b3a')+circ(560,300,110,'#174f2c')+
      circ(380,190,80,'#2e8a44',.9)+circ(500,210,66,'#37a04a',.85);
    /* ribbons and butterflies */
    ['#c81e6e','#f07818','#1d7fc4','#7a3fa0'].forEach(function(c,i){
      s+=path('M-10 '+(150+i*34)+' C130 '+(80+i*40)+' 190 '+(260+i*20)+' 330 '+(170+i*30),c,13)});
    [[130,330],[220,430],[90,500]].forEach(function(p,i){var c=['#c81e6e','#f07818','#1d7fc4'][i];
      s+='<g fill="'+c+'"><ellipse cx="'+(p[0]-26)+'" cy="'+p[1]+'" rx="30" ry="17" transform="rotate(-28 '+(p[0]-26)+' '+p[1]+')"/>'+
      '<ellipse cx="'+(p[0]+26)+'" cy="'+p[1]+'" rx="30" ry="17" transform="rotate(28 '+(p[0]+26)+' '+p[1]+')"/></g>'+rect(p[0]-4,p[1]-18,8,40,'#241818')});
    s+=tentRow(650,'#ffffff','#145a2e',5);return s}
  /* Awards split from Show History (B, 2026-12-14, looking at the
     two cream Old Town sheets stacked on the left: "they look to
     similar"). History keeps the cream vintage sheet; Awards is a
     dark juried-awards poster instead — midnight navy, a gold
     rosette with red ribbons at the head, deco rays, stars, and a
     tent row in silhouette at the foot. Original SVG, as ever. */
  function star(x,y,r,c){var p='';for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,
     q=i%2?r*.45:r;p+=(x+q*Math.cos(a)).toFixed(1)+','+(y+q*Math.sin(a)).toFixed(1)+' '}return poly(p,c)}
  function sceneAwards(){var s=rect(0,0,600,700,'#101d3d');
    /* deco rays fanning from the rosette */
    for(var i=0;i<15;i++){var a=Math.PI*(.06+i*.063);
      s+=poly('300,44 '+(300+760*Math.cos(a)).toFixed(0)+','+(44+760*Math.sin(a)).toFixed(0)+' '+
        (300+760*Math.cos(a+.032)).toFixed(0)+','+(44+760*Math.sin(a+.032)).toFixed(0),'#dcb13c',.16)}
    s+=rect(0,0,600,700,'#0c1733',.35);
    /* stars down both margins */
    [[42,150,13],[558,138,11],[34,300,9],[566,318,13],[44,470,11],[556,492,9],
     [120,66,9],[482,60,10],[196,34,7],[410,30,8]].forEach(function(p){
      s+=star(p[0],p[1],p[2],'#e8cd8d')});
    /* red ribbons under the rosette */
    s+=poly('268,64 300,78 292,150 272,128 252,146','#a81e24')+
       poly('332,64 300,78 308,150 328,128 348,146','#8a1420');
    /* the gold rosette */
    var p='';for(var j=0;j<48;j++){var b=j*Math.PI/24,q=j%2?40:47;
      p+=(300+q*Math.cos(b)).toFixed(1)+','+(46+q*Math.sin(b)).toFixed(1)+' '}
    s+=poly(p,'#c9a227')+circ(300,46,36,'#e8cd8d')+circ(300,46,29,'#a81e24')+
       star(300,46,22,'#f2d06b');
    /* tent row in silhouette at the foot, gold windows lit */
    s+=rect(0,648,600,52,'#081026')+tentRow(662,'#1a2b57','#dcb13c',5);
    return s}
  /* Statement / Contact / Bitcoin split (B, 2026-12-14: "The
     Statement, Contact and Bitcoin all need to be different from
     one another"). All three were cream-panel posters with a
     coloured frame. Now: a wine-dark gallery poster with an arched
     ruin, a butter-yellow booth card under a red canopy, and a
     black-and-orange Bitcoin poster. Original SVG throughout. */
  function sceneStatement(){var s=rect(0,0,600,700,'#431522');
    /* dusk seen through a row of tall arched windows at the head */
    s+=rect(0,0,600,132,'#d96f3c')+rect(0,0,600,52,'#e89a4a')+circ(300,86,40,'#f2c14e');
    for(var i=0;i<5;i++){var x=42+i*116;
      s+=path('M'+x+' 132 V58 A34 34 0 0 1 '+(x+68)+' 58 V132 Z','#2c0d17',0,1)+
         path('M'+(x+34)+' 26 V132 M'+x+' 82 H'+(x+68),'#431522',6)}
    s+=rect(0,124,600,10,'#e0a05a');
    /* one great arch drawn down the sheet behind the writing */
    s+=path('M96 700 V300 A204 204 0 0 1 504 300 V700','#e0a05a',5)+
       path('M128 700 V312 A172 172 0 0 1 472 312 V700','#8a4a3a',3)+
       path('M300 100 V700 M96 430 H504','#6e3040',3);
    /* brick courses, faint, and broken columns at the margins */
    for(var j=0;j<12;j++)s+=path('M0 '+(170+j*46)+' H600','#000000',2);
    [18,548].forEach(function(x){
      s+=rect(x,210,34,490,'#2c0d17')+rect(x-6,196,46,18,'#e0a05a')+
         path('M'+(x+10)+' 230 V700 M'+(x+24)+' 230 V700','#431522',4)});
    s+=poly('0,700 90,664 190,692 300,660 430,694 520,668 600,690 600,700','#2c0d17');
    return s}
  function sceneContact(){var s=rect(0,0,600,700,'#f0b41c');
    /* sun and bunting over the fairground */
    s+=circ(540,150,44,'#fff3cf');
    ['#b41810','#145a52','#f7efda','#b41810','#145a52'].forEach(function(c,i){
      s+=poly((20+i*28)+',150 '+(44+i*28)+',158 '+(28+i*28)+',190',c)});
    s+=path('M0 146 Q90 176 180 150','#6b2c10',4);
    /* the red-and-cream striped booth canopy, scalloped edge */
    for(var i=0;i<10;i++){var x=i*60,c=i%2?'#f7efda':'#b41810';
      s+=poly(x+',0 '+(x+60)+',0 '+(x+52)+',92 '+(x+8)+',92',c)+
         path('M'+(x+8)+' 92 A22 20 0 0 0 '+(x+52)+' 92 Z',c,0,1)}
    s+=rect(0,0,600,10,'#6b0f0a')+path('M14 96 V700 M586 96 V700','#6b2c10',8);
    /* neighbouring tents and grass at the foot */
    s+=rect(0,636,600,64,'#2e6b3e')+tent(-24,648,150,'#ffffff','#145a52')+
       tent(474,648,150,'#ffffff','#b41810')+
       path('M0 676 H600','#f7efda',5);
    return s}
  function sceneBitcoin(){var s=rect(0,0,600,700,'#120c06');
    /* orange rays fanning from behind the coin */
    for(var i=0;i<18;i++){var a=i*Math.PI/9;
      s+=poly('86,64 '+(86+820*Math.cos(a)).toFixed(0)+','+(64+820*Math.sin(a)).toFixed(0)+' '+
        (86+820*Math.cos(a+.07)).toFixed(0)+','+(64+820*Math.sin(a+.07)).toFixed(0),'#f6931a',.17)}
    s+=rect(0,0,600,700,'#120c06',.38);
    /* halftone dots */
    for(var x=18;x<600;x+=34)for(var y=16;y<700;y+=34)
      if(((x+y)/34)%2)s+=circ(x,y,3.4,'#f6931a',.5);
    /* a chain of blocks along the head and foot, original and plain */
    [6,664].forEach(function(y){for(var i=0;i<7;i++){var x=12+i*86;
      s+=rect(x,y,62,30,'none')+'<rect x="'+x+'" y="'+y+'" width="62" height="30" fill="#1d1308" stroke="#f6931a" stroke-width="4"/>'+
         circ(x+31,y+15,7,'#f6931a')+(i<6?path('M'+(x+62)+' '+(y+15)+' H'+(x+86),'#f6931a',5):'')}});
    return s}
  var FAIR={
   'ct-head':sceneBrookside(), schedule:sceneBrookside(), contact:sceneContact(),
   lead:sceneCherry(), about:sceneStatement(), 'ct-footer':sceneCherry(),
   'show-history':sceneOldTown(), awards:sceneAwards(), notes:sceneOldTown(),
   track:sceneCoconut(), appreciation:sceneCoconut(),
   'recent-awards':sceneBayou(), work:sceneBayou(), bitcoin:sceneBitcoin()
  };
  var FAIRTHEME={'ct-head':'brookside',schedule:'brookside',lead:'cherry',about:'gallery',
   'ct-footer':'cherry','show-history':'oldtown',awards:'juried',notes:'oldtown',
   contact:'booth',track:'coconut',appreciation:'coconut',
   'recent-awards':'bayou',work:'bayou',bitcoin:'btcposter'};
  cards.forEach(function(c){ if(!FAIR[c.id])return;
    c.classList.add('ct-theme-'+FAIRTHEME[c.id]);
    var a=document.createElement('div'); a.className='ct-fair-art'; a.setAttribute('aria-hidden','true');
    a.innerHTML='<svg class="fair-full" viewBox="0 0 600 700" preserveAspectRatio="none">'+FAIR[c.id]+'</svg>';
    c.insertBefore(a,c.firstChild);});

  /* ---- THE PHONE COLUMN -------------------------------------------
     Posters at the width they are read at, one to a line, in the
     page scroll -- never a desktop sheet scaled to a stamp, never
     a map you must tap before anything reads. Header first, then
     The Work and the loose prints up front (chalkboard order),
     then the posters. Years open in the page scroll, no box
     scrolling inside it; header tags go where they say. What the
     phone drops, plainly: dragging, the knife, cutting, the lock
     and (B, later 2026-12-14: "don't need the enlargment function
     on phone mode either") the fullscreen enlargement -- the
     posters already read at real width. A scrolling column has no
     arrangement to rearrange or lock, and a knife drag would fight
     every scroll. Those stay desktop/table things, Desktop site
     included. Unfolded stays here too, adapted to its width: the
     tall table's overview writing was ~4.6px, a map again, and
     the chalkboard keeps the fold on its readable column. */
  if(phoneFlow()){
    root.classList.add('ct-phoneflow'); root.classList.remove('ct-table');
    var printsBox=document.createElement('div'); printsBox.className='ct-phone-prints';
    PRINTS.forEach(function(id){printsBox.appendChild(byId(id))});
    ['ct-head','work',null,'lead','schedule','track','notes','about',
     'show-history','awards','recent-awards','contact','appreciation',
     'bitcoin','ct-footer'].forEach(function(id){
       main.appendChild(id?byId(id):printsBox)});
    /* B, 2026-12-14: header links stay at the top as you scroll,
       small and condensed -- one slim solid sliding row, the
       header poster itself unchanged below it */
    var bar=document.createElement('nav'); bar.className='ct-phone-bar';
    bar.setAttribute('aria-label','Sections');
    if(nav)[].slice.call(nav.querySelectorAll('a')).forEach(function(x){
      var c=x.cloneNode(true); c.removeAttribute('aria-current'); bar.appendChild(c)});
    if(vb)bar.appendChild(vb);
    stage.parentNode.insertBefore(bar,stage);
    function barH(){return bar.offsetHeight+6}
    /* header tags go where they say, at once -- a smooth scroll
       down a 13,000px column is a journey, and Chrome's anchor
       landing drifted */
    function place(){
      var p={y:scrollY,id:null,off:0};
      [].slice.call(main.querySelectorAll(':scope > section')).forEach(function(c){
        var t=c.getBoundingClientRect().top+scrollY;
        if(t<=scrollY+120)p={y:scrollY,id:c.id,off:scrollY-t}});
      return p}
    function restore(p){
      var y=p.y||0, t=p.id&&byId(p.id);
      if(t)y=t.getBoundingClientRect().top+scrollY+p.off;
      y=Math.max(0,Math.min(y,document.documentElement.scrollHeight-innerHeight));
      scrollTo({top:y,behavior:'instant'});
      requestAnimationFrame(function(){scrollTo({top:y,behavior:'instant'})})}
    function jump(e){
      var a=e.target.closest('a[href^="#"]'); if(!a)return;
      var t=byId(a.getAttribute('href').slice(1)); if(!t)return;
      e.preventDefault();
      try{var st=Object.assign({},history.state,{ctPlace:place()});
        history.replaceState(st,'',location.pathname+location.search+location.hash);
        history.pushState({ctPhone:a.getAttribute('href').slice(1)},'',a.getAttribute('href'))}catch(err){}
      syncTitle(t);
      scrollTo({top:t.getBoundingClientRect().top+scrollY-barH(),behavior:'instant'})}
    main.addEventListener('click',jump);
    bar.addEventListener('click',jump);
    /* crossing to/from the desktop table reloads into that layout,
       like the chalkboard; rotating or unfolding within the phone
       category simply reflows */
    /* UI polish: Back walks the tab jumps instead of leaving */
    addEventListener('popstate',function(e){
      var id=e.state&&e.state.ctPhone, t=id&&byId(id);
      syncTitle(t||null);
      if(e.state&&e.state.ctPlace)restore(e.state.ctPlace);
      else if(t)scrollTo({top:t.getBoundingClientRect().top+scrollY-barH(),behavior:'instant'});
      else scrollTo({top:0,behavior:'instant'})});
    if(location.hash)syncTitle(byId(location.hash.slice(1)));
    var prt; addEventListener('resize',function(){clearTimeout(prt);
      prt=setTimeout(function(){if(!phoneFlow())location.reload()},220)});
    window.__ctTable={zoomTo:function(id){var t=byId(id);
        if(t)t.scrollIntoView({block:'start'})},
      overview:function(){scrollTo(0,0)},
      cam:function(){return {s:1,x:0,y:0,mode:'phoneflow',focused:null,
        full:null,locked:false}}};
    return;
  }

  /* a paper cutting knife, top down (B, 2026-12-14: "you can place
     a knife on the table" / "use a paper cutting knife") — X-Acto
     style: small triangular #11 blade, collet, knurled grip, slim
     pen-like aluminium handle. Drawn once, used big on the table
     and small on the fixed plaque. */
  function knifeArt(id){return '<svg viewBox="0 0 490 64" aria-hidden="true"><defs>'+
    '<linearGradient id="kalu'+id+'" x1="0" y1="0" x2="0" y2="1">'+
    '<stop offset="0" stop-color="#787e85"/><stop offset=".2" stop-color="#d6dade"/>'+
    '<stop offset=".42" stop-color="#fbfcfc"/><stop offset=".6" stop-color="#c2c7cc"/>'+
    '<stop offset=".82" stop-color="#9298a0"/><stop offset="1" stop-color="#5c6269"/></linearGradient>'+
    '<linearGradient id="kblade'+id+'" x1="0" y1="0" x2="0" y2="1">'+
    '<stop offset="0" stop-color="#565c63"/><stop offset=".45" stop-color="#33373d"/>'+
    '<stop offset="1" stop-color="#1e2126"/></linearGradient>'+
    '<pattern id="kknurl'+id+'" width="7" height="7" patternUnits="userSpaceOnUse">'+
    '<rect width="7" height="7" fill="#b9bec4"/>'+
    '<path d="M0 7 L7 0 M-2 2 L2 -2 M5 9 L9 5" stroke="#565c63" stroke-width="1.7"/>'+
    '<path d="M0 0 L7 7 M-2 5 L2 9 M5 -2 L9 2" stroke="#eef0f2" stroke-width="1.3"/>'+
    '<circle cx="3.5" cy="3.5" r="1" fill="#3f454d"/></pattern></defs>'+
    /* dark #11 blade, like B's reference (2026-12-14): straight spine,
       long edge running down to a fine point at (4,44) */
    '<path d="M4 44 L44 20 L106 20 L106 44 Z" fill="url(#kblade'+id+')" stroke="#15181c" stroke-width="2" stroke-linejoin="round"/>'+
    '<path d="M4 44 L106 44" fill="none" stroke="#d9dee3" stroke-width="2.2"/>'+
    '<path d="M44 20 L106 20" stroke="#7d848d" stroke-width="2"/>'+
    '<path d="M26 39 L106 39" stroke="rgba(200,207,215,.35)" stroke-width="1.4"/>'+
    /* collet nut */
    '<path d="M106 18 L126 15 L132 19 L132 45 L126 49 L106 46 Z" fill="url(#kalu'+id+')" stroke="#3c4147" stroke-width="2" stroke-linejoin="round"/>'+
    '<path d="M114 17 V47 M122 16 V48" stroke="#4a5057" stroke-width="2.2"/>'+
    /* knurled grip */
    '<rect x="132" y="17" width="78" height="30" rx="4" fill="url(#kknurl'+id+')" stroke="#3c4147" stroke-width="2"/>'+
    '<rect x="132" y="17" width="78" height="7" rx="3" fill="rgba(255,255,255,.4)"/>'+
    '<rect x="132" y="40" width="78" height="7" rx="3" fill="rgba(20,24,28,.35)"/>'+
    '<rect x="206" y="19" width="7" height="26" fill="#6d737b"/>'+
    /* long slim aluminium handle, second knurled section toward the back */
    '<rect x="213" y="21" width="272" height="22" rx="10" fill="url(#kalu'+id+')" stroke="#3c4147" stroke-width="2"/>'+
    '<rect x="362" y="21" width="74" height="22" fill="url(#kknurl'+id+')" opacity=".92"/>'+
    '<path d="M362 21 V43 M436 21 V43" stroke="#4a5057" stroke-width="2"/>'+
    '<rect x="218" y="24" width="258" height="5" rx="2.5" fill="rgba(255,255,255,.75)"/>'+
    '<rect x="218" y="38" width="258" height="3.5" rx="1.7" fill="rgba(30,36,42,.28)"/>'+
    '<path d="M478 22 V42" stroke="#4a5057" stroke-width="2.4"/></svg>'}
  var tableKnife=document.createElement('button'); tableKnife.type='button';
  tableKnife.className='ct-table-knife';
  tableKnife.innerHTML=knifeArt('t')+'<span class="ct-knife-tag">paper knife</span>';
  tableKnife.title='Drag to place the knife anywhere — click to pick it up';
  tableKnife.setAttribute('aria-label','Pick up the paper knife');
  main.appendChild(tableKnife);
  /* UI polish: the knife says what it does, on hover or focus only */
  (function(){var tg=tableKnife.querySelector('.ct-knife-tag');
    function on(){tg.textContent='paper knife — I cut'}
    function off(){tg.textContent='paper knife'}
    tableKnife.addEventListener('pointerenter',on);
    tableKnife.addEventListener('pointerleave',off);
    tableKnife.addEventListener('focus',on);
    tableKnife.addEventListener('blur',off)})();

  /* the little scrap in the corner: hint + knife plaque + put it back */
  var tag=document.createElement('div'); tag.className='ct-tabletag';
  tag.innerHTML='<span class="ct-tablehint"></span>';
  var hint=tag.querySelector('.ct-tablehint');
  var knifeBtn=document.createElement('button'); knifeBtn.type='button';
  knifeBtn.className='ct-knife-btn';
  knifeBtn.innerHTML='<span class="ct-knife-art">'+knifeArt('f')+'</span>'+
    '<span class="ct-knife-word">knife</span>';
  var knifeWord=knifeBtn.querySelector('.ct-knife-word');
  knifeBtn.title='Pick up the paper knife';
  knifeBtn.setAttribute('aria-label','Pick up the paper knife');
  knifeBtn.setAttribute('aria-pressed','false');
  var reset=document.createElement('button'); reset.type='button';
  reset.className='ct-reset'; reset.textContent='↺ put ’em back';
  /* lock the table as arranged (B, 2026-12-14: "add a way to lock
     the cards and knife in place after rearranging them") — one
     padlock beside put 'em back. Locked is for reading: cards,
     loose prints, cut pieces and the knife cannot be dragged,
     picked up or cut with, but a tap still zooms and the years,
     form, links and full screen all still work. The lock itself is
     remembered beside the visitor's arrangement, on every display
     shape. It stays locked until unlocked (B, 2026-12-14) --
     only the unlock button unlocks it; put 'em back restores the
     default table and leaves the lock exactly as it was. */
  var LOCK_KEY='bygCuttingTableV8-locked', locked=false;
  try{locked=localStorage.getItem(LOCK_KEY)==='1'}catch(e){}
  var lockBtn=document.createElement('button'); lockBtn.type='button';
  lockBtn.className='ct-lock-btn';
  function lockArt(){
    /* drawn padlock, not a font glyph: shackle shut when locked,
       swung open when not */
    return '<svg viewBox="0 0 36 42" aria-hidden="true">'+
      (locked
        ?'<path d="M9 20v-6a9 9 0 0 1 18 0v6" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/>'
        :'<path d="M9 20v-6a9 9 0 0 1 17.5-2.8" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/>')+
      '<rect x="4" y="18" width="28" height="20" rx="4" fill="currentColor"/>'+
      '<circle cx="18" cy="26.5" r="3.2" fill="'+(locked?'#b85a22':'#efe3cb')+'"/>'+
      '<path d="M18 28v5" stroke="'+(locked?'#b85a22':'#efe3cb')+'" stroke-width="3.4" stroke-linecap="round"/></svg>'}
  function restHint(){
    var v=coarsePtr()?'tap':'click';
    return locked?(focused?'locked — drag to look around':v+' a card — locked in place')
      :(focused?'drag the table to look around':v+' a card — or drag ’em')}
  /* arrow keys, said out loud (B, 2026-12-16) -- mouse only,
     tacked onto the scrap already there, overview only;
     ui-polish.css drops the clause where the table's near
     edge has no room for it */
  function paintHint(){
    hint.textContent=knife?'draw a line across a card':restHint();
    if(!knife&&!focused&&!coarsePtr()){
      var s=document.createElement('span'); s.className='ctArrowHint';
      s.textContent=' — arrow keys work too'; hint.appendChild(s)}}
  function paintLock(){
    root.classList.toggle('ct-locked',locked);
    lockBtn.classList.toggle('on',locked);
    lockBtn.innerHTML=lockArt()+'<span>'+(locked?'unlock':'lock')+'</span>';
    lockBtn.setAttribute('aria-pressed',locked?'true':'false');
    lockBtn.setAttribute('aria-label',locked
      ?'Unlock the cards and knife':'Lock the cards and knife in place');
    lockBtn.title=locked?'Cards and knife are locked — click to unlock'
      :'Lock the cards and knife where they are';
    tableKnife.setAttribute('aria-disabled',locked?'true':'false');
    tableKnife.title=locked?'Knife locked in place — unlock to use it'
      :'Drag to place the knife anywhere — click to pick it up';
    if(!knife)paintHint();
  }
  function setLocked(on){
    locked=!!on;
    if(locked&&knife)setKnife(false);
    try{if(locked)localStorage.setItem(LOCK_KEY,'1');
      else localStorage.removeItem(LOCK_KEY)}catch(e){}
    /* save the arrangement being locked, not an older one */
    if(locked&&laid)save();
    paintLock();
  }
  lockBtn.addEventListener('click',function(){setLocked(!locked)});
  tag.appendChild(knifeBtn); tag.appendChild(lockBtn); tag.appendChild(reset);
  paintLock();
  /* cut size (B, 2026-12-14) — only shows while the knife is up */
  var CUT_SIZES={thin:0,regular:16,wide:48}, cutSize='thin';
  var sizeBox=document.createElement('div'); sizeBox.className='ct-cutsize';
  sizeBox.setAttribute('role','group'); sizeBox.setAttribute('aria-label','Cut size');
  ['thin','regular','wide'].forEach(function(name){
    var b=document.createElement('button'); b.type='button';
    b.className='ct-size-btn'+(name===cutSize?' on':''); b.dataset.size=name;
    b.setAttribute('aria-pressed',name===cutSize?'true':'false');
    b.innerHTML='<span class="ct-size-bar bar-'+name+'"></span>'+name;
    b.addEventListener('click',function(){cutSize=name;
      sizeBox.querySelectorAll('.ct-size-btn').forEach(function(x){
        x.classList.toggle('on',x===b);
        x.setAttribute('aria-pressed',x===b?'true':'false')})});
    sizeBox.appendChild(b);});
  tag.appendChild(sizeBox); document.body.appendChild(tag);
  var back=document.createElement('button'); back.type='button';
  back.className='ct-back'; back.textContent='← whole table';
  document.body.appendChild(back);
  /* one fullscreen icon, moved onto the card being looked at
     (B, 2026-12-14: "place a Fullscreen Icon on the card the user
     is looking at") — drawn brackets, not a font glyph, so it
     reads the same everywhere */
  var fullBtn=document.createElement('button'); fullBtn.type='button';
  fullBtn.className='ct-full-btn';
  fullBtn.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M18 6H6v12M30 6h12v12M42 30v12H30M18 42H6V30" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  fullBtn.title='Full screen';
  fullBtn.setAttribute('aria-label','Full screen');
  var fullClose=document.createElement('button'); fullClose.type='button';
  fullClose.className='ct-full-close'; fullClose.textContent='✕ close';
  fullClose.setAttribute('aria-label','Close full screen');
  document.body.appendChild(fullClose);
  /* the knife in your hand (B, 2026-12-14: "change the cursor into
     it when being used") — a DOM knife, bigger and realer than a
     browser cursor allows, angled like it's held, with the blade
     tip exactly on the pointer. The wrapper is 0x0 at the pointer
     and the art is offset by the tip (4,44 in a 490x64 drawing,
     shown 238px long (a little smaller, B 2026-12-14)), so the tip cannot drift. On touch the whole
     thing rides 34px above the finger, tip and cut line together,
     so the blade stays visible. */
  var handKnife=document.createElement('div'); handKnife.className='ct-hand-knife';
  handKnife.innerHTML='<div class="ct-hand-art">'+knifeArt('h')+'</div>';
  handKnife.setAttribute('aria-hidden','true');
  document.body.appendChild(handKnife);
  function knifePoint(e){return{x:e.clientX,
    y:e.clientY-(e.pointerType==='touch'?34:0)}}
  function moveHand(e){var p=knifePoint(e);
    handKnife.style.left=p.x+'px'; handKnife.style.top=p.y+'px';
    handKnife.classList.add('on')}
  addEventListener('pointermove',function(e){if(knife)moveHand(e)},{passive:true});

  function movables(){return cards.filter(function(c){return c.style.display!=='none'})
    .concat([].slice.call(main.querySelectorAll(':scope > .ct-piece')))}

  /* ---- the table, hand-placed per display shape ------------------- */
  var PCW={'ct-head':1085,lead:920,track:580,schedule:530,'show-history':520,
    notes:720,about:540,'recent-awards':580,awards:520,contact:530,
    appreciation:490,work:215,'ct-footer':660,bitcoin:750};
  var PHW={'ct-head':460,lead:540,track:500,schedule:410,'show-history':410,
    notes:520,about:410,'recent-awards':500,awards:410,contact:410,
    appreciation:400,work:210,'ct-footer':420,bitcoin:540};
  var LAYOUTS={
   /* B arranged the wide table himself again, 2026-12-14 (after
      the Bitcoin education poster): "set the containers as the
      default shown in the picture attached, move the knife below
      the pictures" — every container and print template-matched
      off his 1813x786 screenshot (the unchanged posters and the
      knife itself fixed the camera mapping to about a pixel).
      All eight loose prints now sit in a centre cluster around
      The Work; the footer strip nudged up under Bitcoin. The
      knife lies below the pictures instead of across Central
      Stairs where it sat in the shot, and the user can drag it
      anywhere (B, 2026-12-14); reset brings it back here.
      Later that day B wanted the desktop header "bigger and more
      prominent": the card is wider and taller (cards.css centres
      a near-double name on it), so the centre column only --
      2027 oval, The Work and the prints -- eases down and its
      gaps tighten a little. Table size, every other poster and
      the knife are exactly where B put them. */
   wide:{W:4250,H:1800,w:Object.assign({},PCW,{'ct-footer':720}),knife:[1435,1685],
    prints:{x:1210,y:1065,cols:4,dx:260,dy:250},
    pos:{'show-history':[40,70],awards:[35,760],schedule:[615,25],
     'recent-awards':[600,965],'ct-head':[1180,12],lead:[1260,424],
     work:[1605,892],track:[2300,55],about:[2295,715],
     notes:[2890,35],bitcoin:[2885,595],'ct-footer':[2928,1533],contact:[3640,36],
     appreciation:[3695,726],
     'print-ymca-pool':[1240,895],'print-rose-window':[1930,900],
     'print-ymca-doors':[1620,1135],'print-the-nave':[1240,1130],
     'print-room-36':[1930,1135],'print-factory-floor':[1240,1368],
     'print-central-stairs':[1586,1385],'print-church-chair':[1941,1370]}},
   tall:{W:2820,H:3100,w:Object.assign({},PCW,{'ct-head':1015,'ct-footer':520,bitcoin:600}),knife:[1400,2300],
    prints:{x:1200,y:1145,cols:4,dx:260,dy:248},
    pos:{'show-history':[30,35],awards:[30,700],'recent-awards':[30,1400],
     schedule:[630,25],contact:[650,970],bitcoin:[630,1650],'ct-footer':[650,2860],
     'ct-head':[1190,16],lead:[1230,428],work:[1580,905],
     notes:[1310,1650],about:[2240,25],appreciation:[2245,850],track:[2190,1620]}},
   /* a short touch phone sideways gets the phone treatment,
      adapted to its width (B, 2026-12-14: "can't it be fixed like
      it was fixed for the chalkboard version") — the chalkboard
      sends a coarse pointer up to 980 to the readable phone board,
      never a tiny PC one. Here that is phone-sized posters in
      their own sideways spread, and below, zoom by width with a
      pan for tall cards instead of fitting the whole sheet into
      300px of height at 4px text. Unfolded is tall, not short, so
      it keeps the tall spread; a narrow mouse window is not touch
      and keeps the wide table. */
   landscape:{W:3860,H:1960,knife:[1400,1740],
    w:{'ct-head':620,lead:640,track:520,schedule:470,'show-history':470,
     notes:600,about:470,'recent-awards':520,awards:470,contact:470,
     appreciation:440,work:215,'ct-footer':560,bitcoin:640},
    prints:{x:1080,y:1220,cols:4,dx:250,dy:240},
    pos:{'show-history':[25,25],awards:[25,720],schedule:[530,25],
     'recent-awards':[530,1040],'ct-head':[1200,25],lead:[1190,450],
     work:[1450,950],track:[2080,25],about:[2105,640],
     notes:[2680,25],bitcoin:[2660,600],'ct-footer':[2660,1730],
     contact:[3360,25],appreciation:[3375,740]}},
   phone:{W:1700,H:4600,w:PHW,knife:[12,3320],
    prints:{x:585,y:1430,cols:2,dx:248,dy:238},
    pos:{'show-history':[25,25],awards:[25,785],contact:[25,1610],
     'recent-awards':[15,2320],'ct-head':[600,25],lead:[560,560],
     work:[725,1180],track:[580,2410],'ct-footer':[620,2940],bitcoin:[555,3200],
     schedule:[1180,25],about:[1180,1110],notes:[1140,2075],appreciation:[1180,2800]}}
  };
  function shortTouch(){
    return !deskMode()&&matchMedia('(pointer:coarse)').matches&&innerWidth<=980&&
      innerHeight<=560&&innerWidth>innerHeight}
  function mode(){
    if(shortTouch())return 'landscape';
    if(!deskMode()&&innerWidth<=640)return 'phone';
    var a=stage.clientWidth/Math.max(1,stage.clientHeight);
    return a>=1.55?'wide':'tall'}
  var cur=null, L=null, laid=false, focused=null;
  /* UI polish, browser Back: one entry for being zoomed in, exactly
     like the board. Zoom pushes, moving card to card replaces,
     Back/Esc/the back tag land on the whole table in one step.
     Full screen pushes nothing. */
  var histPushed=false, histApplying=false, kbUsed=false, lastCard=null;
  addEventListener('keydown',function(){kbUsed=true},true);
  addEventListener('pointerdown',function(){kbUsed=false},true);
  function histZoom(id){ if(histApplying)return;
    try{ if(histPushed||(history.state&&history.state.ct)){histPushed=true;history.replaceState({ct:id},'','#'+id)}
      else{history.pushState({ct:id},'','#'+id); histPushed=true} }catch(e){} }
  function histBack(){ if(histApplying||!histPushed||!(history.state&&history.state.ct))return false;
    histPushed=false; history.back(); return true }
  function returnFocus(){ if(kbUsed&&lastCard){try{lastCard.focus({preventScroll:true})}catch(e){}} }
  /* V9 with the bigger desktop header: a V8 arrangement was saved
     around the old small card, so the new one would sit on the
     2027 oval. Fresh positions, B's default; the lock key stays
     V8 on purpose, so a locked table stays locked. */
  function key(){return 'bygCuttingTableV9-'+cur}
  function load(){try{return JSON.parse(localStorage.getItem(key())||'null')}catch(e){return null}}
  function save(){var d={};
    cards.forEach(function(c){d[c.id]={x:parseFloat(c.style.left),y:parseFloat(c.style.top),
      z:parseInt(c.style.zIndex,10)||10}});
    d['ct-knife']={x:parseFloat(tableKnife.style.left),y:parseFloat(tableKnife.style.top)};
    try{localStorage.setItem(key(),JSON.stringify(d))}catch(e){}}
  function layout(){
    cur=mode(); L=LAYOUTS[cur];
    root.classList.toggle('ct-landscape',cur==='landscape');
    main.querySelectorAll(':scope > .ct-piece').forEach(function(x){x.remove()});
    main.style.width=L.W+'px'; main.style.height=L.H+'px';
    var saved=load();
    cards.forEach(function(c,i){
      c.style.display=''; c.style.position='absolute'; c.style.margin='0';
      c.style.width=L.w[c.id]?L.w[c.id]+'px':'';
      var p=L.pos[c.id];
      if(!p){var n=PRINTS.indexOf(c.id),g=L.prints;
        p=[g.x+(n%g.cols)*g.dx, g.y+Math.floor(n/g.cols)*g.dy]}
      var s=saved&&saved[c.id];
      c.style.left=(s&&isFinite(s.x)?s.x:p[0])+'px';
      c.style.top=(s&&isFinite(s.y)?s.y:p[1])+'px';
      c.style.zIndex=(s&&s.z)||(10+i);
    });
    /* History and Awards keep their closed size for good (B,
       2026-12-14: "The Show history and Awards card keeps zooming
       out when the years are opened - it's unreadable") — the years
       scroll inside the card instead of growing it, so the camera
       never has to pull back. Measured closed at every layout, any
       open years put back as they were. */
    ['show-history','awards'].forEach(function(id){var c=byId(id); if(!c)return;
      c.classList.remove('ct-fixedlist'); c.style.height='';
      var open=[].slice.call(c.querySelectorAll('details[open]'));
      open.forEach(function(d){d.open=false});
      c.style.height=c.offsetHeight+'px'; c.classList.add('ct-fixedlist');
      open.forEach(function(d){d.open=true})});
    var ks=saved&&saved['ct-knife'];
    tableKnife.style.left=(ks&&isFinite(ks.x)?ks.x:L.knife[0])+'px';
    tableKnife.style.top=(ks&&isFinite(ks.y)?ks.y:L.knife[1])+'px';
    if(full){full.classList.remove('ct-fullcard');full=null;beforeFull=null;
      root.classList.remove('ct-full')}
    laid=true; focused=null; root.classList.remove('ct-zoomed'); overview(false);
  }
  function bringFront(c){
    var all=movables(); if(all.indexOf(c)<0)all.push(c);
    var zs=all.map(function(k){return parseInt(k.style.zIndex,10)||10});
    var top=Math.max.apply(null,zs);
    if((parseInt(c.style.zIndex,10)||10)===top&&top<54)return;
    if(top>=54){ /* renumber so cards never climb over the knife */
      all.slice().sort(function(a,b){
        return (parseInt(a.style.zIndex,10)||10)-(parseInt(b.style.zIndex,10)||10)})
        .forEach(function(k,i){k.style.zIndex=10+i});
      top=10+all.length-1;
    }
    c.style.zIndex=top+1;
  }

  /* ---- the camera ---------------------------------------------------
     Bench and cards move together; scale never past 1:1, so a print
     (212px on the table) is never rendered past its live cap. */
  var cam={s:1,x:0,y:0};
  function applyCam(anim){
    cards.forEach(function(c){c.classList.toggle('ct-focused',c===focused)});
    main.classList.toggle('ct-cam',!!anim);
    main.style.transform='translate('+cam.x+'px,'+cam.y+'px) scale('+cam.s+')';
    stage.style.backgroundSize=(3420*cam.s)+'px '+(1980*cam.s)+'px';
    stage.style.backgroundPosition=cam.x+'px '+cam.y+'px';
    if(anim)setTimeout(function(){main.classList.remove('ct-cam')},720);
  }
  function overview(anim){
    if(anim===true&&histBack())return; /* popstate does the real work */
    if(!L)return;
    if(anim===true){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
    var w=stage.clientWidth,h=stage.clientHeight;
    cam.s=Math.min(w/L.W,(h-54)/L.H);
    cam.x=(w-L.W*cam.s)/2; cam.y=(h-54-L.H*cam.s)/2;
    focused=null; syncTitle(null); root.classList.remove('ct-zoomed','ct-canfull'); fullBtn.remove();
    paintHint();
    applyCam(anim!==false);
    if(anim===true)returnFocus();
  }
  /* The fullscreen icon lives ON the card being looked at (B,
     2026-12-14), in a corner of the paper itself — so it rides
     the camera, the drag and the card's own crooked angle for
     free. Never in the overview, never on a loose print, and
     "no need to Fullscreen The Work" (B, 2026-12-14). It is
     sized in card px to land at 48px on screen, phone included,
     and steered to the cleanest corner: every candidate is
     scored against the card's real writing and controls, and a
     die-cut's candidates must fit wholly inside the ellipse. */
  function canFull(c){return !!c&&c.id!=='work'&&!c.classList.contains('ct-print')}
  function mountFullBtn(c){
    if(!canFull(c)){fullBtn.remove();return}
    var S=48/cam.s, W=c.offsetWidth, H=c.offsetHeight;
    var cr=c.getBoundingClientRect();
    var mm=getComputedStyle(main).transform;
    var scale=(mm&&mm!=='none'?new DOMMatrix(mm).a:0)||cam.s;
    var m=matrixOf(c), ang=Math.atan2(m.b,m.a);
    var co=Math.cos(ang), si=Math.sin(ang);
    var cx=cr.x+cr.width/2, cy=cr.y+cr.height/2;
    function toCard(x,y){var dx=(x-cx)/scale, dy=(y-cy)/scale;
      return{x:W/2+dx*co+dy*si,y:H/2-dx*si+dy*co}}
    var obstacles=[];
    function addObstacle(r,el){
      var x1=r.x,y1=r.y,x2=r.right,y2=r.bottom;
      var sc=el&&el.closest&&el.closest('.sh-scroll');
      if(sc){var q=sc.getBoundingClientRect();
        x1=Math.max(x1,q.x);y1=Math.max(y1,q.y);
        x2=Math.min(x2,q.right);y2=Math.min(y2,q.bottom)}
      if(x2-x1<1||y2-y1<1)return;
      var p=[[x1,y1],[x2,y1],[x1,y2],[x2,y2]].map(function(v){return toCard(v[0],v[1])});
      var pad=4/cam.s;
      obstacles.push({x1:Math.min.apply(null,p.map(function(v){return v.x}))-pad,
        y1:Math.min.apply(null,p.map(function(v){return v.y}))-pad,
        x2:Math.max.apply(null,p.map(function(v){return v.x}))+pad,
        y2:Math.max.apply(null,p.map(function(v){return v.y}))+pad})}
    var walker=document.createTreeWalker(c,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){var n=walker.currentNode, el=n.parentElement;
      if(!n.textContent.trim()||!el||
         el.closest('svg,script,style,.ct-full-btn,.ct-fair-art'))continue;
      var range=document.createRange(); range.selectNodeContents(n);
      [].forEach.call(range.getClientRects(),function(r){addObstacle(r,el)})}
    c.querySelectorAll('a,button,input,textarea,select,summary,img,.dnc-qr,.dnc-qr2')
      .forEach(function(el){if(el!==fullBtn)addObstacle(el.getBoundingClientRect(),el)});
    var cands=[];
    if(c.classList.contains('ct-diecut')){
      [-45,-135,45,135,-30,-60,-120,-150,30,60,120,150,-90,90,0,180]
      .forEach(function(deg){
        var t=deg*Math.PI/180;
        function fits(k){var x=W/2+Math.cos(t)*W/2*k-S/2,
                              y=H/2+Math.sin(t)*H/2*k-S/2;
          return [[x,y],[x+S,y],[x,y+S],[x+S,y+S]].every(function(p){
            var u=(p[0]-W/2)/(W/2), v=(p[1]-H/2)/(H/2);
            return u*u+v*v<=0.96})}
        var lo=0,hi=1;
        for(var i=0;i<28;i++){var mid=(lo+hi)/2; if(fits(mid))lo=mid; else hi=mid}
        cands.push({x:W/2+Math.cos(t)*W/2*lo-S/2,
                    y:H/2+Math.sin(t)*H/2*lo-S/2,name:deg+'deg'})});
    }else{
      var ix=Math.max(c.clientLeft+2/cam.s,3/cam.s),
          iy=Math.max(c.clientTop+2/cam.s,3/cam.s);
      cands=[{x:W-ix-S,y:iy,name:'top-right'},{x:ix,y:iy,name:'top-left'},
             {x:W-ix-S,y:H-iy-S,name:'bottom-right'},
             {x:ix,y:H-iy-S,name:'bottom-left'}];
    }
    if(cur==='landscape'){ /* on the part of the card you can see */
      var seen=cands.filter(function(p){return p.y*cam.s<stage.clientHeight-100});
      if(seen.length)cands=seen}
    var best=null;
    cands.forEach(function(p,i){
      var score=i*40; /* a whisper of preference for the first corners */
      obstacles.forEach(function(o){
        var ox=Math.min(p.x+S,o.x2)-Math.max(p.x,o.x1),
            oy=Math.min(p.y+S,o.y2)-Math.max(p.y,o.y1);
        if(ox>0&&oy>0)score+=ox*oy*10});
      if(!best||score<best.score)best={x:p.x,y:p.y,name:p.name,score:score}});
    fullBtn.dataset.corner=best.name;
    fullBtn.style.width=S+'px'; fullBtn.style.height=S+'px';
    fullBtn.style.left=(best.x-c.clientLeft)+'px';
    fullBtn.style.top=(best.y-c.clientTop)+'px';
    c.appendChild(fullBtn);
  }
  function zoomTo(c,anim){
    if(!c||c.style.display==='none')return;
    var w=stage.clientWidth,h=stage.clientHeight;
    var cw=c.offsetWidth,ch=c.offsetHeight;
    var cx=(parseFloat(c.style.left)||0)+cw/2, cy=(parseFloat(c.style.top)||0)+ch/2;
    if(cur==='landscape'){
      /* zoom by width, top of the poster first, drag to read down
         it. A print still never passes 1:1 (the photo cap); a
         poster at its real size, not a giant crop of its head. */
      cam.s=Math.min(1,(w-160)/cw);
      cam.x=w/2-cx*cam.s;
      cam.y=ch*cam.s<=h-64?(h-56)/2-cy*cam.s
        :10-(parseFloat(c.style.top)||0)*cam.s;
    }else{
      /* whole container in frame, neighbours' beginnings where the
         screen allows, never past 1:1 (the photo cap) */
      cam.s=Math.min(1,(w-16)/(cw+170),(h-76)/(ch+64));
      cam.x=w/2-cx*cam.s; cam.y=(h-56)/2-cy*cam.s;
    }
    focused=c; lastCard=c; syncTitle(c); root.classList.add('ct-zoomed');
    if(c.id)histZoom(c.id);
    root.classList.toggle('ct-canfull',canFull(c));
    mountFullBtn(c);
    bringFront(c);
    paintHint();
    applyCam(anim!==false);
  }
  back.addEventListener('click',function(){overview(true)});

  /* ---- every container full screen (B, 2026-12-14) -----------------
     The camera comes down until the container alone fills the
     screen — neighbours, knife and ruler put away, poster and
     die-cut shape kept, years/form/links/QR all still working.
     Native full screen where the browser allows it, the same
     in-page view where it doesn't. Loose prints are not containers
     and any artwork photo is capped at 212px, full screen
     included. Dragging and cutting stay table things. Close or
     Esc returns to the exact camera you left. */
  var full=null, beforeFull=null, fullNative=false;
  function fitFull(anim){
    if(!full)return;
    var w=stage.clientWidth,h=stage.clientHeight;
    var r=full.getBoundingClientRect(), st=stage.getBoundingClientRect();
    var bw=r.width/cam.s, bh=r.height/cam.s;
    var cx=(r.x+r.width/2-st.x-cam.x)/cam.s, cy=(r.y+r.height/2-st.y-cam.y)/cam.s;
    /* sideways, full screen reads by width too, top first */
    var s=cur==='landscape'?Math.min(1.18,(w-96)/bw)
      :Math.min((w-28)/bw,(h-28)/bh);
    full.querySelectorAll('img:not(.gstar)').forEach(function(i){
      if(i.offsetWidth)s=Math.min(s,212/i.offsetWidth)});
    cam.s=s; cam.x=w/2-cx*s;
    cam.y=cur==='landscape'&&bh*s>h-20?10-(cy-bh/2)*s:h/2-cy*s;
    applyCam(anim!==false);
  }
  function enterFull(c){
    if(!canFull(c)||c.style.display==='none')return;
    if(knife)setKnife(false);
    beforeFull={s:cam.s,x:cam.x,y:cam.y,focused:focused};
    full=c; focused=c; bringFront(c);
    root.classList.add('ct-zoomed','ct-full'); c.classList.add('ct-fullcard');
    fitFull(true);
    try{var q=root.requestFullscreen&&root.requestFullscreen();
      if(q&&q.catch)q.catch(function(){})}catch(e){}
  }
  function exitFull(){
    if(!full)return;
    full.classList.remove('ct-fullcard'); full=null; fullNative=false;
    root.classList.remove('ct-full');
    if(document.fullscreenElement&&document.exitFullscreen){
      try{var q=document.exitFullscreen(); if(q&&q.catch)q.catch(function(){})}catch(e){}}
    if(beforeFull){cam.s=beforeFull.s; cam.x=beforeFull.x; cam.y=beforeFull.y;
      focused=beforeFull.focused; beforeFull=null;
      root.classList.toggle('ct-zoomed',!!focused);
      root.classList.toggle('ct-canfull',canFull(focused));
      mountFullBtn(focused);
      /* the donation poster may have grown full screen; the frozen
         camera would crop its foot, so that one card refits */
      if(focused&&focused.id==='appreciation')zoomTo(focused,false);
      else applyCam(true)}
  }
  fullBtn.addEventListener('click',function(){if(focused)enterFull(focused)});
  /* DONATION POSTER TRAVELS WITH ITS WORDS 2026-12-14 (B's board
     screenshot: the border was hiding the fresh-address note).
     Here the poster already grows with its contents -- CSS border
     and all -- but the camera that framed the any-amount card
     cropped the taller generated/custom states. Any height change
     refits the card being looked at, full screen included; the
     overview keeps B's arrangement, the poster simply taller.
     Phone column reflows by itself. Donation logic untouched. */
  (function(){var c=byId('appreciation'); if(!c||!window.ResizeObserver)return;
    var t,h=c.offsetHeight;
    new ResizeObserver(function(){clearTimeout(t); t=setTimeout(function(){
      if(!c.offsetHeight||c.offsetHeight===h)return; h=c.offsetHeight;
      if(full===c)fitFull(false);
      else if(focused===c&&!knife)zoomTo(c,false);
    },80)}).observe(c)})();
  fullClose.addEventListener('click',exitFull);
  document.addEventListener('fullscreenchange',function(){
    if(document.fullscreenElement){
      if(full){fullNative=true; fitFull(false)}
      else if(document.exitFullscreen)document.exitFullscreen();
    }else if(full&&fullNative)exitFull(); /* browser Esc */
  });
  /* a table link read full screen still travels the table */
  stage.addEventListener('click',function(e){
    if(!full)return;
    var a=e.target.closest('a[href^="#"]'); if(!a)return;
    var t=byId(a.getAttribute('href').slice(1)); if(!t)return;
    e.preventDefault(); exitFull(); zoomTo(t);
  },true);
  function designPoint(e){var r=stage.getBoundingClientRect();
    var p=knife?knifePoint(e):{x:e.clientX,y:e.clientY};
    return{x:(p.x-r.left-cam.x)/cam.s,y:(p.y-r.top-cam.y)/cam.s}}

  /* ---- click to zoom, drag to rearrange, drag the table to pan ---- */
  var EXEMPT='a,button,input,textarea,select,summary,label,iframe,[contenteditable]';
  var drag=null;
  function swallowClick(){
    var f=function(ev){ev.preventDefault();ev.stopPropagation();
      removeEventListener('click',f,true)};
    addEventListener('click',f,true);
    setTimeout(function(){removeEventListener('click',f,true)},350)}
  stage.addEventListener('pointerdown',function(e){
    if(!laid||e.button>0)return;
    if(full){
      /* a tall poster full screen sideways is read by dragging it
         up; its controls and years list keep their own touches */
      if(cur!=='landscape'||!e.target.closest('main > section')||
         e.target.closest(EXEMPT)||e.target.closest('.sh-scroll'))return;
      drag={c:full,pan:true,locked:locked,id:e.pointerId,sx:e.clientX,sy:e.clientY,
        hash:null,on:false,ox:parseFloat(full.style.left)||0,
        oy:parseFloat(full.style.top)||0,cx:cam.x,cy:cam.y};
      return}
    if(e.target.closest('.ct-full-btn'))return; /* the icon on the card */
    if(knife){startCut(e);return}
    if(e.target.closest('.ct-table-knife')){ /* drag it anywhere;
       a plain click/tap (no drag) falls through to pick it up */
      drag={c:tableKnife,knifeDrag:true,locked:locked,id:e.pointerId,sx:e.clientX,sy:e.clientY,
        hash:null,on:false,ox:parseFloat(tableKnife.style.left)||0,
        oy:parseFloat(tableKnife.style.top)||0,cx:cam.x,cy:cam.y};
      return}
    var c=e.target.closest('.ct-piece')||e.target.closest('main > section');
    var a=e.target.closest('a[href^="#"]');
    var hash=a&&a.getAttribute('href').slice(1);
    var exempt=!!e.target.closest(EXEMPT);
    /* real controls work on the card you are looking at; a hash link
       is a camera move, not a page jump */
    if(c&&exempt&&!hash&&focused===c)return;
    /* zoomed on History/Awards, the years list is for scrolling,
       not for dragging the card out from under the reader */
    if(c&&focused===c&&e.target.closest('.sh-scroll'))return;
    if(c&&exempt&&e.target.closest('a')&&!hash&&!focused&&c.id==='ct-head')return; /* Bitcoin */
    /* zoomed on a tall poster sideways, a drag reads down it
       rather than moving the paper; rearrange it in the overview */
    var pan=cur==='landscape'&&c&&focused===c&&
      c.offsetHeight*cam.s>stage.clientHeight-60;
    drag={c:c,pan:pan,locked:locked,id:e.pointerId,sx:e.clientX,sy:e.clientY,hash:hash,on:false,
      ox:c?parseFloat(c.style.left)||0:0,oy:c?parseFloat(c.style.top)||0:0,
      cx:cam.x,cy:cam.y};
  });
  addEventListener('pointermove',function(e){
    if(cutting&&e.pointerId===cutting.id){e.preventDefault();moveCut(e);return}
    if(!drag||e.pointerId!==drag.id)return;
    if(drag.dead){e.preventDefault();return} /* no text selection either */
    var dx=e.clientX-drag.sx, dy=e.clientY-drag.sy;
    if(!drag.on){
      if(Math.hypot(dx,dy)<6)return;
      /* locked paper never moves: in the overview a drag does
         nothing; zoomed, it pans the camera like the empty table,
         so reading still works without shifting the arrangement */
      if((!drag.c||drag.locked||drag.pan)&&!focused){drag.dead=true;e.preventDefault();
        root.classList.add('ct-grabbing'); /* and no text selection to steal the next drag */
        if(getSelection)getSelection().removeAllRanges(); return} /* whole table stays put */
      drag.on=true; main.classList.remove('ct-cam');
      if(drag.c&&!drag.locked&&!drag.pan){if(!drag.knifeDrag)bringFront(drag.c); drag.c.classList.add('ct-dragging')}
      root.classList.add('ct-grabbing');
    }
    e.preventDefault();
    if(drag.c&&!drag.locked&&!drag.pan){
      drag.c.style.left=(drag.ox+dx/cam.s)+'px';
      drag.c.style.top=(drag.oy+dy/cam.s)+'px';
    }else{cam.x=drag.cx+dx; cam.y=drag.cy+dy; applyCam(false)}
  },{passive:false});
  function end(e){
    if(cutting&&e.pointerId===cutting.id){finishCut(e);return}
    if(!drag||e.pointerId!==drag.id)return;
    var d=drag; drag=null;
    root.classList.remove('ct-grabbing');
    if(d.dead){swallowClick();return}
    if(d.on){
      if(d.c&&!d.locked&&!d.pan){d.c.classList.remove('ct-dragging'); save()}
      swallowClick(); return;
    }
    if(e.type==='pointercancel'||d.knifeDrag)return; /* knife click picks it up below */
    /* a plain click/tap */
    if(d.hash&&byId(d.hash)){swallowClick(); zoomTo(byId(d.hash)); return}
    if(d.c&&focused!==d.c){swallowClick(); zoomTo(d.c)}
  }
  addEventListener('pointerup',end);
  addEventListener('pointercancel',end);
  tableKnife.addEventListener('click',function(e){if(locked)return; setKnife(true);moveHand(e)});

  /* ---- the paper knife ----------------------------------------------
     It lies on the table; click it to pick it up (zoomed in, the
     fixed plaque does the same job). Draw a straight line across a
     card — ruler and blade, the line extended through the whole
     card — and the card splits into two paper pieces along it,
     content cut through, fresh light edge. Thin / regular / wide
     take a real strip out. Pieces drag separately and can be cut
     again. Cuts are session-only; reset makes every card whole.
     A cut piece is paper: its links and fields stop working until
     reset. Esc or done puts the knife back on the table. */
  var knife=false, cutting=null, cutSvg=null, pieceData=new WeakMap();
  function setKnife(on){if(on&&locked)on=false; knife=on;
    root.classList.toggle('ct-knife',on);
    knifeBtn.classList.toggle('on',on);
    knifeWord.textContent=on?'done':'knife';
    knifeBtn.setAttribute('aria-pressed',on?'true':'false');
    knifeBtn.setAttribute('aria-label',on?'Put the paper knife down':'Pick up the paper knife');
    paintHint();
    if(!on){handKnife.classList.remove('on');
      if(cutSvg){cutSvg.remove();cutSvg=null;cutting=null}}}
  knifeBtn.addEventListener('click',function(e){if(locked)return; setKnife(!knife);if(knife)moveHand(e)});
  addEventListener('keydown',function(e){
    if(e.key!=='Escape')return;
    if(full)exitFull(); else if(knife)setKnife(false); else if(focused)overview(true)});
  addEventListener('popstate',function(e){
    var id=e.state&&e.state.ct; histApplying=true;
    try{
      if(id){ histPushed=true; var t=byId(id);
        if(t&&focused!==t){ if(full)exitFull(); zoomTo(t) } }
      else{ histPushed=false;
        if(full)exitFull();
        if(focused)overview(true);
        else{try{history.replaceState(null,'',location.pathname+location.search)}catch(err){}} }
    }finally{histApplying=false} });
  /* UI polish: cards are keyboard stops (a group, never a button
     around links and a form), Enter zooms, tabbing into a card
     brings the camera, arrows walk the table. */
  cards.forEach(function(cd){
    cd.tabIndex=0; cd.setAttribute('role','group');
    var hd=cd.querySelector('h1,h2');
    cd.setAttribute('aria-label',((hd&&hd.textContent.trim())||cd.id)+' — press Enter for a closer look');
    cd.addEventListener('keydown',function(e){
      if(e.target!==cd)return;
      if(e.key==='Enter'||e.key===' '){e.preventDefault(); if(focused!==cd)zoomTo(cd)}})});
  document.addEventListener('focusin',function(e){
    if(full||knife||!laid)return;
    var cd=e.target.closest&&e.target.closest('main > section');
    if(!cd||e.target===cd||cd.id==='ct-head')return;
    if(focused!==cd)zoomTo(cd)});
  /* CLOSEST NEIGHBOUR, ALL FOUR ARROWS (B, 2026-12-16: "when
     using the arrow keys can we get them to move to the closet
     neighbor up down left right, rn it's skipping all over the
     place"). Left/right used to walk the table in order and
     up/down counted sideways distance triple and wrapped to the
     far row -- that was the skipping. Now every arrow reads the
     positions the cards actually lie in, a rearranged table
     included: a neighbour that way must actually lie that way,
     its near edge past this card's far edge and its centre no
     more than twice as far sideways as it is ahead, so a card
     that is really below never answers Right and a far corner
     never answers Down. Among those, the closest edges win,
     sideways edge gap counted double and centre offset a
     quarter, so alignment helps without a distant lined-up card
     beating the close one. No wrap: at an edge the camera stays
     put. Header and prints stay in the set, as before. Only if
     nothing lies cleanly that way does an overlapping card
     count, for a table dragged into a pile. Never in a field,
     the knife or full screen; a History/Awards list with the
     focus inside it scrolls first and only hands the key over
     at its end. The phone column never gets here: it returns
     far above, so its page scroll is untouched. */
  addEventListener('keydown',function(e){
    if(!focused||full||knife||document.fullscreenElement)return;
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(e.key)<0)return;
    if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    var a=document.activeElement;
    if(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'||a.tagName==='SELECT'||a.isContentEditable))return;
    var live=cards.filter(function(x){return x.style.display!=='none'});
    if(live.indexOf(focused)<0)return;
    var horiz=e.key==='ArrowLeft'||e.key==='ArrowRight';
    var dir=(e.key==='ArrowRight'||e.key==='ArrowDown')?1:-1;
    if(!horiz){
      var sc=a&&a.closest?a.closest('.sh-scroll'):null;
      if(sc&&focused.contains(sc)&&
         ((dir>0&&sc.scrollTop+sc.clientHeight<sc.scrollHeight-1)||
          (dir<0&&sc.scrollTop>0)))return; /* the list is being read */ }
    function rect(x){return {x:parseFloat(x.style.left)||0,y:parseFloat(x.style.top)||0,
                              w:x.offsetWidth,h:x.offsetHeight}}
    var c=rect(focused),cx=c.x+c.w/2,cy=c.y+c.h/2,pool=[],piled=[];
    live.forEach(function(x){ if(x===focused)return;
      var q=rect(x),ahead,cross,gap,side;
      if(horiz){
        ahead=(q.x+q.w/2-cx)*dir; cross=Math.abs(q.y+q.h/2-cy);
        gap=dir>0?q.x-(c.x+c.w):c.x-(q.x+q.w);
        side=Math.max(0,c.y-(q.y+q.h),q.y-(c.y+c.h)); }
      else{
        ahead=(q.y+q.h/2-cy)*dir; cross=Math.abs(q.x+q.w/2-cx);
        gap=dir>0?q.y-(c.y+c.h):c.y-(q.y+q.h);
        side=Math.max(0,c.x-(q.x+q.w),q.x-(c.x+c.w)); }
      if(ahead<=0||cross>2*ahead)return;
      var cand={x:x,score:Math.max(0,gap)+2*side+cross/4};
      if(gap>=-4)pool.push(cand);
      else if(ahead>(horiz?c.w:c.h)/4&&
              q.x<c.x+c.w&&c.x<q.x+q.w&&q.y<c.y+c.h&&c.y<q.y+q.h)piled.push(cand) });
    var pick=null;
    (pool.length?pool:piled).forEach(function(q){
      if(!pick||q.score<pick.score)pick=q });
    if(!pick)return; /* an edge of the table: stay put, no wrap */
    e.preventDefault();
    zoomTo(pick.x);
    try{pick.x.focus({preventScroll:true})}catch(err){} });

  function startCut(e){if(locked)return; e.preventDefault();
    var p=designPoint(e); cutting={id:e.pointerId,a:p,b:p};
    cutSvg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    cutSvg.setAttribute('class','ct-cutline');
    cutSvg.setAttribute('width',L.W); cutSvg.setAttribute('height',L.H);
    cutSvg.innerHTML='<line class="cut-strip" style="stroke-width:'+
      Math.max(2,CUT_SIZES[cutSize])+'"/><line class="ruler-edge"/><line class="blade"/>';
    main.appendChild(cutSvg); moveCut(e);
    try{stage.setPointerCapture(e.pointerId)}catch(err){}}
  function moveCut(e){if(!cutting)return; cutting.b=designPoint(e);
    cutSvg.querySelectorAll('line').forEach(function(l){
      l.setAttribute('x1',cutting.a.x);l.setAttribute('y1',cutting.a.y);
      l.setAttribute('x2',cutting.b.x);l.setAttribute('y2',cutting.b.y)})}
  function finishCut(e){var a=cutting.a,b=designPoint(e);
    cutting=null; if(cutSvg){cutSvg.remove();cutSvg=null}
    if(Math.hypot(b.x-a.x,b.y-a.y)<40)return;
    var hit=movables().sort(function(x,y){
        return (parseInt(y.style.zIndex,10)||10)-(parseInt(x.style.zIndex,10)||10)})
      .map(function(c){return{c:c,a:toLocal(c,a),b:toLocal(c,b),d:dataOf(c)}})
      .filter(function(t){for(var i=0;i<=40;i++){
          var p={x:t.a.x+(t.b.x-t.a.x)*i/40,y:t.a.y+(t.b.y-t.a.y)*i/40};
          if(inPoly(p,t.d.poly))return true} return false})[0];
    if(hit){if(focused===hit.c)focused=null; split(hit.c,hit.d,hit.a,hit.b)}}

  function dataOf(c){
    if(pieceData.has(c))return pieceData.get(c);
    var w=c.offsetWidth,h=c.offsetHeight;
    /* a die-cut card's paper is the ellipse itself, sampled fine
       enough that cut pieces keep a smooth curved edge — and a
       line through an empty corner hits nothing */
    if(c.classList.contains('ct-diecut')){
      var poly=[];
      for(var i=0;i<96;i++){var t=i/96*Math.PI*2;
        poly.push({x:w/2+Math.cos(t)*w/2,y:h/2+Math.sin(t)*h/2})}
      return{poly:poly,cuts:[],w:w,h:h,src:c}}
    return{poly:[{x:0,y:0},{x:w,y:0},{x:w,y:h},{x:0,y:h}],cuts:[],w:w,h:h,src:c}}
  function matrixOf(c){var t=getComputedStyle(c).transform;
    return t&&t!=='none'?new DOMMatrix(t):new DOMMatrix()}
  function toLocal(c,p){ /* main coords -> the card's own paper coords */
    var m=matrixOf(c).inverse(), ox=c.offsetWidth/2, oy=c.offsetHeight/2;
    var q=new DOMPoint(p.x-(parseFloat(c.style.left)||0)-ox,
                       p.y-(parseFloat(c.style.top)||0)-oy).matrixTransform(m);
    return{x:q.x+ox,y:q.y+oy}}
  function inPoly(p,poly){var inside=false;
    for(var i=0,j=poly.length-1;i<poly.length;j=i++){
      var a=poly[i],b=poly[j];
      if(((a.y>p.y)!==(b.y>p.y))&&(p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x))inside=!inside}
    return inside}
  function area(poly){var s=0;
    for(var i=0,j=poly.length-1;i<poly.length;j=i++)s+=(poly[j].x+poly[i].x)*(poly[j].y-poly[i].y);
    return Math.abs(s/2)}
  function side(p,a,d){return d.x*(p.y-a.y)-d.y*(p.x-a.x)}
  function clipHalf(poly,a,d,sign){var out=[];
    for(var i=0;i<poly.length;i++){
      var p=poly[i],q=poly[(i+poly.length-1)%poly.length];
      var sp=sign*side(p,a,d),sq=sign*side(q,a,d);
      if(sp>=-0.01){if(sq<-0.01)out.push(lerp(q,p,sq/(sq-sp)));out.push(p)}
      else if(sq>=-0.01)out.push(lerp(q,p,sq/(sq-sp)))}
    return out}
  function lerp(p,q,t){return{x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t}}
  function clipSeg(seg,a,d,sign){
    var s0=sign*side(seg[0],a,d),s1=sign*side(seg[1],a,d);
    if(s0<-0.01&&s1<-0.01)return null;
    return[s0<-0.01?lerp(seg[0],seg[1],s0/(s0-s1)):seg[0],
           s1<-0.01?lerp(seg[0],seg[1],s0/(s0-s1)):seg[1]]}

  function split(c,d,a,b){
    var dir={x:b.x-a.x,y:b.y-a.y}, len=Math.hypot(dir.x,dir.y);
    dir={x:dir.x/len,y:dir.y/len};
    /* regular/wide: each half is clipped at its own edge of the
       strip, so that much paper is really gone between them */
    var strip=CUT_SIZES[cutSize];
    var halves=[1,-1].map(function(sign){
      var edge={x:a.x-dir.y*sign*strip/2,y:a.y+dir.x*sign*strip/2};
      return{sign:sign,edge:edge,poly:clipHalf(d.poly,edge,dir,sign)}});
    if(halves.some(function(t){return t.poly.length<3||area(t.poly)<900}))return;
    var transform=getComputedStyle(c).transform;
    var left=parseFloat(c.style.left)||0, top=parseFloat(c.style.top)||0;
    var z=parseInt(c.style.zIndex,10)||10;
    var template=d.template;
    if(!template){template=c.cloneNode(true);
      template.querySelectorAll('.ct-grip,.ct-full-btn').forEach(function(g){g.remove()});
      template.removeAttribute('style')}
    /* each piece's fresh edge: its own cut line inside the paper */
    halves.forEach(function(t){
      var on=t.poly.filter(function(p){return Math.abs(side(p,t.edge,dir))<0.6});
      t.fresh=null;
      if(on.length>=2){var best=0;
        on.forEach(function(p){on.forEach(function(q){
          var dd=Math.hypot(p.x-q.x,p.y-q.y); if(dd>best){best=dd;t.fresh=[p,q]}})})}});
    if(c.classList.contains('ct-piece'))c.remove(); else c.style.display='none';
    halves.forEach(function(t,i){
      var w=document.createElement('div'); w.className='ct-piece';
      w.dataset.card=d.src.id||c.id; w.dataset.cut=cutSize;
      /* pieces spring a few px apart along the cut's normal */
      var mm=matrixOf(c); mm.e=0; mm.f=0;
      var spring=strip?3:7;
      var n=new DOMPoint(-dir.y*t.sign*spring,dir.x*t.sign*spring).matrixTransform(mm);
      w.style.cssText='left:'+(left+n.x)+'px;top:'+(top+n.y)+'px;width:'+d.w+
        'px;height:'+d.h+'px;z-index:'+(z+i)+
        (transform&&transform!=='none'?';transform:'+transform:'');
      var sec=template.cloneNode(true);
      sec.style.cssText='position:absolute;left:0;top:0;margin:0;width:'+d.w+
        'px;height:'+d.h+'px;transform:none;box-shadow:none;clip-path:polygon('+
        t.poly.map(function(p){return p.x.toFixed(1)+'px '+p.y.toFixed(1)+'px'}).join(',')+')';
      w.appendChild(sec);
      var cuts=d.cuts.map(function(sg){return clipSeg(sg,t.edge,dir,t.sign)})
        .filter(Boolean); if(t.fresh)cuts.push(t.fresh);
      var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('class','ct-freshedge');
      svg.setAttribute('width',d.w); svg.setAttribute('height',d.h);
      svg.innerHTML=cuts.map(function(sg){
        return '<line x1="'+sg[0].x+'" y1="'+sg[0].y+'" x2="'+sg[1].x+'" y2="'+sg[1].y+'"/>'}).join('');
      w.appendChild(svg); main.appendChild(w);
      pieceData.set(w,{poly:t.poly,cuts:cuts,w:d.w,h:d.h,src:d.src,template:template});
      bringFront(w);
    });
  }


  /* opening years never moves the camera (B, 2026-12-14: the card
     "keeps zooming out when the years are opened - it's
     unreadable"). History and Awards are fixed at their closed
     size and the years scroll inside, in zoom and full screen
     alike, so text stays exactly the size it was. */
  main.addEventListener('toggle',function(e){
    var c=e.target.closest&&e.target.closest('main > section');
    if(!c||!laid)return; bringFront(c);
  },true);

  reset.addEventListener('click',function(){
    try{localStorage.removeItem(key())}catch(e){}
    /* put 'em back means the default table -- never an unlock (B,
       2026-12-14: "the lock should work even when you press the
       put em all back" / "it should stay locked until unlocked").
       Locked stays locked on the default arrangement, reload
       included (the lock key is untouched, the arrangement key
       is gone); unlocked stays unlocked. Only the padlock changes
       the lock. */
    setKnife(false); layout(); paintLock(); /* whole cards again, whole table */
  });

  var rt;
  addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){
    if(phoneFlow()){location.reload();return}
    if(!laid)return;
    if(full){fitFull(false);return}
    if(mode()!==cur)layout();
    else if(focused)zoomTo(focused,false); else overview(false);
  },220)});

  /* wait for prints + handwriting so card heights are the real ones */
  /* UI polish: prints carry their real width/height, so card heights
     are real before a photo lands. Handwriting only. A deep link
     lands on its card with the whole table underneath for Back. */
  var ready=(document.fonts&&document.fonts.ready)||Promise.resolve();
  Promise.race([ready,new Promise(function(r){setTimeout(r,1500)})]).then(function(){
    layout();
    var id=location.hash.slice(1), t=id&&byId(id);
    if(t&&cards.indexOf(t)>=0)zoomTo(t,false)});
  /* a small handle for tests */
  window.__ctTable={zoomTo:function(id){zoomTo(byId(id))},overview:overview,
    full:function(id){enterFull(byId(id))},closeFull:exitFull,
    cam:function(){return {s:cam.s,x:cam.x,y:cam.y,mode:cur,focused:focused&&focused.id,full:full&&full.id,locked:locked}}};
})();
