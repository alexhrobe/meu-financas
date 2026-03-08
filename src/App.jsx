import { useState, useEffect, useRef } from "react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from "recharts";

const COLORS = {
  income: "#00C896",
  expense: "#FF5C5C",
  investment: "#4A9EFF",
  balance: "#FFD166",
  bg: "#0D0F14",
  card: "#161920",
  cardBorder: "#1E2330",
  textPrimary: "#F0F4FF",
  textMuted: "#6B7694",
  accent: "#00C896",
};

const CATEGORIES = ["Alimentação","Moradia","Educação","Pet","Saúde","Transporte","Pessoais","Lazer","Financeiros"];
const INCOME_TYPES = ["Salário","Férias","13º Salário","Bônus","Domina"];
const INVESTMENT_TYPES = ["Ações","Tesouro Direto","Renda Fixa","Previdência Privada","Poupança"];
const BANKS = ["Banco do Brasil","Itaú","Nubank","Dinheiro"];
const MONTHS = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
const MONTHS_SHORT = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];

const fmt = (v) => `R$ ${Number(v||0).toLocaleString("pt-BR", {minimumFractionDigits:2})}`;
const pct = (v) => `${(v*100).toFixed(1)}%`;

const initialData = {
  receitas: [
    { id:1, origem:"Salário", valor:11000, destino:"Itaú", data:"2026-01-30", mes:"janeiro", ano:2026 },
    { id:2, origem:"Salário", valor:6000,  destino:"Itaú", data:"2026-01-30", mes:"janeiro", ano:2026 },
    { id:3, origem:"Salário", valor:11000, destino:"Itaú", data:"2026-02-28", mes:"fevereiro", ano:2026 },
    { id:4, origem:"Salário", valor:6000,  destino:"Itaú", data:"2026-02-28", mes:"fevereiro", ano:2026 },
    { id:5, origem:"Salário", valor:11000, destino:"Itaú", data:"2026-03-30", mes:"março", ano:2026 },
    { id:6, origem:"Salário", valor:6000,  destino:"Itaú", data:"2026-03-30", mes:"março", ano:2026 },
    { id:7, origem:"Salário", valor:11000, destino:"Itaú", data:"2026-04-30", mes:"abril", ano:2026 },
    { id:8, origem:"Salário", valor:6000,  destino:"Itaú", data:"2026-04-30", mes:"abril", ano:2026 },
    { id:9, origem:"Salário", valor:11000, destino:"Itaú", data:"2026-05-30", mes:"maio", ano:2026 },
    { id:10,origem:"Salário", valor:6000,  destino:"Itaú", data:"2026-05-30", mes:"maio", ano:2026 },
    { id:11,origem:"Salário", valor:11000, destino:"Itaú", data:"2026-06-30", mes:"junho", ano:2026 },
    { id:12,origem:"Salário", valor:6000,  destino:"Itaú", data:"2026-06-30", mes:"junho", ano:2026 },
    { id:13,origem:"Salário", valor:11000, destino:"Itaú", data:"2026-07-30", mes:"julho", ano:2026 },
    { id:14,origem:"Salário", valor:6000,  destino:"Itaú", data:"2026-07-30", mes:"julho", ano:2026 },
  ],
  despesas: [
    { id:1, tipo:"Moradia",    detalhe:"Prestação /Aluguel de imóvel", categoria:"Despesa Fixa",    valor:2200, fonte:"Itaú", data:"2026-01-30", mes:"janeiro", ano:2026 },
    { id:2, tipo:"Transporte", detalhe:"Financiamento de veículo",     categoria:"Despesa Fixa",    valor:2367, fonte:"Itaú", data:"2026-01-15", mes:"janeiro", ano:2026 },
    { id:3, tipo:"Moradia",    detalhe:"Consumo de água",              categoria:"Despesa Fixa",    valor:101,  fonte:"Itaú", data:"2026-01-03", mes:"janeiro", ano:2026 },
    { id:4, tipo:"Moradia",    detalhe:"Internet / TV a cabo",         categoria:"Despesa Fixa",    valor:99,   fonte:"Itaú", data:"2026-01-15", mes:"janeiro", ano:2026 },
    { id:5, tipo:"Moradia",    detalhe:"Energia Elétrica",             categoria:"Despesa Fixa",    valor:250,  fonte:"Itaú", data:"2026-01-08", mes:"janeiro", ano:2026 },
  ],
  investimentos: [],
  metas: [
    { id:1, nome:"Viagem Internacional", total:30000, acumulado:3000, dataMeta:"2026-05-01", status:"Em progresso" },
    { id:2, nome:"2º Carro",             total:30000, acumulado:0,    dataMeta:"2027-01-01", status:"Sem aportes" },
    { id:3, nome:"Reserva de Emergência",total:30000, acumulado:0,    dataMeta:"2027-12-01", status:"Sem aportes" },
    { id:4, nome:"Casa Nova",            total:400000,acumulado:0,    dataMeta:"2033-10-01", status:"Sem aportes" },
  ],
  cronograma: [],
};

