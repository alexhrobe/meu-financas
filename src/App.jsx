import { useState, useMemo } from "react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, Legend } from "recharts";

const C = {
  bg: "#0D0F14", card: "#161920", border: "#1E2330",
  text: "#F0F4FF", muted: "#6B7694",
  green: "#00C896", red: "#FF5C5C", blue: "#4A9EFF", yellow: "#FFD166",
  purple: "#A78BFA", orange: "#FF9F7F",
};

const CATEGORIES = ["Moradia","Alimentação","Transporte","Saúde","Educação","Lazer","Pessoais","Pet","Financeiros","Outros"];
const INCOME_TYPES = ["Salário","Férias","13º Salário","Bônus","Domina","Outros"];
const INVEST_TYPES = ["Ações","Tesouro Direto","Renda Fixa","Previdência Privada","Poupança","Outros"];
const BANKS = ["Itaú","Nubank","Banco do Brasil","Bradesco","Caixa","Dinheiro","Outros"];
const MONTHS = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
const MONTHS_SHORT = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];

const fmt = v => `R$ ${Number(v||0).toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2})}`;
const pct = v => `${(Number(v||0)*100).toFixed(1)}%`;
const uid = () => Math.random().toString(36).slice(2,9);

const Card = ({children, style={}}) => (
  <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:16,padding:20,...style}}>{children}</div>
);
const Label = ({children}) => (
  <span style={{fontSize:11,color:C.muted,fontFamily:"'DM Sans',sans-serif",letterSpacing:"0.05em",textTransform:"uppercase"}}>{children}</span>
);
const Tag = ({label,color=C.muted}) => (
  <span style={{background:`${color}22`,color,fontSize:11,fontWeight:600,padding:"2px 8px",borderRadius:20,fontFamily:"'DM Sans',sans-serif",whiteSpace:"nowrap"}}>{label}</span>
);
const Btn = ({children,onClick,variant="primary",small,style={}}) => (
  <button onClick={onClick} style={{
    padding:small?"5px 12px":"9px 18px",borderRadius:8,border:"none",cursor:"pointer",
    fontFamily:"'DM Sans',sans-serif",fontWeight:600,fontSize:small?12:13,
    background:variant==="primary"?C.green:variant==="danger"?"#FF5C5C22":variant==="blue"?C.blue:"#1E2330",
    color:variant==="primary"?"#0D0F14":variant==="danger"?C.red:variant==="blue"?"#0D0F14":C.muted,
    transition:"opacity 0.15s",...style
  }} onMouseEnter={e=>e.currentTarget.style.opacity="0.8"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
    {children}
  </button>
);
const Inp = ({label,style={},...props}) => (
  <div style={{display:"flex",flexDirection:"column",gap:4}}>
    {label&&<Label>{label}</Label>}
    <input {...props} style={{background:"#1E2330",border:`1px solid #2A3045`,borderRadius:8,color:C.text,padding:"8px 12px",fontFamily:"'DM Sans',sans-serif",fontSize:14,outline:"none",...style}}/>
  </div>
);
const Sel = ({label,options,style={},...props}) => (
  <div style={{display:"flex",flexDirection:"column",gap:4}}>
    {label&&<Label>{label}</Label>}
    <select {...props} style={{background:"#1E2330",border:`1px solid #2A3045`,borderRadius:8,color:C.text,padding:"8px 12px",fontFamily:"'DM Sans',sans-serif",fontSize:14,outline:"none",cursor:"pointer",...style}}>
      {options.map(o=><option key={o} value={o}>{o}</option>)}
    </select>
  </div>
);
const NavItem = ({icon,label,active,onClick}) => (
  <button onClick={onClick} style={{
    display:"flex",alignItems:"center",gap:10,padding:"10px 14px",borderRadius:10,border:"none",cursor:"pointer",width:"100%",
    background:active?"rgba(0,200,150,0.12)":"transparent",
    color:active?C.green:C.muted,fontFamily:"'DM Sans',sans-serif",fontSize:13,fontWeight:active?600:400,textAlign:"left",transition:"all 0.2s"
  }}><span style={{fontSize:16}}>{icon}</span>{label}</button>
);
const StatCard = ({label,value,sub,color=C.green,icon}) => (
  <Card style={{flex:1,minWidth:140}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
      <div>
        <Label>{label}</Label>
        <p style={{margin:"6px 0 2px",fontSize:18,fontWeight:700,color,fontFamily:"'Space Grotesk',sans-serif"}}>{value}</p>
        {sub&&<p style={{margin:0,fontSize:11,color:C.muted,fontFamily:"'DM Sans',sans-serif"}}>{sub}</p>}
      </div>
      <span style={{fontSize:20,opacity:0.5}}>{icon}</span>
    </div>
  </Card>
);
const TH = ({children}) => <th style={{padding:"8px 12px",textAlign:"left",fontSize:11,color:C.muted,fontWeight:600,letterSpacing:"0.05em",textTransform:"uppercase",whiteSpace:"nowrap"}}>{children}</th>;
const TD = ({children,style={}}) => <td style={{padding:"10px 12px",fontSize:13,borderBottom:`1px solid ${C.border}22`,...style}}>{children}</td>;

const INIT = {
  receitas:[
    {id:uid(),origem:"Salário",valor:11000,destino:"Itaú",data:"2026-01-30",mes:"janeiro",ano:2026},
    {id:uid(),origem:"Salário",valor:6000,destino:"Itaú",data:"2026-01-30",mes:"janeiro",ano:2026},
    {id:uid(),origem:"Salário",valor:11000,destino:"Itaú",data:"2026-02-28",mes:"fevereiro",ano:2026},
    {id:uid(),origem:"Salário",valor:6000,destino:"Itaú",data:"2026-02-28",mes:"fevereiro",ano:2026},
    {id:uid(),origem:"Salário",valor:11000,destino:"Itaú",data:"2026-03-30",mes:"março",ano:2026},
    {id:uid(),origem:"Salário",valor:6000,destino:"Itaú",data:"2026-03-30",mes:"março",ano:2026},
  ],
  despesasPlanejadas:[
    {id:uid(),tipo:"Moradia",detalhe:"Aluguel",categoria:"Despesa Fixa",valor:2200,mes:"janeiro",ano:2026},
    {id:uid(),tipo:"Transporte",detalhe:"Financiamento carro",categoria:"Despesa Fixa",valor:2367,mes:"janeiro",ano:2026},
    {id:uid(),tipo:"Moradia",detalhe:"Água",categoria:"Despesa Fixa",valor:101,mes:"janeiro",ano:2026},
    {id:uid(),tipo:"Moradia",detalhe:"Internet",categoria:"Despesa Fixa",valor:99,mes:"janeiro",ano:2026},
    {id:uid(),tipo:"Moradia",detalhe:"Energia",categoria:"Despesa Fixa",valor:250,mes:"janeiro",ano:2026},
  ],
  despesasReais:[
    {id:uid(),tipo:"Moradia",detalhe:"Aluguel",categoria:"Despesa Fixa",valor:2200,fonte:"Itaú",data:"2026-01-30",mes:"janeiro",ano:2026},
    {id:uid(),tipo:"Transporte",detalhe:"Financiamento carro",categoria:"Despesa Fixa",valor:2367,fonte:"Itaú",data:"2026-01-15",mes:"janeiro",ano:2026},
    {id:uid(),tipo:"Moradia",detalhe:"Água",categoria:"Despesa Fixa",valor:115,fonte:"Itaú",data:"2026-01-03",mes:"janeiro",ano:2026},
    {id:uid(),tipo:"Moradia",detalhe:"Energia",categoria:"Despesa Fixa",valor:310,fonte:"Itaú",data:"2026-01-08",mes:"janeiro",ano:2026},
  ],
  investimentos:[],
  financiamentos:[
    {id:uid(),nome:"Financiamento Carro",valorTotal:85212,valorParcela:2367,parcelas:36,parcelasPagas:3,dataInicio:"2025-11-01",fonte:"Itaú",categoria:"Transporte"},
  ],
  metas:[
    {id:uid(),nome:"Viagem Internacional",total:30000,acumulado:3000,dataMeta:"2026-05-01",status:"Em progresso"},
    {id:uid(),nome:"2º Carro",total:30000,acumulado:0,dataMeta:"2027-01-01",status:"Sem aportes"},
    {id:uid(),nome:"Reserva de Emergência",total:30000,acumulado:0,dataMeta:"2027-12-01",status:"Sem aportes"},
    {id:uid(),nome:"Casa Nova",total:400000,acumulado:0,dataMeta:"2033-10-01",status:"Sem aportes"},
  ],
};

function expandRepeat(f, isReal) {
  const mesIdx = MONTHS.indexOf(f.mes);
  const count = f.repetir ? Number(f.repetirMeses||1) : 1;
  return Array.from({length:count},(_,i)=>{
    const mes = MONTHS[(mesIdx+i)%12];
    const ano = f.ano + Math.floor((mesIdx+i)/12);
    const base = {id:uid(),tipo:f.tipo,detalhe:f.detalhe,categoria:f.categoria,valor:Number(f.valor),mes,ano};
    if(isReal){base.fonte=f.fonte;base.data=f.data;}
    return base;
  });
}

function DespesaModal({item,onSave,onClose,isReal}){
  const [f,setF]=useState(item||{tipo:"Moradia",detalhe:"",categoria:"Despesa Fixa",valor:"",fonte:"Itaú",data:"",mes:"janeiro",ano:2026,repetir:false,repetirMeses:2});
  const s=(k,v)=>setF(p=>({...p,[k]:v}));
  return(
    <div style={{display:"flex",flexDirection:"column",gap:12}}>
      <div style={{display:"flex",gap:12}}>
        <Sel label="Categoria" options={CATEGORIES} value={f.tipo} onChange={e=>s("tipo",e.target.value)} style={{flex:1}}/>
        <Sel label="Fixa ou Variável" options={["Despesa Fixa","Despesa Variável"]} value={f.categoria} onChange={e=>s("categoria",e.target.value)} style={{flex:1}}/>
      </div>
      <Inp label="Detalhamento" value={f.detalhe} onChange={e=>s("detalhe",e.target.value)} placeholder="Ex: Aluguel, Supermercado..."/>
      <Inp label="Valor (R$)" type="number" value={f.valor} onChange={e=>s("valor",e.target.value)}/>
      {isReal&&<>
        <Sel label="Fonte de Pagamento" options={BANKS} value={f.fonte} onChange={e=>s("fonte",e.target.value)}/>
        <Inp label="Data" type="date" value={f.data} onChange={e=>s("data",e.target.value)}/>
      </>}
      <div style={{display:"flex",gap:12}}>
        <Sel label="Mês" options={MONTHS} value={f.mes} onChange={e=>s("mes",e.target.value)} style={{flex:1}}/>
        <Inp label="Ano" type="number" value={f.ano} onChange={e=>s("ano",Number(e.target.value))} style={{flex:1}}/>
      </div>
      <div style={{background:"#1E2330",borderRadius:10,padding:"12px 14px"}}>
        <label style={{display:"flex",alignItems:"center",gap:10,cursor:"pointer"}}>
          <input type="checkbox" checked={!!f.repetir} onChange={e=>s("repetir",e.target.checked)} style={{width:16,height:16,accentColor:C.green}}/>
          <span style={{fontSize:13,color:C.text,fontFamily:"'DM Sans',sans-serif",fontWeight:600}}>🔁 Repetir esta despesa</span>
        </label>
        {f.repetir&&(
          <div style={{marginTop:10,display:"flex",alignItems:"center",gap:10}}>
            <span style={{fontSize:13,color:C.muted,fontFamily:"'DM Sans',sans-serif"}}>Repetir por</span>
            <input type="number" min={1} max={60} value={f.repetirMeses||2} onChange={e=>s("repetirMeses",Number(e.target.value))}
              style={{width:60,background:"#0D0F14",border:`1px solid #2A3045`,borderRadius:6,color:C.text,padding:"4px 8px",fontFamily:"'DM Sans',sans-serif",fontSize:14,outline:"none",textAlign:"center"}}/>
            <span style={{fontSize:13,color:C.muted,fontFamily:"'DM Sans',sans-serif"}}>meses consecutivos</span>
          </div>
        )}
      </div>
      <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:4}}>
        <Btn variant="ghost" onClick={onClose}>Cancelar</Btn>
        <Btn onClick={()=>onSave(f)}>Salvar{f.repetir&&!item?.id?` (${f.repetirMeses}x)`:""}</Btn>
      </div>
    </div>
  );
}

