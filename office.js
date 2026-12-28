/* Editable Office exports; no documents are uploaded to a server. */
(()=>{
'use strict';
const enc=new TextEncoder(),dec=new TextDecoder(),XML='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');
const safeName=s=>(String(s).trim().replace(/[^\p{L}\p{N}\- _]+/gu,'').replace(/\s+/g,'_').slice(0,90)||'GRPS_Attendance');
const typeRel='http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
const relNS='http://schemas.openxmlformats.org/package/2006/relationships';
const ctNS='http://schemas.openxmlformats.org/package/2006/content-types';
const P='http://schemas.openxmlformats.org/presentationml/2006/main', A='http://schemas.openxmlformats.org/drawingml/2006/main', R='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const crcTable=Uint32Array.from({length:256},(_,n)=>{for(let j=0;j<8;j++)n=(n&1)?0xedb88320^(n>>>1):n>>>1;return n>>>0});
function crc32(a){let z=0xffffffff;for(const b of a)z=crcTable[(z^b)&255]^(z>>>8);return (z^0xffffffff)>>>0;}
const bytes=v=>typeof v==='string'?enc.encode(v):v instanceof Uint8Array?v:new Uint8Array(v);
function join(parts){let total=parts.reduce((a,x)=>a+x.length,0),out=new Uint8Array(total),p=0;for(const x of parts){out.set(x,p);p+=x.length;}return out;}
async function inflate(raw){if(typeof DecompressionStream==='undefined')throw Error('This browser cannot read a compressed PowerPoint. Use current Chrome, Edge or Safari.');return new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());}
class Zip{
  constructor(){this.map=new Map();}
  static read(v){
    let a=bytes(v),dv=new DataView(a.buffer,a.byteOffset,a.byteLength),e=-1;
    for(let i=a.length-22;i>=Math.max(0,a.length-65557);i--)if(dv.getUint32(i,true)===0x06054b50){e=i;break;}
    if(e<0)throw Error('The selected file is not a standard .pptx ZIP package.');
    let total=dv.getUint16(e+10,true),p=dv.getUint32(e+16,true);if(total===65535)throw Error('ZIP64 PowerPoint files are not supported.');
    const z=new Zip();
    for(let k=0;k<total;k++){
      if(p+46>a.length||dv.getUint32(p,true)!==0x02014b50)throw Error('The PowerPoint package is damaged.');
      let flags=dv.getUint16(p+8,true),method=dv.getUint16(p+10,true),tm=dv.getUint16(p+12,true),dt=dv.getUint16(p+14,true),crc=dv.getUint32(p+16,true),cs=dv.getUint32(p+20,true),us=dv.getUint32(p+24,true),nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),off=dv.getUint32(p+42,true);
      if(flags&1||cs===0xffffffff||us===0xffffffff)throw Error('Encrypted or ZIP64 files are not supported. Save an ordinary .pptx copy.');
      let name=dec.decode(a.slice(p+46,p+46+nl));p+=46+nl+el+cl;
      if(off+30>a.length||dv.getUint32(off,true)!==0x04034b50)throw Error('Invalid local ZIP record.');
      let start=off+30+dv.getUint16(off+26,true)+dv.getUint16(off+28,true);if(start+cs>a.length)throw Error('Incomplete ZIP record.');
      z.map.set(name,{name,method,tm,dt,crc,us,raw:a.slice(start,start+cs)});
    }
    return z;
  }
  keys(){return [...this.map.keys()]}
  has(name){return this.map.has(name)}
  remove(name){this.map.delete(name)}
  async get(name){let e=this.map.get(name);if(!e)throw Error('Missing Office package part: '+name);let v=e.method===0?e.raw:e.method===8?await inflate(e.raw):null;if(!v||v.length!==e.us||crc32(v)!==e.crc)throw Error('Cannot read Office package part: '+name);return v;}
  async text(name){return dec.decode(await this.get(name));}
  set(name,v){let raw=bytes(v);this.map.set(name,{name,method:0,tm:0,dt:0x5c9a,crc:crc32(raw),us:raw.length,raw});}
  write(){
    let local=[],central=[],off=0;for(const e of this.map.values()){
      let n=enc.encode(e.name),l=new Uint8Array(30+n.length),dv=new DataView(l.buffer);
      dv.setUint32(0,0x04034b50,true);dv.setUint16(4,20,true);dv.setUint16(6,0x800,true);dv.setUint16(8,e.method,true);dv.setUint16(10,e.tm,true);dv.setUint16(12,e.dt,true);dv.setUint32(14,e.crc,true);dv.setUint32(18,e.raw.length,true);dv.setUint32(22,e.us,true);dv.setUint16(26,n.length,true);l.set(n,30);local.push(l,e.raw);
      let c=new Uint8Array(46+n.length),cv=new DataView(c.buffer);cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x800,true);cv.setUint16(10,e.method,true);cv.setUint16(12,e.tm,true);cv.setUint16(14,e.dt,true);cv.setUint32(16,e.crc,true);cv.setUint32(20,e.raw.length,true);cv.setUint32(24,e.us,true);cv.setUint16(28,n.length,true);cv.setUint32(42,off,true);c.set(n,46);central.push(c);off+=l.length+e.raw.length;
    }
    let cd=join(central),end=new Uint8Array(22),d=new DataView(end.buffer);d.setUint32(0,0x06054b50,true);d.setUint16(8,this.map.size,true);d.setUint16(10,this.map.size,true);d.setUint32(12,cd.length,true);d.setUint32(16,off,true);return join([...local,cd,end]);
  }
}
const rel=(id,type,target,ext=false)=>`<Relationship Id="${esc(id)}" Type="${typeRel+type}" Target="${esc(target)}"${ext?' TargetMode="External"':''}/>`;
const rels=items=>XML+`<Relationships xmlns="${relNS}">${items.join('')}</Relationships>`;
const override=(part,type)=>`<Override PartName="/${esc(part)}" ContentType="${type}"/>`;
const slideType='application/vnd.openxmlformats-officedocument.presentationml.slide+xml', notesType='application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml';
const addClose=(str,tag,addition)=>{let re=new RegExp('</(?:[\\w.-]+:)?'+tag+'\\s*>');if(!re.test(str))throw Error('Missing Office package XML element '+tag);return str.replace(re,m=>addition+m)};
const attr=(s,a)=>s.match(new RegExp('(?:^|\\s)'+a+'="([^"]*)"'))?.[1];
const entries=(s,tag)=>[...s.matchAll(new RegExp('<(?:[\\w.-]+:)?'+tag+'\\b[^>]*\\/?>','g'))].map(x=>x[0]);
const pickSources=(refs,sourceById)=>(refs||[]).map(id=>sourceById[id]).filter(Boolean).filter(s=>/^https?:\/\//i.test(s.url));
const NS=`xmlns:p="${P}" xmlns:a="${A}" xmlns:r="${R}"`;
const toEmu=(inch)=>Math.round(inch*914400);
const frame=(x,y,w,h)=>`<a:xfrm><a:off x="${toEmu(x)}" y="${toEmu(y)}"/><a:ext cx="${toEmu(w)}" cy="${toEmu(h)}"/></a:xfrm>`;
const run=(s,sz=28,bold=false,col='005596',rid=null,face='Arial')=>`<a:r><a:rPr lang="en-US" sz="${Math.round(sz*100)}" b="${bold?1:0}"${rid?' u="sng"':''}><a:solidFill><a:srgbClr val="${col}"/></a:solidFill><a:latin typeface="${face}"/><a:ea typeface="${face}"/><a:cs typeface="${face}"/>${rid?`<a:hlinkClick r:id="${rid}"/>`:''}</a:rPr><a:t>${esc(s)}</a:t></a:r>`;
const para=(runs,{bullet=false,align='l',space=0,size=28}={})=>`<a:p><a:pPr algn="${align}" marL="${bullet?285750:0}" indent="${bullet?-285750:0}"><a:lnSpc><a:spcPct val="112000"/></a:lnSpc><a:spcAft><a:spcPts val="${Math.round(space*100)}"/></a:spcAft>${bullet?`<a:buClr><a:srgbClr val="005596"/></a:buClr><a:buSzPct val="80000"/><a:buChar char="•"/>`:'<a:buNone/>'}</a:pPr>${runs}<a:endParaRPr sz="${size*100}"/></a:p>`;
function shape(id,name,x,y,w,h,pars,align='t'){return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${esc(name)}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr>${frame(x,y,w,h)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/><a:ln><a:noFill/></a:ln></p:spPr><p:txBody><a:bodyPr anchor="${align}" wrap="square" lIns="0" tIns="0" rIns="0" bIns="0"><a:normAutofit/></a:bodyPr><a:lstStyle/>${pars}</p:txBody></p:sp>`;}
const pic=(rid,id=2)=>`<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="GRPS 2024 slide template artwork"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>${frame(0,0,13.3333333,7.5)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`;
const treeStart='<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';
function polyShape(id,e){
 const pt=p=>`<a:pt x="${Math.round(p[0]*100000)}" y="${Math.round(p[1]*100000)}"/>`;
 const path=`<a:moveTo>${pt(e.points[0])}</a:moveTo>${e.points.slice(1).map(p=>`<a:lnTo>${pt(p)}</a:lnTo>`).join('')}<a:close/>`;
 return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${esc(e.name)}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${frame(e.x,e.y,e.w,e.h)}<a:custGeom><a:avLst/><a:gdLst/><a:ahLst/><a:cxnLst/><a:rect l="l" t="t" r="r" b="b"/><a:pathLst><a:path w="100000" h="100000">${path}</a:path></a:pathLst></a:custGeom><a:solidFill><a:srgbClr val="${e.fill}"/></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr></p:sp>`;
}
function imageShape(id,e,rid){
 return `<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="${esc(e.name)}" descr="${esc(e.name)}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>${frame(e.x,e.y,e.w,e.h)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`;
}
function rectShape(id,e){
 return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${esc(e.name||'Shape')}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${frame(e.x,e.y,e.w,e.h)}<a:prstGeom prst="${e.geom||'rect'}"><a:avLst/></a:prstGeom>${e.fill?'<a:solidFill><a:srgbClr val="'+e.fill+'"/></a:solidFill>':'<a:noFill/>'}${e.stroke?`<a:ln w="12700"><a:solidFill><a:srgbClr val="${e.stroke}"/></a:solidFill></a:ln>`:'<a:ln><a:noFill/></a:ln>'}</p:spPr></p:sp>`;
}
const C_NS='http://schemas.openxmlformats.org/drawingml/2006/chart';
const chartContentType='application/vnd.openxmlformats-officedocument.drawingml.chart+xml';
function chartGraphic(id,e,rid){
 return `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${id}" name="${esc(e.name)}"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="${toEmu(e.x)}" y="${toEmu(e.y)}"/><a:ext cx="${toEmu(e.w)}" cy="${toEmu(e.h)}"/></p:xfrm><a:graphic><a:graphicData uri="${C_NS}"><c:chart xmlns:c="${C_NS}" r:id="${rid}"/></a:graphicData></a:graphic></p:graphicFrame>`;
}
const chText=(size,color='15293B',bold=false)=>`<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="${size*100}" b="${bold?1:0}"><a:solidFill><a:srgbClr val="${color}"/></a:solidFill><a:latin typeface="Arial"/></a:defRPr></a:pPr><a:endParaRPr lang="en-US"/></a:p></c:txPr>`;
function chartXML(e){
 const n=e.cats.length,catPoints=e.cats.map((v,i)=>`<c:pt idx="${i}"><c:v>${esc(v)}</c:v></c:pt>`).join(''),numPoints=e.vals.map((v,i)=>`<c:pt idx="${i}"><c:v>${v}</c:v></c:pt>`).join(''),colors=e.colors.map((clr,i)=>`<c:dPt><c:idx val="${i}"/><c:invertIfNegative val="0"/><c:spPr><a:solidFill><a:srgbClr val="${clr}"/></a:solidFill><a:ln><a:noFill/></a:ln></c:spPr></c:dPt>`).join('');
 const axisLine='<c:spPr><a:ln><a:solidFill><a:srgbClr val="D6E0E5"/></a:solidFill></a:ln></c:spPr>';
 const fmt=e.format==='number'?'0':'0.0&quot;%&quot;',axisFmt=e.format==='number'?'0':'0&quot;%&quot;',series=esc(e.name||'Chronic absence (%)');
 const ser=`<c:ser><c:idx val="0"/><c:order val="0"/><c:tx><c:strRef><c:f>Data!$B$1</c:f><c:strCache><c:ptCount val="1"/><c:pt idx="0"><c:v>${series}</c:v></c:pt></c:strCache></c:strRef></c:tx><c:spPr><a:solidFill><a:srgbClr val="005696"/></a:solidFill><a:ln><a:noFill/></a:ln></c:spPr>${e.variant==='donut'?'':'<c:invertIfNegative val="0"/>'}${colors}<c:cat><c:strRef><c:f>Data!$A$2:$A$${n+1}</c:f><c:strCache><c:ptCount val="${n}"/>${catPoints}</c:strCache></c:strRef></c:cat><c:val><c:numRef><c:f>Data!$B$2:$B$${n+1}</c:f><c:numCache><c:formatCode>${fmt}</c:formatCode><c:ptCount val="${n}"/>${numPoints}</c:numCache></c:numRef></c:val></c:ser>`;
 const labels=`<c:dLbls><c:numFmt formatCode="${fmt}" sourceLinked="0"/>${chText(e.labelSize||23,'15293B',true)}<c:dLblPos val="outEnd"/><c:showLegendKey val="0"/><c:showVal val="1"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="0"/><c:showBubbleSize val="0"/></c:dLbls>`;
 let plot='';
 if(e.variant==='donut'){
   plot=`<c:doughnutChart><c:varyColors val="1"/>${ser}<c:firstSliceAng val="270"/><c:holeSize val="69"/></c:doughnutChart>`;
 }else{
   const col=e.variant==='column',major=e.majorUnit||10;
   plot=`<c:barChart><c:barDir val="${col?'col':'bar'}"/><c:grouping val="clustered"/><c:varyColors val="0"/>${ser}${labels}<c:gapWidth val="${col?80:54}"/><c:overlap val="0"/><c:axId val="101"/><c:axId val="102"/></c:barChart><c:catAx><c:axId val="101"/><c:scaling><c:orientation val="${col?'minMax':'maxMin'}"/></c:scaling><c:delete val="0"/><c:axPos val="${col?'b':'l'}"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/>${axisLine}${chText(e.catSize||(n>3?17:22))}<c:crossAx val="102"/><c:crosses val="autoZero"/><c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/></c:catAx><c:valAx><c:axId val="102"/><c:scaling><c:orientation val="minMax"/><c:max val="${e.axisMax}"/><c:min val="0"/></c:scaling><c:delete val="0"/><c:axPos val="${col?'l':'b'}"/><c:majorGridlines><c:spPr><a:ln w="8000"><a:solidFill><a:srgbClr val="E8EEF1"/></a:solidFill></a:ln></c:spPr></c:majorGridlines><c:numFmt formatCode="${axisFmt}" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="low"/>${axisLine}${chText(12,'526671')}<c:crossAx val="101"/><c:crosses val="${col?'autoZero':'max'}"/><c:crossBetween val="between"/><c:majorUnit val="${major}"/></c:valAx>`;
 }
 return XML+`<c:chartSpace xmlns:c="${C_NS}" xmlns:a="${A}" xmlns:r="${R}"><c:date1904 val="0"/><c:lang val="en-US"/><c:roundedCorners val="0"/><c:chart><c:autoTitleDeleted val="1"/><c:plotArea><c:layout/>${plot}<c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr></c:plotArea><c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/><c:showDLblsOverMax val="0"/></c:chart><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr><c:externalData r:id="rIdWorkbook"><c:autoUpdate val="0"/></c:externalData></c:chartSpace>`;
}
function chartWorkbook(e){
 const z=new Zip(),S='http://schemas.openxmlformats.org/spreadsheetml/2006/main',str=(ref,v)=>`<c r="${ref}" t="inlineStr"><is><t>${esc(v)}</t></is></c>`;
 const rs=`<row r="1">${str('A1','Student group')}${str('B1',e.name||'Chronic absence (%)')}</row>`+e.cats.map((cat,i)=>`<row r="${i+2}">${str('A'+(i+2),cat)}<c r="B${i+2}" s="1"><v>${e.vals[i]}</v></c></row>`).join('');
 z.set('[Content_Types].xml',XML+`<Types xmlns="${ctNS}"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`);
 z.set('_rels/.rels',rels([rel('rId1','officeDocument','xl/workbook.xml')]));
 z.set('xl/workbook.xml',XML+`<workbook xmlns="${S}" xmlns:r="${R}"><sheets><sheet name="Data" sheetId="1" r:id="rId1"/></sheets></workbook>`);
 z.set('xl/_rels/workbook.xml.rels',rels([rel('rId1','worksheet','worksheets/sheet1.xml'),rel('rId2','styles','styles.xml')]));
 z.set('xl/worksheets/sheet1.xml',XML+`<worksheet xmlns="${S}"><dimension ref="A1:B${e.cats.length+1}"/><cols><col min="1" max="1" width="38" customWidth="1"/><col min="2" max="2" width="22" customWidth="1"/></cols><sheetData>${rs}</sheetData></worksheet>`);
 z.set('xl/styles.xml',XML+`<styleSheet xmlns="${S}"><numFmts count="1"><numFmt numFmtId="164" formatCode="${e.format==='number'?'0':'0.0&quot;%&quot;'}"/></numFmts><fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`);
 return z.write();
}
function makeSlide(s,refs,cover=false,layout=null){
 let title=s.title.trim(),content='';
 if(cover){
   const coverSize=title.length<=32?58:title.length<=55?45:36;
   const f=globalThis.SlideDesign.fitText,ct=f(title,coverSize,12.43,1.12,true),cp=f(s.presenter||'Attendance Lead Team',29,11.93,.68,true);
   content=shape(3,'Presentation title',.45,4.32,12.43,1.12,ct.text.split('\n').map(v=>para(run(v,ct.size,true),{align:'ctr',size:ct.size})).join(''),'ctr')+
     shape(4,'Presenter',.7,5.75,11.93,.68,cp.text.split('\n').map(v=>para(run(v,cp.size,true),{align:'ctr',size:cp.size})).join(''),'ctr');
 }else{
   layout=layout||globalThis.SlideDesign.design(s);
   const hdr=layout.header||globalThis.SlideDesign.titleLayout(title),fs=hdr.size;
   // Keep the district's authentic footer art and logo; modernize only the header.
   const headerMask={x:0,y:0,w:13.3333333,h:1.65,fill:'FFFFFF',name:'Header background'};
   const accent={x:.33,y:.40,w:.12,h:.88,fill:'F57B20',name:'GRPS orange header accent'};
   const rule={x:.66,y:1.47,w:11.99,h:.026,fill:'D6E0E5',name:'Header rule'};
   content=rectShape(6,headerMask)+rectShape(7,accent)+rectShape(8,rule)+shape(3,'Slide title',.67,.349,12.12,.91,hdr.text.split('\n').map(t=>para(run(t,fs,true,'005696'),{size:fs})).join(''),'ctr');
   let nextId=10,chartNum=0,imageNum=0;
   for(const e of layout.els){
     if(e.type==='text'){
       const linkIndex=e.linkRef?refs.slice(0,3).findIndex(r=>r.id===e.linkRef):-1;
       let parts=e.text.split('\n').map(t=>para(run(t,e.size,e.bold,e.color,linkIndex>=0?'rIdLink'+(linkIndex+1):null),{align:e.align,size:e.size,space:0})).join('');
       content+=shape(nextId++,e.name||'Editable text',e.x,e.y,e.w,e.h,parts,e.vAlign||'t');
     }else if(e.type==='rect')content+=rectShape(nextId++,e);
     else if(e.type==='poly')content+=polyShape(nextId++,e);
     else if(e.type==='image')content+=imageShape(nextId++,e,'rIdVisual'+(++imageNum));
     else if(e.type==='chart')content+=chartGraphic(nextId++,e,'rIdChart'+(++chartNum));
   }
   if(refs.length){
     let shown=refs.slice(0,3),rs=run(globalThis.SlideDesign.customData(s)?'Framework sources: ':'Sources: ',11.5,true,'005596');
     shown.forEach((r,i)=>{if(i)rs+=run('   /   ',11.5,false,'64748B');rs+=run(r.title.length>39?r.title.slice(0,37)+'…':r.title,11.5,false,'005596','rIdLink'+(i+1));});
     content+=shape(5,'Clickable source references',.42,6.48,12.18,.35,para(rs,{size:11.5}),'ctr');
   }
 }
 return XML+`<p:sld ${NS} showMasterSp="0"><p:cSld><p:spTree>${treeStart}${pic('rIdBackground')}${content}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`;
}
/* ---- bold style: full-slide color, cropped photos and click-to-reveal groups ---- */
const boldPic=(id,e,rid)=>{const c=e.crop,src=c?`<a:srcRect l="${Math.round(c[0]*1e5)}" t="${Math.round(c[1]*1e5)}" r="${Math.round(c[2]*1e5)}" b="${Math.round(c[3]*1e5)}"/>`:'';return `<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="${esc(e.name)}" descr="${e.name==='Icon'?'':esc(e.name)}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="${rid}"/>${src}<a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>${frame(e.x,e.y,e.w,e.h)}<a:prstGeom prst="${e.geom||'rect'}"><a:avLst/></a:prstGeom></p:spPr></p:pic>`};
const boldRect=(id,e)=>rectShape(id,e).replace('prst="roundRect"><a:avLst/>',`prst="roundRect"><a:avLst><a:gd name="adj" fmla="val ${Math.min(50000,Math.round((e.r||.15)/Math.min(e.w,e.h)*1e5))}"/></a:avLst>`).replace('prst="round2SameRect"><a:avLst/>','prst="round2SameRect"><a:avLst><a:gd name="adj1" fmla="val 50000"/><a:gd name="adj2" fmla="val 0"/></a:avLst>');
function revealTiming(ids){
 let n=3;const id=()=>n++,on='<p:stCondLst><p:cond delay="0"/></p:stCondLst>',tgt=s=>`<p:tgtEl><p:spTgt spid="${s}"/></p:tgtEl>`;
 const click=s=>`<p:par><p:cTn id="${id()}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="${id()}" fill="hold">${on}<p:childTnLst><p:par><p:cTn id="${id()}" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" nodeType="clickEffect">${on}<p:childTnLst><p:set><p:cBhvr><p:cTn id="${id()}" dur="1" fill="hold">${on}</p:cTn>${tgt(s)}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="${id()}" dur="400"/>${tgt(s)}</p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>`;
 return `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>${ids.map(click).join('')}</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>`;
}
/* A real PowerPoint chart: right-click it and choose Edit Data to change the numbers, labels or number of bars. */
function teamChart(e){
 const q=globalThis.SlideDesign.chartBox(e),n=e.cats.length,col=e.variant==='column',stack=e.variant==='stack',f=v=>(+v).toFixed(4),fmt=e.suffix?`General&quot;${esc(e.suffix)}&quot;;;`:'General;;',fill=c=>`<c:spPr><a:solidFill><a:srgbClr val="${c}"/></a:solidFill><a:ln><a:noFill/></a:ln></c:spPr>`,L=i=>String.fromCharCode(66+i);
 const ser=e.series.map((r,i)=>{const own=r.colors||[],base=r.color||'005596',dark=['005596','003D67'].includes(base);return `<c:ser><c:idx val="${i}"/><c:order val="${i}"/><c:tx><c:strRef><c:f>Data!$${L(i)}$1</c:f><c:strCache><c:ptCount val="1"/><c:pt idx="0"><c:v>${esc(r.name)}</c:v></c:pt></c:strCache></c:strRef></c:tx>${fill(base)}<c:invertIfNegative val="0"/>${own.map((c,k)=>c===base?'':`<c:dPt><c:idx val="${k}"/><c:invertIfNegative val="0"/><c:bubble3D val="0"/>${fill(c)}</c:dPt>`).join('')}<c:dLbls><c:numFmt formatCode="${fmt}" sourceLinked="0"/><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>${chText(stack?20:col?26:24,stack&&dark?'FFFFFF':'22313D',true)}<c:dLblPos val="${stack?'ctr':'outEnd'}"/><c:showLegendKey val="0"/><c:showVal val="1"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="0"/><c:showBubbleSize val="0"/></c:dLbls><c:cat><c:strRef><c:f>Data!$A$2:$A$${n+1}</c:f><c:strCache><c:ptCount val="${n}"/>${e.cats.map((c,k)=>`<c:pt idx="${k}"><c:v>${esc(c)}</c:v></c:pt>`).join('')}</c:strCache></c:strRef></c:cat><c:val><c:numRef><c:f>Data!$${L(i)}$2:$${L(i)}$${n+1}</c:f><c:numCache><c:formatCode>General</c:formatCode><c:ptCount val="${n}"/>${r.vals.map((v,k)=>`<c:pt idx="${k}"><c:v>${v}</c:v></c:pt>`).join('')}</c:numCache></c:numRef></c:val></c:ser>`}).join('');
 const none='<c:majorTickMark val="none"/><c:minorTickMark val="none"/>',box=(t,x,y,w,h)=>`<c:layout><c:manualLayout>${t?`<c:layoutTarget val="inner"/>`:''}<c:xMode val="edge"/><c:yMode val="edge"/><c:x val="${f(x/e.w)}"/><c:y val="${f(y/e.h)}"/><c:w val="${f(w/e.w)}"/><c:h val="${f(h/e.h)}"/></c:manualLayout></c:layout>`;
 return XML+`<c:chartSpace xmlns:c="${C_NS}" xmlns:a="${A}" xmlns:r="${R}"><c:date1904 val="0"/><c:roundedCorners val="0"/><c:chart><c:autoTitleDeleted val="1"/><c:plotArea>${box(1,q.x,q.y,q.w,q.h)}<c:barChart><c:barDir val="${col?'col':'bar'}"/><c:grouping val="${stack?'stacked':'clustered'}"/><c:varyColors val="0"/>${ser}<c:gapWidth val="${q.gap}"/><c:overlap val="${stack?100:0}"/><c:axId val="101"/><c:axId val="102"/></c:barChart><c:catAx><c:axId val="101"/><c:scaling><c:orientation val="${col?'minMax':'maxMin'}"/></c:scaling><c:delete val="0"/><c:axPos val="${col?'b':'l'}"/><c:numFmt formatCode="General" sourceLinked="0"/>${none}<c:tickLblPos val="nextTo"/><c:spPr><a:ln w="12700">${col?'<a:solidFill><a:srgbClr val="8798A5"/></a:solidFill>':'<a:noFill/>'}</a:ln></c:spPr>${chText(q.size,'22313D')}<c:crossAx val="102"/><c:crosses val="autoZero"/><c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/><c:noMultiLvlLbl val="0"/></c:catAx><c:valAx><c:axId val="102"/><c:scaling><c:orientation val="minMax"/>${e.max?`<c:max val="${e.max}"/>`:''}<c:min val="0"/></c:scaling><c:delete val="1"/><c:axPos val="${col?'l':'t'}"/><c:numFmt formatCode="General" sourceLinked="0"/>${none}<c:tickLblPos val="nextTo"/><c:crossAx val="101"/><c:crosses val="autoZero"/><c:crossBetween val="between"/></c:valAx><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr></c:plotArea>${stack?`<c:legend><c:legendPos val="b"/><c:overlay val="0"/>${chText(17,'22313D')}</c:legend>`:''}<c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr><c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr/></a:pPr><a:endParaRPr lang="en-US"/></a:p></c:txPr><c:externalData r:id="rIdWorkbook"><c:autoUpdate val="0"/></c:externalData></c:chartSpace>`;
}
function teamWorkbook(e){
 const z=new Zip(),S='http://schemas.openxmlformats.org/spreadsheetml/2006/main',str=(r,v)=>`<c r="${r}" t="inlineStr"><is><t>${esc(v)}</t></is></c>`,L=i=>String.fromCharCode(66+i);
 const rs=`<row r="1">${str('A1','Label')}${e.series.map((r,i)=>str(L(i)+'1',r.name)).join('')}</row>`+e.cats.map((c,k)=>`<row r="${k+2}">${str('A'+(k+2),c)}${e.series.map((r,i)=>`<c r="${L(i)}${k+2}"><v>${r.vals[k]}</v></c>`).join('')}</row>`).join('');
 z.set('[Content_Types].xml',XML+`<Types xmlns="${ctNS}"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`);
 z.set('_rels/.rels',rels([rel('rId1','officeDocument','xl/workbook.xml')]));
 z.set('xl/workbook.xml',XML+`<workbook xmlns="${S}" xmlns:r="${R}"><sheets><sheet name="Data" sheetId="1" r:id="rId1"/></sheets></workbook>`);
 z.set('xl/_rels/workbook.xml.rels',rels([rel('rId1','worksheet','worksheets/sheet1.xml'),rel('rId2','styles','styles.xml')]));
 z.set('xl/worksheets/sheet1.xml',XML+`<worksheet xmlns="${S}"><cols><col min="1" max="1" width="36" customWidth="1"/><col min="2" max="${e.series.length+1}" width="22" customWidth="1"/></cols><sheetData>${rs}</sheetData></worksheet>`);
 z.set('xl/styles.xml',XML+`<styleSheet xmlns="${S}"><fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`);
 return z.write();
}
/* A real PowerPoint table: type in any cell, or add and remove rows. */
function teamTable(id,e){
 const no=['L','R','T'].map(k=>`<a:ln${k} w="0"><a:noFill/></a:ln${k}>`).join(''),pad=toEmu(e.pad);
 const cell=(c,ri,i)=>`<a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:pPr algn="l"/>${run(c,ri?e.size:17,!ri||!i,!ri?'FFFFFF':i?'22313D':'005596')}</a:p></a:txBody><a:tcPr anchor="ctr" marL="${pad}" marR="${pad}" marT="36000" marB="36000">${no}${ri===e.rows.length?'<a:lnB w="22860"><a:solidFill><a:srgbClr val="005596"/></a:solidFill></a:lnB>':'<a:lnB w="0"><a:noFill/></a:lnB>'}<a:solidFill><a:srgbClr val="${!ri?'005596':ri%2?'EAF2F8':'FFFFFF'}"/></a:solidFill></a:tcPr></a:tc>`;
 return `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${id}" name="${esc(e.name)} table"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="${toEmu(e.x)}" y="${toEmu(e.y)}"/><a:ext cx="${toEmu(e.w)}" cy="${toEmu(e.rh.reduce((a,b)=>a+b,0))}"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr firstRow="1" bandRow="1"/><a:tblGrid>${e.cw.map(w=>`<a:gridCol w="${toEmu(w)}"/>`).join('')}</a:tblGrid>${[e.head,...e.rows].map((r,ri)=>`<a:tr h="${toEmu(e.rh[ri])}">${r.map((c,i)=>cell(c,ri,i)).join('')}</a:tr>`).join('')}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`;
}
function makeBoldSlide(s,refs,layout,reveal){
 let id=2,img=0,ch=0;const groups=new Map(),out=[],shown=refs.slice(0,3);
 // One pass keeps the drawing order; everything that appears on the same click travels as one group.
 for(const e of layout.els){let x='';
  if(e.type==='text'){const li=e.linkRef?shown.findIndex(r=>r.id===e.linkRef):-1;x=shape(id++,e.name||'Text',e.x,e.y,e.w,e.h,e.text.split('\n').map(t=>para(run(t,e.size,e.bold,e.color,null,e.black?'Arial Black':'Arial'),{align:e.align,size:e.size})).join(''),e.vAlign||'t');if(li>=0)x=x.replace(/<p:cNvPr ([^>]*?)\/>/,`<p:cNvPr $1><a:hlinkClick r:id="rIdLink${li+1}"/></p:cNvPr>`)}
  else if(e.type==='rect')x=boldRect(id++,e);else if(e.type==='poly')x=polyShape(id++,e);else if(e.type==='image')x=boldPic(id++,e,'rIdVisual'+(++img));else if(e.type==='chart')x=chartGraphic(id++,e,'rIdChart'+(++ch));else if(e.type==='table')x=teamTable(id++,e);
  if(e.name==='Title')x=x.replace('<p:nvPr/>','<p:nvPr><p:ph type="title"/></p:nvPr>').replace('<p:cNvSpPr txBox="1"/>','<p:cNvSpPr/>');
  if(!e.b){out.push(x);continue}
  let g=groups.get(e.b);if(!g){g={xml:'',x0:99,y0:99,x1:-99,y1:-99};groups.set(e.b,g);out.push(g)}
  g.xml+=x;g.x0=Math.min(g.x0,e.x);g.y0=Math.min(g.y0,e.y);g.x1=Math.max(g.x1,e.x+e.w);g.y1=Math.max(g.y1,e.y+e.h);
 }
 const order=[...groups.keys()].sort((a,b)=>a-b);for(const k of order)groups.get(k).id=id++;
 const body=out.map(o=>{if(typeof o==='string')return o;const f=`x="${toEmu(o.x0)}" y="${toEmu(o.y0)}"`,z=`cx="${toEmu(o.x1-o.x0)}" cy="${toEmu(o.y1-o.y0)}"`;return `<p:grpSp><p:nvGrpSpPr><p:cNvPr id="${o.id}" name="Reveal ${order.findIndex(k=>groups.get(k)===o)+1}"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off ${f}/><a:ext ${z}/><a:chOff ${f}/><a:chExt ${z}/></a:xfrm></p:grpSpPr>${o.xml}</p:grpSp>`}).join('');
 return XML+`<p:sld ${NS} showMasterSp="0"><p:cSld><p:bg><p:bgPr><a:blipFill dpi="0" rotWithShape="1"><a:blip r:embed="rIdBackground"/><a:srcRect/><a:stretch><a:fillRect/></a:stretch></a:blipFill><a:effectLst/></p:bgPr></p:bg><p:spTree>${treeStart}${body}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr><p:transition spd="med"><p:fade/></p:transition>${reveal&&order.length?revealTiming(order.map(k=>groups.get(k).id)):''}</p:sld>`;
}
function makeNotes(s,refs){
  let texts=[...(s.note?['MY NOTES',...String(s.note).split(/\n+/).filter(Boolean)]:[]),'FACILITATOR GUIDE',...globalThis.SlideDesign.facilitatorFor(s),...(s.activity?['Original facilitator prompt: '+s.activity]:[]),'CONTENT AND CONTEXT',...globalThis.SlideDesign.notesFor(s),'SOURCE REFERENCES',...refs.map(r=>r.title+': '+r.url)];
  return XML+`<p:notes ${NS} showMasterSp="0"><p:cSld><p:spTree>${treeStart}${shape(2,'Speaker notes',.55,3.8,6.55,4.4,texts.map(t=>para(run(t,12,false,'243447'),{size:12,space:6})).join(''))}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:notes>`.replace('<p:nvPr/></p:nvSpPr>','<p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr>');
}
async function fetchBytes(path){const f=await fetch(path);if(!f.ok)throw Error('Unable to load GRPS design assets. Refresh and retry.');return new Uint8Array(await f.arrayBuffer());}
async function powerPoint({slides,title,presenter,cover=true,existing=null,sourceById,template,slideBg,coverBg,reveal=true,sub='',photo=''}){
  const bold=!!globalThis.SlideDesign.bold;
  if(!slides?.length)throw Error('Choose at least one slide.');
  const base=existing?bytes(existing):(template||await fetchBytes('assets/grps-template.pptx'));
  const z=Zip.read(base); if(!z.has('ppt/presentation.xml')||!z.has('[Content_Types].xml'))throw Error('Select an ordinary PowerPoint .pptx file.');
  let pres=await z.text('ppt/presentation.xml'),pr=await z.text('ppt/_rels/presentation.xml.rels'),ct=await z.text('[Content_Types].xml');
  if(ct.includes('macroEnabled')||ct.includes('vbaProject'))throw Error('Macro-enabled PowerPoint files are not supported. Save a .pptx copy.');
  const sz=entries(pres,'sldSz')[0];let cx=Number(attr(sz||'','cx')),cy=Number(attr(sz||'','cy'));if(!cx||!cy||Math.abs(cx/cy-16/9)>.012)throw Error('The uploaded presentation is not 16:9. Download the slide pack and use PowerPoint Reuse Slides instead.');
  // Native GRPS template is 13.333×7.5. Scale the new object geometry for other 16:9 slide sizes.
  const scale=cx/12192000;
  const adjust=xml=>Math.abs(scale-1)<.001?xml:xml.replace(/<a:(off|ext) (x|cx)="(\d+)" (y|cy)="(\d+)"\/>/g,(_m,t,a,x,b,y)=>`<a:${t} ${a}="${Math.round(+x*scale)}" ${b}="${Math.round(+y*scale)}"/>`).replace(/\bsz="(\d+)"/g,(_m,v)=>'sz="'+Math.round(+v*scale)+'"');
  if(!existing){
    for(const key of z.keys())if(/^ppt\/(slides|notesSlides)\//.test(key)||key==='ppt/metadata')z.remove(key);
    pres=pres.replace(/<p:sldIdLst\b[^>]*>[\s\S]*?<\/p:sldIdLst>/,'<p:sldIdLst></p:sldIdLst>').replace(/<p:extLst>[\s\S]*?<\/p:extLst>/,'');
    pr=pr.replace(/<Relationship\b[^>]*\/>/g,m=>/Type="[^"]*\/slide"|presentationmetadata/.test(m)?'':m);
    ct=ct.replace(/<Override\b[^>]*\/>/g,m=>/PartName="\/ppt\/(slides|notesSlides)\/|PartName="\/ppt\/metadata"/.test(m)?'':m);
  }
  const layoutPath=z.keys().filter(k=>/^ppt\/slideLayouts\/slideLayout\d+\.xml$/.test(k)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}))[0];
  if(!layoutPath)throw Error('The uploaded presentation has no usable slide layout. Download a separate slide pack.');
  const noteMaster=z.keys().find(k=>/^ppt\/notesMasters\/notesMaster\d+\.xml$/.test(k));
  const notesOK=!!noteMaster;
  const slideNames=z.keys().filter(k=>/^ppt\/slides\/slide\d+\.xml$/.test(k));
  let sn=Math.max(0,...slideNames.map(k=>+k.match(/slide(\d+)\.xml$/)[1]))+1;
  let nt=Math.max(0,...z.keys().filter(k=>/^ppt\/notesSlides\/notesSlide\d+\.xml$/.test(k)).map(k=>+k.match(/notesSlide(\d+)\.xml$/)[1]))+1;
  let sid=Math.max(255,...entries(pres,'sldId').map(k=>Number(attr(k,'id'))||255))+1;
  const unique='attendanceLead'+Date.now().toString(36),bgPath='ppt/media/'+unique+'-content.jpg',cvPath='ppt/media/'+unique+'-cover.jpg';
  z.set(bgPath,slideBg||await fetchBytes('assets/slide-bg.jpg'));
  if(cover&&!existing)z.set(cvPath,coverBg||await fetchBytes('assets/cover-bg.jpg'));
  if(!entries(ct,'Default').some(x=>attr(x,'Extension')==='jpg'))ct=addClose(ct,'Types','<Default Extension="jpg" ContentType="image/jpeg"/>');
  let items=(!existing&&cover?[{title,presenter,cover:true,refs:[],bullets:[],sub,photo}]:[]).concat(slides);
  let ids=[],rr=[],over=[],visualCache=new Map();
  for(const s of items){
    const n=sn++,part='ppt/slides/slide'+n+'.xml',rid='rId'+unique+'s'+n,ref=pickSources(s.refs,sourceById);
    const layout=s.cover&&!bold?null:globalThis.SlideDesign.design(s);z.set(part,adjust(bold?makeBoldSlide(s,ref,layout,reveal):makeSlide(s,ref,s.cover,layout)));
    const slRel=[rel('rIdLayout','slideLayout','../slideLayouts/'+layoutPath.split('/').at(-1)),rel('rIdBackground','image','../media/'+(s.cover?cvPath:bgPath).split('/').at(-1))];
    if(layout){let ci=0;for(const e of layout.els.filter(x=>x.type==='chart')){
      ci++;const stem=unique+'-'+n+'-'+ci,cp='ppt/charts/'+stem+'.xml',ep='ppt/embeddings/'+stem+'.xlsx';
      z.set(cp,bold?teamChart(e):chartXML(e));z.set(ep,bold?teamWorkbook(e):chartWorkbook(e));z.set('ppt/charts/_rels/'+stem+'.xml.rels',rels([rel('rIdWorkbook','package','../embeddings/'+stem+'.xlsx')]));
      slRel.push(rel('rIdChart'+ci,'chart','../charts/'+stem+'.xml'));over.push(override(cp,chartContentType));
      if(!entries(ct,'Default').some(x=>attr(x,'Extension')==='xlsx'))ct=addClose(ct,'Types','<Default Extension="xlsx" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"/>');
    }}
    if(layout){let vi=0;for(const e of layout.els.filter(x=>x.type==='image')){
      vi++;let media=visualCache.get(e.src);if(!media){media=unique+'-visual-'+(visualCache.size+1)+'.'+(e.src.endsWith('.jpg')?'jpg':'png');z.set('ppt/media/'+media,await fetchBytes(e.src));visualCache.set(e.src,media);}
      slRel.push(rel('rIdVisual'+vi,'image','../media/'+media));
      if(!entries(ct,'Default').some(x=>attr(x,'Extension')==='png'))ct=addClose(ct,'Types','<Default Extension="png" ContentType="image/png"/>');
    }}
    if(notesOK&&!s.cover){
      const ni=nt++,np='ppt/notesSlides/notesSlide'+ni+'.xml';
      z.set(np,makeNotes(s,ref));z.set('ppt/notesSlides/_rels/notesSlide'+ni+'.xml.rels',rels([rel('rId1','notesMaster','../notesMasters/'+noteMaster.split('/').at(-1)),rel('rId2','slide','../slides/slide'+n+'.xml')]));
      slRel.push(rel('rIdNotes','notesSlide','../notesSlides/notesSlide'+ni+'.xml'));over.push(override(np,notesType));
    }
    ref.slice(0,3).forEach((s,i)=>slRel.push(rel('rIdLink'+(i+1),'hyperlink',s.url,true)));
    z.set('ppt/slides/_rels/slide'+n+'.xml.rels',rels(slRel));
    ids.push(`<p:sldId xmlns:p="${P}" xmlns:r="${R}" id="${sid++}" r:id="${rid}"/>`);
    rr.push(rel(rid,'slide','slides/slide'+n+'.xml'));over.push(override(part,slideType));
  }
  if(/<p:sldIdLst\s*\/>/.test(pres))pres=pres.replace(/<p:sldIdLst\s*\/>/,'<p:sldIdLst></p:sldIdLst>');
  if(!/<(?:\w+:)?sldIdLst\b/.test(pres))pres=pres.replace(/<(?:\w+:)?sldSz\b/,'<p:sldIdLst xmlns:p="'+P+'"></p:sldIdLst>$&');
  pres=addClose(pres,'sldIdLst',ids.join(''));pr=addClose(pr,'Relationships',rr.join(''));ct=addClose(ct,'Types',over.join(''));
  z.set('ppt/presentation.xml',pres);z.set('ppt/_rels/presentation.xml.rels',pr);z.set('[Content_Types].xml',ct);
  return z.write();
}
const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const wRun=(s,{size=22,bold=false,color='26374A',underline=false}={})=>`<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/>${bold?'<w:b/>':''}<w:color w:val="${color}"/><w:sz w:val="${size}"/>${underline?'<w:u w:val="single"/>':''}</w:rPr><w:t xml:space="preserve">${esc(s)}</w:t></w:r>`;
function wPara(text,kind='body'){
  const head=kind==='h',title=kind==='title',small=kind==='small',bullet=kind==='bullet';
  let style=title?'Title':head?'Heading1':'Normal',size=title?40:head?28:small?19:22;
  return `<w:p><w:pPr><w:pStyle w:val="${style}"/><w:spacing w:after="${head?110:100}" w:before="${head?180:0}" w:line="276" w:lineRule="auto"/>${head||title?'<w:keepNext/>':''}${bullet?'<w:ind w:left="300" w:hanging="200"/>':''}</w:pPr>${wRun(bullet?'•  '+text:text,{size,bold:head||title,color:head||title?'005596':'26374A'})}</w:p>`;
}
function wTable(rows,widths){
  const cell=(c,w,head)=>`<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${head?'<w:shd w:val="clear" w:color="auto" w:fill="E7F0F8"/>':''}</w:tcPr>${c.split('<br>').map(p=>`<w:p><w:pPr><w:spacing w:before="50" w:after="50"/></w:pPr>${wRun(p,{size:20,bold:head,color:head?'003D67':'26374A'})}</w:p>`).join('')}</w:tc>`;
  const edge=['top','left','bottom','right','insideH','insideV'].map(e=>`<w:${e} w:val="single" w:sz="4" w:space="0" w:color="C3D0D9"/>`).join('');
  return `<w:tbl><w:tblPr><w:tblW w:w="${widths.reduce((a,b)=>a+b,0)}" w:type="dxa"/><w:tblBorders>${edge}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="110" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${widths.map(w=>`<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${rows.map((r,i)=>`<w:tr><w:trPr><w:cantSplit/>${i?'':'<w:tblHeader/>'}</w:trPr>${widths.map((w,j)=>cell(r[j]||'',w,!i)).join('')}</w:tr>`).join('')}</w:tbl>${wPara('','small')}`;
}
async function word({title,subtitle='',body,refs=[],sourceById,logo}){
  const z=new Zip(),image=logo||await fetchBytes('assets/grps-logo.png'),chosen=pickSources(refs,sourceById);
  const rr=[rel('rIdLogo','image','media/grps-logo.png')];
  const imageP=`<w:p><w:pPr><w:spacing w:after="60"/></w:pPr><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="1420000" cy="810165"/><wp:docPr id="1" name="GRPS official logo"/><a:graphic xmlns:a="${A}"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="1" name="GRPS logo"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdLogo"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="1420000" cy="810165"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
  let paras=imageP+wPara(title,'title')+(subtitle?wPara(subtitle,'small'):'');
  let trows=[],tw=null;const flush=()=>{if(trows.length){const n=trows[0].length;paras+=wTable(trows,tw&&tw.length===n?tw:Array(n).fill(Math.floor(10320/n)));trows=[];tw=null}};
  for(let line of [...String(body).split(/\r?\n/),'']){
    line=line.trim();
    if(line.startsWith('|w ')){flush();tw=line.slice(3).split(' ').map(Number);continue}
    if(line.startsWith('|')){trows.push(line.slice(1).replace(/\|$/,'').split('|').map(c=>c.trim()));continue}
    flush();if(!line)continue;
    const head=line.startsWith('## '),bullet=/^[-•] /.test(line);
    paras+=wPara(head?line.slice(3):bullet?line.slice(2):line,head?'h':bullet?'bullet':'body');
  }
  if(chosen.length){paras+=wPara('Source materials','h');chosen.forEach((s,i)=>{let rid='rIdSource'+(i+1);rr.push(rel(rid,'hyperlink',s.url,true));paras+=`<w:p><w:pPr><w:spacing w:after="70"/></w:pPr><w:hyperlink r:id="${rid}">${wRun(s.title,{size:21,color:'005596',underline:true})}</w:hyperlink></w:p>`;});}
  const doc=XML+`<w:document xmlns:w="${W}" xmlns:r="${R}"><w:body>${paras}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="800" w:right="960" w:bottom="800" w:left="960" w:header="360" w:footer="360"/></w:sectPr></w:body></w:document>`;
  const styles=XML+`<w:styles xmlns:w="${W}"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="22"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:pPr><w:outlineLvl w:val="0"/></w:pPr></w:style></w:styles>`;
  z.set('[Content_Types].xml',XML+`<Types xmlns="${ctNS}"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>${override('word/document.xml','application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml')}${override('word/styles.xml','application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml')}</Types>`);
  z.set('_rels/.rels',rels([rel('rId1','officeDocument','word/document.xml')]));
  z.set('word/document.xml',doc);z.set('word/styles.xml',styles);rr.push(rel('rIdStyles','styles','styles.xml'));z.set('word/_rels/document.xml.rels',rels(rr));z.set('word/media/grps-logo.png',image);return z.write();
}
function download(data,name,mime){const url=URL.createObjectURL(new Blob([data],{type:mime}));const a=document.createElement('a');a.href=url;a.download=name;a.hidden=true;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(url);a.remove()},2000);}
globalThis.OfficeKit={Zip,powerPoint,word,download,safeName,esc};
})();
