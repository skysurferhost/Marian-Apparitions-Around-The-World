/* Sky Surfer visitor calendar — local, no external libraries. */
(()=>{'use strict';
const F=window.SSFeast,$=id=>document.getElementById(id);
let records=[],selectPlace=()=>{},year=defaultYear(),month=year===new Date().getFullYear()?new Date().getMonth():0,selectedDay=null,initialized=false;
function defaultYear(now=new Date()){return now.getFullYear()+(now.getMonth()===11?1:0);}
let automaticYear=true;
const all=()=>F.entries(records,undefined,year).filter(e=>e.d&&e.d.getFullYear()===year);
const title=p=>p.name+(p.year?' — '+p.year:'');
const place=p=>[p.geo?.city,p.geo?.state,p.geo?.country||p.region].filter(Boolean).join(', ');
const code=p=>{const c=(window.SKY_SURFER_COUNTRY_CODES||{})[p.geo?.country||p.region];return /^[a-z]{2}$/i.test(c||'')?c.toLowerCase():'';};
function node(tag,txt,cls){const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n;}
function btn(txt,click,cls){const b=node('button',txt,cls);b.type='button';b.onclick=click;return b;}
function render(){if(!initialized)return;const grid=$('feastCalendarGrid'),heading=$('feastMonthHeading'),results=$('feastMonthResults');heading.textContent=F.months[month]+' '+year;$('feastCalendarYear').value=year;grid.replaceChildren();results.replaceChildren();const entries=all().filter(e=>e.d.getMonth()===month),first=new Date(year,month,1).getDay(),last=new Date(year,month+1,0).getDate();for(const w of ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'])grid.append(node('span',w,'ss-cal-weekday'));for(let i=0;i<first;i++)grid.append(node('span','','ss-cal-empty'));for(let d=1;d<=last;d++){const matches=entries.filter(e=>e.d.getDate()===d),b=btn(String(d),()=>{selectedDay=selectedDay===d?null:d;render();},'ss-cal-day');b.disabled=!matches.length;b.classList.toggle('has-events',!!matches.length);b.setAttribute('aria-pressed',String(d===selectedDay));b.setAttribute('aria-label',F.months[month]+' '+d+(matches.length?' — '+matches.length+' feast day'+(matches.length===1?'':'s'):''));if(matches.length)b.append(node('span','','ss-cal-dot'));grid.append(b);}const visible=selectedDay===null?entries:entries.filter(e=>e.d.getDate()===selectedDay);if(selectedDay!==null)results.append(btn('Show all dates this month',()=>{selectedDay=null;render();},'ss-cal-reset'));if(!visible.length)results.append(node('p','No assigned feast days this month.','ss-cal-note'));for(const e of visible){const b=btn('',()=>selectPlace(e.p),'ss-cal-event'),text=node('span',null,'ss-cal-event-text'),flag=code(e.p);if(flag){const img=node('img');img.src='flags/'+flag+'.png';img.alt='';b.append(img);}text.append(node('strong',title(e.p)),node('small',place(e.p)),node('span','Feast Day: '+F.labelDate(e.d)+(e.v.region?' · '+e.v.region:''),'ss-cal-event-date'));b.append(text,node('span','›','ss-cal-arrow'));results.append(b);} $('feastCalendarNote').textContent='The calendar shows assigned celebrations for '+year+'. Downloads follow your selected period and are independent of the directory search.';}
function shift(step){const d=new Date(year,month+step,1);if(d.getFullYear()<1900||d.getFullYear()>2100)return;automaticYear=false;year=d.getFullYear();month=d.getMonth();selectedDay=null;render();}
function init(ps,cb){records=ps;selectPlace=cb;if(initialized){render();return;}initialized=true;const y=$('feastCalendarYear');for(let i=1900;i<=2100;i++){const o=node('option',String(i));o.value=i;y.append(o);}y.value=year;y.onchange=()=>{automaticYear=false;year=+y.value;selectedDay=null;render();};$('feastMonthPrev').onclick=()=>shift(-1);$('feastMonthNext').onclick=()=>shift(1);$('feastCalendarToday').onclick=()=>{automaticYear=false;year=new Date().getFullYear();month=new Date().getMonth();selectedDay=null;render();};$('feastDownload').onclick=()=>{const m=$('feastDownloadMonth').value;download(new Blob([F.ics(records,p=>F.list(p.feastDays).filter(v=>{const d=F.date(v,year);return d?.getFullYear()===year&&(m==='all'||d.getMonth()===+m);}),year)],{type:'text/calendar;charset=utf-8'}),'marian-feast-days-'+year+(m==='all'?'':'-'+String(+m+1).padStart(2,'0'))+'.ics');};$('feastPdf').onclick=()=>runPdf(false);$('feastPrint').onclick=()=>runPdf(true);const period=$('feastDownloadMonth');for(let m=0;m<12;m++){const o=node('option',F.months[m]);o.value=m;period.append(o);}function refreshYear(){if(automaticYear&&year!==defaultYear()){year=defaultYear();month=year===new Date().getFullYear()?new Date().getMonth():0;selectedDay=null;render();}}document.addEventListener('visibilitychange',refreshYear);window.addEventListener('focus',refreshYear);setInterval(refreshYear,60000);render();}
function download(blob,name){const u=URL.createObjectURL(blob),a=node('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);}
function image(src){return new Promise(resolve=>{if(!src)return resolve(null);const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>resolve(null);i.src=src;});}
const MAP_URL='https://www.sky-surfer.com/marian-apparitions';
// The concept artwork is decorative; all dates and text are drawn from project records.
const normName=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const defaultImages={'our lady of lourdes':'lourdes','our lady of fatima':'fatima','our lady of mount carmel':'mount-carmel','our lady of knock':'knock','our lady of guadalupe':'guadalupe','our lady of la salette':'la-salette','our lady of the rosary':'rosary','our lady of divine providence':'divine-providence'};
const defaultImage=p=>defaultImages[normName(p.name)]||'';
function dataAsset(key){return (window.SSCalendarAssets||{})[key]||'';}
function imageSource(p,opts){const c=(opts.images||{})[p.id];if(c?.mode==='none')return '';if(c?.mode==='custom')return c.src||'';return dataAsset(defaultImage(p));}
// Letter portrait; proportional images, no stretching, actual measured text heights.
async function pagesFor(y,ps,opts={}){
 const period=opts.period??'all',withImages=opts.format!=='text';
 const events=F.entries(ps,undefined,y).filter(e=>e.d&&e.d.getFullYear()===y&&(period==='all'||e.d.getMonth()===+period));
 const [mary,monogram,lilies,qr,headerHarmony]=await Promise.all(['mary','monogram','lilies','qr','headerHarmony'].map(k=>image(dataAsset(k))));
 const flags=new Map(),art=new Map(); const countryCode=opts.countryCode||code;
 await Promise.all([...new Set(events.map(e=>countryCode(e.p)).filter(Boolean))].map(async c=>flags.set(c,await image(opts.flagSrc?opts.flagSrc(c):'flags/'+c+'.png'))));
 if(withImages){const sources=[...new Set(events.map(e=>imageSource(e.p,opts)).filter(Boolean))];await Promise.all(sources.map(async s=>art.set(s,await image(s))));}
 const W=612,H=792,S=3,M=23,gap=12,cw=(W-2*M-gap)/2,top=158,bottom=711,ink='#122849',gold='#b78a37',muted='#42546a',pages=[];
 let canvas,ctx,pos,col,pageNum=0,items=0;
 function font(size,weight='400',family='Georgia',style='normal'){ctx.font=style+' '+weight+' '+size+'px '+family;}
 function txt(t,x,y,size,weight='400',color=ink,family='Georgia',style='normal'){font(size,weight,family,style);ctx.fillStyle=color;ctx.fillText(t,x,y);}
 function rule(x,y,w,c=gold){ctx.strokeStyle=c;ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y);ctx.stroke();}
 function rect(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
 function wrap(s,w,size,weight='400',family='Georgia',style='normal'){font(size,weight,family,style);let result=[],line='';for(const word of String(s||'').split(/\s+/)){const candidate=line?line+' '+word:word;if(ctx.measureText(candidate).width<=w){line=candidate;continue;}if(line)result.push(line);line='';for(const ch of word){if(line&&ctx.measureText(line+ch).width>w){result.push(line);line='';}line+=ch;}}if(line)result.push(line);return result;}
 function cover(im,x,y,w,h,focus='center'){if(!im)return;const scale=Math.max(w/im.naturalWidth,h/im.naturalHeight),sw=w/scale,sh=h/scale;let sx=(im.naturalWidth-sw)/2,sy=(im.naturalHeight-sh)/2;if(focus==='top')sy=0;if(focus==='bottom')sy=im.naturalHeight-sh;if(focus==='left')sx=0;if(focus==='right')sx=im.naturalWidth-sw;ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,6);ctx.clip();ctx.drawImage(im,sx,sy,sw,sh,x,y,w,h);ctx.restore();}
 function start(){canvas=document.createElement('canvas');canvas.width=W*S;canvas.height=H*S;ctx=canvas.getContext('2d',{alpha:false});ctx.scale(S,S);ctx.fillStyle='#fffdfa';ctx.fillRect(0,0,W,H);pageNum++;pos=top;col=0;items=0;
 // One continuous reference-derived atmospheric header, with the portrait already integrated.
 if(headerHarmony)ctx.drawImage(headerHarmony,0,0,W,headerHarmony.naturalHeight/3);
 // Center the whole left-hand header on the upper gold-rule span, leaving the portrait untouched.
 const headerCenter=(38+425)/2;
 const markWidth=106, markLeft=headerCenter-markWidth/2, markGap=4;
 rule(38,33,markLeft-markGap-38);rule(markLeft+markWidth+markGap,33,425-(markLeft+markWidth+markGap));
 if(monogram)ctx.drawImage(monogram,markLeft,4,markWidth,52);
 function centered(t,y,size,weight='400',color=ink,style='normal'){font(size,weight,'Georgia',style);txt(t,headerCenter-ctx.measureText(t).width/2,y,size,weight,color,'Georgia',style);}
 centered('Marian Feast Day Calendar',83,29,'700');
 const yr=String(y),sub='A Year of Marian Devotion';font(20,'700');const yrW=ctx.measureText(yr).width;font(20,'400');const barW=ctx.measureText('|').width;font(19,'400');const subW=ctx.measureText(sub).width;
 const space=9, sx=headerCenter-(yrW+barW+subW+space*2)/2;
 txt(yr,sx,108,20,'700');txt('|',sx+yrW+space,108,20,'400',gold);txt(sub,sx+yrW+space*2+barW,108,19,'400');
 centered('This calendar displays only months that contain assigned feast days.',127,10.4,'400',ink,'italic');
 if(period!=='all')centered(F.months[+period]+' '+y,142,10,'700',gold);
 rule(M,150,W-2*M);
 }
 function finish(){if(!canvas)return;
 // Smooth parallel ribbons, transparent lilies and proportionally spaced footer.
 const band=ctx.createLinearGradient(0,710,W,792);band.addColorStop(0,'#21496f');band.addColorStop(.56,'#153757');band.addColorStop(1,'#0c2544');
 const ribbon=ctx.createLinearGradient(0,0,W,0);ribbon.addColorStop(0,'#c19a4c');ribbon.addColorStop(.43,'#f4d58a');ribbon.addColorStop(1,'#c39a48');
 // Single tangent-continuous wave; matching offset curves keep the gold border even.
 function upper(offset){ctx.beginPath();ctx.moveTo(0,719+offset);ctx.bezierCurveTo(112,742+offset,206,716+offset,306,716+offset);ctx.bezierCurveTo(406,716+offset,518,701+offset,612,711+offset);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.closePath();}
 ctx.fillStyle=ribbon;upper(0);ctx.fill();ctx.fillStyle=band;upper(3.4);ctx.fill();
 // Lower gold ribbon, also continuous, with a constant 3.2 pt thickness.
 function lower(offset){ctx.moveTo(0,786+offset);ctx.bezierCurveTo(105,777+offset,206,777+offset,306,784+offset);ctx.bezierCurveTo(406,791+offset,518,790+offset,612,785+offset);}
 ctx.fillStyle=ribbon;ctx.beginPath();lower(0);ctx.lineTo(612,788.2);ctx.bezierCurveTo(518,793.2,406,794.2,306,787.2);ctx.bezierCurveTo(206,780.2,105,780.2,0,789.2);ctx.closePath();ctx.fill();
 // The original lilies have a transparent background and retain their proportions.
 if(lilies){const h=49,w=h*lilies.naturalWidth/lilies.naturalHeight;ctx.drawImage(lilies,16,731,w,h);}
 ctx.strokeStyle='#e6bd65';ctx.lineWidth=.85;ctx.beginPath();ctx.moveTo(88,738);ctx.lineTo(88,768);ctx.stroke();
 txt('Explore the Marian Apparitions Map',100,749,16,'700','#fffdfa');
 txt('www.sky-surfer.com/marian-apparitions',100,763,11,'400','#fffdfa','Georgia','italic');
 font(7.5,'400','Arial');const pageLabel='Page '+pageNum;txt(pageLabel,(W-ctx.measureText(pageLabel).width)/2,776,7.5,'400','#d3dbe5','Arial');
 // QR stays away from both ribbons. The uploaded QR itself is unchanged.
 if(qr){rect(531,718,64,64,3,'#fff');ctx.drawImage(qr,534,721,58,58);}
 // Encode page immediately, keeping memory bounded for large calendars.
 pages.push({width:canvas.width,height:canvas.height,jpeg:canvas.toDataURL('image/jpeg',.96)});canvas.width=canvas.height=1;canvas=null;
 }
 function layout(e){const src=withImages?imageSource(e.p,opts):'',im=art.get(src),iw=im?83:0,ih=im?61:0,tw=cw-(im?iw+9:0)-5;const titleLines=wrap(title(e.p),tw,12,'700'),locLines=wrap(place(e.p),tw-18,9.6,'400','Georgia','italic'),dateLines=wrap('Feast Day: '+F.labelDate(e.d)+(e.v?.region?' · '+e.v.region:''),tw-8,9.5,'700');const th=12+titleLines.length*13+locLines.length*11+dateLines.length*11+10;return {im,iw,ih,tw,titleLines,locLines,dateLines,h:Math.max(withImages?87:63,th+9,ih+15)};}
 function draw(e,l){const x=M+col*(cw+gap),tx=x+(l.im?l.iw+9:0),y=pos;const textHeight=19+l.titleLines.length*13+l.locLines.length*11+l.dateLines.length*11+(l.locLines.length?0:2),mid=y+(l.h-3)/2;let yy=mid-textHeight/2+9;if(l.im)cover(l.im,x,mid-l.ih/2,l.iw,l.ih,opts.images?.[e.p.id]?.focus||'center');txt(F.months[e.d.getMonth()].toUpperCase(),tx,yy,10,'700');font(10,'700');const mw=ctx.measureText(F.months[e.d.getMonth()].toUpperCase()).width;rule(tx+mw+5,yy-3,Math.max(0,l.tw-mw-5));yy+=14;for(const s of l.titleLines){txt(s,tx,yy,12,'700');yy+=13;}const flag=flags.get(countryCode(e.p));if(flag)ctx.drawImage(flag,tx,yy-8,15,Math.min(10,15*flag.naturalHeight/flag.naturalWidth));for(const s of l.locLines){txt(s,tx+(flag?18:0),yy,9.6,'400',muted,'Georgia','italic');yy+=11;}if(!l.locLines.length)yy+=2;const dh=l.dateLines.length*11+4;rect(tx,yy-8,l.tw,dh,4,'#f5e7c8');for(const s of l.dateLines){txt(s,tx+4,yy+1,9.5,'700');yy+=11;}rule(x,y+l.h-3,cw,'#d3b575');pos+=l.h;items++;}
 start();if(!events.length)txt('No assigned feast days in this period.',M,top+20,13,'400',muted);
 const capacity=withImages?6:9,available=bottom-top;const entries=events.map(e=>({e,l:layout(e)}));
 function fit(from,to){return to-from<=capacity&&entries.slice(from,to).reduce((sum,x)=>sum+x.l.h,0)<=available;}
 function columnBreak(){col=1;pos=top;items=0;}
 function columnRule(end){ctx.strokeStyle='#d3b575';ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(W/2,top);ctx.lineTo(W/2,Math.min(bottom,end-3));ctx.stroke();}
 for(let i=0;i<entries.length;){let left=i;while(left<entries.length&&fit(i,left+1))left++;if(left===i)left++;let right=left;while(right<entries.length&&fit(left,right+1))right++;
 // Balance a partially filled final page whenever both columns can accommodate it.
 if(right===entries.length&&right-i>1){const candidates=[];for(let j=i+1;j<right;j++)if(fit(i,j)&&fit(j,right))candidates.push(j);if(candidates.length){candidates.sort((a,b)=>Math.abs(a-(i+right)/2)-Math.abs(b-(i+right)/2));left=candidates[0];}}
 for(let j=i;j<left;j++)draw(entries[j].e,entries[j].l);if(right>left){const leftEnd=pos;columnBreak();for(let j=left;j<right;j++)draw(entries[j].e,entries[j].l);columnRule(Math.max(leftEnd,pos));}i=right;if(i<entries.length){finish();start();}}
 finish();return pages;
}
// A standards-compliant image-backed PDF with a clickable website link on each page.
function makePdf(pages){const enc=new TextEncoder(),parts=[],offsets=[0];let length=0;function add(v){const b=typeof v==='string'?enc.encode(v):v;parts.push(b);length+=b.length;}function object(id,body,stream){offsets[id]=length;add(id+' 0 obj\n'+body);if(stream){add('\nstream\n');add(stream);add('\nendstream');}add('\nendobj\n');}add('%PDF-1.4\n%SkySurfer\n');const kids=pages.map((_,i)=>(3+i*4)+' 0 R');object(1,'<< /Type /Catalog /Pages 2 0 R >>');object(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+kids.join(' ')+'] >>');for(let i=0;i<pages.length;i++){const p=pages[i],id=3+i*4,im=id+1,content=id+2,link=id+3,jpeg=Uint8Array.from(atob(p.jpeg.split(',')[1]),c=>c.charCodeAt(0));const ops=enc.encode('q\n612 0 0 792 0 0 cm\n/Im0 Do\nQ\n');object(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /XObject << /Im0 '+im+' 0 R >> >> /Contents '+content+' 0 R /Annots ['+link+' 0 R] >>');object(im,'<< /Type /XObject /Subtype /Image /Width '+p.width+' /Height '+p.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>',jpeg);object(content,'<< /Length '+ops.length+' >>',ops);object(link,'<< /Type /Annot /Subtype /Link /Rect [95 10 602 75] /Border [0 0 0] /A << /S /URI /URI ('+MAP_URL+') >> >>');}const xref=length;add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');for(let i=1;i<offsets.length;i++)add(String(offsets[i]).padStart(10,'0')+' 00000 n \n');add('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');return new Blob(parts,{type:'application/pdf'});}
async function runPdf(print){const status=$('feastCalendarStatus'),controls=[$('feastPdf'),$('feastPrint')],y=year;let tab=null;if(print){tab=window.open('','_blank');if(!tab){status.textContent='Allow pop-ups for printing, or download the PDF and print it.';return;}tab.document.title='Marian Feast Day Calendar '+y;tab.document.body.textContent='Preparing printable calendar…';}for(const b of controls)b.disabled=true;status.textContent='Preparing calendar…';try{const period=$('feastDownloadMonth').value,format=$('feastDownloadFormat').value;const pages=await pagesFor(y,records,{period,format,images:window.SSCalendarImages||{}});if(print){const doc=tab.document;doc.head.appendChild(doc.createElement('style')).textContent='@page{size:letter;margin:0}body{margin:0;background:#e5e9eb;text-align:center}img{display:block;width:100%;max-width:8.5in;margin:0 auto;break-after:page}img:last-child{break-after:auto}button{padding:12px 24px;margin:10px}@media print{body{background:white}button{display:none}img{width:8.5in;height:11in;max-width:none}}';doc.body.replaceChildren();const b=doc.createElement('button');b.textContent='Print calendar';b.onclick=()=>tab.print();doc.body.append(b);await Promise.all(pages.map(p=>{const im=doc.createElement('img');im.alt='Printable calendar page';im.src=p.jpeg;doc.body.append(im);return im.decode().catch(()=>{});}));tab.focus();tab.print();}else download(makePdf(pages),'marian-feast-days-'+y+(period==='all'?'':'-'+String(+period+1).padStart(2,'0'))+(format==='text'?'-text-only':'')+'.pdf');status.textContent=print?'Print view opened.':'PDF calendar downloaded.';}catch(e){status.textContent='Could not prepare calendar: '+e.message;if(tab&&!tab.closed)tab.close();}finally{for(const b of controls)b.disabled=false;}}
window.SSVisitorCalendar={init,render,pagesFor,makePdf,defaultYear,defaultImage,dataAsset,imageSource};
})();