function FinModal({item,onSave,onClose}){
  const [f,setF]=useState(item||{nome:"",valorTotal:"",valorParcela:"",parcelas:"",parcelasPagas:0,dataInicio:"",fonte:"Itaú",categoria:"Transporte"});
  const s=(k,v)=>setF(p=>({...p,[k]:v}));
  return(
    <div style={{display:"flex",flexDirection:"column",gap:12}}>
      <Inp label="Nome" value={f.nome} onChange={e=>s("nome",e.target.value)} placeholder="Ex: Carro, Imóvel..."/>
      <div style={{display:"flex",gap:12}}>
        <Inp label="Valor Total (R$)" type="number" value={f.valorTotal} onChange={e=>s("valorTotal",e.target.value)} style={{flex:1}}/>
        <Inp label="Parcela Mensal (R$)" type="number" value={f.valorParcela} onChange={e=>s("valorParcela",e.target.value)} style={{flex:1}}/>
      </div>
      <div style={{display:"flex",gap:12}}>
        <Inp label="Nº de Parcelas" type="number" value={f.parcelas} onChange={e=>s("parcelas",e.target.value)} style={{flex:1}}/>
        <Inp label="Parcelas Pagas" type="number" value={f.parcelasPagas} onChange={e=>s("parcelasPagas",Number(e.target.value))} style={{flex:1}}/>
      </div>
      <div style={{display:"flex",gap:12}}>
        <Inp label="Data de Início" type="date" value={f.dataInicio} onChange={e=>s("dataInicio",e.target.value)} style={{flex:1}}/>
        <Sel label="Fonte" options={BANKS} value={f.fonte} onChange={e=>s("fonte",e.target.value)} style={{flex:1}}/>
      </div>
      <Sel label="Categoria" options={CATEGORIES} value={f.categoria} onChange={e=>s("categoria",e.target.value)}/>
      <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:4}}>
        <Btn variant="ghost" onClick={onClose}>Cancelar</Btn>
        <Btn onClick={()=>onSave(f)}>Salvar</Btn>
      </div>
    </div>
  );
}