const NavItem = ({ icon, label, active, onClick }) => (
  <button onClick={onClick} style={{
    display:"flex", alignItems:"center", gap:"10px", padding:"10px 16px",
    borderRadius:"10px", border:"none", cursor:"pointer", width:"100%",
    background: active ? "rgba(0,200,150,0.12)" : "transparent",
    color: active ? COLORS.accent : COLORS.textMuted,
    fontFamily:"'DM Sans', sans-serif", fontSize:"14px", fontWeight: active ? "600" : "400",
    transition:"all 0.2s", textAlign:"left"
  }}>
    <span style={{ fontSize:"18px" }}>{icon}</span>
    {label}
    {active && <span style={{ marginLeft:"auto", width:4, height:4, borderRadius:"50%", background:COLORS.accent }}/>}
  </button>
);

const Card = ({ children, style={} }) => (
  <div style={{
    background: COLORS.card, border:`1px solid ${COLORS.cardBorder}`,
    borderRadius:"16px", padding:"20px", ...style
  }}>{children}</div>
);

const StatCard = ({ label, value, sub, color=COLORS.accent, icon }) => (
  <Card style={{ flex:1 }}>
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
      <div>
        <p style={{ margin:0, fontSize:"12px", color:COLORS.textMuted, fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.06em", textTransform:"uppercase" }}>{label}</p>
        <p style={{ margin:"6px 0 2px", fontSize:"22px", fontWeight:"700", color, fontFamily:"'Space Grotesk',sans-serif" }}>{value}</p>
        {sub && <p style={{ margin:0, fontSize:"12px", color:COLORS.textMuted, fontFamily:"'DM Sans',sans-serif" }}>{sub}</p>}
      </div>
      <span style={{ fontSize:"24px", opacity:0.6 }}>{icon}</span>
    </div>
  </Card>
);

const Tag = ({ label, color }) => (
  <span style={{
    background:`${color}22`, color, fontSize:"11px", fontWeight:"600",
    padding:"2px 8px", borderRadius:"20px", fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.04em"
  }}>{label}</span>
);

const Input = ({ label, ...props }) => (
  <div style={{ display:"flex", flexDirection:"column", gap:"4px" }}>
    {label && <label style={{ fontSize:"12px", color:COLORS.textMuted, fontFamily:"'DM Sans',sans-serif" }}>{label}</label>}
    <input {...props} style={{
      background:"#1E2330", border:`1px solid #2A3045`, borderRadius:"8px",
      color:COLORS.textPrimary, padding:"8px 12px", fontFamily:"'DM Sans',sans-serif",
      fontSize:"14px", outline:"none", ...props.style
    }}/>
  </div>
);

const Select = ({ label, options, ...props }) => (
  <div style={{ display:"flex", flexDirection:"column", gap:"4px" }}>
    {label && <label style={{ fontSize:"12px", color:COLORS.textMuted, fontFamily:"'DM Sans',sans-serif" }}>{label}</label>}
    <select {...props} style={{
      background:"#1E2330", border:`1px solid #2A3045`, borderRadius:"8px",
      color:COLORS.textPrimary, padding:"8px 12px", fontFamily:"'DM Sans',sans-serif",
      fontSize:"14px", outline:"none", cursor:"pointer", ...props.style
    }}>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  </div>
);

const Btn = ({ children, onClick, variant="primary", style={} }) => (
  <button onClick={onClick} style={{
    padding:"9px 18px", borderRadius:"8px", border:"none", cursor:"pointer",
    fontFamily:"'DM Sans',sans-serif", fontWeight:"600", fontSize:"13px",
    background: variant==="primary" ? COLORS.accent : variant==="danger" ? "#FF5C5C22" : "#1E2330",
    color: variant==="primary" ? "#0D0F14" : variant==="danger" ? "#FF5C5C" : COLORS.textMuted,
    transition:"opacity 0.15s", ...style
  }} onMouseEnter={e=>e.target.style.opacity="0.85"} onMouseLeave={e=>e.target.style.opacity="1"}>
    {children}
  </button>
);

export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [data, setData] = useState(initialData);
  const [filterMes, setFilterMes] = useState("Todos");
  const [filterAno, setFilterAno] = useState("2026");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});

  const nextId = (arr) => (arr.length ? Math.max(...arr.map(x=>x.id))+1 : 1);

  const filtered = (arr, mesKey="mes", anoKey="ano") => arr.filter(r => {
    const anoOk = filterAno === "Todos" || String(r[anoKey]) === filterAno;
    const mesOk = filterMes === "Todos" || r[mesKey] === filterMes;
    return anoOk && mesOk;
  });

  const totalReceitas = filtered(data.receitas).reduce((s,r)=>s+r.valor,0);
  const totalDespesas = filtered(data.despesas).reduce((s,r)=>s+r.valor,0);
  const totalInvest   = filtered(data.investimentos).reduce((s,r)=>s+r.valor,0);
  const saldo = totalReceitas - totalDespesas - totalInvest;
  const pctGasto = totalReceitas > 0 ? totalDespesas/totalReceitas : 0;

  const byMonth = MONTHS.map((m,i) => ({
    name: MONTHS_SHORT[i],
    Receita: data.receitas.filter(r=>r.mes===m && String(r.ano)===filterAno).reduce((s,r)=>s+r.valor,0),
    Despesa: data.despesas.filter(r=>r.mes===m && String(r.ano)===filterAno).reduce((s,r)=>s+r.valor,0),
    Investimento: data.investimentos.filter(r=>r.mes===m && String(r.ano)===filterAno).reduce((s,r)=>s+r.valor,0),
  }));

  const byCategoria = CATEGORIES.map(c => ({
    name:c,
    value: filtered(data.despesas).filter(d=>d.tipo===c).reduce((s,r)=>s+r.valor,0)
  })).filter(x=>x.value>0);

  const PIE_COLORS = ["#00C896","#FF5C5C","#4A9EFF","#FFD166","#FF9F7F","#A78BFA","#34D399","#F472B6","#60A5FA"];

  const openModal = (type, item=null) => {
    setModal(type);
    if (type==="receita") setForm(item || { origem:"Salário", valor:"", destino:"Itaú", data:"", mes:"janeiro", ano:2026 });
    if (type==="despesa") setForm(item || { tipo:"Moradia", detalhe:"", categoria:"Despesa Fixa", valor:"", fonte:"Itaú", data:"", mes:"janeiro", ano:2026 });
    if (type==="investimento") setForm(item || { investimento:"Ações", valor:"", fonte:"Itaú", data:"", mes:"janeiro", ano:2026 });
    if (type==="meta") setForm(item || { nome:"", total:"", acumulado:"", dataMeta:"", status:"Sem aportes" });
    if (type==="pagamento") setForm(item || { conta:"", valor:"", dataVenc:"", mes:"jan", ano:2026 });
  };

  const saveReceita = () => {
    const r = { ...form, id: form.id || nextId(data.receitas), valor:Number(form.valor) };
    setData(d => ({ ...d, receitas: form.id ? d.receitas.map(x=>x.id===r.id?r:x) : [...d.receitas,r] }));
    setModal(null);
  };
  const saveDespesa = () => {
    const r = { ...form, id: form.id || nextId(data.despesas), valor:Number(form.valor) };
    setData(d => ({ ...d, despesas: form.id ? d.despesas.map(x=>x.id===r.id?r:x) : [...d.despesas,r] }));
    setModal(null);
  };
  const saveInvestimento = () => {
    const r = { ...form, id: form.id || nextId(data.investimentos), valor:Number(form.valor) };
    setData(d => ({ ...d, investimentos: form.id ? d.investimentos.map(x=>x.id===r.id?r:x) : [...d.investimentos,r] }));
    setModal(null);
  };
  const saveMeta = () => {
    const r = { ...form, id: form.id || nextId(data.metas), total:Number(form.total), acumulado:Number(form.acumulado) };
    setData(d => ({ ...d, metas: form.id ? d.metas.map(x=>x.id===r.id?r:x) : [...d.metas,r] }));
    setModal(null);
  };
  const savePagamento = () => {
    const r = { ...form, id: form.id || nextId(data.cronograma), valor:Number(form.valor) };
    setData(d => ({ ...d, cronograma: form.id ? d.cronograma.map(x=>x.id===r.id?r:x) : [...d.cronograma,r] }));
    setModal(null);
  };
  const del = (key, id) => setData(d => ({ ...d, [key]: d[key].filter(x=>x.id!==id) }));

  const saldoCor = saldo >= 0 ? COLORS.income : COLORS.expense;

  return (
    <div style={{ display:"flex", minHeight:"100vh", background:COLORS.bg, fontFamily:"'DM Sans',sans-serif", color:COLORS.textPrimary }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet"/>

      {/* Sidebar */}
      <aside style={{
        width:220, background:COLORS.card, borderRight:`1px solid ${COLORS.cardBorder}`,
        padding:"24px 12px", display:"flex", flexDirection:"column", gap:4, flexShrink:0
      }}>
        <div style={{ padding:"0 8px 20px", borderBottom:`1px solid ${COLORS.cardBorder}`, marginBottom:8 }}>
          <p style={{ margin:0, fontSize:"18px", fontWeight:"700", fontFamily:"'Space Grotesk',sans-serif", color:COLORS.accent }}>💸 Finanças</p>
          <p style={{ margin:"2px 0 0", fontSize:"11px", color:COLORS.textMuted }}>Controle Financeiro</p>
        </div>
        <NavItem icon="📊" label="Dashboard"    active={tab==="dashboard"}    onClick={()=>setTab("dashboard")}/>
        <NavItem icon="💰" label="Receitas"      active={tab==="receitas"}      onClick={()=>setTab("receitas")}/>
        <NavItem icon="💸" label="Despesas"      active={tab==="despesas"}      onClick={()=>setTab("despesas")}/>
        <NavItem icon="📈" label="Investimentos" active={tab==="investimentos"} onClick={()=>setTab("investimentos")}/>
        <NavItem icon="🎯" label="Metas"         active={tab==="metas"}         onClick={()=>setTab("metas")}/>
        <NavItem icon="📅" label="Pagamentos"    active={tab==="pagamentos"}    onClick={()=>setTab("pagamentos")}/>

        <div style={{ marginTop:"auto", padding:"12px 8px 0", borderTop:`1px solid ${COLORS.cardBorder}` }}>
          <div style={{ display:"flex", gap:8, marginBottom:8 }}>
            <div style={{ flex:1 }}>
              <p style={{ margin:0, fontSize:"10px", color:COLORS.textMuted }}>Ano</p>
              <select value={filterAno} onChange={e=>setFilterAno(e.target.value)} style={{ background:"transparent", border:"none", color:COLORS.textPrimary, fontSize:"13px", fontFamily:"'DM Sans',sans-serif", cursor:"pointer", outline:"none", width:"100%" }}>
                <option>Todos</option><option>2025</option><option>2026</option><option>2027</option>
              </select>
            </div>
          </div>
          <div>
            <p style={{ margin:"0 0 4px", fontSize:"10px", color:COLORS.textMuted }}>Mês</p>
            <select value={filterMes} onChange={e=>setFilterMes(e.target.value)} style={{ background:"#1E2330", border:`1px solid #2A3045`, borderRadius:6, color:COLORS.textPrimary, fontSize:"12px", fontFamily:"'DM Sans',sans-serif", padding:"4px 8px", outline:"none", width:"100%", cursor:"pointer" }}>
              <option>Todos</option>
              {MONTHS.map(m=><option key={m}>{m}</option>)}
            </select>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex:1, padding:"28px 32px", overflowY:"auto" }}>

        {/* DASHBOARD */}
        {tab==="dashboard" && (
          <div>
            <h1 style={{ margin:"0 0 6px", fontSize:"24px", fontWeight:"700", fontFamily:"'Space Grotesk',sans-serif" }}>Dashboard</h1>
            <p style={{ margin:"0 0 24px", color:COLORS.textMuted, fontSize:"14px" }}>Visão geral das suas finanças · {filterMes==="Todos"?"Ano todo":filterMes} {filterAno}</p>

            <div style={{ display:"flex", gap:16, marginBottom:24 }}>
              <StatCard label="Total Receitas"   value={fmt(totalReceitas)} sub="entradas no período"    color={COLORS.income}     icon="💰"/>
              <StatCard label="Total Despesas"   value={fmt(totalDespesas)} sub={`${pct(pctGasto)} da renda`} color={COLORS.expense} icon="💸"/>
              <StatCard label="Investimentos"    value={fmt(totalInvest)}  sub="aportes no período"    color={COLORS.investment} icon="📈"/>
              <StatCard label="Saldo Disponível" value={fmt(saldo)}        sub="receita − gastos"      color={saldoCor}          icon="🏦"/>
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, marginBottom:20 }}>
              <Card>
                <p style={{ margin:"0 0 16px", fontSize:"14px", fontWeight:"600", fontFamily:"'Space Grotesk',sans-serif" }}>Receitas vs Despesas por Mês</p>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={byMonth} barSize={12}>
                    <XAxis dataKey="name" tick={{ fill:COLORS.textMuted, fontSize:11 }} axisLine={false} tickLine={false}/>
                    <YAxis tick={{ fill:COLORS.textMuted, fontSize:10 }} axisLine={false} tickLine={false} tickFormatter={v=>v>=1000?`${v/1000}k`:v}/>
                    <Tooltip contentStyle={{ background:COLORS.card, border:`1px solid ${COLORS.cardBorder}`, borderRadius:8, color:COLORS.textPrimary, fontSize:12 }} formatter={v=>fmt(v)}/>
                    <Bar dataKey="Receita"  fill={COLORS.income}     radius={[4,4,0,0]}/>
                    <Bar dataKey="Despesa"  fill={COLORS.expense}    radius={[4,4,0,0]}/>
                    <Bar dataKey="Investimento" fill={COLORS.investment} radius={[4,4,0,0]}/>
                  </BarChart>
                </ResponsiveContainer>
              </Card>

              <Card>
                <p style={{ margin:"0 0 16px", fontSize:"14px", fontWeight:"600", fontFamily:"'Space Grotesk',sans-serif" }}>Despesas por Categoria</p>
                {byCategoria.length===0 ? <p style={{ color:COLORS.textMuted, fontSize:13, textAlign:"center", paddingTop:60 }}>Nenhuma despesa no período</p> : (
                  <div style={{ display:"flex", alignItems:"center", gap:16 }}>
                    <ResponsiveContainer width={160} height={160}>
                      <PieChart>
                        <Pie data={byCategoria} cx="50%" cy="50%" innerRadius={40} outerRadius={70} dataKey="value" paddingAngle={2}>
                          {byCategoria.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]}/>)}
                        </Pie>
                        <Tooltip formatter={v=>fmt(v)} contentStyle={{ background:COLORS.card, border:`1px solid ${COLORS.cardBorder}`, borderRadius:8, fontSize:12 }}/>
                      </PieChart>
                    </ResponsiveContainer>
                    <div style={{ flex:1, display:"flex", flexDirection:"column", gap:6 }}>
                      {byCategoria.map((c,i) => (
                        <div key={c.name} style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                          <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                            <span style={{ width:8, height:8, borderRadius:"50%", background:PIE_COLORS[i%PIE_COLORS.length], display:"inline-block" }}/>
                            <span style={{ fontSize:12, color:COLORS.textMuted }}>{c.name}</span>
                          </div>
                          <span style={{ fontSize:12, fontWeight:"600" }}>{fmt(c.value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            </div>

            <Card>
              <p style={{ margin:"0 0 16px", fontSize:"14px", fontWeight:"600", fontFamily:"'Space Grotesk',sans-serif" }}>Saldo Acumulado no Ano</p>
              <ResponsiveContainer width="100%" height={160}>
                <LineChart data={byMonth.map((m,i) => {
                  const prev = byMonth.slice(0,i+1);
                  const acc = prev.reduce((s,x) => s + x.Receita - x.Despesa - x.Investimento, 0);
                  return { ...m, Saldo: acc };
                })}>
                  <CartesianGrid stroke="#1E2330" strokeDasharray="3 3"/>
                  <XAxis dataKey="name" tick={{ fill:COLORS.textMuted, fontSize:11 }} axisLine={false} tickLine={false}/>
                  <YAxis tick={{ fill:COLORS.textMuted, fontSize:10 }} axisLine={false} tickLine={false} tickFormatter={v=>v>=1000?`${v/1000}k`:v}/>
                  <Tooltip contentStyle={{ background:COLORS.card, border:`1px solid ${COLORS.cardBorder}`, borderRadius:8, fontSize:12 }} formatter={v=>fmt(v)}/>
                  <Line type="monotone" dataKey="Saldo" stroke={COLORS.balance} strokeWidth={2} dot={{ fill:COLORS.balance, r:3 }}/>
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </div>
        )}

        {/* RECEITAS */}
        {tab==="receitas" && (
          <div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
              <div>
                <h1 style={{ margin:0, fontSize:"24px", fontWeight:"700", fontFamily:"'Space Grotesk',sans-serif" }}>Receitas</h1>
                <p style={{ margin:"4px 0 0", color:COLORS.textMuted, fontSize:"14px" }}>Total: <span style={{ color:COLORS.income, fontWeight:600 }}>{fmt(totalReceitas)}</span></p>
              </div>
              <Btn onClick={()=>openModal("receita")}>+ Nova Receita</Btn>
            </div>
            <Card>
              <table style={{ width:"100%", borderCollapse:"collapse" }}>
                <thead>
                  <tr style={{ borderBottom:`1px solid ${COLORS.cardBorder}` }}>
                    {["Origem","Valor","Destino","Data","Mês","Ano",""].map(h=>(
                      <th key={h} style={{ padding:"8px 12px", textAlign:"left", fontSize:"11px", color:COLORS.textMuted, fontWeight:600, letterSpacing:"0.05em", textTransform:"uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered(data.receitas).length===0 && (
                    <tr><td colSpan={7} style={{ padding:"32px", textAlign:"center", color:COLORS.textMuted, fontSize:14 }}>Nenhuma receita encontrada</td></tr>
                  )}
                  {filtered(data.receitas).map(r => (
                    <tr key={r.id} style={{ borderBottom:`1px solid ${COLORS.cardBorder}22` }}>
                      <td style={{ padding:"10px 12px", fontSize:13 }}><Tag label={r.origem} color={COLORS.income}/></td>
                      <td style={{ padding:"10px 12px", fontSize:13, fontWeight:600, color:COLORS.income }}>{fmt(r.valor)}</td>
                      <td style={{ padding:"10px 12px", fontSize:13, color:COLORS.textMuted }}>{r.destino}</td>
                      <td style={{ padding:"10px 12px", fontSize:13, color:COLORS.textMuted }}>{r.data}</td>
                      <td style={{ padding:"10px 12px", fontSize:13 }}>{r.mes}</td>
                      <td style={{ padding:"10px 12px", fontSize:13, color:COLORS.textMuted }}>{r.ano}</td>
                      <td style={{ padding:"10px 12px" }}>
                        <div style={{ display:"flex", gap:6 }}>
                          <Btn variant="ghost" onClick={()=>openModal("receita",r)} style={{ padding:"4px 10px", fontSize:12 }}>✏️</Btn>
                          <Btn variant="danger" onClick={()=>del("receitas",r.id)} style={{ padding:"4px 10px", fontSize:12 }}>🗑</Btn>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
        )}

        {/* DESPESAS */}
        {tab==="despesas" && (
          <div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
              <div>
                <h1 style={{ margin:0, fontSize:"24px", fontWeight:"700", fontFamily:"'Space Grotesk',sans-serif" }}>Despesas</h1>
                <p style={{ margin:"4px 0 0", color:COLORS.textMuted, fontSize:"14px" }}>Total: <span style={{ color:COLORS.expense, fontWeight:600 }}>{fmt(totalDespesas)}</span></p>
              </div>
              <Btn onClick={()=>openModal("despesa")}>+ Nova Despesa</Btn>
            </div>
            <Card>
              <table style={{ width:"100%", borderCollapse:"collapse" }}>
                <thead>
                  <tr style={{ borderBottom:`1px solid ${COLORS.cardBorder}` }}>
                    {["Tipo","Detalhamento","Categoria","Valor","Fonte","Data","Mês",""].map(h=>(
                      <th key={h} style={{ padding:"8px 12px", textAlign:"left", fontSize:"11px", color:COLORS.textMuted, fontWeight:600, letterSpacing:"0.05em", textTransform:"uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered(data.despesas).length===0 && (
                    <tr><td colSpan={8} style={{ padding:"32px", textAlign:"center", color:COLORS.textMuted, fontSize:14 }}>Nenhuma despesa encontrada</td></tr>
                  )}
                  {filtered(data.despesas).map(r => (
                    <tr key={r.id} style={{ borderBottom:`1px solid ${COLORS.cardBorder}22` }}>
                      <td style={{ padding:"10px 12px", fontSize:13 }}><Tag label={r.tipo} color={COLORS.expense}/></td>
                      <td style={{ padding:"10px 12px", fontSize:13, maxWidth:180, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{r.detalhe}</td>
                      <td style={{ padding:"10px 12px", fontSize:12 }}><Tag label={r.categoria} color={r.categoria==="Despesa Fixa"?"#FFD166":"#A78BFA"}/></td>
                      <td style={{ padding:"10px 12px", fontSize:13, fontWeight:600, color:COLORS.expense }}>{fmt(r.valor)}</td>
                      <td style={{ padding:"10px 12px", fontSize:13, color:COLORS.textMuted }}>{r.fonte}</td>
                      <td style={{ padding:"10px 12px", fontSize:13, color:COLORS.textMuted }}>{r.data}</td>
                      <td style={{ padding:"10px 12px", fontSize:13 }}>{r.mes}</td>
                      <td style={{ padding:"10px 12px" }}>
                        <div style={{ display:"flex", gap:6 }}>
                          <Btn variant="ghost" onClick={()=>openModal("despesa",r)} style={{ padding:"4px 10px", fontSize:12 }}>✏️</Btn>
                          <Btn variant="danger" onClick={()=>del("despesas",r.id)} style={{ padding:"4px 10px", fontSize:12 }}>🗑</Btn>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
        )}

        {/* INVESTIMENTOS */}
        {tab==="investimentos" && (
          <div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
              <div>
                <h1 style={{ margin:0, fontSize:"24px", fontWeight:"700", fontFamily:"'Space Grotesk',sans-serif" }}>Investimentos</h1>
                <p style={{ margin:"4px 0 0", color:COLORS.textMuted, fontSize:"14px" }}>Total: <span style={{ color:COLORS.investment, fontWeight:600 }}>{fmt(totalInvest)}</span></p>
              </div>
              <Btn onClick={()=>openModal("investimento")}>+ Novo Investimento</Btn>
            </div>
            <Card>
              <table style={{ width:"100%", borderCollapse:"collapse" }}>
                <thead>
                  <tr style={{ borderBottom:`1px solid ${COLORS.cardBorder}` }}>
                    {["Investimento","Valor","Fonte","Data","Mês","Ano",""].map(h=>(
                      <th key={h} style={{ padding:"8px 12px", textAlign:"left", fontSize:"11px", color:COLORS.textMuted, fontWeight:600, letterSpacing:"0.05em", textTransform:"uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered(data.investimentos).length===0 && (
                    <tr><td colSpan={7} style={{ padding:"32px", textAlign:"center", color:COLORS.textMuted, fontSize:14 }}>Nenhum investimento registrado</td></tr>
                  )}
                  {filtered(data.investimentos).map(r => (
                    <tr key={r.id} style={{ borderBottom:`1px solid ${COLORS.cardBorder}22` }}>
                      <td style={{ padding:"10px 12px", fontSize:13 }}><Tag label={r.investimento} color={COLORS.investment}/></td>
                      <td style={{ padding:"10px 12px", fontSize:13, fontWeight:600, color:COLORS.investment }}>{fmt(r.valor)}</td>
                      <td style={{ padding:"10px 12px", fontSize:13, color:COLORS.textMuted }}>{r.fonte}</td>
                      <td style={{ padding:"10px 12px", fontSize:13, color:COLORS.textMuted }}>{r.data}</td>
                      <td style={{ padding:"10px 12px", fontSize:13 }}>{r.mes}</td>
                      <td style={{ padding:"10px 12px", fontSize:13, color:COLORS.textMuted }}>{r.ano}</td>
                      <td style={{ padding:"10px 12px" }}>
                        <div style={{ display:"flex", gap:6 }}>
                          <Btn variant="ghost" onClick={()=>openModal("investimento",r)} style={{ padding:"4px 10px", fontSize:12 }}>✏️</Btn>
                          <Btn variant="danger" onClick={()=>del("investimentos",r.id)} style={{ padding:"4px 10px", fontSize:12 }}>🗑</Btn>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
        )}

        {/* METAS */}
        {tab==="metas" && (
          <div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
              <h1 style={{ margin:0, fontSize:"24px", fontWeight:"700", fontFamily:"'Space Grotesk',sans-serif" }}>Metas Financeiras</h1>
              <Btn onClick={()=>openModal("meta")}>+ Nova Meta</Btn>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
              {data.metas.map(m => {
                const pctAcc = m.total > 0 ? m.acumulado/m.total : 0;
                const prazoMs = new Date(m.dataMeta) - new Date();
                const prazoMeses = Math.max(0, Math.ceil(prazoMs / (1000*60*60*24*30)));
                const aporteNec = prazoMeses > 0 ? (m.total - m.acumulado)/prazoMeses : 0;
                const statusColor = m.status==="Em progresso" ? COLORS.income : m.status==="Concluída" ? COLORS.investment : COLORS.textMuted;
                return (
                  <Card key={m.id}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
                      <div>
                        <p style={{ margin:0, fontWeight:"600", fontSize:"15px", fontFamily:"'Space Grotesk',sans-serif" }}>{m.nome}</p>
                        <p style={{ margin:"3px 0 0", fontSize:"12px", color:COLORS.textMuted }}>Meta: {fmt(m.total)}</p>
                      </div>
                      <div style={{ display:"flex", gap:6, alignItems:"center" }}>
                        <Tag label={m.status} color={statusColor}/>
                        <Btn variant="ghost" onClick={()=>openModal("meta",m)} style={{ padding:"3px 8px", fontSize:11 }}>✏️</Btn>
                        <Btn variant="danger" onClick={()=>del("metas",m.id)} style={{ padding:"3px 8px", fontSize:11 }}>🗑</Btn>
                      </div>
                    </div>
                    <div style={{ marginBottom:8 }}>
                      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                        <span style={{ fontSize:12, color:COLORS.textMuted }}>Acumulado</span>
                        <span style={{ fontSize:12, fontWeight:600 }}>{fmt(m.acumulado)} <span style={{ color:COLORS.textMuted }}>({pct(pctAcc)})</span></span>
                      </div>
                      <div style={{ background:"#1E2330", borderRadius:20, height:8, overflow:"hidden" }}>
                        <div style={{ width:`${Math.min(100,pctAcc*100)}%`, height:"100%", background: pctAcc>=1?COLORS.income:COLORS.investment, borderRadius:20, transition:"width 0.5s" }}/>
                      </div>
                    </div>
                    <div style={{ display:"flex", gap:16, marginTop:10 }}>
                      <div>
                        <p style={{ margin:0, fontSize:11, color:COLORS.textMuted }}>Data Meta</p>
                        <p style={{ margin:"2px 0 0", fontSize:13, fontWeight:600 }}>{m.dataMeta}</p>
                      </div>
                      <div>
                        <p style={{ margin:0, fontSize:11, color:COLORS.textMuted }}>Prazo</p>
                        <p style={{ margin:"2px 0 0", fontSize:13, fontWeight:600 }}>{prazoMeses} meses</p>
                      </div>
                      <div>
                        <p style={{ margin:0, fontSize:11, color:COLORS.textMuted }}>Poupar/mês</p>
                        <p style={{ margin:"2px 0 0", fontSize:13, fontWeight:600, color:COLORS.income }}>{fmt(aporteNec)}</p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* PAGAMENTOS */}
        {tab==="pagamentos" && (
          <div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
              <div>
                <h1 style={{ margin:0, fontSize:"24px", fontWeight:"700", fontFamily:"'Space Grotesk',sans-serif" }}>Cronograma de Pagamentos</h1>
                <p style={{ margin:"4px 0 0", color:COLORS.textMuted, fontSize:"14px" }}>
                  Total: <span style={{ color:COLORS.expense, fontWeight:600 }}>{fmt(data.cronograma.reduce((s,r)=>s+r.valor,0))}</span>
                  {" · "}
                  <span style={{ color:COLORS.expense }}>
                    {data.cronograma.filter(p => p.dataVenc && new Date(p.dataVenc) < new Date()).length} conta(s) atrasada(s)
                  </span>
                </p>
              </div>
              <Btn onClick={()=>openModal("pagamento")}>+ Novo Pagamento</Btn>
            </div>
            <Card>
              {data.cronograma.length===0 ? (
                <p style={{ textAlign:"center", color:COLORS.textMuted, padding:"40px 0", fontSize:14 }}>Nenhum pagamento agendado</p>
              ) : (
                <table style={{ width:"100%", borderCollapse:"collapse" }}>
                  <thead>
                    <tr style={{ borderBottom:`1px solid ${COLORS.cardBorder}` }}>
                      {["Conta","Valor","Vencimento","Status",""].map(h=>(
                        <th key={h} style={{ padding:"8px 12px", textAlign:"left", fontSize:"11px", color:COLORS.textMuted, fontWeight:600, letterSpacing:"0.05em", textTransform:"uppercase" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.cronograma.map(p => {
                      const atrasado = p.dataVenc && new Date(p.dataVenc) < new Date();
                      return (
                        <tr key={p.id} style={{ borderBottom:`1px solid ${COLORS.cardBorder}22` }}>
                          <td style={{ padding:"10px 12px", fontSize:13 }}>{p.conta}</td>
                          <td style={{ padding:"10px 12px", fontSize:13, fontWeight:600, color:COLORS.expense }}>{fmt(p.valor)}</td>
                          <td style={{ padding:"10px 12px", fontSize:13, color:COLORS.textMuted }}>{p.dataVenc}</td>
                          <td style={{ padding:"10px 12px" }}>
                            <Tag label={atrasado?"Atrasado":"Pendente"} color={atrasado?COLORS.expense:COLORS.textMuted}/>
                          </td>
                          <td style={{ padding:"10px 12px" }}>
                            <div style={{ display:"flex", gap:6 }}>
                              <Btn variant="ghost" onClick={()=>openModal("pagamento",p)} style={{ padding:"4px 10px", fontSize:12 }}>✏️</Btn>
                              <Btn variant="danger" onClick={()=>del("cronograma",p.id)} style={{ padding:"4px 10px", fontSize:12 }}>🗑</Btn>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </Card>
          </div>
        )}
      </main>

      {/* Modal */}
      {modal && (
        <div onClick={()=>setModal(null)} style={{
          position:"fixed", inset:0, background:"rgba(0,0,0,0.7)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:100
        }}>
          <div onClick={e=>e.stopPropagation()} style={{
            background:COLORS.card, border:`1px solid ${COLORS.cardBorder}`, borderRadius:16,
            padding:28, width:440, maxWidth:"90vw"
          }}>
            <h2 style={{ margin:"0 0 20px", fontSize:18, fontFamily:"'Space Grotesk',sans-serif" }}>
              {modal==="receita" ? (form.id?"Editar":"Nova") + " Receita" :
               modal==="despesa" ? (form.id?"Editar":"Nova") + " Despesa" :
               modal==="investimento" ? (form.id?"Editar":"Novo") + " Investimento" :
               modal==="meta" ? (form.id?"Editar":"Nova") + " Meta" :
               (form.id?"Editar":"Novo") + " Pagamento"}
            </h2>

            {modal==="receita" && (
              <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                <Select label="Origem" options={INCOME_TYPES} value={form.origem} onChange={e=>setForm(f=>({...f,origem:e.target.value}))}/>
                <Input label="Valor (R$)" type="number" value={form.valor} onChange={e=>setForm(f=>({...f,valor:e.target.value}))}/>
                <Select label="Destino" options={BANKS} value={form.destino} onChange={e=>setForm(f=>({...f,destino:e.target.value}))}/>
                <Input label="Data" type="date" value={form.data} onChange={e=>setForm(f=>({...f,data:e.target.value}))}/>
                <div style={{ display:"flex", gap:12 }}>
                  <Select label="Mês" options={MONTHS} value={form.mes} onChange={e=>setForm(f=>({...f,mes:e.target.value}))} style={{ flex:1 }}/>
                  <Input label="Ano" type="number" value={form.ano} onChange={e=>setForm(f=>({...f,ano:Number(e.target.value)}))} style={{ flex:1 }}/>
                </div>
                <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:8 }}>
                  <Btn variant="ghost" onClick={()=>setModal(null)}>Cancelar</Btn>
                  <Btn onClick={saveReceita}>Salvar</Btn>
                </div>
              </div>
            )}

            {modal==="despesa" && (
              <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                <Select label="Tipo" options={CATEGORIES} value={form.tipo} onChange={e=>setForm(f=>({...f,tipo:e.target.value}))}/>
                <Input label="Detalhamento" value={form.detalhe} onChange={e=>setForm(f=>({...f,detalhe:e.target.value}))}/>
                <Select label="Categoria" options={["Despesa Fixa","Despesa Variável"]} value={form.categoria} onChange={e=>setForm(f=>({...f,categoria:e.target.value}))}/>
                <Input label="Valor (R$)" type="number" value={form.valor} onChange={e=>setForm(f=>({...f,valor:e.target.value}))}/>
                <Select label="Fonte" options={BANKS} value={form.fonte} onChange={e=>setForm(f=>({...f,fonte:e.target.value}))}/>
                <Input label="Data" type="date" value={form.data} onChange={e=>setForm(f=>({...f,data:e.target.value}))}/>
                <div style={{ display:"flex", gap:12 }}>
                  <Select label="Mês" options={MONTHS} value={form.mes} onChange={e=>setForm(f=>({...f,mes:e.target.value}))} style={{ flex:1 }}/>
                  <Input label="Ano" type="number" value={form.ano} onChange={e=>setForm(f=>({...f,ano:Number(e.target.value)}))} style={{ flex:1 }}/>
                </div>
                <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:8 }}>
                  <Btn variant="ghost" onClick={()=>setModal(null)}>Cancelar</Btn>
                  <Btn onClick={saveDespesa}>Salvar</Btn>
                </div>
              </div>
            )}

            {modal==="investimento" && (
              <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                <Select label="Tipo de Investimento" options={INVESTMENT_TYPES} value={form.investimento} onChange={e=>setForm(f=>({...f,investimento:e.target.value}))}/>
                <Input label="Valor (R$)" type="number" value={form.valor} onChange={e=>setForm(f=>({...f,valor:e.target.value}))}/>
                <Select label="Fonte" options={BANKS} value={form.fonte} onChange={e=>setForm(f=>({...f,fonte:e.target.value}))}/>
                <Input label="Data" type="date" value={form.data} onChange={e=>setForm(f=>({...f,data:e.target.value}))}/>
                <div style={{ display:"flex", gap:12 }}>
                  <Select label="Mês" options={MONTHS} value={form.mes} onChange={e=>setForm(f=>({...f,mes:e.target.value}))} style={{ flex:1 }}/>
                  <Input label="Ano" type="number" value={form.ano} onChange={e=>setForm(f=>({...f,ano:Number(e.target.value)}))} style={{ flex:1 }}/>
                </div>
                <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:8 }}>
                  <Btn variant="ghost" onClick={()=>setModal(null)}>Cancelar</Btn>
                  <Btn onClick={saveInvestimento}>Salvar</Btn>
                </div>
              </div>
            )}

            {modal==="meta" && (
              <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                <Input label="Nome da Meta" value={form.nome} onChange={e=>setForm(f=>({...f,nome:e.target.value}))}/>
                <Input label="Valor Total (R$)" type="number" value={form.total} onChange={e=>setForm(f=>({...f,total:e.target.value}))}/>
                <Input label="Valor Acumulado (R$)" type="number" value={form.acumulado} onChange={e=>setForm(f=>({...f,acumulado:e.target.value}))}/>
                <Input label="Data Meta" type="date" value={form.dataMeta} onChange={e=>setForm(f=>({...f,dataMeta:e.target.value}))}/>
                <Select label="Status" options={["Sem aportes","Em progresso","Concluída"]} value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}/>
                <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:8 }}>
                  <Btn variant="ghost" onClick={()=>setModal(null)}>Cancelar</Btn>
                  <Btn onClick={saveMeta}>Salvar</Btn>
                </div>
              </div>
            )}

            {modal==="pagamento" && (
              <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                <Input label="Conta" value={form.conta} onChange={e=>setForm(f=>({...f,conta:e.target.value}))}/>
                <Input label="Valor (R$)" type="number" value={form.valor} onChange={e=>setForm(f=>({...f,valor:e.target.value}))}/>
                <Input label="Data de Vencimento" type="date" value={form.dataVenc} onChange={e=>setForm(f=>({...f,dataVenc:e.target.value}))}/>
                <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:8 }}>
                  <Btn variant="ghost" onClick={()=>setModal(null)}>Cancelar</Btn>
                  <Btn onClick={savePagamento}>Salvar</Btn>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
