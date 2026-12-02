import { useEffect, useState } from 'react';
import { Activity, ArrowUpRight, Search, Wifi, WifiOff } from 'lucide-react';
const API = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const WATCH = [['AAPL','Apple Inc.','Technology','A'],['NVDA','NVIDIA','Semiconductors','N'],['TSLA','Tesla Inc.','Automotive','T'],['MSFT','Microsoft','Software','M'],['AMZN','Amazon','E-commerce','A']];
const money = n => '$' + Number(n).toFixed(2);
const number = n => new Intl.NumberFormat('en-US').format(n);
function Chart({points=[]}) {
 if (!points.length) return <div className="empty-chart">等待行情数据…</div>;
 const w=760,h=220,p=14,values=points.map(x=>x.close),min=Math.min(...values),max=Math.max(...values),span=max-min||1;
 const xy=values.map((v,i)=>[p+i*(w-2*p)/(values.length-1),h-p-(v-min)/span*(h-2*p)]);
 const path=xy.map((q,i)=>(i?'L':'M')+q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ');
 const area=path+' L '+(w-p)+','+h+' L '+p+','+h+' Z';
 return <><svg viewBox={'0 0 '+w+' '+h} preserveAspectRatio="none"><defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#38d9a9" stopOpacity=".24"/><stop offset="1" stopColor="#38d9a9" stopOpacity="0"/></linearGradient></defs>{[.25,.5,.75].map(t=><line key={t} x1="0" y1={h*t} x2={w} y2={h*t} stroke="#243246" strokeDasharray="3 6"/>)}<path d={area} fill="url(#fill)"/><path d={path} fill="none" stroke="#38d9a9" strokeWidth="2.4" vectorEffect="non-scaling-stroke"/><circle cx={xy[xy.length-1][0]} cy={xy[xy.length-1][1]} r="4" fill="#38d9a9"/></svg><div className="range-label">{money(min)} — {money(max)}</div></>;
}
export default function App(){
 const [symbol,setSymbol]=useState('AAPL'),[data,setData]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[apiOnline,setApiOnline]=useState(false);
 const load=async(code=symbol)=>{const s=code.trim().toUpperCase();if(!s)return;setSymbol(s);setBusy(true);setError('');try{const res=await fetch(API+'/api/stock?symbol='+encodeURIComponent(s));const body=await res.json();if(!res.ok)throw new Error(body.detail||'请求失败');setData(body);document.title=body.symbol+' — ALPHA TERMINAL';}catch(e){setError(e.message);setData(null);}finally{setBusy(false);}};
 useEffect(()=>{fetch(API+'/api/health').then(r=>setApiOnline(r.ok)).catch(()=>setApiOnline(false));load('AAPL');},[]);
 const positive=(data?.change_percent||0)>=0;
 return <div className="shell"><aside className="sidebar"><div className="brand"><div className="logo">α</div><div><b>ALPHA</b><small>TERMINAL</small></div></div><p className="side-label">WORKSPACE</p><a className="nav active" href="#">◫　市场概览</a><a className="nav" href="#watchlist">◎　自选观察</a><div className="side-bottom"><span className={apiOnline?'dot':'dot offline'}/>{apiOnline?<Wifi size={13}/>:<WifiOff size={13}/>} API SYSTEM <b>{apiOnline?'CONNECTED':'CHECKING'}</b></div></aside>
 <main><header><div><small>MARKET INTELLIGENCE / OVERVIEW</small><h1>市场终端 <span>/ Dashboard</span></h1></div><div className="topright"><label><i/> DEMO MARKET</label><time>{new Date().toLocaleDateString('en-US',{month:'short',day:'2-digit',year:'numeric'}).toUpperCase()}</time></div></header>
 <section className="hero"><div><small>ASSET LOOKUP　—　01</small><h2>洞察市场，<em>先人一步。</em></h2><p>输入股票代码，获取行情摘要、价格走势与基础指标。</p></div><form onSubmit={e=>{e.preventDefault();load();}}><Search size={20}/><input value={symbol} onChange={e=>setSymbol(e.target.value)} placeholder="输入代码，例如 AAPL / TSLA"/><button disabled={busy}>{busy?'查询中…':'分析股票　→'}</button></form></section>
 <div className="notice">ⓘ　演示模式：行情由后端 Mock API 生成，不代表实时行情或投资建议。</div>
 <section><div className="sectionhead"><div><small>SELECTED ASSET</small><h3>资产概览</h3></div><span>{data?'UPDATED '+new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'}):'等待查询'}</span></div>{error&&<div className="error">{error}</div>}
 <div className="metrics"><article className="metric primary"><small>最新价格　USD</small><strong>{data?money(data.price):'—'}</strong><span className={positive?'positive':'negative'}>{data?(positive?'+':'')+money(data.change)+' 今日变动':'输入代码开始分析'}</span></article><article className="metric"><small>今日涨跌幅</small><strong className={positive?'positive':'negative'}>{data?(positive?'+':'')+data.change_percent.toFixed(2)+'%':'—'}</strong><span>相对前收盘价</span></article><article className="metric"><small>成交量</small><strong>{data?number(data.volume):'—'}</strong><span>模拟日成交量</span></article><article className="metric"><small>市值估算</small><strong>{data?data.market_cap_label:'—'}</strong><span>演示估算值</span></article></div></section>
 <div className="lower"><article className="panel"><div className="panelhead"><div><small>PRICE ACTION</small><h3>{data?data.symbol+' · '+data.name:'价格走势'}</h3></div><label>1M · MOCK</label></div><div className="legend"><span><i/> 收盘价</span><b>{data?'30 DATA POINTS':'—'}</b></div><div className="chart"><Chart points={data?.history}/></div><div className="axis"><span>30 DAYS AGO</span><span>TODAY</span></div></article>
 <article className="panel" id="watchlist"><div className="panelhead"><div><small>QUICK ACCESS</small><h3>热门观察</h3></div><label>05 ASSETS</label></div><div className="watch">{WATCH.map(([ticker,name,sector,letter])=><button key={ticker} onClick={()=>load(ticker)}><i className={ticker.toLowerCase()}>{letter}</i><span><b>{name}</b><small>{ticker} · {sector}</small></span><ArrowUpRight size={15}/></button>)}</div></article></div>
 <footer><span>ALPHA TERMINAL v1.0 <Activity size={12}/></span><span>BUILT FOR MARKET EXPLORATION · NOT FINANCIAL ADVICE</span></footer></main></div>;
}