function ReceitaModal({item,onSave,onClose}){
  const [f,setF]=useState(item||{origem:"Salário",valor:"",destino:"Itaú",data:"",mes:"janeiro",ano:2026});
  const s=(k,v)=>setF(p=>({...p,[k]:v}));
  return(
    <div style={{display:"flex",flexDirection:"column",gap:12}}>
      <Sel label="Origem" options={INCOME_TYPES} value={f.origem} onChange={e=>s("origem",e.target.value)}/>
      <Inp label="Valor (R$)" type="number" value={f.valor} onChange={e=>s("valor",e.target.value)}/>
      <Sel label="Destino" options={BANKS} value={f.destino} onChange={e=>s("destino",e.target.value)}/>
      <Inp label="Data" type="date" value={f.data} onChange={e=>s("data",e.target.value)}/>
      <div style={{display:"flex",gap:12}}>
        <Sel label="Mês" options={MONTHS} value={f.mes} onChange={e=>s("mes",e.target.value)} style={{flex:1}}/>
        <Inp label="Ano" type="number" value={f.ano} onChange={e=>s("ano",Number(e.target.value))} style={{flex:1}}/>
      </div>
      <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:4}}>
        <Btn variant="ghost" onClick={onClose}>Cancelar</Btn>
        <Btn onClick={()=>onSave(f)}>Salvar</Btn>
      </div>
    </div>
  );
}

function InvestModal({item,onSave,onClose}){
  const [f,setF]=useState(item||{investimento:"Ações",valor:"",fonte:"Itaú",data:"",mes:"janeiro",ano:2026});
  const s=(k,v)=>setF(p=>({...p,[k]:v}));
  return(
    <div style={{display:"flex",flexDirection:"column",gap:12}}>
      <Sel label="Tipo" options={INVEST_TYPES} value={f.investimento} onChange={e=>s("investimento",e.target.value)}/>
      <Inp label="Valor (R$)" type="number" value={f.valor} onChange={e=>s("valor",e.target.value)}/>
      <Sel label="Fonte" options={BANKS} value={f.fonte} onChange={e=>s("fonte",e.target.value)}/>
      <Inp label="Data" type="date" value={f.data} onChange={e=>s("data",e.target.value)}/>
      <div style={{display:"flex",gap:12}}>
        <Sel label="Mês" options={MONTHS} value={f.mes} onChange={e=>s("mes",e.target.value)} style={{flex:1}}/>
        <Inp label="Ano" type="number" value={f.ano} onChange={e=>s("ano",Number(e.target.value))} style={{flex:1}}/>
      </div>
      <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:4}}>
        <Btn variant="ghost" onClick={onClose}>Cancelar</Btn>
        <Btn onClick={()=>onSave(f)}>Salvar</Btn>
      </div>
    </div>
  );
}

