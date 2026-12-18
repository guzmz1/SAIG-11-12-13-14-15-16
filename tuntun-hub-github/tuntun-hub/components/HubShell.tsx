"use client";

import React, {useEffect, useRef, useState} from "react";
import {ShieldCheck, Wallet, Award, Compass, BookHeart, Lock, Waves, ArrowUp, Maximize2, Minimize2, ArrowDownRight} from "lucide-react";

const modules = {
  escrow: {code:13, icon:Wallet, label:"担保结算", title:"互助单担保结算", hint:"下单冻结积分，确认收货后放款。超时未接自动退回，争议交由人工处理。",links:[["create","发起互助单"],["orders","订单管理"],["accounts","积分账户"],["records","流水与对账"]]},
  credit: {code:14, icon:Award, label:"互评信用", title:"互评与信用",hint:"从一笔已完成的互助单开始互评，查看评分明细与异常记录。",links:[["reviews","双方互评"],["ranking","信用明细"],["risks","反刷分识别"]]},
  match: {code:15,icon:Compass,label:"需求匹配",title:"校园需求匹配",hint:"用一句话描述求助，查看推荐人选、匹配理由与每轮回应。",links:[["request","发起求助"],["results","派单结果"]]},
  privacy: {code:12,icon:Lock,label:"隐私授权",title:"隐私与主人授权",hint:"由你决定豚豚能透露什么。涉及花钱、见面或精确位置时，先等你确认。",links:[["permissions","信息授权"],["chat","对话测试"],["approval","待审批事项"],["safety","防骚扰"]]},
  diary: {code:16,icon:BookHeart,label:"豚豚日记",title:"豚豚日记",hint:"选一种性格，听豚豚讲述今天的互助故事，保存成一张日记卡。",links:[["voice","试试语气"],["generate","生成日记"],["samples","日记样例"]]},
};
export type HubTabId = keyof typeof modules;
interface HubShellProps {
  activeTab: HubTabId;
  onSelectTab: (tab: HubTabId) => void;
  historicalSeedCount: number;
  studentCount: number;
  children: React.ReactNode;
}
export function HubShell({activeTab,onSelectTab,historicalSeedCount,studentCount,children}:HubShellProps) {
  const current = modules[activeTab];
  const [compact,setCompact]=useState(false);
  const [scrolled,setScrolled]=useState(false);
  const nav=useRef<HTMLElement>(null);
  useEffect(()=>{
    const update=()=>setScrolled(window.scrollY>480);
    update();
    window.addEventListener("scroll",update);
    return ()=>window.removeEventListener("scroll",update);
  },[]);
  useEffect(()=>{
    document.title=current.title+" · 豚豚校园互助";
    window.scrollTo(0,0);
    nav.current?.querySelector("button[aria-current]")?.scrollIntoView({block:"nearest",inline:"nearest"});
  },[current]);
  return <div className="hub" data-module={activeTab} data-compact={compact}>
    <header className="mast">
      <div className="frame">
        <div className="brand"><i><Waves size={24}/></i><div>豚豚校园互助<small>武汉市青年卡</small></div></div>
        <nav ref={nav} aria-label="互助模块">
          {(Object.keys(modules) as HubTabId[]).map(id=>{
            const {label,icon:Icon}=modules[id];
            return <button key={id} aria-current={id===activeTab?"page":undefined} onClick={()=>onSelectTab(id)}><Icon size={17}/>{label}</button>
          })}
        </nav>
        <button className="density" aria-pressed={compact} onClick={()=>setCompact(!compact)}>
          {compact?<Maximize2 size={15}/>:<Minimize2 size={15}/>}{compact?"展开页头":"精简页头"}
        </button>
      </div>
    </header>
    <main className="frame">
      <section className="river">
        <div className="kicker">SAIG　/　T02 <b>#{current.code}</b></div>
        <h1>{current.title}</h1>
        <p>{current.hint}</p>
        <div className="jumps">{current.links.map(([id,label])=>
          <button key={id} onClick={()=>{
            const target=document.getElementById(id);
            if(target){target.focus({preventScroll:true});target.scrollIntoView({block:"start"});}
          }}>{label}<ArrowDownRight size={14}/></button>
        )}</div>
      </section>
      <div className="context"><span><ShieldCheck size={16}/>仅用虚拟积分，不接真实支付</span>
        <span>{studentCount} 名虚拟同学　·　{historicalSeedCount} 条历史样本</span>
      </div>
      <div className="work">{children}</div>
      <footer>武汉市青年卡 · 豚豚校园互助中枢　 /　 SAIG T02　 ·　 全部使用模拟数据</footer>
    </main>
    {scrolled&&<button className="back" aria-label="回到顶部" onClick={()=>window.scrollTo(0,0)}><ArrowUp size={18}/></button>}
  </div>;
}
