import {S as react, w as unwrap} from './tile-archives-Ck9cygck.js';
import {u as activeRoutes,l as activeDisputed,c as activeCities,p as visibleEvents} from './history-Bwh2CRlr.js';

const {createElement:el,lazy,Suspense,useEffect,useRef,useState}=unwrap(react(),1);
const legacy=lazy(()=>import('./AtlasMap-BcluzF0P.js'));
const mapUrl=new URL('../reference-atlas/index.html',import.meta.url);
const colors={battle:'#dc755d',founding:'#e2af66',discovery:'#9ad2d8',treaty:'#a9bf87',fall:'#d99378',culture:'#cc9cce'};

export default function ReferenceAtlas(props){
 const node=useRef(null), initial=useRef(null), current=useRef(props), send=useRef(null);
 const lastSent=useRef('');
 const [fallback,setFallback]=useState(false);
 const [slow,setSlow]=useState(false);
 const lang=props.lang==='en'?'en':'ar';
 current.current=props;
 const snapshot=()=>{
  const p=current.current, l=p.lang==='en'?'en':'ar';
  const date=p.year, points=[];
  if(p.showEvents)for(const e of visibleEvents(date,p.windowYears??0)){
   if(p.categories&&!Array.from(p.categories).includes(e.category))continue;
   points.push({type:'event',id:e.id,title:e.title[l],lng:e.lng,lat:e.lat,color:colors[e.category]??'#e5ba74'});
  }
  if(p.showCities)for(const e of activeCities(date)){
   points.push({type:'city',id:e.id,title:e.name[l],lng:e.lng,lat:e.lat,color:'#f0cd83'});
  }
  return {kind:'timewoven-map-state',lang:l,year:date,focus:p.focus,polityId:p.polityId,
    showEmpires:p.showEmpires,showCities:p.showCities,hideTerritoryLabels:p.hideTerritoryLabels,selectedId:p.selectedId,quality:p.quality,
    routes:p.showRoutes?activeRoutes(date):[],areas:p.showDisputed?activeDisputed(date).map(x=>x.polygon):[],points};
 };
 send.current=(force=false)=>{
  const w=node.current?.contentWindow;if(!w)return;
  const message=snapshot(),key=JSON.stringify(message);
  if(!force&&lastSent.current===key)return;
  lastSent.current=key;w.postMessage(message,location.origin);
 };
 if(initial.current===null){
  const u=new URL(mapUrl);
  u.searchParams.set('style','reference');u.searchParams.set('embed','1');
  if(new URLSearchParams(location.search).get('compact')==='1')u.searchParams.set('compact','1');
  u.searchParams.set('year',String(props.year));u.searchParams.set('lang',lang);
  initial.current=u.href;
 }
 useEffect(()=>{
  let timer=window.setTimeout(()=>setSlow(true),12000);
  const listener=e=>{
   if(e.origin!==location.origin||e.source!==node.current?.contentWindow)return;
   if(e.data?.kind==='timewoven-map-ready'){window.clearTimeout(timer);setSlow(false);send.current(true);}
   if(e.data?.kind==='timewoven-map-pick'&&['event','city'].includes(e.data.type)&&typeof e.data.id==='string')
    current.current.onPick?.({type:e.data.type,id:e.data.id});
  };
  window.addEventListener('message',listener);
  return ()=>{window.clearTimeout(timer);window.removeEventListener('message',listener);};
 },[]);
 useEffect(()=>{if(!fallback)send.current();});
 if(fallback)return el(Suspense,{fallback:null},el(legacy,props));
 return el('div',{className:'atlas-map-frame absolute inset-0',style:{background:'#0b1824'}},
  el('iframe',{ref:node,src:initial.current,title:lang==='ar'?'الخريطة التاريخية':'Historical map',
   className:'timewoven-approved-map',style:{display:'block',border:0,width:'100%',height:'100%'},onLoad:()=>send.current(true)}),
  slow&&el('button',{type:'button',onClick:()=>setFallback(true),style:{position:'absolute',top:12,left:12,color:'#fff5da',background:'#0b2232',padding:10,borderRadius:8}},
   lang==='ar'?'افتح الخريطة السابقة مؤقتاً':'Open the previous map temporarily'));
}