function MetaModal({item,onSave,onClose}){
  const [f,setF]=useState(item||{nome:"",total:"",acumulado:"",dataMeta:"",status:"Sem aportes"});
  const s=(k,v)=>setF(p=>({...p,[k]:v}));
  return(
    <div style={{display:"flex",flexDirection:"column",gap:12}}>
      <Inp label="Nome da Meta" value={f.nome} onChange={e=>s("nome",e.target.value)}/>
      <Inp label="Valor Total (R$)" type="number" value={f.total} onChange={e=>s("total",e.target.value)}/>
      <Inp label="Valor Acumulado (R$)" type="number" value={f.acumulado} onChange={e=>s("acumulado",e.target.value)}/>
      <Inp label="Data Meta" type="date" value={f.dataMeta} onChange={e=>s("dataMeta",e.target.value)}/>
      <Sel label="Status" options={["Sem aportes","Em progresso","Concluída"]} value={f.status} onChange={e=>s("status",e.target.value)}/>
      <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:4}}>
        <Btn variant="ghost" onClick={onClose}>Cancelar</Btn>
        <Btn onClick={()=>onSave(f)}>Salvar</Btn>
      </div>
    </div>
  );
}

export default function App(){
  const [tab,setTab]=useState("dashboard");
  const [data,setData]=useState(INIT);
  const [filterMes,setFilterMes]=useState("Todos");
  const [filterAno,setFilterAno]=useState("2026");
  const [modal,setModal]=useState(null);
  const [editItem,setEditItem]=useState(null);

  const fil=(arr,mk="mes",ak="ano")=>arr.filter(r=>{
    const aOk=filterAno==="Todos"||String(r[ak])===filterAno;
    const mOk=filterMes==="Todos"||r[mk]===filterMes;
    return aOk&&mOk;
  });

  const despesasFinanciamentos=useMemo(()=>{
    const result=[];
    data.financiamentos.forEach(fin=>{
      const start=new Date(fin.dataInicio);
      for(let i=0;i<Number(fin.parcelas);i++){
        const d=new Date(start.getFullYear(),start.getMonth()+i,start.getDate());
        result.push({
          id:fin.id+"_"+i,tipo:fin.categoria,
          detalhe:`${fin.nome} (${i+1}/${fin.parcelas})`,
          categoria:"Despesa Fixa",valor:Number(fin.valorParcela),
          fonte:fin.fonte,data:d.toISOString().split("T")[0],
          mes:MONTHS[d.getMonth()],ano:d.getFullYear(),_fin:true,
        });
      }
    });
    return result;
  },[data.financiamentos]);

  const todasReais=useMemo(()=>[...data.despesasReais,...despesasFinanciamentos],[data.despesasReais,despesasFinanciamentos]);

  const totalReceitas=fil(data.receitas).reduce((s,r)=>s+r.valor,0);
  const totalPlanejado=fil(data.despesasPlanejadas).reduce((s,r)=>s+r.valor,0);
  const totalReal=fil(todasReais).reduce((s,r)=>s+r.valor,0);
  const totalInvest=fil(data.investimentos).reduce((s,r)=>s+r.valor,0);
  const saldo=totalReceitas-totalReal-totalInvest;
  const diff=totalReal-totalPlanejado;

  const byMonth=MONTHS.map((m,i)=>{
    const f=arr=>arr.filter(r=>r.mes===m&&String(r.ano)===filterAno).reduce((s,r)=>s+r.valor,0);
    return{name:MONTHS_SHORT[i],Receita:f(data.receitas),Planejado:f(data.despesasPlanejadas),Real:f(todasReais)};
  });

  const byCategoria=CATEGORIES.map(cat=>({
    name:cat,
    Planejado:fil(data.despesasPlanejadas).filter(d=>d.tipo===cat).reduce((s,r)=>s+r.valor,0),
    Real:fil(todasReais).filter(d=>d.tipo===cat).reduce((s,r)=>s+r.valor,0),
  })).filter(x=>x.Planejado>0||x.Real>0);

  const open=(type,item=null)=>{setModal(type);setEditItem(item);};
  const close=()=>{setModal(null);setEditItem(null);};
  const del=(key,id)=>setData(d=>({...d,[key]:d[key].filter(x=>x.id!==id)}));

  const saveReceita=f=>{
    const r={...f,id:f.id||uid(),valor:Number(f.valor)};
    setData(d=>({...d,receitas:f.id?d.receitas.map(x=>x.id===r.id?r:x):[...d.receitas,r]}));close();
  };
  const savePlanejada=f=>{
    if(f.id){const r={...f,valor:Number(f.valor)};setData(d=>({...d,despesasPlanejadas:d.despesasPlanejadas.map(x=>x.id===r.id?r:x)}));}
    else{const items=expandRepeat(f,false);setData(d=>({...d,despesasPlanejadas:[...d.despesasPlanejadas,...items]}));}
    close();
  };
  const saveReal=f=>{
    if(f.id){const r={...f,valor:Number(f.valor)};setData(d=>({...d,despesasReais:d.despesasReais.map(x=>x.id===r.id?r:x)}));}
    else{const items=expandRepeat(f,true);setData(d=>({...d,despesasReais:[...d.despesasReais,...items]}));}
    close();
  };
  const saveInvest=f=>{
    const r={...f,id:f.id||uid(),valor:Number(f.valor)};
    setData(d=>({...d,investimentos:f.id?d.investimentos.map(x=>x.id===r.id?r:x):[...d.investimentos,r]}));close();
  };
  const saveFin=f=>{
    const r={...f,id:f.id||uid(),valorTotal:Number(f.valorTotal),valorParcela:Number(f.valorParcela),parcelas:Number(f.parcelas),parcelasPagas:Number(f.parcelasPagas||0)};
    setData(d=>({...d,financiamentos:f.id?d.financiamentos.map(x=>x.id===r.id?r:x):[...d.financiamentos,r]}));close();
  };
  const saveMeta=f=>{
    const r={...f,id:f.id||uid(),total:Number(f.total),acumulado:Number(f.acumulado)};
    setData(d=>({...d,metas:f.id?d.metas.map(x=>x.id===r.id?r:x):[...d.metas,r]}));close();
  };

  const tt={background:C.card,border:`1px solid ${C.border}`,borderRadius:8,color:C.text,fontSize:12};

  const TABS=[
    {id:"dashboard",icon:"📊",label:"Dashboard"},
    {id:"receitas",icon:"💰",label:"Receitas"},
    {id:"planejadas",icon:"📋",label:"Desp. Planejadas"},
    {id:"reais",icon:"💸",label:"Desp. Reais"},
    {id:"financiamentos",icon:"🏦",label:"Financiamentos"},
    {id:"investimentos",icon:"📈",label:"Investimentos"},
    {id:"metas",icon:"🎯",label:"Metas"},
  ];

  return(
    <div style={{display:"flex",minHeight:"100vh",background:C.bg,fontFamily:"'DM Sans',sans-serif",color:C.text}}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet"/>

      <aside style={{width:210,background:C.card,borderRight:`1px solid ${C.border}`,padding:"20px 10px",display:"flex",flexDirection:"column",gap:3,flexShrink:0}}>
        <div style={{padding:"0 8px 16px",borderBottom:`1px solid ${C.border}`,marginBottom:8}}>
          <p style={{margin:0,fontSize:17,fontWeight:700,fontFamily:"'Space Grotesk',sans-serif",color:C.green}}>💸 Finanças</p>
          <p style={{margin:"2px 0 0",fontSize:11,color:C.muted}}>Controle Financeiro</p>
        </div>
        {TABS.map(t=><NavItem key={t.id} icon={t.icon} label={t.label} active={tab===t.id} onClick={()=>setTab(t.id)}/>)}
        <div style={{marginTop:"auto",padding:"12px 6px 0",borderTop:`1px solid ${C.border}`}}>
          <Label>Filtros</Label>
          <div style={{display:"flex",flexDirection:"column",gap:8,marginTop:8}}>
            <Sel options={["Todos","2024","2025","2026","2027"]} value={filterAno} onChange={e=>setFilterAno(e.target.value)}/>
            <Sel options={["Todos",...MONTHS]} value={filterMes} onChange={e=>setFilterMes(e.target.value)}/>
          </div>
        </div>
      </aside>

      <main style={{flex:1,padding:"28px 32px",overflowY:"auto",maxHeight:"100vh"}}>

        {tab==="dashboard"&&<>
          <h1 style={{margin:"0 0 4px",fontSize:22,fontWeight:700,fontFamily:"'Space Grotesk',sans-serif"}}>Dashboard</h1>
          <p style={{margin:"0 0 20px",color:C.muted,fontSize:13}}>{filterMes==="Todos"?"Ano todo":filterMes} · {filterAno}</p>
          <div style={{display:"flex",gap:14,marginBottom:20,flexWrap:"wrap"}}>
            <StatCard label="Receitas"         value={fmt(totalReceitas)} color={C.green}              icon="💰" sub="entradas"/>
            <StatCard label="Planejado"         value={fmt(totalPlanejado)} color={C.blue}             icon="📋" sub="previsto"/>
            <StatCard label="Gasto Real"        value={fmt(totalReal)}     color={C.red}              icon="💸" sub="realizado"/>
            <StatCard label="Diferença"         value={fmt(Math.abs(diff))} color={diff>0?C.red:C.green} icon={diff>0?"⚠️":"✅"} sub={diff>0?"acima do planejado":"dentro do planejado"}/>
            <StatCard label="Saldo"             value={fmt(saldo)}         color={saldo>=0?C.green:C.red} icon="🏦" sub="disponível"/>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18,marginBottom:18}}>
            <Card>
              <p style={{margin:"0 0 14px",fontSize:14,fontWeight:600,fontFamily:"'Space Grotesk',sans-serif"}}>Planejado vs Real por Categoria</p>
              {byCategoria.length===0?<p style={{color:C.muted,fontSize:13,textAlign:"center",paddingTop:40}}>Sem dados</p>:(
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={byCategoria} layout="vertical" barSize={10}>
                    <XAxis type="number" tick={{fill:C.muted,fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>v>=1000?`${v/1000}k`:v}/>
                    <YAxis type="category" dataKey="name" tick={{fill:C.muted,fontSize:11}} axisLine={false} tickLine={false} width={80}/>
                    <Tooltip contentStyle={tt} formatter={v=>fmt(v)}/>
                    <Legend wrapperStyle={{fontSize:12,color:C.muted}}/>
                    <Bar dataKey="Planejado" fill={C.blue}  radius={[0,4,4,0]}/>
                    <Bar dataKey="Real"      fill={C.red}   radius={[0,4,4,0]}/>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Card>
            <Card>
              <p style={{margin:"0 0 14px",fontSize:14,fontWeight:600,fontFamily:"'Space Grotesk',sans-serif"}}>Receita vs Despesas por Mês</p>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={byMonth} barSize={8}>
                  <XAxis dataKey="name" tick={{fill:C.muted,fontSize:10}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fill:C.muted,fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>v>=1000?`${v/1000}k`:v}/>
                  <Tooltip contentStyle={tt} formatter={v=>fmt(v)}/>
                  <Legend wrapperStyle={{fontSize:12,color:C.muted}}/>
                  <Bar dataKey="Receita"   fill={C.green} radius={[4,4,0,0]}/>
                  <Bar dataKey="Planejado" fill={C.blue}  radius={[4,4,0,0]}/>
                  <Bar dataKey="Real"      fill={C.red}   radius={[4,4,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </div>
          <Card style={{marginBottom:18}}>
            <p style={{margin:"0 0 14px",fontSize:14,fontWeight:600,fontFamily:"'Space Grotesk',sans-serif"}}>Saldo Acumulado no Ano</p>
            <ResponsiveContainer width="100%" height={130}>
              <LineChart data={byMonth.map((m,i)=>({...m,Saldo:byMonth.slice(0,i+1).reduce((s,x)=>s+x.Receita-x.Real,0)}))}>
                <CartesianGrid stroke="#1E2330" strokeDasharray="3 3"/>
                <XAxis dataKey="name" tick={{fill:C.muted,fontSize:10}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fill:C.muted,fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>v>=1000?`${v/1000}k`:v}/>
                <Tooltip contentStyle={tt} formatter={v=>fmt(v)}/>
                <Line type="monotone" dataKey="Saldo" stroke={C.yellow} strokeWidth={2} dot={{fill:C.yellow,r:3}}/>
              </LineChart>
            </ResponsiveContainer>
          </Card>
          <Card>
            <p style={{margin:"0 0 14px",fontSize:14,fontWeight:600,fontFamily:"'Space Grotesk',sans-serif"}}>Resumo por Categoria</p>
            <table style={{width:"100%",borderCollapse:"collapse"}}>
              <thead><tr style={{borderBottom:`1px solid ${C.border}`}}>
                <TH>Categoria</TH><TH>Planejado</TH><TH>Real</TH><TH>Diferença</TH><TH>Status</TH>
              </tr></thead>
              <tbody>
                {byCategoria.length===0&&<tr><td colSpan={5} style={{padding:"24px",textAlign:"center",color:C.muted,fontSize:13}}>Sem dados no período</td></tr>}
                {byCategoria.map(c=>{const d=c.Real-c.Planejado;return(
                  <tr key={c.name}>
                    <TD><Tag label={c.name} color={C.blue}/></TD>
                    <TD style={{color:C.blue,fontWeight:600}}>{fmt(c.Planejado)}</TD>
                    <TD style={{color:C.red,fontWeight:600}}>{fmt(c.Real)}</TD>
                    <TD style={{color:d>0?C.red:C.green,fontWeight:600}}>{d>0?"+":""}{fmt(d)}</TD>
                    <TD><Tag label={d>0?"Acima":"Dentro"} color={d>0?C.red:C.green}/></TD>
                  </tr>);
                })}
              </tbody>
            </table>
          </Card>
        </>}

        {tab==="receitas"&&<>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
            <div>
              <h1 style={{margin:0,fontSize:22,fontWeight:700,fontFamily:"'Space Grotesk',sans-serif"}}>Receitas</h1>
              <p style={{margin:"4px 0 0",color:C.muted,fontSize:13}}>Total: <span style={{color:C.green,fontWeight:600}}>{fmt(totalReceitas)}</span></p>
            </div>
            <Btn onClick={()=>open("receita")}>+ Nova Receita</Btn>
          </div>
          <Card>
            <table style={{width:"100%",borderCollapse:"collapse"}}>
              <thead><tr style={{borderBottom:`1px solid ${C.border}`}}><TH>Origem</TH><TH>Valor</TH><TH>Destino</TH><TH>Data</TH><TH>Mês</TH><TH>Ano</TH><TH></TH></tr></thead>
              <tbody>
                {fil(data.receitas).length===0&&<tr><td colSpan={7} style={{padding:"32px",textAlign:"center",color:C.muted,fontSize:13}}>Nenhuma receita no período</td></tr>}
                {fil(data.receitas).map(r=><tr key={r.id}>
                  <TD><Tag label={r.origem} color={C.green}/></TD>
                  <TD style={{color:C.green,fontWeight:600}}>{fmt(r.valor)}</TD>
                  <TD style={{color:C.muted}}>{r.destino}</TD>
                  <TD style={{color:C.muted}}>{r.data}</TD>
                  <TD>{r.mes}</TD><TD style={{color:C.muted}}>{r.ano}</TD>
                  <TD><div style={{display:"flex",gap:6}}>
                    <Btn small variant="ghost" onClick={()=>open("receita",r)}>✏️</Btn>
                    <Btn small variant="danger" onClick={()=>del("receitas",r.id)}>🗑</Btn>
                  </div></TD>
                </tr>)}
              </tbody>
            </table>
          </Card>
        </>}

        {tab==="planejadas"&&<>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
            <div>
              <h1 style={{margin:0,fontSize:22,fontWeight:700,fontFamily:"'Space Grotesk',sans-serif"}}>Despesas Planejadas</h1>
              <p style={{margin:"4px 0 0",color:C.muted,fontSize:13}}>O que você prevê gastar · Total: <span style={{color:C.blue,fontWeight:600}}>{fmt(totalPlanejado)}</span></p>
            </div>
            <Btn onClick={()=>open("planejada")}>+ Nova Despesa Planejada</Btn>
          </div>
          <Card>
            <table style={{width:"100%",borderCollapse:"collapse"}}>
              <thead><tr style={{borderBottom:`1px solid ${C.border}`}}><TH>Categoria</TH><TH>Detalhamento</TH><TH>Tipo</TH><TH>Valor</TH><TH>Mês</TH><TH>Ano</TH><TH></TH></tr></thead>
              <tbody>
                {fil(data.despesasPlanejadas).length===0&&<tr><td colSpan={7} style={{padding:"32px",textAlign:"center",color:C.muted,fontSize:13}}>Nenhuma despesa planejada no período</td></tr>}
                {fil(data.despesasPlanejadas).map(r=><tr key={r.id}>
                  <TD><Tag label={r.tipo} color={C.blue}/></TD>
                  <TD style={{maxWidth:180,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{r.detalhe}</TD>
                  <TD><Tag label={r.categoria} color={r.categoria==="Despesa Fixa"?C.yellow:C.purple}/></TD>
                  <TD style={{color:C.blue,fontWeight:600}}>{fmt(r.valor)}</TD>
                  <TD>{r.mes}</TD><TD style={{color:C.muted}}>{r.ano}</TD>
                  <TD><div style={{display:"flex",gap:6}}>
                    <Btn small variant="ghost" onClick={()=>open("planejada",r)}>✏️</Btn>
                    <Btn small variant="danger" onClick={()=>del("despesasPlanejadas",r.id)}>🗑</Btn>
                  </div></TD>
                </tr>)}
              </tbody>
            </table>
          </Card>
        </>}

        {tab==="reais"&&<>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
            <div>
              <h1 style={{margin:0,fontSize:22,fontWeight:700,fontFamily:"'Space Grotesk',sans-serif"}}>Despesas Reais</h1>
              <p style={{margin:"4px 0 0",color:C.muted,fontSize:13}}>O que você realmente gastou · Total: <span style={{color:C.red,fontWeight:600}}>{fmt(totalReal)}</span></p>
            </div>
            <Btn onClick={()=>open("real")}>+ Nova Despesa Real</Btn>
          </div>
          <Card>
            <table style={{width:"100%",borderCollapse:"collapse"}}>
              <thead><tr style={{borderBottom:`1px solid ${C.border}`}}><TH>Categoria</TH><TH>Detalhamento</TH><TH>Tipo</TH><TH>Valor</TH><TH>Fonte</TH><TH>Data</TH><TH>Mês</TH><TH></TH></tr></thead>
              <tbody>
                {fil(todasReais).length===0&&<tr><td colSpan={8} style={{padding:"32px",textAlign:"center",color:C.muted,fontSize:13}}>Nenhuma despesa real no período</td></tr>}
                {fil(todasReais).map(r=><tr key={r.id} style={{opacity:r._fin?0.8:1}}>
                  <TD><Tag label={r.tipo} color={C.red}/></TD>
                  <TD style={{maxWidth:180,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                    {r._fin&&<span style={{fontSize:10,color:C.blue,marginRight:4}}>🏦</span>}{r.detalhe}
                  </TD>
                  <TD><Tag label={r.categoria} color={r.categoria==="Despesa Fixa"?C.yellow:C.purple}/></TD>
                  <TD style={{color:C.red,fontWeight:600}}>{fmt(r.valor)}</TD>
                  <TD style={{color:C.muted}}>{r.fonte}</TD>
                  <TD style={{color:C.muted}}>{r.data}</TD>
                  <TD>{r.mes}</TD>
                  <TD>{!r._fin&&<div style={{display:"flex",gap:6}}>
                    <Btn small variant="ghost" onClick={()=>open("real",r)}>✏️</Btn>
                    <Btn small variant="danger" onClick={()=>del("despesasReais",r.id)}>🗑</Btn>
                  </div>}</TD>
                </tr>)}
              </tbody>
            </table>
            {despesasFinanciamentos.length>0&&<p style={{margin:"12px 0 0",fontSize:11,color:C.muted}}>🏦 Linhas com ícone azul são geradas automaticamente pelos financiamentos cadastrados.</p>}
          </Card>
        </>}

        {tab==="financiamentos"&&<>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
            <div>
              <h1 style={{margin:0,fontSize:22,fontWeight:700,fontFamily:"'Space Grotesk',sans-serif"}}>Financiamentos</h1>
              <p style={{margin:"4px 0 0",color:C.muted,fontSize:13}}>Parcelas são lançadas automaticamente nas despesas reais</p>
            </div>
            <Btn onClick={()=>open("financiamento")}>+ Novo Financiamento</Btn>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            {data.financiamentos.length===0&&<Card><p style={{textAlign:"center",color:C.muted,padding:"32px 0",fontSize:13}}>Nenhum financiamento cadastrado</p></Card>}
            {data.financiamentos.map(fin=>{
              const pagas=Number(fin.parcelasPagas||0);
              const total=Number(fin.parcelas);
              const pctPago=total>0?pagas/total:0;
              const valorRestante=(total-pagas)*Number(fin.valorParcela);
              return(
                <Card key={fin.id}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
                    <div>
                      <p style={{margin:0,fontSize:15,fontWeight:700,fontFamily:"'Space Grotesk',sans-serif"}}>{fin.nome}</p>
                      <p style={{margin:"3px 0 0",fontSize:12,color:C.muted}}>{fin.categoria} · {fin.fonte} · Início: {fin.dataInicio}</p>
                    </div>
                    <div style={{display:"flex",gap:8}}>
                      <Btn small variant="ghost" onClick={()=>open("financiamento",fin)}>✏️ Editar</Btn>
                      <Btn small variant="danger" onClick={()=>del("financiamentos",fin.id)}>🗑 Remover</Btn>
                    </div>
                  </div>
                  <div style={{display:"flex",gap:24,marginBottom:12,flexWrap:"wrap"}}>
                    <div><Label>Valor Total</Label><p style={{margin:"4px 0 0",fontWeight:700,fontSize:15}}>{fmt(fin.valorTotal)}</p></div>
                    <div><Label>Parcela Mensal</Label><p style={{margin:"4px 0 0",fontWeight:700,fontSize:15,color:C.red}}>{fmt(fin.valorParcela)}</p></div>
                    <div><Label>Parcelas</Label><p style={{margin:"4px 0 0",fontWeight:700,fontSize:15}}>{pagas}/{total}</p></div>
                    <div><Label>Restantes</Label><p style={{margin:"4px 0 0",fontWeight:700,fontSize:15,color:C.yellow}}>{total-pagas}x</p></div>
                    <div><Label>Saldo Devedor</Label><p style={{margin:"4px 0 0",fontWeight:700,fontSize:15,color:C.orange}}>{fmt(valorRestante)}</p></div>
                  </div>
                  <div>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                      <span style={{fontSize:12,color:C.muted}}>Progresso</span>
                      <span style={{fontSize:12,fontWeight:600,color:C.green}}>{pct(pctPago)} pago</span>
                    </div>
                    <div style={{background:"#1E2330",borderRadius:20,height:8,overflow:"hidden"}}>
                      <div style={{width:`${pctPago*100}%`,height:"100%",background:C.green,borderRadius:20,transition:"width 0.5s"}}/>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </>}

        {tab==="investimentos"&&<>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
            <div>
              <h1 style={{margin:0,fontSize:22,fontWeight:700,fontFamily:"'Space Grotesk',sans-serif"}}>Investimentos</h1>
              <p style={{margin:"4px 0 0",color:C.muted,fontSize:13}}>Total: <span style={{color:C.blue,fontWeight:600}}>{fmt(totalInvest)}</span></p>
            </div>
            <Btn onClick={()=>open("investimento")}>+ Novo Investimento</Btn>
          </div>
          <Card>
            <table style={{width:"100%",borderCollapse:"collapse"}}>
              <thead><tr style={{borderBottom:`1px solid ${C.border}`}}><TH>Tipo</TH><TH>Valor</TH><TH>Fonte</TH><TH>Data</TH><TH>Mês</TH><TH>Ano</TH><TH></TH></tr></thead>
              <tbody>
                {fil(data.investimentos).length===0&&<tr><td colSpan={7} style={{padding:"32px",textAlign:"center",color:C.muted,fontSize:13}}>Nenhum investimento no período</td></tr>}
                {fil(data.investimentos).map(r=><tr key={r.id}>
                  <TD><Tag label={r.investimento} color={C.blue}/></TD>
                  <TD style={{color:C.blue,fontWeight:600}}>{fmt(r.valor)}</TD>
                  <TD style={{color:C.muted}}>{r.fonte}</TD>
                  <TD style={{color:C.muted}}>{r.data}</TD>
                  <TD>{r.mes}</TD><TD style={{color:C.muted}}>{r.ano}</TD>
                  <TD><div style={{display:"flex",gap:6}}>
                    <Btn small variant="ghost" onClick={()=>open("investimento",r)}>✏️</Btn>
                    <Btn small variant="danger" onClick={()=>del("investimentos",r.id)}>🗑</Btn>
                  </div></TD>
                </tr>)}
              </tbody>
            </table>
          </Card>
        </>}

        {tab==="metas"&&<>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
            <h1 style={{margin:0,fontSize:22,fontWeight:700,fontFamily:"'Space Grotesk',sans-serif"}}>Metas Financeiras</h1>
            <Btn onClick={()=>open("meta")}>+ Nova Meta</Btn>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
            {data.metas.map(m=>{
              const p=m.total>0?m.acumulado/m.total:0;
              const ms=Math.max(0,Math.ceil((new Date(m.dataMeta)-new Date())/(1000*60*60*24*30)));
              const ap=ms>0?(m.total-m.acumulado)/ms:0;
              const sc=m.status==="Em progresso"?C.green:m.status==="Concluída"?C.blue:C.muted;
              return(
                <Card key={m.id}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                    <div>
                      <p style={{margin:0,fontWeight:700,fontSize:15,fontFamily:"'Space Grotesk',sans-serif"}}>{m.nome}</p>
                      <p style={{margin:"3px 0 0",fontSize:12,color:C.muted}}>Meta: {fmt(m.total)}</p>
                    </div>
                    <div style={{display:"flex",gap:6,alignItems:"center"}}>
                      <Tag label={m.status} color={sc}/>
                      <Btn small variant="ghost" onClick={()=>open("meta",m)}>✏️</Btn>
                      <Btn small variant="danger" onClick={()=>del("metas",m.id)}>🗑</Btn>
                    </div>
                  </div>
                  <div style={{marginBottom:10}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                      <span style={{fontSize:12,color:C.muted}}>Acumulado</span>
                      <span style={{fontSize:12,fontWeight:600}}>{fmt(m.acumulado)} ({pct(p)})</span>
                    </div>
                    <div style={{background:"#1E2330",borderRadius:20,height:8,overflow:"hidden"}}>
                      <div style={{width:`${Math.min(100,p*100)}%`,height:"100%",background:p>=1?C.green:C.blue,borderRadius:20,transition:"width 0.5s"}}/>
                    </div>
                  </div>
                  <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
                    <div><Label>Data Meta</Label><p style={{margin:"3px 0 0",fontSize:13,fontWeight:600}}>{m.dataMeta}</p></div>
                    <div><Label>Prazo</Label><p style={{margin:"3px 0 0",fontSize:13,fontWeight:600}}>{ms} meses</p></div>
                    <div><Label>Poupar/mês</Label><p style={{margin:"3px 0 0",fontSize:13,fontWeight:600,color:C.green}}>{fmt(ap)}</p></div>
                  </div>
                </Card>
              );
            })}
          </div>
        </>}
      </main>

      {modal&&(
        <div onClick={close} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.75)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:100}}>
          <div onClick={e=>e.stopPropagation()} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:16,padding:28,width:460,maxWidth:"92vw",maxHeight:"90vh",overflowY:"auto"}}>
            <h2 style={{margin:"0 0 18px",fontSize:17,fontFamily:"'Space Grotesk',sans-serif"}}>
              {modal==="receita"&&(editItem?.id?"Editar":"Nova")+" Receita"}
              {modal==="planejada"&&(editItem?.id?"Editar":"Nova")+" Despesa Planejada"}
              {modal==="real"&&(editItem?.id?"Editar":"Nova")+" Despesa Real"}
              {modal==="investimento"&&(editItem?.id?"Editar":"Novo")+" Investimento"}
              {modal==="financiamento"&&(editItem?.id?"Editar":"Novo")+" Financiamento"}
              {modal==="meta"&&(editItem?.id?"Editar":"Nova")+" Meta"}
            </h2>
            {modal==="receita"&&<ReceitaModal item={editItem} onSave={saveReceita} onClose={close}/>}
            {modal==="planejada"&&<DespesaModal item={editItem} onSave={savePlanejada} onClose={close} isReal={false}/>}
            {modal==="real"&&<DespesaModal item={editItem} onSave={saveReal} onClose={close} isReal={true}/>}
            {modal==="investimento"&&<InvestModal item={editItem} onSave={saveInvest} onClose={close}/>}
            {modal==="financiamento"&&<FinModal item={editItem} onSave={saveFin} onClose={close}/>}
            {modal==="meta"&&<MetaModal item={editItem} onSave={saveMeta} onClose={close}/>}
          </div>
        </div>
      )}
    </div>
  );
}
