import fs from 'fs';

const MAIN_PATH = '/Users/javiersanchez/Stake-Subir/frontend-final/assets/index-HRU1tOXc.js';
const BAK_PATH = '/tmp/index-HRU1tOXc.v26.bak.js';

if (!fs.existsSync(BAK_PATH)) {
  fs.copyFileSync(MAIN_PATH, BAK_PATH);
}
let js = fs.readFileSync(BAK_PATH, 'utf8');

function replaceExact(label, target, replacement) {
  const idx = js.indexOf(target);
  if (idx === -1) throw new Error(`[PATCH FAIL] Target not found for: ${label}`);
  if (js.indexOf(target, idx + 1) !== -1) throw new Error(`[PATCH FAIL] Multiple matches for: ${label}`);
  js = js.slice(0, idx) + replacement + js.slice(idx + target.length);
  console.log(`[OK] ${label}`);
}

function replaceRange(label, startMarker, endMarker, replacement, includeEnd = false) {
  const s = js.indexOf(startMarker);
  if (s === -1) throw new Error(`[PATCH FAIL] Start marker not found for: ${label}`);
  const e = js.indexOf(endMarker, s);
  if (e === -1) throw new Error(`[PATCH FAIL] End marker not found for: ${label}`);
  const endIdx = includeEnd ? e + endMarker.length : e;
  js = js.slice(0, s) + replacement + js.slice(endIdx);
  console.log(`[OK] ${label} (${endIdx - s} -> ${replacement.length} chars)`);
}

// ============================================================================
// 1. MICRO-UNIT PRECISION IN CORE MATH & ENGINE (ye, be, startBet, balance, wheel/slot)
// ============================================================================
replaceExact(
  'ye() and be() full micro-unit precision',
  'function ye(e,t=!1,n=!1,r=`base`){return r===`super_descent`?Math.round(e*2*100)/100:Math.round(e*(n?1.25:1)*100)/100}function be(e,t){let n=e*Math.min(t,F);return n>fe&&(n=fe),Math.floor(n*100)/100}',
  'function ye(e,t=!1,n=!1,r=`base`){return r===`super_descent`?Math.round(e*2*1e6)/1e6:Math.round(e*(n?1.25:1)*1e6)/1e6}function be(e,t){let n=e*Math.min(t,F);return Math.round(n*1e6)/1e6}'
);

// ============================================================================
// 2. COMPLETE 85-CURRENCY SYSTEM, FULL-PRECISION FORMATTERS & REPLAY LOADER (V)
// ============================================================================
const NEW_V_CLASS = `Ne=1e6,V=new class{
CURRENCIES={
  USD:[\`$\`,2,0],CAD:[\`CA$\`,2,0],JPY:[\`¥\`,0,0],EUR:[\`€\`,2,0],RUB:[\`₽\`,2,0],CNY:[\`CN¥\`,2,0],
  PHP:[\`₱\`,2,0],INR:[\`₹\`,2,0],IDR:[\`Rp\`,0,0],KRW:[\`₩\`,0,0],BRL:[\`R$\`,2,0],MXN:[\`MX$\`,2,0],
  DKK:[\`kr\`,2,1],PLN:[\`zł\`,2,1],VND:[\`₫\`,0,1],TRY:[\`₺\`,2,0],CLP:[\`CLP\`,0,1],ARS:[\`ARS\`,2,1],
  PEN:[\`S/\`,2,0],NGN:[\`₦\`,2,0],SAR:[\`SAR\`,2,1],ILS:[\`₪\`,2,0],AED:[\`AED\`,2,1],TWD:[\`NT$\`,2,0],
  NOK:[\`kr\`,2,1],KWD:[\`KD\`,3,0],JOD:[\`JD\`,3,0],CRC:[\`₡\`,2,0],TND:[\`TND\`,3,1],SGD:[\`SG$\`,2,0],
  MYR:[\`RM\`,2,0],OMR:[\`OMR\`,3,1],QAR:[\`QAR\`,2,1],BHD:[\`BD\`,3,0],PKR:[\`₨\`,2,0],EGP:[\`EGP\`,2,1],
  NZD:[\`NZ$\`,2,0],BOB:[\`Bs\`,2,0],GHS:[\`GH₵\`,2,0],KES:[\`KSh\`,2,0],MAD:[\`MAD\`,2,1],BAM:[\`KM\`,2,0],
  ISK:[\`kr\`,0,1],TZS:[\`TSh\`,2,0],UGX:[\`USh\`,0,0],XOF:[\`CFA\`,0,1],AUD:[\`A$\`,2,0],BWP:[\`P\`,2,0],
  GEL:[\`₾\`,2,0],HNL:[\`L\`,2,0],JMD:[\`J$\`,2,0],KGS:[\`KGS\`,2,1],MZN:[\`MZN\`,2,1],PGK:[\`K\`,2,0],
  TMT:[\`TMT\`,2,1],TTD:[\`TT$\`,2,0],UAH:[\`₴\`,2,0],XCD:[\`EC$\`,2,0],GBP:[\`£\`,2,0],
  APE:[\`APE\`,4,1],BCH:[\`BCH\`,6,1],BNB:[\`BNB\`,6,1],BTC:[\`BTC\`,6,1],BUSD:[\`BUSD\`,2,1],
  CRO:[\`CRO\`,4,1],DAI:[\`DAI\`,2,1],DOGE:[\`DOGE\`,4,1],EOS:[\`EOS\`,4,1],ETH:[\`ETH\`,6,1],
  LINK:[\`LINK\`,4,1],LTC:[\`LTC\`,6,1],POL:[\`POL\`,4,1],SAND:[\`SAND\`,4,1],SHIB:[\`SHIB\`,0,1],
  SOL:[\`SOL\`,6,1],TRUMP:[\`TRUMP\`,4,1],TRX:[\`TRX\`,4,1],UNI:[\`UNI\`,4,1],USDC:[\`USDC\`,2,1],
  USDT:[\`USDT\`,2,1],XRP:[\`XRP\`,4,1],
  XGC:[\`GC\`,2,1],GC:[\`GC\`,2,1],XSC:[\`SC\`,2,1],SC:[\`SC\`,2,1],XEC:[\`SC\`,2,1],XRC:[\`SC\`,2,1],WRW:[\`SC\`,2,1]
};
SOCIAL_CODES=new Set([\`XSC\`,\`SC\`,\`XGC\`,\`GC\`,\`XEC\`,\`XRC\`,\`WRW\`]);
session={sessionID:null,rgsUrl:null,currency:\`USD\`,language:\`en\`,device:\`desktop\`,isLiveRGS:!1,isSocial:!1,isReplay:!1,hasRgsParam:!1};
activeBalance=250;currentRoundID=null;
betConfig={minBet:.1,maxBet:100,stepBet:.1,defaultBetLevel:1,betLevels:[.1,.2,.5,1,2,5,10,20,50,100]};
activeRoundData=null;isInitialized=!1;
constructor(){this.parseUrlParameters()}
getCurrencyMeta(e){
  let t=(e||this.session.currency||\`USD\`).toUpperCase().replace(/[^A-Z0-9]/g,\`\`).slice(0,8)||\`USD\`,
      n=this.CURRENCIES[t];
  if(n)return{code:t,sym:n[0],dec:n[1],suf:!!n[2],isSocial:this.SOCIAL_CODES.has(t)};
  return{code:t,sym:t,dec:2,suf:!0,isSocial:!1};
}
parseUrlParameters(){
  if(typeof window>\`u\`)return this.session;
  let e=new URLSearchParams(window.location.search),
      t=e.get(\`replay\`)===\`true\`,
      n=e.get(\`sessionID\`)||e.get(\`sessionId\`)||e.get(\`session_id\`),
      r=e.get(\`rgs_url\`)||e.get(\`rgsUrl\`),
      i=((e.get(\`currency\`)||\`USD\`).toUpperCase().replace(/[^A-Z0-9]/g,\`\`).slice(0,8)||\`USD\`),
      c=e.get(\`social\`)===\`true\`||this.SOCIAL_CODES.has(i),
      a=c?\`en\`:((e.get(\`lang\`)||e.get(\`language\`)||\`en\`).toLowerCase().startsWith(\`es\`)?\`es\`:\`en\`),
      o=e.get(\`device\`)||\`desktop\`,
      s=!!r;
  r&&=r.replace(/^https?:\\/\\//i,\`\`).replace(/\\/+$/,\`\`).replace(/[^a-zA-Z0-9.:\\/_-]/g,\`\`);
  let l=!!(n&&r&&!t),u;
  if(t){
    let rawAmt=e.get(\`amount\`),
        parsedAmt=rawAmt!==null&&rawAmt!==\`\`?Number(rawAmt):1e6,
        amt=Number.isFinite(parsedAmt)&&parsedAmt>0?parsedAmt/Ne:1;
    u={
      game:e.get(\`game\`)||\`endless-descent\`,
      version:e.get(\`version\`)||\`1\`,
      mode:e.get(\`mode\`)||\`base\`,
      event:e.get(\`event\`)||\`0\`,
      amount:amt,
      currency:i,
      language:a,
      social:c,
      device:o
    };
  }
  return this.session={sessionID:n,rgsUrl:r,currency:i,language:a,device:o,isLiveRGS:l,isSocial:c,isReplay:t,hasRgsParam:s,replayParams:u},
         this.betConfig=this.getDefaultBetConfig(i),
         this.session;
}
getDefaultBetConfig(e){
  let m=this.getCurrencyMeta(e);
  if(m.code===\`XGC\`||m.code===\`GC\`)return{minBet:1e3,maxBet:1e6,stepBet:1e3,defaultBetLevel:1e4,betLevels:[1e3,2e3,5e3,1e4,2e4,5e4,1e5,25e4,5e5,1e6]};
  if(m.dec===0)return{minBet:10,maxBet:5e4,stepBet:10,defaultBetLevel:100,betLevels:[10,20,50,100,200,500,1e3,2e3,5e3,1e4,2e4,5e4]};
  if(m.dec>=6)return{minBet:1e-5,maxBet:10,stepBet:1e-5,defaultBetLevel:1e-4,betLevels:[1e-5,2e-5,5e-5,1e-4,2e-4,5e-4,.001,.002,.005,.01,.05,.1]};
  return{minBet:.1,maxBet:100,stepBet:.1,defaultBetLevel:1,betLevels:[.1,.2,.5,1,2,5,10,20,50,100]};
}
async postRGS(e,t){
  if(!this.session.rgsUrl)throw Error(\`[Stake RGS] Missing rgs_url parameter\`);
  let n=\`\${this.session.rgsUrl.startsWith(\`127.0.0.1\`)||this.session.rgsUrl.startsWith(\`localhost\`)?\`http\`:\`https\`}://\${this.session.rgsUrl}\${e}\`;
  try{
    let e=await fetch(n,{method:\`POST\`,headers:{"Content-Type":\`application/json\`,Accept:\`application/json\`},body:JSON.stringify(t)}),
        r=await e.json().catch(()=>({}));
    return{ok:e.ok,status:e.status,data:r};
  }catch(e){
    return console.error(\`[Stake RGS] Network error communicating with \${n}:\`,e),{ok:!1,status:0,data:{status:{statusCode:\`ERR_UE\`,statusMessage:e instanceof Error?e.message:\`Network communication failure\`}}};
  }
}
async authenticate(){
  if(this.parseUrlParameters(),this.session.isReplay)return this.isInitialized=!0,{success:!0,balance:0,currency:this.session.currency,config:this.betConfig};
  if(!this.session.hasRgsParam)return this.isInitialized=!0,{success:!0,balance:this.activeBalance,currency:this.session.currency,config:this.betConfig};
  try{
    let e=await this.postRGS(\`/wallet/authenticate\`,{sessionID:this.session.sessionID||\`anonymous_invalid_session\`,language:this.session.language}),
        t=e.data,n=t?.status?.statusCode||(e.ok?\`SUCCESS\`:\`ERR_VAL\`);
    if(n===\`SUCCESS\`||e.ok){
      let e=t?.balance?.amount,
          r=typeof e==\`number\`?e/Ne:(parseFloat(e)||0)/Ne,
          i=(t?.balance?.currency||this.session.currency).toUpperCase().replace(/[^A-Z0-9]/g,\`\`).slice(0,8)||\`USD\`;
      if(this.session.currency=i,this.SOCIAL_CODES.has(i)&&(this.session.isSocial=!0,this.session.language=\`en\`),this.activeBalance=r>=0?r:this.activeBalance,t?.config){
        let e=t.config,
            n=typeof e.minBet==\`number\`?e.minBet/Ne:this.betConfig.minBet,
            r=typeof e.maxBet==\`number\`?e.maxBet/Ne:this.betConfig.maxBet,
            i=typeof e.stepBet==\`number\`?e.stepBet/Ne:this.betConfig.stepBet,
            a=typeof e.defaultBetLevel==\`number\`?e.defaultBetLevel/Ne:this.betConfig.defaultBetLevel,
            o=this.betConfig.betLevels;
        Array.isArray(e.betLevels)&&e.betLevels.length>0&&(o=e.betLevels.map(e=>typeof e==\`number\`?e/Ne:parseFloat(e)/Ne)),
        e.jurisdiction?.socialCasino&&(this.session.isSocial=!0,this.session.language=\`en\`),
        this.betConfig={minBet:n,maxBet:r,stepBet:i,defaultBetLevel:a,betLevels:o};
      }
      let a;
      if(t?.round&&t?.round?.active){
        let e=t.round.amount,n=typeof e==\`number\`?e/Ne:(parseFloat(e)||0)/Ne;
        a={roundID:t.round.roundID,amount:n,payoutMultiplier:t.round.payoutMultiplier,active:!0,state:t.round.state},
        this.activeRoundData=a,this.currentRoundID=t.round.roundID||null;
      }
      return this.isInitialized=!0,{success:!0,balance:this.activeBalance,currency:i,config:this.betConfig,activeRound:a,statusCode:n};
    }
    let r=this.translateRgsError(n,t?.status?.statusMessage||t?.message);
    return{success:!1,isConnectionError:!0,balance:0,currency:this.session.currency,config:this.betConfig,statusCode:n,errorMessage:r};
  }catch{
    let e=\`Unable to connect to RGS host (\${this.session.rgsUrl}).\`;
    return{success:!1,isConnectionError:!0,balance:0,currency:this.session.currency,config:this.betConfig,statusCode:\`ERR_UE\`,errorMessage:e};
  }
}
async playBet(e,t=\`base\`){
  if(this.session.isReplay)return{success:!1,statusCode:\`ERR_REPLAY\`,errorMessage:\`Disabled in replay mode\`};
  if(!this.session.isLiveRGS)return this.activeBalance=Math.max(0,Math.round((this.activeBalance-e)*1e6)/1e6),{success:!0,balance:this.activeBalance};
  let n=Math.round(e*Ne);
  try{
    let r=await this.postRGS(\`/wallet/play\`,{sessionID:this.session.sessionID,amount:n,currency:this.session.currency,mode:t}),
        i=r.data,a=i?.status?.statusCode||i?.error||(r.ok?\`SUCCESS\`:\`ERR_UE\`),
        o=String(i?.status?.statusMessage||i?.message||\`\`);
    if((a===\`SUCCESS\`||r.ok)&&!o.toLowerCase().includes(\`active round\`)){
      let e=i?.balance?.amount,t=typeof e==\`number\`?e/Ne:(parseFloat(e)||0)/Ne;
      return this.activeBalance=t,this.currentRoundID=i?.round?.roundID||null,{success:!0,roundID:this.currentRoundID||void 0,payoutMultiplier:i?.round?.payoutMultiplier,balance:t,state:i?.round?.state,statusCode:a};
    }
    if(o.toLowerCase().includes(\`active round\`)&&(console.warn(\`[Stake RGS] Detected active round on server. Clearing dangling round via /wallet/end-round...\`),((await this.endRound()).success)))
      return console.log(\`[Stake RGS] Dangling round successfully cleared. Retrying playBet...\`),await this.playBet(e,t);
    let s=this.translateRgsError(a,o);
    return this.showToast(s,\`error\`,4e3),{success:!1,statusCode:a,errorMessage:s};
  }catch{
    let e=this.session.isSocial?\`Failed to register play on the RGS server.\`:\`Failed to register bet on the RGS server.\`;
    return this.showToast(e,\`error\`,4e3),{success:!1,statusCode:\`ERR_UE\`,errorMessage:e};
  }
}
async endRound(){
  if(!this.session.isLiveRGS||this.session.isReplay)return{success:!0,balance:this.activeBalance};
  try{
    let e=await this.postRGS(\`/wallet/end-round\`,{sessionID:this.session.sessionID}),
        t=e.data,n=t?.status?.statusCode||(e.ok?\`SUCCESS\`:\`ERR_UE\`);
    if(n===\`SUCCESS\`||e.ok){
      let e=t?.balance?.amount;
      return e!==void 0&&(this.activeBalance=typeof e==\`number\`?e/Ne:(parseFloat(e)||0)/Ne),this.currentRoundID=null,this.activeRoundData=null,{success:!0,balance:this.activeBalance,statusCode:n};
    }
    return{success:!1,statusCode:n,errorMessage:t?.status?.statusMessage||t?.message};
  }catch{
    return{success:!1,statusCode:\`ERR_UE\`,errorMessage:\`Error finalizing round on RGS\`};
  }
}
async syncBalance(){
  if(!this.session.isLiveRGS||this.session.isReplay)return this.activeBalance;
  try{
    let e=(await this.postRGS(\`/wallet/balance\`,{sessionID:this.session.sessionID})).data?.balance?.amount;
    e!==void 0&&(this.activeBalance=typeof e==\`number\`?e/Ne:(parseFloat(e)||0)/Ne);
  }catch{}
  return this.activeBalance;
}
async fetchReplayEvent(){
  if(!this.session.isReplay||!this.session.replayParams)return{success:!1,errorMessage:\`Not in replay mode\`};
  let{game:e,version:t,mode:n,event:r}=this.session.replayParams;
  if(!this.session.rgsUrl)return{success:!1,errorMessage:\`Missing rgs_url for replay\`};
  let i=\`\${this.session.rgsUrl.startsWith(\`127.0.0.1\`)||this.session.rgsUrl.startsWith(\`localhost\`)?\`http\`:\`https\`}://\${this.session.rgsUrl}/bet/replay/\${encodeURIComponent(e)}/\${encodeURIComponent(t)}/\${encodeURIComponent(n)}/\${encodeURIComponent(r)}\`;
  try{
    let res=await fetch(i,{method:\`GET\`,headers:{Accept:\`application/json\`}});
    if(!res.ok)return{success:!1,errorMessage:\`Replay unavailable (HTTP \${res.status}).\`};
    let d=await res.json();
    let rawMult=Number(d?.payoutMultiplier??d?.round?.payoutMultiplier??0);
    let rawCost=Number(d?.costMultiplier??d?.round?.costMultiplier??0);
    let st=d?.state??d?.round?.state??d?.events??[];
    if(!Array.isArray(st)&&st&&Array.isArray(st.events))st=st.events;
    let modeLower=String(n||\`base\`).toLowerCase();
    let defaultCost=modeLower===\`bonus_slot\`?50:modeLower===\`bonus_wheel\`?20:modeLower===\`super_descent\`?2:modeLower===\`base_shield\`?1.25:1;
    let costMult=Number.isFinite(rawCost)&&rawCost>0?rawCost:defaultCost;
    let payoutMult=Number.isFinite(rawMult)&&rawMult>0?rawMult:0;
    if(payoutMult>0&&Array.isArray(st)){
      let settleEv=st.find(x=>x&&(x.type===\`cashout\`||x.type===\`earn_goal_win\`||x.type===\`earn_settle\`)&&Number(x.payoutMultiplier)>0);
      let startEv=st.find(x=>x&&x.type===\`earn_start\`&&Number(x.targetMultiplier)>0);
      if(startEv&&Math.abs(payoutMult-Number(startEv.targetMultiplier)*100)<.01)payoutMult=payoutMult/100;
      else if(settleEv&&Number(settleEv.payoutMultiplier)>=100&&Math.abs(payoutMult-Number(settleEv.payoutMultiplier))<.01&&payoutMult>10000)payoutMult=payoutMult/100;
      else if(payoutMult>10000)payoutMult=payoutMult/100;
    }else if(payoutMult>10000)payoutMult=payoutMult/100;
    return{success:!0,payoutMultiplier:payoutMult,costMultiplier:costMult,state:Array.isArray(st)?st:[],raw:d};
  }catch(err){
    return{success:!1,errorMessage:err instanceof Error?err.message:\`Network error loading replay\`};
  }
}
getCurrencySymbol(e){
  let m=this.getCurrencyMeta(e);
  return m.sym;
}
_formatNumberExact(val,minDec,fixedOnly){
  let num=Number(val);
  if(!Number.isFinite(num))num=0;
  let neg=num<0?\`-\`:\`\`;
  let abs=Math.abs(num);
  if(fixedOnly){
    return neg+abs.toLocaleString(\`en-US\`,{minimumFractionDigits:minDec,maximumFractionDigits:minDec});
  }
  let micro=Math.round(abs*1e6);
  let intVal=Math.floor(micro/1e6);
  let fracVal=micro%1e6;
  let fracStr=String(fracVal).padStart(6,\`0\`);
  while(fracStr.length>minDec&&fracStr.endsWith(\`0\`))fracStr=fracStr.slice(0,-1);
  let intStr=intVal.toLocaleString(\`en-US\`);
  return neg+(fracStr.length>0?\`\${intStr}.\${fracStr}\`:intStr);
}
formatBalance(e,code){
  let m=this.getCurrencyMeta(code);
  let balDec=m.dec===0?0:m.dec>=3?m.dec:2;
  let s=this._formatNumberExact(e,balDec,!0);
  return m.suf?\`\${s} \${m.sym}\`:\`\${m.sym}\${s}\`;
}
formatCurrency(e,code){
  let m=this.getCurrencyMeta(code);
  let s=this._formatNumberExact(e,m.dec,!1);
  return m.suf?\`\${s} \${m.sym}\`:\`\${m.sym}\${s}\`;
}
formatInputValue(e,code){
  let m=this.getCurrencyMeta(code);
  let num=Number(e);
  if(!Number.isFinite(num))num=0;
  let micro=Math.round(Math.abs(num)*1e6);
  let intVal=Math.floor(micro/1e6);
  let rem=micro%1e6;
  if(intVal>=1000&&rem===0)return String(intVal);
  let fracStr=String(rem).padStart(6,\`0\`);
  while(fracStr.length>m.dec&&fracStr.endsWith(\`0\`))fracStr=fracStr.slice(0,-1);
  return fracStr.length>0?\`\${intVal}.\${fracStr}\`:String(intVal);
}
formatMultiplier(e){
  let num=Number(e);
  if(!Number.isFinite(num)||num<0)num=0;
  let micro=Math.round(num*1e6);
  let intVal=Math.floor(micro/1e6);
  let fracStr=String(micro%1e6).padStart(6,\`0\`);
  while(fracStr.length>2&&fracStr.endsWith(\`0\`))fracStr=fracStr.slice(0,-1);
  return\`\${intVal.toLocaleString(\`en-US\`)}.\${fracStr}×\`;
}
translateRgsError(e,t){
  let n=this.session.language!==\`es\`||this.session.isSocial;
  if(this.session.isSocial){
    if(e===\`ERR_IPB\`)return\`Insufficient coins to make this play.\`;
    if(e===\`ERR_IS\`||e===\`ERR_ATE\`||e===\`ERR_VAL\`)return\`Play session expired or invalid. Please reload.\`;
    if(e===\`ERR_GLE\`)return\`Play limit or self-exclusion reached.\`;
    if(e===\`ERR_BNF\`)return\`Round outcome not found on server.\`;
    if(e===\`ERR_ACT\`)return\`Server busy. Please try again shortly.\`;
    return\`Connection error with the game server.\`;
  }
  switch(e){
    case\`ERR_IPB\`:return n?\`Insufficient balance in your account.\`:\`Saldo insuficiente en tu cuenta para esta jugada.\`;
    case\`ERR_IS\`:case\`ERR_ATE\`:case\`ERR_VAL\`:return n?\`Session expired or unauthenticated. Please reload.\`:\`Sesión expirada o inválida. Por favor recarga el juego.\`;
    case\`ERR_GLE\`:return n?\`Gaming limit or self-exclusion reached.\`:\`Límite de juego o auto-exclusión alcanzado.\`;
    case\`ERR_BNF\`:return n?\`Round outcome not found on server.\`:\`Ronda no encontrada en el servidor.\`;
    case\`ERR_ACT\`:return n?\`Server busy. Please try again shortly.\`:\`Servidor ocupado. Intenta de nuevo en un momento.\`;
    default:return t||(n?\`Connection error with the RGS server.\`:\`Error de comunicación con el servidor RGS.\`);
  }
}
showToast(e,t=\`info\`,n=3500){
  if(typeof document>\`u\`)return;
  let r=document.getElementById(\`stake-toast-container\`);
  r||(r=document.createElement(\`div\`),r.id=\`stake-toast-container\`,r.className=\`stake-toast-container\`,document.body.appendChild(r));
  let i=document.createElement(\`div\`);
  i.className=\`stake-toast-item stake-toast-\${t}\`,
  i.innerHTML=\`<div class="stake-toast-icon">\${t===\`success\`?\`<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 13L9 17L19 7" stroke="#00e701" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>\`:t===\`error\`?\`<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#ff4949" stroke-width="2"/><path d="M12 8V12M12 16H12.01" stroke="#ff4949" stroke-width="2.5" stroke-linecap="round"/></svg>\`:\`<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#00f0ff" stroke-width="2"/><path d="M12 16V12M12 8H12.01" stroke="#00f0ff" stroke-width="2.5" stroke-linecap="round"/></svg>\`}</div><div class="stake-toast-message">\${String(e??\`\`).replace(/[&<>"\\x27]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\\"":"&quot;","\\x27":"&#39;"})[c])}</div>\`,
  r.appendChild(i),requestAnimationFrame(()=>{i.classList.add(\`visible\`)}),setTimeout(()=>{i.classList.remove(\`visible\`),setTimeout(()=>{i.remove()},300)},n);
}}`;

replaceRange('Replace V RGS/Currency/Replay manager', 'Ne=1e6,V=new class{', ',Pe=class{', NEW_V_CLASS, false);

// ============================================================================
// 3. MICRO-UNIT PRECISION IN Pe ENGINE & RENDERER (NO TRUNCATION + REPLAY BYPASS)
// ============================================================================
replaceExact(
  'Pe persistState full precision',
  'V.session.isLiveRGS||localStorage.setItem(`endless_descent_balance`,this.balance.toFixed(2))',
  'V.session.isLiveRGS||V.session.isReplay||localStorage.setItem(`endless_descent_balance`,String(this.balance))'
);
replaceExact(
  'Pe setBalance micro-unit',
  'setBalance(e){this.balance=Math.max(0,Math.round(e*100)/100),this.emitBalanceChange()}',
  'setBalance(e){this.balance=Math.max(0,Math.round(e*1e6)/1e6),this.emitBalanceChange()}'
);
replaceExact(
  'Pe adjustBalance micro-unit',
  'this.balance=Math.max(0,Math.round((this.balance+e)*100)/100),this.emitBalanceChange()}',
  'this.balance=Math.max(0,Math.round((this.balance+e)*1e6)/1e6),this.emitBalanceChange()}'
);
replaceExact(
  'Pe startBet micro-unit & Replay bypass & Social error message',
  'let a=Math.min(1e6,Math.round(e*100)/100),o=ye(a,n,r,i);if(!V.session.isLiveRGS&&this.balance<o)this.balance=Math.max(250,o*5),this.emitBalanceChange();else if(V.session.isLiveRGS&&this.balance<o){let e=V.session.language===`es`?`Saldo insuficiente en tu cuenta de Stake.`:`Insufficient balance in your Stake account.`;return V.showToast(e,`error`,3500),!1}',
  'let a=Math.max(1e-6,Math.round(e*1e6)/1e6),o=ye(a,n,r,i);if(V.session.isReplay){this.balance=Math.max(this.balance,o*2)}else if(!V.session.isLiveRGS&&this.balance<o)this.balance=Math.max(250,o*5),this.emitBalanceChange();else if(V.session.isLiveRGS&&this.balance<o){let e=V.session.isSocial?`Insufficient coins in your balance.`:(V.session.language===`es`?`Saldo insuficiente en tu cuenta.`:`Insufficient balance in your account.`);return V.showToast(e,`error`,3500),!1}'
);
replaceExact(
  'Pe Pandora instant drop micro-unit',
  'Math.round(this.activeBetAmount*this.currentMultiplier*.4*100)/100;if(drop>=.01){this.adjustBalance(drop);this.partialPayoutBanked=Math.round((this.partialPayoutBanked+drop)*100)/100;this.currentMultiplier=Math.max(.01,Math.round((this.currentMultiplier-drop/this.activeBetAmount)*1e4)/1e4)}panEv={type:`CASH_DROP`,row:t,lane:e,cashAmount:drop,cashMult:Math.round((drop/this.activeBetAmount)*100)/100}',
  'Math.round(this.activeBetAmount*this.currentMultiplier*.4*1e6)/1e6;if(drop>=1e-6){this.adjustBalance(drop);this.partialPayoutBanked=Math.round((this.partialPayoutBanked+drop)*1e6)/1e6;this.currentMultiplier=Math.max(.01,Math.round((this.currentMultiplier-drop/this.activeBetAmount)*1e4)/1e4)}panEv={type:`CASH_DROP`,row:t,lane:e,cashAmount:drop,cashMult:Math.round((drop/this.activeBetAmount)*1e4)/1e4}'
);
replaceExact(
  'Pe partialCashout micro-unit',
  'let e=be(this.activeBetAmount,this.currentMultiplier),t=Math.floor(e*.5*100)/100;return t<.01?null:(this.adjustBalance(t),this.partialPayoutBanked=Math.round((this.partialPayoutBanked+t)*100)/100,this.activeBetAmount=Math.round(this.activeBetAmount*.5*1e4)/1e4',
  'let e=be(this.activeBetAmount,this.currentMultiplier),t=Math.floor(e*.5*1e6)/1e6;return t<1e-6?null:(this.adjustBalance(t),this.partialPayoutBanked=Math.round((this.partialPayoutBanked+t)*1e6)/1e6,this.activeBetAmount=Math.round(this.activeBetAmount*.5*1e6)/1e6'
);
replaceExact(
  'Pe canPartialCashout sub-cent threshold',
  'this.partialCashoutUsedOnRow!==this.currentRow&&this.activeBetAmount*this.currentMultiplier>=.04',
  'this.partialCashoutUsedOnRow!==this.currentRow&&this.activeBetAmount*this.currentMultiplier>=2e-6'
);
replaceExact(
  'Pe cashout micro-unit',
  'let t=Math.round((e+this.partialPayoutBanked)*100)/100,n=Math.round(t/this.initialEffectiveBet*1e4)/1e4',
  'let t=Math.round((e+this.partialPayoutBanked)*1e6)/1e6,n=Math.round(t/this.initialEffectiveBet*1e4)/1e4'
);
replaceExact(
  'Pe bonus settle credit micro-unit',
  'e>0&&(this.balance=Math.round((this.balance+e)*100)/100,typeof localStorage<`u`&&localStorage.setItem',
  'e>0&&(this.balance=Math.round((this.balance+e)*1e6)/1e6,typeof localStorage<`u`&&!V.session.isReplay&&localStorage.setItem'
);
replaceExact(
  'Pe buyWheelBonus micro-unit & Replay bypass',
  'buyWheelBonus(e=20,t){if(this.state===B.PLAYING)return!1;let n=t??this.activeBetAmount,r=Math.round(n*e*100)/100;if(this.balance<r)return!1;this.balance=Math.round((this.balance-r)*100)/100,typeof localStorage<`u`&&localStorage.setItem(`endless_descent_demo_balance`,this.balance.toString()),this.emitBalanceChange()',
  'buyWheelBonus(e=20,t){if(this.state===B.PLAYING)return!1;let n=t??this.activeBetAmount,r=Math.round(n*e*1e6)/1e6;if(!V.session.isReplay){if(this.balance<r)return!1;this.balance=Math.round((this.balance-r)*1e6)/1e6,typeof localStorage<`u`&&localStorage.setItem(`endless_descent_demo_balance`,this.balance.toString())}this.emitBalanceChange()'
);
replaceExact(
  'Pe buySlotBonus micro-unit & Replay bypass',
  'buySlotBonus(e=50,t){if(this.state===B.PLAYING)return null;let n=t??this.activeBetAmount,r=Math.round(n*e*100)/100;return this.balance<r?null:(this.balance=Math.round((this.balance-r)*100)/100,typeof localStorage<`u`&&localStorage.setItem(`endless_descent_demo_balance`,this.balance.toString()),this.emitBalanceChange()',
  'buySlotBonus(e=50,t){if(this.state===B.PLAYING)return null;let n=t??this.activeBetAmount,r=Math.round(n*e*1e6)/1e6;if(!V.session.isReplay){if(this.balance<r)return null;this.balance=Math.round((this.balance-r)*1e6)/1e6,typeof localStorage<`u`&&localStorage.setItem(`endless_descent_demo_balance`,this.balance.toString())}return(this.emitBalanceChange()'
);
replaceExact(
  'Renderer Wheel finish micro-unit',
  'r=t.currentMultiplier,i=n?Math.round(t.betAmount*r*100)/100:0,a=.28;this.mrDollar3D.hideSpeech()',
  'r=t.currentMultiplier,i=n?Math.round(t.betAmount*r*1e6)/1e6:0,a=.28;this.mrDollar3D.hideSpeech()'
);
replaceExact(
  'Renderer Slot finish micro-unit',
  'e:r.currentMultiplier,o=i?Math.round(r.betAmount*a*100)/100:0;e>0?(H.playCashout(e>=10)',
  'e:r.currentMultiplier,o=i?Math.round(r.betAmount*a*1e6)/1e6:0;e>0?(H.playCashout(e>=10)'
);

// ============================================================================
// 4. STANDALONE ZERO-LEAK SOCIAL DICTIONARY (My), EXACT OFFICIAL DISCLAIMER & RULES MODAL (zy)
// ============================================================================
const OFFICIAL_DISCLAIMER_EN = `Malfunction voids all wins and plays. A consistent internet connection is required. In the event of a disconnection, reload the game to finish any uncompleted rounds. The expected return is calculated over many plays. The game display is not representative of any physical device and is for illustrative purposes only. Winnings are settled according to the amount received from the Remote Game Server and not from events within the web browser. TM and © 2026 Engine.`;

const OFFICIAL_DISCLAIMER_ES = `Cualquier fallo de funcionamiento anula todas las ganancias y partidas. Se requiere una conexión a internet estable. En caso de desconexión, recargue el juego para completar las rondas inconclusas. El retorno esperado se calcula a lo largo de varias partidas. La pantalla del juego no representa ningún dispositivo físico y tiene fines meramente ilustrativos. Los premios se liquidan según la cantidad recibida del servidor remoto del juego y no según los eventos que ocurran en el navegador web. TM y © 2026 Engine.`;

const NEW_DICTS_AND_FY = `,jy={
  gameTitle:\`Endless Descent\`,studioName:\`BySans Interactive\`,balanceLabel:\`Balance\`,rgsConnected:\`RGS Connected\`,sandboxDemo:\`Sandbox Demo\`,
  connectionErrorTitle:\`Connection Error\`,connectionErrorDesc:\`Unable to connect to the RGS server. Please verify your connection or launch parameters.\`,reloadButton:\`Reload Session\`,
  betAmountLabel:\`Bet Amount\`,quickMin:\`Min\`,quickHalf:\`½\`,quickDouble:\`2×\`,quickMax:\`Max\`,
  minesCountLabel:\`Mines Count\`,minesProbLabel:\`Odds\`,powerupsLabel:\`Premium Perks\`,powerupsCostBadge:\`+25% ea.\`,
  warpPowerupTitle:\`BOOST\`,warpPowerupDesc:\`Alien Jump & ×3\`,shieldPowerupTitle:\`SHIELD\`,shieldPowerupDesc:\`Absorbs 1 Mine\`,
  focalActionLabel:\`Primary Action\`,focalActionReady:\`Ready\`,focalDropCapsule:\`DROP POD\`,focalCashout:\`CASHOUT\`,
  focalConnecting:\`CONNECTING...\`,focalInsufficientFunds:\`Insufficient balance to place this bet.\`,focalPartialCashoutBtn:\`50% CASHOUT\`,
  focalSecuredToast:\`50% SECURED\`,soundToggleTitle:\`Toggle Audio Mute\`,rulesToggleTitle:\`Game Rules & Information\`,
  fairnessToggleTitle:\`Provably Fair Verification\`,shortcutSpace:\`Space\`,shortcutKeyP:\`Key P\`,nextMultiplierLabel:\`Next\`,
  selectGatePrompt:\`Select a gate [1–5] to descend\`,touchGatePrompt:\`Tap a gate [1–5]\`,roundWonSub:\`Cashout Credited\`,
  roundCrashedSub:\`Collision at Row\`,readyToLaunchSub:\`Configure your pod to launch\`,rulesDialogTitle:\`Game Rules & Information\`,
  rtpLabel:\`Theoretical RTP\`,maxWinLabel:\`Max Win (By Mode)\`,volatilityLabel:\`Volatility\`,volatilityValue:\`Adjustable\`,
  rulesUnderstandBtn:\`Understood\`,
  section1Title:\`01 · Core Gameplay & 19 Certified Modes\`,
  section1Body1:\`Endless Descent is a 3D orbital evasion game with 15 descent rows and 5 lanes per row. Configure 1 to 4 Quantum Hazard Mines per row, choose optional Quantum Shield protection (+25%), or access VIP Bonus Features and the minimalist EARN target-multiplier arena.\`,
  section1Body2:\`Every cleared safe crate increases your active multiplier. Collect at any time after Row 1, secure 50% with Partial Cashout from Row 2, or advance deeper toward each mode's maximum win limit. Every mode operates at an independently verified 96.00% theoretical RTP.\`,
  sectionBonusesTitle:\`02 · Mode Cost, RTP & Individual Max Win Table\`,
  section2Title:\`03 · Mines Configuration & Step Multiplier Matrix\`,
  tableThMines:\`Mines\`,tableThSafeGates:\`Safe Lanes\`,tableThProb:\`Survival Odds\`,tableThBaseMult:\`Row 1 Multiplier\`,tableThRisk:\`Risk Profile\`,
  riskLow:\`Low Risk\`,riskBalanced:\`Balanced\`,riskHigh:\`High Volatility\`,riskExtreme:\`Extreme Volatility\`,
  section3Title:\`04 · Visual Symbol, Asset & Feature Guide\`,
  section4Title:\`05 · Cashout, Partial Cashout & Win Caps\`,
  cashoutTotalTitle:\`Full Cashout (100%):\`,cashoutTotalDesc:\`Available from Row 1. Collects 100% of accumulated winnings into your balance and completes the round.\`,
  cashoutPartialTitle:\`Partial Cashout (50% Lock):\`,cashoutPartialDesc:\`Available from Row 2. Locks 50% of current accumulated winnings into your balance while leaving 50% active on the pod to continue descending.\`,
  autoCashoutTitle:\`Auto-Cashout Multiplier Target:\`,autoCashoutDesc:\`Choose a multiplier target (1.5×, 2×, 3×, 5×, 10×, 25×) to collect automatically when reached.\`,
  winCapTitle:\`Per-Mode Maximum Win Limits:\`,winCapDesc:\`Maximum wins are enforced separately per mode: 10,000× for Base, Base + Shield, Super Descent VIP, Cosmic Prize Wheel, 1×3 Arcade Slot Vault, and EARN 10,000×; and exact target multipliers (1.5× through 5,000×) for the corresponding EARN target tiers.\`,
  sectionFairnessTitle:\`06 · Cryptographic Integrity & Provably Fair\`,
  fairnessDesc1:\`All game modes are resolved server-side via the certified Remote Game Server (RGS) with verifiable simulation tables and deterministic event playback (Replay).\`,
  fairnessDesc2:\`The theoretical long-term Return to Player (RTP) across all 19 modes is certified at 96.00%.\`,
  section5Title:\`07 · Controls & Keyboard Shortcuts\`,controlsSectionTitle:\`Interaction Guide\`,
  ctrlPrimaryBtn:\`Spacebar / Primary Button: Launches the pod at round start and collects accumulated winnings while in flight.\`,
  ctrlPartialBtn:\`Key P / 50% Button: Secures 50% of accumulated winnings into your balance from Row 2 onward.\`,
  ctrlBetAdjust:\`Amount Controls (Min, ½, 2×, Max): Step cleanly through authorized bet levels in full precision.\`,
  ctrlMines:\`Mines [1–4]: Select 1 to 4 hidden mines per row before launch.\`,
  ctrlBonusKey:\`Key B / VIP Orb: Opens the VIP Bonus Store (2-step confirmation required before activation).\`,
  ctrlPowerups:\`Shield Toggle (+25%): Activates the Quantum Energy Shield for the next launch.\`,
  ctrlSound:\`Audio Toggle: Mutes or unmutes all sound effects, music, and ASMR feedback.\`,
  ctrlFairness:\`Auto-Pilot & EARN (Key E): Right-side Auto-Pilot pod and minimalist EARN target window (both require confirmation before starting).\`,
  ctrlRules:\`Info Icon (?): Opens this complete visual game guide and mode table.\`,
  section6Title:\`08 · Legal Disclaimer\`,
  disclaimerText:\`${OFFICIAL_DISCLAIMER_EN}\`,
  replayBadge:\`REPLAY MODE\`,replayPlayBtn:\`PLAY REPLAY\`,replayWatchAgainBtn:\`PLAY AGAIN\`,
  replayModeCostLabel:\`Total Cost\`,replayFinalMultiplierLabel:\`Multiplier\`,replayTotalWinLabel:\`Total Win\`,
  replayErrorTitle:\`Replay Unavailable\`,replayErrorDesc:\`Could not load replay data for this event. Please verify the replay URL.\`,
  isSocialDict:!1
},My={
  gameTitle:\`Endless Descent\`,studioName:\`BySans Interactive\`,balanceLabel:\`Balance\`,rgsConnected:\`Server Connected\`,sandboxDemo:\`Practice Mode\`,
  connectionErrorTitle:\`Connection Error\`,connectionErrorDesc:\`Unable to connect to the game server. Please check your connection or launch parameters.\`,reloadButton:\`Reload Session\`,
  betAmountLabel:\`Play Amount\`,quickMin:\`Min\`,quickHalf:\`½\`,quickDouble:\`2×\`,quickMax:\`Max\`,
  minesCountLabel:\`Mines Count\`,minesProbLabel:\`Odds\`,powerupsLabel:\`Flight Perks\`,powerupsCostBadge:\`+25%\`,
  warpPowerupTitle:\`BOOST\`,warpPowerupDesc:\`Alien Jump & ×3\`,shieldPowerupTitle:\`SHIELD\`,shieldPowerupDesc:\`Absorbs 1 Mine\`,
  focalActionLabel:\`Primary Action\`,focalActionReady:\`Ready\`,focalDropCapsule:\`START PLAY\`,focalCashout:\`COLLECT\`,
  focalConnecting:\`CONNECTING...\`,focalInsufficientFunds:\`Insufficient coins to make this play.\`,focalPartialCashoutBtn:\`50% COLLECT\`,
  focalSecuredToast:\`50% SECURED\`,soundToggleTitle:\`Toggle Audio Mute\`,rulesToggleTitle:\`Game Rules & Win Table\`,
  fairnessToggleTitle:\`Fairness Verification\`,shortcutSpace:\`Space\`,shortcutKeyP:\`Key P\`,nextMultiplierLabel:\`Next\`,
  selectGatePrompt:\`Select a lane [1–5] to descend\`,touchGatePrompt:\`Tap a lane [1–5]\`,roundWonSub:\`Win Added\`,
  roundCrashedSub:\`Collision at Row\`,readyToLaunchSub:\`Configure your pod to launch\`,rulesDialogTitle:\`Game Rules & Win Table\`,
  rtpLabel:\`Theoretical RTP\`,maxWinLabel:\`Max Win (By Mode)\`,volatilityLabel:\`Volatility\`,volatilityValue:\`Adjustable\`,
  rulesUnderstandBtn:\`Understood\`,
  section1Title:\`01 · Core Gameplay & 19 Certified Modes\`,
  section1Body1:\`Endless Descent is a 3D orbital evasion game with 15 descent rows and 5 lanes per row. Choose 1 to 4 Quantum Hazard Mines per row, enable optional Quantum Shield protection (+25%), or enter VIP Bonus Features and the minimalist EARN target-multiplier arena.\`,
  section1Body2:\`Every cleared safe crate increases your active multiplier. Collect at any time after Row 1, secure 50% with Partial Collect from Row 2, or descend deeper toward each mode's maximum win limit. Every mode operates at an independently verified 96.00% theoretical RTP.\`,
  sectionBonusesTitle:\`02 · Mode Play Multiplier, RTP & Individual Max Win Table\`,
  section2Title:\`03 · Mines Configuration & Step Multiplier Matrix\`,
  tableThMines:\`Mines\`,tableThSafeGates:\`Safe Lanes\`,tableThProb:\`Survival Odds\`,tableThBaseMult:\`Row 1 Multiplier\`,tableThRisk:\`Risk Profile\`,
  riskLow:\`Low Risk\`,riskBalanced:\`Balanced\`,riskHigh:\`High Volatility\`,riskExtreme:\`Extreme Volatility\`,
  section3Title:\`04 · Visual Symbol, Asset & Feature Guide\`,
  section4Title:\`05 · Collect, Partial Collect & Win Caps\`,
  cashoutTotalTitle:\`Full Collect (100%):\`,cashoutTotalDesc:\`Available from Row 1. Collects 100% of accumulated wins into your balance and completes the round.\`,
  cashoutPartialTitle:\`Partial Collect (50% Lock):\`,cashoutPartialDesc:\`Available from Row 2. Locks 50% of current accumulated wins into your balance while leaving 50% active on the pod to continue descending.\`,
  autoCashoutTitle:\`Auto-Collect Multiplier Target:\`,autoCashoutDesc:\`Choose a multiplier target (1.5×, 2×, 3×, 5×, 10×, 25×) to collect automatically when reached.\`,
  winCapTitle:\`Per-Mode Maximum Win Limits:\`,winCapDesc:\`Maximum wins are enforced separately per mode: 10,000× for Base, Base + Shield, Super Descent VIP, Cosmic Prize Wheel, 1×3 Arcade Slot Vault, and EARN 10,000×; and exact target multipliers (1.5× through 5,000×) for the corresponding EARN target tiers.\`,
  sectionFairnessTitle:\`06 · Cryptographic Integrity & Fairness\`,
  fairnessDesc1:\`All game modes are resolved server-side via the certified Remote Game Server (RGS) with verifiable simulation tables and deterministic event playback (Replay).\`,
  fairnessDesc2:\`The theoretical long-term Return to Player (RTP) across all 19 modes is certified at 96.00%.\`,
  section5Title:\`07 · Controls & Keyboard Shortcuts\`,controlsSectionTitle:\`Interaction Guide\`,
  ctrlPrimaryBtn:\`Spacebar / Primary Button: Starts the play at round launch and collects accumulated wins while in flight.\`,
  ctrlPartialBtn:\`Key P / 50% Button: Secures 50% of accumulated wins into your balance from Row 2 onward.\`,
  ctrlBetAdjust:\`Play Controls (Min, ½, 2×, Max): Step cleanly through authorized play levels in full precision.\`,
  ctrlMines:\`Mines [1–4]: Select 1 to 4 hidden mines per row before launch.\`,
  ctrlBonusKey:\`Key B / VIP Orb: Opens VIP Bonus Features (2-step confirmation required before activation).\`,
  ctrlPowerups:\`Shield Toggle (+25%): Activates the Quantum Energy Shield for the next launch.\`,
  ctrlSound:\`Audio Toggle: Mutes or unmutes all sound effects, music, and ASMR feedback.\`,
  ctrlFairness:\`Auto-Pilot & EARN (Key E): Right-side Auto-Pilot pod and minimalist EARN target window (both require confirmation before starting).\`,
  ctrlRules:\`Info Icon (?): Opens this complete visual game guide and win table.\`,
  section6Title:\`08 · Legal Disclaimer\`,
  disclaimerText:\`${OFFICIAL_DISCLAIMER_EN}\`,
  replayBadge:\`REPLAY MODE\`,replayPlayBtn:\`PLAY REPLAY\`,replayWatchAgainBtn:\`PLAY AGAIN\`,
  replayModeCostLabel:\`Total Play\`,replayFinalMultiplierLabel:\`Multiplier\`,replayTotalWinLabel:\`Total Win\`,
  replayErrorTitle:\`Replay Unavailable\`,replayErrorDesc:\`Could not load replay data for this event. Please verify the replay URL.\`,
  isSocialDict:!0
},Ny={
  gameTitle:\`Endless Descent\`,studioName:\`BySans Interactive\`,balanceLabel:\`Saldo\`,rgsConnected:\`RGS Conectado\`,sandboxDemo:\`Modo Demo\`,
  connectionErrorTitle:\`Error de Conexión\`,connectionErrorDesc:\`No se pudo conectar al servidor RGS. Verifica tu conexión o parámetros de lanzamiento.\`,reloadButton:\`Recargar Sesión\`,
  betAmountLabel:\`Apuesta\`,quickMin:\`Mín\`,quickHalf:\`½\`,quickDouble:\`2×\`,quickMax:\`Máx\`,
  minesCountLabel:\`Minas\`,minesProbLabel:\`Prob.\`,powerupsLabel:\`Mejoras\`,powerupsCostBadge:\`+25% c/u\`,
  warpPowerupTitle:\`IMPULSO\`,warpPowerupDesc:\`Salto Alien & ×3\`,shieldPowerupTitle:\`ESCUDO\`,shieldPowerupDesc:\`Absorbe 1 Mina\`,
  focalActionLabel:\`Acción Principal\`,focalActionReady:\`Listo\`,focalDropCapsule:\`LANZAR NAVE\`,focalCashout:\`COBRAR\`,
  focalConnecting:\`CONECTANDO...\`,focalInsufficientFunds:\`Saldo insuficiente para realizar esta apuesta.\`,focalPartialCashoutBtn:\`COBRO 50%\`,
  focalSecuredToast:\`50% ASEGURADO\`,soundToggleTitle:\`Silenciar / Activar Audio\`,rulesToggleTitle:\`Reglas e Información del Juego\`,
  fairnessToggleTitle:\`Verificación Provably Fair\`,shortcutSpace:\`Espacio\`,shortcutKeyP:\`Tecla P\`,nextMultiplierLabel:\`Siguiente\`,
  selectGatePrompt:\`Selecciona un carril [1–5] para descender\`,touchGatePrompt:\`Toca una caja [1–5]\`,roundWonSub:\`Premio Acreditado\`,
  roundCrashedSub:\`Colisión en Fila\`,readyToLaunchSub:\`Configura tu nave para despegar\`,rulesDialogTitle:\`Reglas e Información del Juego\`,
  rtpLabel:\`RTP Teórico\`,maxWinLabel:\`Premio Máx. (Por Modo)\`,volatilityLabel:\`Volatilidad\`,volatilityValue:\`Ajustable\`,
  rulesUnderstandBtn:\`Entendido\`,
  section1Title:\`01 · Mecánica Principal y 19 Modos Certificados\`,
  section1Body1:\`Endless Descent es un juego 3D de evasión orbital de 15 filas y 5 carriles por fila. Configura de 1 a 4 Minas Cuánticas por fila, activa protección opcional de Escudo Cuántico (+25%) o accede a los Bonos VIP y al modo minimalista EARN de multiplicador objetivo.\`,
  section1Body2:\`Cada caja segura despejada incrementa tu multiplicador activo. Cobra en cualquier momento desde la Fila 1, asegura el 50% con Cobro Parcial desde la Fila 2 o desciende hacia el tope máximo de cada modo. Todos los modos operan al 96.00% RTP teórico certificado.\`,
  sectionBonusesTitle:\`02 · Tabla de Costo, RTP y Premio Máximo por Modo\`,
  section2Title:\`03 · Configuración de Minas y Multiplicadores por Paso\`,
  tableThMines:\`Minas\`,tableThSafeGates:\`Carriles Seguros\`,tableThProb:\`Probabilidad\`,tableThBaseMult:\`Mult. Fila 1\`,tableThRisk:\`Perfil de Riesgo\`,
  riskLow:\`Riesgo Bajo\`,riskBalanced:\`Equilibrado\`,riskHigh:\`Alta Volatilidad\`,riskExtreme:\`Volatilidad Extrema\`,
  section3Title:\`04 · Guía Visual de Símbolos, Assets y Funciones\`,
  section4Title:\`05 · Cobro Total, Cobro Parcial y Límites de Premio\`,
  cashoutTotalTitle:\`Cobro Total (100%):\`,cashoutTotalDesc:\`Disponible desde la Fila 1. Retira el 100% de las ganancias acumuladas a tu saldo y finaliza la ronda.\`,
  cashoutPartialTitle:\`Cobro Parcial (50%):\`,cashoutPartialDesc:\`Disponible desde la Fila 2. Asegura el 50% de tus ganancias actuales en tu saldo mientras el 50% restante sigue activo en la nave.\`,
  autoCashoutTitle:\`Auto-Cobro por Objetivo:\`,autoCashoutDesc:\`Fija un multiplicador objetivo (1.5×, 2×, 3×, 5×, 10×, 25×) para cobrar automáticamente al alcanzarlo.\`,
  winCapTitle:\`Límite de Premio Máximo por Modo:\`,winCapDesc:\`Cada modo declara su propio tope máximo: 10,000× en Base, Base + Escudo, Super Descent VIP, Ruleta Cósmica, Bóveda Slot 1×3 y EARN 10,000×; y el multiplicador objetivo exacto (de 1.5× hasta 5,000×) en cada nivel de EARN.\`,
  sectionFairnessTitle:\`06 · Integridad Criptográfica y Provably Fair\`,
  fairnessDesc1:\`Todos los modos se resuelven en el Servidor Remoto de Juegos (RGS) certificado con tablas de simulación verificables y reproducción determinista (Replay).\`,
  fairnessDesc2:\`El Retorno Teórico al Jugador (RTP) a largo plazo en los 19 modos está certificado en 96.00%.\`,
  section5Title:\`07 · Controles y Atajos de Teclado\`,controlsSectionTitle:\`Guía de Interacción\`,
  ctrlPrimaryBtn:\`Espacio / Botón Principal: Lanza la nave al inicio y cobra las ganancias acumuladas en vuelo.\`,
  ctrlPartialBtn:\`Tecla P / Botón 50%: Asegura el 50% de las ganancias acumuladas a partir de la Fila 2.\`,
  ctrlBetAdjust:\`Controles de Monto (Mín, ½, 2×, Máx): Recorren los niveles autorizados con precisión completa.\`,
  ctrlMines:\`Minas [1–4]: Selecciona de 1 a 4 minas ocultas por fila antes del lanzamiento.\`,
  ctrlBonusKey:\`Tecla B / Botón VIP: Abre la Tienda de Bonos VIP (requiere confirmación en 2 pasos).\`,
  ctrlPowerups:\`Escudo (+25%): Activa el Escudo Cuántico para el siguiente lanzamiento.\`,
  ctrlSound:\`Audio: Activa o silencia todos los efectos, música y audio ASMR.\`,
  ctrlFairness:\`Piloto Automático y EARN (Tecla E): Panel táctico derecho y ventana minimalista EARN (requieren confirmación antes de iniciar).\`,
  ctrlRules:\`Icono de Información (?): Abre esta guía visual completa y tabla de modos.\`,
  section6Title:\`08 · Aviso Legal\`,
  disclaimerText:\`${OFFICIAL_DISCLAIMER_ES}\`,
  replayBadge:\`MODO REPLAY\`,replayPlayBtn:\`REPRODUCIR\`,replayWatchAgainBtn:\`VER DE NUEVO\`,
  replayModeCostLabel:\`Costo Total\`,replayFinalMultiplierLabel:\`Multiplicador\`,replayTotalWinLabel:\`Premio Total\`,
  replayErrorTitle:\`Replay No Disponible\`,replayErrorDesc:\`No se pudieron cargar los datos del replay para este evento.\`,
  isSocialDict:!1
},Py=My;function Fy(e,t){if(t)return My;let n=(e||\`en\`).toLowerCase().trim();return n===\`es\`||n.startsWith(\`es-\`)?Ny:jy}`;

replaceRange('Replace i18n/Social dictionaries jy/My/Ny/Py and Fy()', ',jy={', 'function Iy(){', NEW_DICTS_AND_FY, false);

// Replace zy() with Visual Asset Paytable + Individual 19-Mode Max Win Table + Verbatim Disclaimer + 100% Social Compliance
const NEW_ZY_FN = `function zy(){
  let e=document.getElementById(\`rules-modal-overlay\`);if(!e)return;
  let isSoc=!!V.session.isSocial,
      es=!isSoc&&V.session.language===\`es\`,
      t=Fy(V.session.language,isSoc);
  let unitWord=isSoc?\`Base Play\`:(es?\`Apuesta Base\`:\`Base Bet\`),
      costColHdr=isSoc?\`Play Multiplier\`:(es?\`Costo\`:\`Cost\`),
      payWord=isSoc?\`Wins\`:(es?\`Premio\`:\`Win\`);
  let modesRows=[
    [isSoc?\`Base Descent\`:\`Base\`,\`1.00× \${unitWord}\`,\`96.00%\`,\`10,000×\`,es?\`Descenso 3D (1–4 minas, 15 filas)\`:\`3D 15-row descent (1–4 mines)\`],
    [isSoc?\`Base + Quantum Shield\`:\`Base + Shield\`,\`1.25× \${unitWord}\`,\`96.00%\`,\`10,000×\`,es?\`Base con Escudo Cuántico (retiene 50% ante 1 mina)\`:\`Base with Quantum Shield (50% retention on 1st mine)\`],
    [\`Super Descent VIP\`,\`2.00× \${unitWord}\`,\`96.00%\`,\`10,000×\`,es?\`Escudo incluido + tasas VIP de Cajas Doradas, UFO, Gato y Pandora\`:\`Shield included + VIP rates for Golden, UFO, Cat & Pandora crates\`],
    [\`Cosmic Prize Wheel\`,\`20.00× \${unitWord}\`,\`96.00%\`,\`10,000×\`,es?\`Ruleta 3D VIP (0% vacío, piso 5×, +1 giro y acceso a Slot)\`:\`3D VIP Wheel (0% empty, 5× floor, +1 spin re-trigger & Slot portal)\`],
    [\`1×3 Arcade Slot Vault\`,\`50.00× \${unitWord}\`,\`96.00%\`,\`10,000×\`,es?\`5 giros VIP en cabina 3D (0% vacío, Combo ×2/×3 y Rescate Mr. Dollar)\`:\`5 VIP 3D reel spins (0% empty, ×2/×3 streak combo & Mr. Dollar rescue)\`],
    [\`EARN 1.5×\`,\`1.00× \${unitWord}\`,\`96.00%\`,\`1.5×\`,es?\`Objetivo binario exacto 1.5× (prob. 64.00%)\`:\`Exact binary 1.5× target (64.00% chance)\`],
    [\`EARN 2×\`,\`1.00× \${unitWord}\`,\`96.00%\`,\`2×\`,es?\`Objetivo binario exacto 2× (prob. 48.00%)\`:\`Exact binary 2× target (48.00% chance)\`],
    [\`EARN 3×\`,\`1.00× \${unitWord}\`,\`96.00%\`,\`3×\`,es?\`Objetivo binario exacto 3× (prob. 32.00%)\`:\`Exact binary 3× target (32.00% chance)\`],
    [\`EARN 5×\`,\`1.00× \${unitWord}\`,\`96.00%\`,\`5×\`,es?\`Objetivo binario exacto 5× (prob. 19.20%)\`:\`Exact binary 5× target (19.20% chance)\`],
    [\`EARN 10×\`,\`1.00× \${unitWord}\`,\`96.00%\`,\`10×\`,es?\`Objetivo binario exacto 10× (prob. 9.60%)\`:\`Exact binary 10× target (9.60% chance)\`],
    [\`EARN 20×\`,\`1.00× \${unitWord}\`,\`96.00%\`,\`20×\`,es?\`Objetivo binario exacto 20× (prob. 4.80%)\`:\`Exact binary 20× target (4.80% chance)\`],
    [\`EARN 50×\`,\`1.00× \${unitWord}\`,\`96.00%\`,\`50×\`,es?\`Objetivo binario exacto 50× (prob. 1.92%)\`:\`Exact binary 50× target (1.92% chance)\`],
    [\`EARN 100×\`,\`1.00× \${unitWord}\`,\`96.00%\`,\`100×\`,es?\`Objetivo binario exacto 100× (prob. 0.96%)\`:\`Exact binary 100× target (0.96% chance)\`],
    [\`EARN 250×\`,\`1.00× \${unitWord}\`,\`96.00%\`,\`250×\`,es?\`Objetivo binario exacto 250× (prob. 0.384%)\`:\`Exact binary 250× target (0.384% chance)\`],
    [\`EARN 500×\`,\`1.00× \${unitWord}\`,\`96.00%\`,\`500×\`,es?\`Objetivo binario exacto 500× (prob. 0.192%)\`:\`Exact binary 500× target (0.192% chance)\`],
    [\`EARN 1,000×\`,\`1.00× \${unitWord}\`,\`96.00%\`,\`1,000×\`,es?\`Objetivo binario exacto 1,000× (prob. 0.096%)\`:\`Exact binary 1,000× target (0.096% chance)\`],
    [\`EARN 2,500×\`,\`1.00× \${unitWord}\`,\`96.00%\`,\`2,500×\`,es?\`Objetivo binario exacto 2,500× (prob. 0.0384%)\`:\`Exact binary 2,500× target (0.0384% chance)\`],
    [\`EARN 5,000×\`,\`1.00× \${unitWord}\`,\`96.00%\`,\`5,000×\`,es?\`Objetivo binario exacto 5,000× (prob. 0.0192%)\`:\`Exact binary 5,000× target (0.0192% chance)\`],
    [\`EARN 10,000×\`,\`1.00× \${unitWord}\`,\`96.00%\`,\`10,000×\`,es?\`Objetivo binario exacto 10,000× (prob. 0.0096%)\`:\`Exact binary 10,000× target (0.0096% chance)\`]
  ];
  let mineSvg=\`<svg viewBox="0 0 64 64" width="44" height="44" fill="none"><circle cx="32" cy="32" r="18" fill="#dc2626" stroke="#fca5a5" stroke-width="2.5"/><path d="M32 6v10M32 48v10M6 32h10M48 32h10M13 13l7 7M44 44l7 7M51 13l-7 7M20 44l-7 7" stroke="#f87171" stroke-width="3.5" stroke-linecap="round"/><circle cx="32" cy="32" r="7" fill="#fef08a"/></svg>\`;
  let earnSvg=\`<svg viewBox="0 0 64 64" width="44" height="44" fill="none"><rect x="4" y="4" width="56" height="56" rx="12" fill="#07121b" stroke="#2dd4bf" stroke-width="2"/><path d="M32 50 L16 34 L32 16 M32 50 L48 34 L32 16 M32 50 L32 16" stroke="#2dd4bf" stroke-width="2" stroke-opacity="0.65"/><circle cx="32" cy="14" r="4" fill="#5eead4"/><polygon points="32,36 25,52 32,48 39,52" fill="#e0f2fe" stroke="#2dd4bf" stroke-width="1.5"/></svg>\`;
  let slotSymSvg=\`<svg viewBox="0 0 64 64" width="44" height="44" fill="none"><rect x="4" y="10" width="56" height="44" rx="8" fill="#2e1065" stroke="#c084fc" stroke-width="2.2"/><rect x="10" y="18" width="12" height="28" rx="3" fill="#0f172a" stroke="#a855f7"/><rect x="26" y="18" width="12" height="28" rx="3" fill="#0f172a" stroke="#a855f7"/><rect x="42" y="18" width="12" height="28" rx="3" fill="#0f172a" stroke="#a855f7"/><text x="16" y="36" text-anchor="middle" fill="#fde047" font-size="11" font-weight="900">7</text><text x="32" y="36" text-anchor="middle" fill="#fde047" font-size="11" font-weight="900">7</text><text x="48" y="36" text-anchor="middle" fill="#fde047" font-size="11" font-weight="900">7</text></svg>\`;
  let autoSvg=\`<svg viewBox="0 0 64 64" width="44" height="44" fill="none"><circle cx="32" cy="32" r="24" fill="#0b1623" stroke="#38bdf8" stroke-width="2.2"/><circle cx="32" cy="32" r="14" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="4 3"/><polygon points="32,12 42,42 32,35 22,42" fill="#38bdf8"/></svg>\`;
  let assetsCards=[
    {img:\`./assets/ship_albedo.webp\`,title:es?\`Nave Orbital (Pod)\`:\`Orbital Descent Pod\`,tag:es?\`Jugador\`:\`Player\`,desc:es?\`Tu nave desciende hasta 15 filas seleccionando 1 de los 5 carriles en cada fila.\`:\`Your spacecraft descends up to 15 rows by choosing 1 of 5 lanes on each row.\`},
    {img:\`./assets/crate_side_normal.webp\`,title:es?\`Caja de Suministros\`:\`Mystery Supply Crate\`,tag:\`1.20× – 4.80× / Row\`,desc:es?\`Caja segura estándar: despejarla multiplica tu premio acumulado según el número de minas activas (1–4).\`:\`Standard safe crate: clearing it multiplies your active round multiplier according to selected mines (1–4).\`},
    {svg:mineSvg,title:es?\`Mina Cuántica (Peligro)\`:\`Quantum Hazard Mine\`,tag:es?\`Fin de Ronda\`:\`Hazard\`,desc:es?\`Impactar una mina oculta termina la ronda con 0× salvo que tengas Escudo Cuántico, Escudo Titán o Astro-Cat activo.\`:\`Hitting a hidden mine ends the round at 0× unless protected by Quantum Shield, Titan Shield, or Astro-Cat.\`},
    {img:\`./assets/shield_hex_pattern.webp\`,title:es?\`Escudo Cuántico\`:\`Quantum Energy Shield\`,tag:\`+25% · 50% Save\`,desc:es?\`Absorbe 1 impacto fatal de mina, neutraliza la explosión y conserva el 50% de tu multiplicador para seguir descendiendo.\`:\`Absorbs 1 fatal mine hit, deflects the blast, and preserves 50% of your accumulated multiplier so the descent continues.\`},
    {img:\`./assets/crate_orange_front_v7.webp\`,title:es?\`Caja Dorada Solar\`:\`Golden Solar Crate\`,tag:\`×2 / ×3 Surge\`,desc:es?\`Caja especial de alto valor que multiplica tu paso actual por ×2 o ×3 al instante.\`:\`High-value golden supply crate that grants an instant ×2 or ×3 multiplier boost on the cleared step.\`},
    {img:\`./assets/crate_alien_front_v7.webp\`,title:es?\`Portal Alienígena UFO\`:\`Alien UFO Row-Sweeper\`,tag:es?\`Despeja 2 Filas\`:\`Clears 2 Rows\`,desc:es?\`Invoca la nave nodriza alienígena para desintegrar todas las minas de las próximas 2 filas automáticamente.\`:\`Summons the orbital mothership to clear all hazard mines across the next 2 upcoming descent rows.\`},
    {img:\`./assets/crate_cat_front_v7.webp\`,title:es?\`Astro-Cat (9 Vidas)\`:\`Astro-Cat 9-Lives Crate\`,tag:\`85% Save / ×1.8\`,desc:es?\`Otorga 1 vida felina (si impactas una mina, Astro-Cat la desvía reteniendo el 85% de tu multiplicador) o un Purr Boost ×1.8 si ya está armado.\`:\`Grants 1 feline life (deflects a fatal mine while retaining 85% of your multiplier) or an instant ×1.8 Purr Boost if already armed.\`},
    {img:\`./assets/crate_pandora_front_v3.webp\`,title:es?\`Caja Cuántica Pandora\`:\`Pandora Quantum Crate\`,tag:es?\`6 Efectos\`:\`6 Outcomes\`,desc:es?\`Revela 1 de 6 efectos tácticos: (1) Radar X-Ray (revela 1–2 minas en la siguiente fila), (2) Impulso ×2–×5, (3) Escudo Cuántico gratis (50%), (4) Escudo Titán (retiene 95%!), (5) Resguardo Instantáneo del 40%, o (6) Portal a la Ruleta Cósmica.\`:\`Reveals 1 of 6 tactical effects: (1) X-Ray Mine Radar (exposes 1–2 mines on the next row), (2) ×2–×5 Quantum Surge, (3) Free Quantum Shield (50%), (4) Titan Shield (95% retention), (5) Instant 40% Win Lock, or (6) Cosmic Wheel Portal.\`},
    {img:\`./assets/bonus_sun_comic.webp\`,title:es?\`Ruleta Cósmica VIP\`:\`Cosmic Prize Wheel\`,tag:\`20× · Max 10,000×\`,desc:es?\`Ruleta 3D de 12 sectores con Mr. Dollar: piso garantizado de 5× (0% vacío en modo VIP), premios directos hasta 1,000× (tope 10,000×), re-giro +1 SPIN acumulativo o entrada directa a la Bóveda Slot 1×3.\`:\`12-sector 3D wheel hosted by Mr. Dollar: guaranteed 5× floor (0% empty in VIP feature), direct multipliers up to 1,000× (10,000× cap), +1 SPIN re-trigger with retention, or direct entry into the 1×3 Slot Vault.\`},
    {img:\`./assets/bonus_blue_comic.webp\`,title:es?\`Bóveda Slot Arcade 1×3\`:\`1×3 Arcade Slot Vault\`,tag:\`50× · Max 10,000×\`,desc:es?\`5 giros VIP en gabinete 3D (0% rondas sin premio). Símbolos centrales suman multiplicadores (Triple 777: 25×–100×, Diamantes: 10×–25×, Barras de Oro: 5×–12×, Estrellas/Frutas: 1×–5×), rachas ganadoras activan Combo ×2/×3, y Mr. Dollar garantiza rescate si los 5 giros no conectan.\`:\`5 VIP spins on a 3D arcade cabinet (0% empty rounds). Center-line matches add multipliers (Triple 777: 25×–100×, Diamonds: 10×–25×, Gold Bars: 5×–12×, Stars/Cherries: 1×–5×), consecutive hits build ×2/×3 Win Streak Combos, and Mr. Dollar triggers a guaranteed rescue win if needed.\`},
    {svg:earnSvg,title:es?\`Modo EARN (Objetivo Exacto)\`:\`EARN Target Path Mode\`,tag:\`1.5× – 10,000×\`,desc:es?\`Arena cenital minimalista: elige tu monto, meta exacta (14 niveles certificados de 1.5× a 10,000×) y rutas visuales. Cada intento paga exactamente 0× o tu multiplicador objetivo con probabilidad matemática exacta (96% ÷ multiplicador).\`:\`Minimalist top-down path arena: choose your play amount, exact target tier (14 certified tiers from 1.5× to 10,000×), and visual routes. Each attempt wins strictly 0× or your exact target multiplier at exact probability (96% ÷ target multiplier).\`},
    {svg:autoSvg,title:es?\`Piloto Automático Avanzado\`:\`Advanced Auto-Pilot\`,tag:es?\`Confirmación 2 Pasos\`:\`2-Step Confirm\`,desc:es?\`Ejecuta secuencias automáticas configurables con 5 estrategias (Cazador, Seguro, Agresivo, Azar, Carril Fijo), 3 velocidades y límites de parada. Siempre solicita confirmación explícita antes de iniciar.\`:\`Runs configurable automated rounds with 5 strategies (Hunter, Safe, Aggressive, Random, Fixed Lane), 3 speeds, and stop limits. Always requires explicit confirmation before starting.\`}
  ];
  e.innerHTML=\`
    <div class="rules-modal-backdrop" id="rules-backdrop"></div>
    <div class="rules-modal-window" id="rules-modal-window" role="dialog" aria-modal="true" aria-labelledby="rules-dialog-title">
      <div class="rules-modal-header">
        <div class="rules-modal-title-cluster">
          <h2 class="rules-modal-title" id="rules-dialog-title">\${t.rulesDialogTitle}</h2>
          <span class="rules-modal-tag">\${t.gameTitle} · \${t.studioName}</span>
        </div>
        <button class="rules-modal-close-btn" id="rules-close-btn" type="button" aria-label="\${es?\`Cerrar Reglas\`:\`Close Rules\`}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      <div class="rules-metrics-strip">
        <div class="rules-metric-card"><span class="rules-metric-label">\${t.rtpLabel}</span><span class="rules-metric-value rtp">96.00%</span></div>
        <div class="rules-metric-card"><span class="rules-metric-label">\${t.maxWinLabel}</span><span class="rules-metric-value maxwin">1.5× – 10,000×</span></div>
        <div class="rules-metric-card"><span class="rules-metric-label">\${t.volatilityLabel}</span><span class="rules-metric-value volatility">\${t.volatilityValue}</span></div>
      </div>
      <div class="rules-modal-body">
        <div class="rules-section">
          <h3 class="rules-section-title">\${t.section1Title}</h3>
          <p class="rules-text">\${t.section1Body1}</p>
          <p class="rules-text">\${t.section1Body2}</p>
        </div>

        <div class="rules-section">
          <h3 class="rules-section-title">\${t.sectionBonusesTitle}</h3>
          <div class="rules-table-container">
            <table class="rules-table rules-modes-table">
              <thead><tr><th>\${es?\`Modo\`:\`Mode\`}</th><th>\${costColHdr}</th><th>RTP</th><th>\${es?\`Máx. Premio\`:\`Max Win\`}</th><th>\${es?\`Descripción\`:\`Summary\`}</th></tr></thead>
              <tbody>
                \${modesRows.map(r=>\`<tr><td><strong>\${r[0]}</strong></td><td class="num">\${r[1]}</td><td class="num high">\${r[2]}</td><td class="num gold">\${r[3]}</td><td class="muted">\${r[4]}</td></tr>\`).join(\`\`)}\
              </tbody>
            </table>
          </div>
        </div>

        <div class="rules-section">
          <h3 class="rules-section-title">\${t.section2Title}</h3>
          <div class="rules-table-container">
            <table class="rules-table">
              <thead><tr><th>\${t.tableThMines}</th><th>\${t.tableThSafeGates}</th><th>\${t.tableThProb}</th><th>\${t.tableThBaseMult}</th><th>\${t.tableThRisk}</th></tr></thead>
              <tbody>
                <tr><td><span class="mine-pill">1</span></td><td>4 / 5</td><td class="num high">80.00%</td><td class="num gold">1.20×</td><td class="muted">\${t.riskLow}</td></tr>
                <tr><td><span class="mine-pill">2</span></td><td>3 / 5</td><td class="num med">60.00%</td><td class="num gold">1.60×</td><td class="muted">\${t.riskBalanced}</td></tr>
                <tr><td><span class="mine-pill">3</span></td><td>2 / 5</td><td class="num low">40.00%</td><td class="num gold">2.40×</td><td class="muted">\${t.riskHigh}</td></tr>
                <tr><td><span class="mine-pill">4</span></td><td>1 / 5</td><td class="num ext">20.00%</td><td class="num gold">4.80×</td><td class="muted">\${t.riskExtreme}</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="rules-section">
          <h3 class="rules-section-title">\${t.section3Title}</h3>
          <div class="rules-assets-grid">
            \${assetsCards.map(c=>\`
              <div class="rules-asset-card">
                <div class="rules-asset-media">
                  \${c.img?\`<img src="\${c.img}" alt="\${c.title}" loading="eager" width="48" height="48" />\`:c.svg}
                </div>
                <div class="rules-asset-copy">
                  <div class="rules-asset-head">
                    <span class="rules-asset-title">\${c.title}</span>
                    <span class="rules-asset-badge">\${c.tag}</span>
                  </div>
                  <p class="rules-asset-desc">\${c.desc}</p>
                </div>
              </div>
            \`).join(\`\`)}\
          </div>
        </div>

        <div class="rules-section">
          <h3 class="rules-section-title">\${t.section4Title}</h3>
          <div class="rules-payout-list">
            <div class="rules-payout-item"><strong>\${t.cashoutTotalTitle}</strong> \${t.cashoutTotalDesc}</div>
            <div class="rules-payout-item"><strong>\${t.cashoutPartialTitle}</strong> \${t.cashoutPartialDesc}</div>
            <div class="rules-payout-item"><strong>\${t.autoCashoutTitle}</strong> \${t.autoCashoutDesc}</div>
            <div class="rules-payout-item"><strong>\${t.winCapTitle}</strong> \${t.winCapDesc}</div>
          </div>
        </div>

        <div class="rules-section">
          <h3 class="rules-section-title">\${t.sectionFairnessTitle}</h3>
          <p class="rules-text">\${t.fairnessDesc1}</p>
          <p class="rules-text">\${t.fairnessDesc2}</p>
        </div>

        <div class="rules-section">
          <h3 class="rules-section-title">\${t.section5Title}</h3>
          <div class="rules-ccb-list">
            <div class="rules-ccb-item"><span class="rules-ccb-badge">\${t.shortcutSpace}</span><div class="rules-ccb-info">\${t.ctrlPrimaryBtn}</div></div>
            <div class="rules-ccb-item"><span class="rules-ccb-badge">P</span><div class="rules-ccb-info">\${t.ctrlPartialBtn}</div></div>
            <div class="rules-ccb-item"><span class="rules-ccb-badge">B</span><div class="rules-ccb-info">\${t.ctrlBonusKey}</div></div>
            <div class="rules-ccb-item"><span class="rules-ccb-badge">E</span><div class="rules-ccb-info">\${t.ctrlFairness}</div></div>
            <div class="rules-ccb-item"><span class="rules-ccb-badge">½ / 2×</span><div class="rules-ccb-info">\${t.ctrlBetAdjust}</div></div>
            <div class="rules-ccb-item"><span class="rules-ccb-badge">1–4</span><div class="rules-ccb-info">\${t.ctrlMines}</div></div>
            <div class="rules-ccb-item"><span class="rules-ccb-badge">?</span><div class="rules-ccb-info">\${t.ctrlRules}</div></div>
          </div>
        </div>

        <div class="rules-section legal">
          <h3 class="rules-section-title">\${t.section6Title}</h3>
          <p class="rules-legal-text">\${t.disclaimerText}</p>
        </div>
      </div>
      <div class="rules-modal-footer">
        <button class="rules-modal-confirm-btn" id="rules-confirm-btn" type="button">\${t.rulesUnderstandBtn}</button>
      </div>
    </div>
  \`;
  let n=document.getElementById(\`rules-close-btn\`),r=document.getElementById(\`rules-confirm-btn\`),i=document.getElementById(\`rules-backdrop\`),a=document.getElementById(\`rules-modal-window\`);
  n?.addEventListener(\`click\`,e=>{e.stopPropagation(),Ly()}),
  r?.addEventListener(\`click\`,e=>{e.stopPropagation(),Ly()}),
  i?.addEventListener(\`click\`,e=>{e.stopPropagation(),Ly()}),
  a?.addEventListener(\`click\`,e=>{e.stopPropagation()});
}`;

replaceRange('Replace zy() with Visual Asset Paytable, 19-Mode Max Wins & Official Disclaimer', 'function zy(){', 'function By(e){', NEW_ZY_FN, false);

// ============================================================================
// 5. GLOBAL 2-STEP CONFIRMATION MODAL + SOCIAL-SAFE VIP BONUS STORE (Wy..Jy..Yy)
// ============================================================================
const NEW_BONUS_AND_CONFIRM = `function _edConfirmAction(opts){
  let prev=document.getElementById(\`ed-confirm-overlay\`);if(prev)prev.remove();
  let isSoc=!!V.session.isSocial,es=!isSoc&&V.session.language===\`es\`;
  let wrap=document.createElement(\`div\`);
  wrap.id=\`ed-confirm-overlay\`;
  wrap.className=\`ed-confirm-overlay active\`;
  let esc=s=>String(s??\`\`).replace(/[&<>"\\x27]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\\"":"&quot;","\\x27":"&#39;"})[c]);
  wrap.innerHTML=\`
    <div class="ed-confirm-backdrop" id="ed-confirm-backdrop"></div>
    <div class="ed-confirm-card accent-\${esc(opts.accent||\`teal\`)}" role="alertdialog" aria-modal="true" aria-labelledby="ed-confirm-title">
      <div class="ed-confirm-head">
        <div class="ed-confirm-title-wrap">
          \${opts.badge?\`<span class="ed-confirm-badge">\${esc(opts.badge)}</span>\`:\`\`}
          <h3 class="ed-confirm-title" id="ed-confirm-title">\${esc(opts.title)}</h3>
        </div>
        <button type="button" class="ed-confirm-x" id="ed-confirm-x" aria-label="\${es?\`Cancelar\`:\`Cancel\`}">✕</button>
      </div>
      \${opts.subtitle?\`<p class="ed-confirm-sub">\${esc(opts.subtitle)}</p>\`:\`\`}
      <div class="ed-confirm-rows">
        \${(opts.rows||[]).map(r=>\`<div class="ed-confirm-row"><span>\${esc(r[0])}</span><strong>\${esc(r[1])}</strong></div>\`).join(\`\`)}\
      </div>
      <div class="ed-confirm-actions">
        <button type="button" class="ed-confirm-btn cancel" id="ed-confirm-cancel">\${esc(opts.cancelLabel||(es?\`Cancelar\`:\`Cancel\`))}</button>
        <button type="button" class="ed-confirm-btn primary" id="ed-confirm-ok">\${esc(opts.confirmLabel||(es?\`Confirmar\`:\`Confirm\`))}</button>
      </div>
    </div>
  \`;
  document.body.appendChild(wrap);
  let close=()=>{wrap.remove();document.removeEventListener(\`keydown\`,onKey);};
  let onKey=ev=>{if(ev.key===\`Escape\`){ev.preventDefault();ev.stopPropagation();close();opts.onCancel&&opts.onCancel();}};
  document.addEventListener(\`keydown\`,onKey);
  wrap.querySelector(\`#ed-confirm-backdrop\`).addEventListener(\`click\`,()=>{H.playClick();close();opts.onCancel&&opts.onCancel();});
  wrap.querySelector(\`#ed-confirm-x\`).addEventListener(\`click\`,()=>{H.playClick();close();opts.onCancel&&opts.onCancel();});
  wrap.querySelector(\`#ed-confirm-cancel\`).addEventListener(\`click\`,()=>{H.playClick();close();opts.onCancel&&opts.onCancel();});
  wrap.querySelector(\`#ed-confirm-ok\`).addEventListener(\`click\`,()=>{H.playClick();close();opts.onConfirm&&opts.onConfirm();});
  setTimeout(()=>{wrap.querySelector(\`#ed-confirm-ok\`)?.focus();},20);
}
if(typeof window<\`u\`)window.__edConfirmAction=_edConfirmAction;

function Wy(){
  let e=document.getElementById(\`bonus-buy-modal-overlay\`),c=document.getElementById(\`ed-confirm-overlay\`);
  return!!((e&&e.classList.contains(\`active\`))||c);
}
function Gy(){let e=document.getElementById(\`bonus-buy-modal-overlay\`);e&&(e.classList.remove(\`active\`),document.body.classList.remove(\`bonus-modal-open\`))}
function Ky(e,t,n){
  if(V.session.isReplay)return;
  let isSoc=!!V.session.isSocial,r=!isSoc&&V.session.language===\`es\`;
  if(e.state===B.PLAYING&&!e.isWheelActive&&!e.isSlotActive){
    let msg=isSoc?\`Collect or finish your active round before opening VIP features\`
      :(r?\`Finaliza o cobra tu ronda activa antes de abrir Bonos VIP\`:\`Cash out or finish your active round before opening VIP Bonuses\`);
    V.showToast(msg,\`info\`);return;
  }
  if(t.isRouletteActive||t.isWheelSpinning||t.isSlotActive||t.isSlotSpinning||e.isWheelActive||e.isSlotActive){
    V.showToast(r?\`Espera a que finalice la ronda actual\`:\`Wait for the current round to complete\`,\`info\`);return;
  }
  document.activeElement instanceof HTMLElement&&document.activeElement.blur();
  Uy=e.betAmount>0?e.betAmount:V.betConfig.defaultBetLevel;
  Yy(e,t,n);
  let i=document.getElementById(\`bonus-buy-modal-overlay\`);
  i&&(i.classList.add(\`active\`),document.body.classList.add(\`bonus-modal-open\`));
}
function qy(e,t,n){if(V.session.isReplay)return;Wy()?Gy():Ky(e,t,n)}
function Jy(e,t,n,r){
  let i=document.getElementById(\`btn-bonus-buy-trigger\`);i&&i.remove();
  let isSoc=!!V.session.isSocial,a=!isSoc&&V.session.language===\`es\`,o=document.createElement(\`button\`);
  o.id=\`btn-bonus-buy-trigger\`,o.className=\`bonus-buy-circular-btn\`,o.type=\`button\`,
  o.title=isSoc?\`VIP Bonus Features (Shortcut: B)\`:(a?\`Tienda de Bonos VIP (Atajo: B)\`:\`VIP Bonus Store (Shortcut: B)\`),
  o.setAttribute(\`aria-label\`,isSoc?\`VIP Bonus Features\`:(a?\`Bonos VIP\`:\`VIP Bonuses\`)),
  o.innerHTML=\`<div class="bonus-btn-ring"></div><div class="bonus-btn-halo"></div><div class="bonus-btn-inner"><span class="bonus-btn-badge">VIP</span><span class="bonus-btn-icon"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fef08a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></span><span class="bonus-btn-label">\${a?\`BONOS\`:\`BONUS\`}</span></div>\`,
  o.addEventListener(\`click\`,ev=>{ev.stopPropagation(),H.playClick(),qy(t,n,r)}),
  e.appendChild(o);return o;
}
function Yy(e,t,n){
  let r=document.getElementById(\`bonus-buy-modal-overlay\`);
  r||(r=document.createElement(\`div\`),r.id=\`bonus-buy-modal-overlay\`,r.className=\`bonus-buy-modal-overlay\`,document.body.appendChild(r));
  let isSoc=!!V.session.isSocial,i=!isSoc&&V.session.language===\`es\`,
      a=V.betConfig,o=[...a.betLevels].sort((x,y)=>x-y),
      s=o.findIndex(x=>x>=a.defaultBetLevel),
      c=Math.max(0,Math.min(o.length-6,s>1?s-2:0)),
      l=o.slice(c,Math.min(o.length,c+6)),
      u=e.gameMode===\`super_descent\`,
      d=Math.round(Uy*2*1e6)/1e6,
      f=Math.round(Uy*Vy*1e6)/1e6,
      p=Math.round(Uy*Hy*1e6)/1e6,
      m=e.balance+1e-9>=d,h=e.balance+1e-9>=f,g=e.balance+1e-9>=p;
  let storeTitle=isSoc?\`VIP BONUS FEATURES\`:(i?\`BONOS VIP\`:\`VIP BONUS STORE\`),
      baseLabel=isSoc?\`BASE PLAY:\`:(i?\`APUESTA BASE:\`:\`BASE BET:\`),
      wheelCta=isSoc?\`Play Wheel · \${V.formatCurrency(f)}\`:(i?\`Ruleta · \${V.formatCurrency(f)}\`:\`Play Wheel · \${V.formatCurrency(f)}\`),
      slotCta=isSoc?\`Play Slot · \${V.formatCurrency(p)}\`:(i?\`Slot · \${V.formatCurrency(p)}\`:\`Play Slot · \${V.formatCurrency(p)}\`),
      superCta=u?(i?\`Desactivar VIP\`:\`Deactivate VIP\`):(i?\`Activar · \${V.formatCurrency(d)}\`:\`Activate · \${V.formatCurrency(d)}\`);
  r.innerHTML=\`
    <div class="bonus-modal-backdrop" id="bonus-backdrop"></div>
    <div class="bonus-modal-window minimalist" role="dialog" aria-modal="true" aria-labelledby="bonus-dialog-title">
      <div class="bonus-modal-header">
        <div class="bonus-title-cluster">
          <h2 id="bonus-dialog-title">\${storeTitle}</h2>
          <span class="bonus-tag-clean">\${i?\`ACCESO DIRECTO\`:\`DIRECT ACCESS\`}</span>
        </div>
        <button class="bonus-close-btn" id="btn-bonus-close" type="button" aria-label="\${i?\`Cerrar\`:\`Close\`}">✕</button>
      </div>
      <div class="bonus-modal-body">
        <div class="bonus-bet-bar">
          <div class="bonus-bet-top-row">
            <span class="bonus-bet-label">\${baseLabel}</span>
            <div class="bonus-bet-stepper">
              <button class="bonus-step-btn" id="btn-bonus-bet-minus" type="button" aria-label="\${isSoc?\`Decrease play amount\`:(i?\`Disminuir apuesta\`:\`Decrease amount\`)}">−</button>
              <span class="bonus-bet-val" id="bonus-bet-val-display">\${V.formatCurrency(Uy)}</span>
              <button class="bonus-step-btn" id="btn-bonus-bet-plus" type="button" aria-label="\${isSoc?\`Increase play amount\`:(i?\`Aumentar apuesta\`:\`Increase amount\`)}">+</button>
            </div>
            <div class="bonus-chips-row">
              \${l.map(val=>\`<button class="bonus-chip-pill \${Math.abs(Uy-val)<1e-7?\`active\`:\`\`}" data-bet="\${val}" type="button">\${V.formatCurrency(val)}</button>\`).join(\`\`)}\
            </div>
          </div>
          <div class="bonus-balance-note">
            <span>\${i?\`Saldo disponible:\`:\`Available balance:\`} <strong id="bonus-modal-balance">\${V.formatBalance(e.balance)}</strong></span>
          </div>
        </div>
        <div class="bonus-cards-grid">
          <div class="bonus-card super-card \${u?\`active-card\`:\`\`}">
            <div class="bonus-card-top">
              <div class="bonus-card-icon super-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></div>
              <div class="bonus-card-head-text"><div class="bonus-card-title">Super Descent VIP</div><span class="bonus-mult-pill super-pill">2.0×</span></div>
            </div>
            <p class="bonus-card-sub">\${i?\`Escudo Cuántico + 96% RTP · Mayores apariciones de Astro-Cat, Pandora, UFO y Ruleta · Máx. 10,000×\`:\`Quantum Shield + 96% RTP · Boosted Astro-Cat, Pandora, UFO & Wheel crates · Max 10,000×\`}</p>
            <button class="bonus-buy-cta-btn super-cta" id="btn-buy-super-bonus" type="button" \${!m&&!u?\`disabled\`:\`\`}>\${superCta}</button>
          </div>
          <div class="bonus-card wheel-card">
            <div class="bonus-card-top">
              <div class="bonus-card-icon wheel-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 3v6.5M12 14.5V21M3 12h6.5M14.5 12H21M5.6 5.6l4.6 4.6M13.8 13.8l4.6 4.6M18.4 5.6l-4.6 4.6M10.2 13.8l-4.6 4.6"/></svg></div>
              <div class="bonus-card-head-text"><div class="bonus-card-title">Cosmic Prize Wheel</div><span class="bonus-mult-pill wheel-pill">20×</span></div>
            </div>
            <p class="bonus-card-sub">\${i?\`0% vacío · Piso 5× hasta 1,000× (Máx. 10,000×) + Giros Extra y Bóveda Slot\`:\`0% empty · Guaranteed 5× floor up to 1,000× (Max 10,000×) + Extra Spins & Slot Vault\`}</p>
            <button class="bonus-buy-cta-btn wheel-cta" id="btn-buy-wheel-bonus" type="button" \${!h?\`disabled\`:\`\`}>\${wheelCta}</button>
          </div>
          <div class="bonus-card slot-card">
            <div class="bonus-card-top">
              <div class="bonus-card-icon slot-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="5" width="18" height="14" rx="3"/><line x1="9" y1="5" x2="9" y2="19"/><line x1="15" y1="5" x2="15" y2="19"/></svg></div>
              <div class="bonus-card-head-text"><div class="bonus-card-title">1×3 Arcade Slot Vault</div><span class="bonus-mult-pill slot-pill">50×</span></div>
            </div>
            <p class="bonus-card-sub">\${i?\`0% vacío · 5 giros VIP con Combo ×2/×3 y Rescate Mr. Dollar · Máx. 10,000×\`:\`0% empty · 5 VIP spins with ×2/×3 Win Streak Combo & Mr. Dollar Rescue · Max 10,000×\`}</p>
            <button class="bonus-buy-cta-btn slot-cta" id="btn-buy-slot-bonus" type="button" \${!g?\`disabled\`:\`\`}>\${slotCta}</button>
          </div>
        </div>
      </div>
    </div>
  \`;
  document.getElementById(\`bonus-backdrop\`)?.addEventListener(\`click\`,()=>Gy());
  document.getElementById(\`btn-bonus-close\`)?.addEventListener(\`click\`,()=>{H.playClick(),Gy()});
  document.getElementById(\`btn-bonus-bet-minus\`)?.addEventListener(\`click\`,()=>{
    H.playClick();let cur=o[0];for(let k=o.length-1;k>=0;k--)if(o[k]<Uy-1e-7){cur=o[k];break}Uy=cur;Yy(e,t,n);
  });
  document.getElementById(\`btn-bonus-bet-plus\`)?.addEventListener(\`click\`,()=>{
    H.playClick();let cur=o[o.length-1];for(let k=0;k<o.length;k++)if(o[k]>Uy+1e-7){cur=o[k];break}Uy=cur;Yy(e,t,n);
  });
  r.querySelectorAll(\`.bonus-chip-pill\`).forEach(btn=>{
    btn.addEventListener(\`click\`,()=>{let val=parseFloat(btn.getAttribute(\`data-bet\`)||\`1\`);!isNaN(val)&&val>0&&(H.playClick(),Uy=val,Yy(e,t,n));});
  });
  let totalLbl=isSoc?\`Total Play\`:(i?\`Costo Total\`:\`Total Cost\`),
      baseLblRow=isSoc?\`Base Play\`:(i?\`Apuesta Base\`:\`Base Bet\`),
      insuffMsg=isSoc?\`Insufficient coins for this feature.\`:(i?\`Saldo insuficiente para activar este bono.\`:\`Insufficient balance for this feature.\`);

  document.getElementById(\`btn-buy-super-bonus\`)?.addEventListener(\`click\`,()=>{
    if(e.gameMode===\`super_descent\`){
      H.playClick();e.deactivateSuperDescentVip&&e.deactivateSuperDescentVip();
      t.ship.setShieldActive(e.shieldPurchased,!1);Gy();n();return;
    }
    if(e.state===B.PLAYING||t.isRouletteActive||t.isSlotActive){V.showToast(i?\`Espera a que finalice la ronda actual\`:\`Wait for the current round to complete\`,\`info\`);return;}
    let tot=Math.round(Uy*2*1e6)/1e6;
    if(e.balance+1e-9<tot){V.showToast(insuffMsg,\`error\`);H.playClick();return;}
    _edConfirmAction({
      badge:\`2.0× VIP\`,
      title:i?\`Confirmar Super Descent VIP\`:\`Confirm Super Descent VIP\`,
      subtitle:i?\`Activa el modo mejorado para tu próximo lanzamiento.\`:\`Confirm activation of this enhanced feature mode.\`,
      accent:\`cyan\`,
      rows:[[baseLblRow,V.formatCurrency(Uy)],[\`Multiplier\`,\`2.0×\`],[totalLbl,V.formatCurrency(tot)],[\`Max Win\`,\`10,000×\`]],
      confirmLabel:i?\`Confirmar y Activar\`:\`Confirm Activation\`,
      onConfirm:()=>{
        let inp=document.getElementById(\`bet-input\`);
        inp&&(inp.value=V.formatInputValue(Uy));
        H.playGoldenHit();
        e.activateSuperDescentVip?e.activateSuperDescentVip(Uy):(e.gameMode=\`super_descent\`,e.betAmount=Uy,e.shieldPurchased=!0);
        t.ship.setShieldActive(!0,!0);
        Gy();
        V.showToast(isSoc?\`Super Descent VIP ready (\${V.formatCurrency(tot)} per play).\`
          :(i?\`Super Descent VIP activado (\${V.formatCurrency(tot)} por ronda).\`:\`Super Descent VIP armed (\${V.formatCurrency(tot)} per round).\`),\`success\`);
        window.__edControls?.syncBet&&window.__edControls.syncBet();
        n();
      }
    });
  });

  document.getElementById(\`btn-buy-wheel-bonus\`)?.addEventListener(\`click\`,()=>{
    if(t.isRouletteActive||t.isWheelSpinning||t.isSlotActive||t.isSlotSpinning||e.isWheelActive||e.isSlotActive||e.state===B.PLAYING){
      V.showToast(i?\`Espera a que finalice la ronda actual\`:\`Wait for the current round to complete\`,\`info\`);return;
    }
    let tot=Math.round(Uy*Vy*1e6)/1e6;
    if(e.balance+1e-9<tot){V.showToast(insuffMsg,\`error\`);H.playClick();return;}
    _edConfirmAction({
      badge:\`20× BONUS\`,
      title:i?\`Confirmar Ruleta Cósmica VIP\`:\`Confirm Cosmic Prize Wheel\`,
      subtitle:i?\`Confirma para iniciar la Ruleta Cósmica 3D inmediatamente.\`:\`Confirm to launch the 3D Cosmic Prize Wheel feature.\`,
      accent:\`amber\`,
      rows:[[baseLblRow,V.formatCurrency(Uy)],[\`Feature Multiplier\`,\`20×\`],[totalLbl,V.formatCurrency(tot)],[\`Max Win\`,\`10,000×\`]],
      confirmLabel:isSoc?\`Confirm & Play Wheel\`:(i?\`Confirmar y Girar\`:\`Confirm & Launch\`),
      onConfirm:async()=>{
        if(V.session.isLiveRGS){
          let res=await V.playBet(Uy,\`bonus_wheel\`);
          if(!res.success)return;
          res.balance!==void 0&&(e.balance=res.balance+tot);
        }
        H.playGoldenHit();
        if(e.buyWheelBonus(Vy,Uy)){
          Gy();
          t.triggerDirectWheelBonusSequence(async()=>{
            if(V.session.isLiveRGS){let r2=await V.endRound();r2.success&&r2.balance!==void 0&&(e.balance=r2.balance,e.emitBalanceChange());}
            n();
          });
          V.showToast(isSoc?\`Cosmic Prize Wheel started · \${V.formatCurrency(tot)}. Spin now!\`
            :(i?\`Ruleta Cósmica iniciada · \${V.formatCurrency(tot)}. ¡Gira ahora!\`:\`Cosmic Prize Wheel launched · \${V.formatCurrency(tot)}. Spin now!\`),\`success\`);
          n();
        }
      }
    });
  });

  document.getElementById(\`btn-buy-slot-bonus\`)?.addEventListener(\`click\`,()=>{
    if(t.isRouletteActive||t.isWheelSpinning||t.isSlotActive||t.isSlotSpinning||e.isWheelActive||e.isSlotActive||e.state===B.PLAYING){
      V.showToast(i?\`Espera a que finalice la ronda actual\`:\`Wait for the current round to complete\`,\`info\`);return;
    }
    let tot=Math.round(Uy*Hy*1e6)/1e6;
    if(e.balance+1e-9<tot){V.showToast(insuffMsg,\`error\`);H.playClick();return;}
    _edConfirmAction({
      badge:\`50× BONUS\`,
      title:i?\`Confirmar Bóveda Slot 1×3\`:\`Confirm 1×3 Arcade Slot Vault\`,
      subtitle:i?\`Confirma para iniciar los 5 giros VIP de la Bóveda Slot 3D.\`:\`Confirm to launch 5 VIP spins in the 3D Arcade Slot Vault.\`,
      accent:\`purple\`,
      rows:[[baseLblRow,V.formatCurrency(Uy)],[\`Feature Multiplier\`,\`50×\`],[totalLbl,V.formatCurrency(tot)],[\`Max Win\`,\`10,000×\`]],
      confirmLabel:isSoc?\`Confirm & Play Slot\`:(i?\`Confirmar y Jugar Slot\`:\`Confirm & Launch\`),
      onConfirm:async()=>{
        if(V.session.isLiveRGS){
          let res=await V.playBet(Uy,\`bonus_slot\`);
          if(!res.success)return;
          res.balance!==void 0&&(e.balance=res.balance+tot);
        }
        H.playGoldenHit();
        let sb=e.buySlotBonus(Hy,Uy);
        if(sb){
          Gy();
          t.triggerDirectSlotBonusSequence(sb.spins.length,async()=>{
            if(V.session.isLiveRGS){let r2=await V.endRound();r2.success&&r2.balance!==void 0&&(e.balance=r2.balance,e.emitBalanceChange());}
            n();
          });
          V.showToast(isSoc?\`1×3 Arcade Slot Vault started · \${V.formatCurrency(tot)}. Spin reels!\`
            :(i?\`Bóveda Slot 1×3 iniciada · \${V.formatCurrency(tot)}. ¡Tira los rodillos!\`:\`1×3 Arcade Slot Vault launched · \${V.formatCurrency(tot)}. Spin reels!\`),\`success\`);
          n();
        }
      }
    });
  });
}
typeof window<\`u\`&&window.addEventListener(\`keydown\`,e=>{e.key===\`Escape\`&&Wy()&&Gy()});`;

replaceRange('Replace Bonus Store & Add Global 2-Step Confirmation Modal', 'function Wy(){', 'var Xy=5,', NEW_BONUS_AND_CONFIRM, false);

// ============================================================================
// 6. SOCIAL-SAFE HEADLINES, FULL-PRECISION d(e), BALANCE FORMAT, REPLAY DOCK & ENGINE
// ============================================================================
replaceExact(
  'Social-safe Zy mega-win headlines (remove MEGA CASHOUT)',
  'var Xy=5,Zy=[`VICTORY!`,`BIG WIN!`,`WARP ESCAPE!`,`MEGA CASHOUT!`,`CLEARED!`]',
  'var Xy=5,Zy=[`VICTORY!`,`BIG WIN!`,`WARP ESCAPE!`,`MEGA WIN!`,`CLEARED!`]'
);
replaceExact(
  'd(e) input formatter full precision (no .toFixed(2))',
  'function d(e){return V.session.currency===`JPY`?e.toFixed(0):e.toFixed(2)}',
  'function d(e){return V.formatInputValue(e)}'
);
replaceExact(
  'Hide balance pill in Replay mode & format balance with V.formatBalance',
  `<div class="gantry-balance-capsule balance-pill" title="\${l.balanceLabel}">
              <div class="gantry-balance-label" id="balance-title-label">\${o?l.replayBadge:s===\`es\`?\`SALDO\`:\`BALANCE\`}</div>
              <div class="gantry-balance-value" id="hud-balance">\${V.formatCurrency(o&&V.session.replayParams?V.session.replayParams.amount:a.balance)}</div>
            </div>`,
  `<div class="gantry-balance-capsule balance-pill" id="hud-balance-capsule" title="\${l.balanceLabel}" style="\${o?\`display:none!important;\`:\`\`}">
              <div class="gantry-balance-label" id="balance-title-label">\${s===\`es\`?\`SALDO\`:\`BALANCE\`}</div>
              <div class="gantry-balance-value" id="hud-balance">\${V.formatBalance(a.balance)}</div>
            </div>`
);
replaceExact(
  'Do not mount VIP Bonus orb in Replay mode',
  'n.appendChild(p),Jy(n,a,i,U);',
  'n.appendChild(p),o||Jy(n,a,i,U);'
);
replaceExact(
  'Disable B shortcut in Replay mode',
  'if(!(e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement)&&(e.key===`b`||e.key===`B`)){if(Iy())return;qy(a,i,U)}',
  'if(!o&&!(e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement)&&(e.key===`b`||e.key===`B`)){if(Iy())return;qy(a,i,U)}'
);
replaceExact(
  'Social-safe Auto-Cashout tooltip & Shield tooltip',
  'title="${s===`es`?`Retiro automático por multiplicador objetivo`:`Auto-Cashout target multiplier`}"',
  'title="${c?`Auto-Collect target multiplier`:(s===`es`?`Retiro automático por multiplicador objetivo`:`Auto-Cashout target multiplier`)}"'
);
replaceExact(
  'Social-safe Shield button tooltip (remove Buy & bet)',
  'title="${s===`es`?`Comprar Escudo Cuántico (+25% apuesta): Absorbe 1 mina y conserva 50% del multiplicador`:`Buy Quantum Shield (+25% bet): Deflects 1 mine and retains 50% multiplier`}"',
  'title="${c?`Enable Quantum Shield (+25%): Deflects 1 mine and retains 50% multiplier`:(s===`es`?`Activar Escudo Cuántico (+25% apuesta): Absorbe 1 mina y conserva 50% del multiplicador`:`Activate Quantum Shield (+25% bet): Deflects 1 mine and retains 50% multiplier`)}"'
);
replaceExact(
  'Scale demo starting balance for high-denomination currencies (XGC, JPY, XOF)',
  'let e=localStorage.getItem(`endless_descent_demo_balance`);if(e){let t=parseFloat(e);!isNaN(t)&&t>0&&(a.balance=t)}',
  'let _minDemoBal=Math.max(250,V.betConfig.defaultBetLevel*250);a.balance=_minDemoBal;let e=localStorage.getItem(`endless_descent_demo_balance`);if(e){let t=parseFloat(e);!isNaN(t)&&t>=V.betConfig.defaultBetLevel*50&&(a.balance=t)}'
);
replaceExact(
  'Dynamic social sync after authenticate()',
  'let n=document.getElementById(`fintech-curr-sign`);if(n&&(n.textContent=V.getCurrencySymbol()),w){',
  's=V.session.language,c=V.session.isSocial,l=Fy(s,c);if(typeof document<`u`)document.documentElement.lang=s;let _balLbl=document.getElementById(`balance-title-label`);_balLbl&&(_balLbl.textContent=s===`es`&&!c?`SALDO`:`BALANCE`);let _betLbl=t.querySelector(`.betting-field-group:first-child .betting-field-label`);_betLbl&&(_betLbl.textContent=l.betAmountLabel);let _actLbl=document.getElementById(`focal-cta-header-label`);_actLbl&&(_actLbl.textContent=l.focalActionLabel);let _autoBtn=document.getElementById(`btn-auto-cashout`);_autoBtn&&c&&(_autoBtn.title=`Auto-Collect target multiplier`);let n=document.getElementById(`fintech-curr-sign`);if(n&&(n.textContent=V.getCurrencySymbol()),w){'
);
replaceExact(
  'Sub-cent tolerance in btn-half & btn-double',
  'for(let n=u.length-1;n>=0;n--)if(u[n]<e-1e-4){t=u[n];break}w.value=d(t),ke()});let Me=document.getElementById(`btn-double`);Me&&Me.addEventListener(`click`,()=>{if(Iy()||a.state===B.PLAYING||!w)return;H.playClick();let e=parseFloat(w.value)||u[0],t=u[u.length-1];for(let n=0;n<u.length;n++)if(u[n]>e+1e-4){t=u[n];break}',
  'for(let n=u.length-1;n>=0;n--)if(u[n]<e-1e-7){t=u[n];break}w.value=d(t),ke()});let Me=document.getElementById(`btn-double`);Me&&Me.addEventListener(`click`,()=>{if(Iy()||a.state===B.PLAYING||!w)return;H.playClick();let e=parseFloat(w.value)||u[0],t=u[u.length-1];for(let n=0;n<u.length;n++)if(u[n]>e+1e-7){t=u[n];break}'
);
replaceExact(
  'Format HUD balance with V.formatBalance in U()',
  'g&&!o&&(g.textContent=V.formatCurrency(a.balance),V.session.isLiveRGS||localStorage.setItem(`endless_descent_demo_balance`,a.balance.toString()))',
  'g&&!o&&(g.textContent=V.formatBalance(a.balance),V.session.isLiveRGS||localStorage.setItem(`endless_descent_demo_balance`,String(a.balance)))'
);
replaceExact(
  'Social-safe Cashout Available label & micro-unit partial preview in U()',
  'ne.textContent=s===`es`?`Cobro Disponible`:`Cashout Available`,ee.textContent=`${l.focalCashout} ${V.formatCurrency(e)}`,te.textContent=d?`${t.toFixed(2)}×`:`${t.toFixed(2)}× · ${l.shortcutSpace}`}else P.disabled=!0,P.classList.remove(`mode-cashout`,`mode-wheel-spin`,`mode-slot-spin`,`mode-vip-launch`),ne.textContent=s===`es`?`Ronda en Curso`:`Round Active`,ee.textContent=d?s===`es`?`TOCA UNA CAJA`:`TAP A CRATE`:`[1–5]`,te.textContent=`Row ${a.currentRow} · ${c.toFixed(2)}×`}let p=a.canPartialCashout()&&!r.isHitStopActive&&!a.isWheelActive&&!a.isSlotActive;if(ie&&ae){if(p){ie.style.display=`flex`,ie.disabled=!1;let e=Math.floor(be(a.activeBetAmount,t)*.5*100)/100;',
  'ne.textContent=c?`Collect Available`:(s===`es`?`Cobro Disponible`:`Cashout Available`),ee.textContent=`${l.focalCashout} ${V.formatCurrency(e)}`,te.textContent=d?`${V.formatMultiplier(t)}`:`${V.formatMultiplier(t)} · ${l.shortcutSpace}`}else P.disabled=!0,P.classList.remove(`mode-cashout`,`mode-wheel-spin`,`mode-slot-spin`,`mode-vip-launch`),ne.textContent=s===`es`&&!c?`Ronda en Curso`:`Round Active`,ee.textContent=d?(s===`es`&&!c?`TOCA UNA CAJA`:`TAP A CRATE`):`[1–5]`,te.textContent=`Row ${a.currentRow} · ${V.formatMultiplier(c)}`}let p=a.canPartialCashout()&&!r.isHitStopActive&&!a.isWheelActive&&!a.isSlotActive;if(ie&&ae){if(p){ie.style.display=`flex`,ie.disabled=!1;let e=Math.floor(be(a.activeBetAmount,t)*.5*1e6)/1e6;'
);
replaceExact(
  'Social-safe Auto-Cashout toast',
  'let e=s===`es`?`Auto-Cashout ejecutado a ${a.currentMultiplier.toFixed(2)}×`:`Auto-Cashout triggered at ${a.currentMultiplier.toFixed(2)}×`',
  'let e=c?`Auto-Collect triggered at ${V.formatMultiplier(a.currentMultiplier)}`:(s===`es`?`Auto-Cobro ejecutado a ${V.formatMultiplier(a.currentMultiplier)}`:`Auto-Cashout triggered at ${V.formatMultiplier(a.currentMultiplier)}`)'
);
replaceExact(
  'Full-precision Mega-Win multiplier in Ue()',
  'de.textContent=l,F.textContent=`${r.toFixed(2)}×`',
  'de.textContent=l,F.textContent=V.formatMultiplier(r)'
);
replaceExact(
  'Disable Space/P/1-5 shortcuts in Replay mode',
  'window.addEventListener(`keydown`,e=>{if(!(Iy()||Wy())&&!(document.activeElement instanceof HTMLInputElement||document.activeElement instanceof HTMLTextAreaElement)){',
  'window.addEventListener(`keydown`,e=>{if(!o&&!(Iy()||Wy())&&!(document.activeElement instanceof HTMLInputElement||document.activeElement instanceof HTMLTextAreaElement)){'
);

// Replace Replay Dock HTML (explicit Mode Name, Base Play/Bet, Real Cost, Multiplier, Win, Loading/Error status, Social-safe, Popout-S ready!)
const NEW_REPLAY_DOCK_HTML = `     </div>
    \`,o){
      document.body.classList.add(\`ed-replay-mode\`);
      let e=V.session.replayParams||{game:\`endless-descent\`,version:\`1\`,mode:\`base\`,event:\`0\`,amount:1,currency:V.session.currency,language:s,social:c,device:\`desktop\`};
      let modePretty=(m=>{
        let k=String(m||\`base\`).toLowerCase();
        if(k===\`base\`)return\`BASE\`;
        if(k===\`base_shield\`)return\`SHIELD (1.25×)\`;
        if(k===\`super_descent\`)return\`SUPER VIP (2×)\`;
        if(k===\`bonus_wheel\`)return\`COSMIC WHEEL (20×)\`;
        if(k===\`bonus_slot\`)return\`SLOT VAULT (50×)\`;
        if(k.startsWith(\`earn_\`))return\`EARN \${k.slice(5).replace(\`_\`,\`.\`).toUpperCase()}\`;
        return k.toUpperCase();
      })(e.mode);
      t.innerHTML=\`
        <div class="replay-dock-panel" id="replay-dock-panel">
          <div class="replay-telemetry">
            <div class="replay-badges-row">
              <span class="replay-tag-pill">
                <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                \${l.replayBadge}
              </span>
              <span class="replay-mode-pill" id="replay-mode-name">\${modePretty}</span>
            </div>
            <div class="replay-metrics-row" id="replay-metrics-row">
              <span class="replay-metric-item">\${l.betAmountLabel}: <strong id="replay-base-bet">\${V.formatCurrency(e.amount)}</strong></span>
              <span class="replay-metric-item" id="replay-cost-wrap">\${l.replayModeCostLabel}: <strong id="replay-total-cost">\${V.formatCurrency(e.amount)}</strong></span>
              <span class="replay-metric-item">\${l.replayFinalMultiplierLabel}: <strong id="replay-mult-val">—</strong></span>
              <span class="replay-metric-item">\${l.replayTotalWinLabel}: <strong id="replay-payout-val" style="color: #10b981;">\${V.formatCurrency(0)}</strong></span>
            </div>
            <div class="replay-error-msg" id="replay-error-msg" style="display:none;"></div>
          </div>
          <button class="replay-btn-action" id="btn-replay-action" type="button" disabled>
            \${s===\`es\`&&!c?\`CARGANDO...\`:\`LOADING...\`}
          </button>
        </div>
      \`;
    }else{let e=V.getCurrencySymbol(),n=V.betConfig.defaultBetLevel,r=n;t.innerHTML=\`
          <!-- Hand-Drawn Cel-Shaded Comic Steel Cockpit Console (Matches Ship & Crates Art Style) -->
          <svg class="dock-armored-bezel-svg"`;

replaceRange(
  'Replace Replay Dock HTML with Mode, Base, Real Cost, Multiplier, Win & Loading/Error states',
  '     </div>\n    `,o){',
  '<svg class="dock-armored-bezel-svg"',
  NEW_REPLAY_DOCK_HTML,
  true
);

// Replace Replay Fetch & Execution Engine (supports ALL 19 modes including base/wheel/slot/earn_*, ALL bet sizes & currencies, Replay Again!)
const NEW_REPLAY_EXEC = `o){
  let e=V.session.replayParams,
      btn=document.getElementById(\`btn-replay-action\`),
      errEl=document.getElementById(\`replay-error-msg\`),
      isPlaying=!1;
  V.fetchReplayEvent().then(res=>{
    if(!res.success){
      if(errEl){errEl.style.display=\`block\`;errEl.textContent=res.errorMessage||l.replayErrorDesc;}
      if(btn){btn.disabled=!0;btn.textContent=l.replayErrorTitle;}
      V.showToast(res.errorMessage||l.replayErrorDesc,\`error\`,5e3);
      return;
    }
    let costMult=res.costMultiplier??1,
        payoutMult=res.payoutMultiplier??0,
        baseAmt=e?e.amount:1,
        totalCost=Math.round(baseAmt*costMult*1e6)/1e6,
        totalWin=Math.round(baseAmt*payoutMult*1e6)/1e6,
        evList=Array.isArray(res.state)?res.state:[],
        modeKey=String(e?.mode||\`base\`).toLowerCase();
    let elBase=document.getElementById(\`replay-base-bet\`),
        elCost=document.getElementById(\`replay-total-cost\`),
        elMult=document.getElementById(\`replay-mult-val\`),
        elWin=document.getElementById(\`replay-payout-val\`);
    elBase&&(elBase.textContent=V.formatCurrency(baseAmt));
    elCost&&(elCost.textContent=costMult!==1?\`\${V.formatCurrency(totalCost)} (\${costMult}×)\`:V.formatCurrency(totalCost));
    elMult&&(elMult.textContent=V.formatMultiplier(payoutMult));
    elWin&&(elWin.textContent=V.formatCurrency(totalWin));
    if(btn){
      btn.disabled=!1;
      btn.textContent=l.replayPlayBtn;
      btn.addEventListener(\`click\`,async()=>{
        if(isPlaying)return;
        isPlaying=!0;btn.disabled=!0;
        btn.textContent=s===\`es\`&&!c?\`REPRODUCIENDO...\`:\`PLAYING...\`;
        z();Te();a.resetToIdle();H.playClick();H.startAmbientDrone();
        try{
          let isEarn=modeKey.startsWith(\`earn\`)||evList.some(x=>x&&String(x.type||\`\`).startsWith(\`earn_\`));
          if(isEarn&&typeof window.__edReplayEarn===\`function\`){
            let startEv=evList.find(x=>x&&x.type===\`earn_start\`),
                glideEv=evList.find(x=>x&&x.type===\`earn_path_glide\`),
                tMult=Number(startEv?.targetMultiplier)||Number(modeKey.replace(/^earn_/,\`\`).replace(\`_\`,\`.\`).replace(/x$/i,\`\`))||Math.max(1.5,payoutMult||10);
            await window.__edReplayEarn({
              mode:modeKey,
              bet:baseAmt,
              targetMult:tMult,
              payoutMult:payoutMult,
              totalWin:totalWin,
              pathIndex:Number.isFinite(Number(glideEv?.pathIndex))?Number(glideEv.pathIndex):0,
              stopProgress:Number.isFinite(Number(glideEv?.stopProgress))?Number(glideEv.stopProgress):(payoutMult>0?1:.62),
              hitGoal:payoutMult>0
            });
          }else if(modeKey===\`bonus_wheel\`||evList.some(x=>x&&x.type===\`wheel_spin\`)){
            let prevTurbo=r.turboMode;r.turboMode=!0;
            try{
              a.buyWheelBonus(costMult||20,baseAmt);
              a.currentMultiplier=payoutMult;
              U();
              await new Promise(resP=>{let dn=!1,fin=()=>{if(!dn){dn=!0;resP();}};i.triggerDirectWheelBonusSequence(fin);setTimeout(fin,1800);});
              let spinRes=a.spinWheel()||{spinAngleRad:Math.PI*10,isNearMiss:!1,segment:{type:\`MULTIPLIER\`,multiplier:payoutMult,label:V.formatMultiplier(payoutMult)}};
              spinRes.multiplier=payoutMult;
              spinRes.label=V.formatMultiplier(payoutMult);
              spinRes.segment=payoutMult>0
                ?Object.assign({},spinRes.segment||{},{type:\`MULTIPLIER\`,multiplier:payoutMult,label:V.formatMultiplier(payoutMult)})
                :Object.assign({},spinRes.segment||{},{type:\`WIPEOUT\`,multiplier:0,label:\`0×\`});
              a.currentMultiplier=payoutMult;
              await new Promise(resP=>{let dn=!1,fin=()=>{if(!dn){dn=!0;resP();}};i.spinGiantWheel(spinRes,fin);setTimeout(fin,6500);});
              a.currentMultiplier=payoutMult;
              y&&(y.textContent=V.formatMultiplier(payoutMult));
              if(payoutMult>0){Ue(totalWin,payoutMult);await new Promise(resP=>setTimeout(resP,900));Te();}
              else{await new Promise(resP=>setTimeout(resP,650));}
              i.resetCameraAndShipToBase&&i.resetCameraAndShipToBase();
              a.resetToIdle();
            }finally{r.turboMode=prevTurbo;}
          }else if(modeKey===\`bonus_slot\`||evList.some(x=>x&&x.type===\`slot_bonus\`)){
            let prevTurbo=r.turboMode;r.turboMode=!0;
            try{
              let sb=a.buySlotBonus(costMult||50,baseAmt);
              let spinsCnt=sb?.spins?.length||5;
              U();
              await new Promise(resP=>{let dn=!1,fin=()=>{if(!dn){dn=!0;resP();}};i.triggerDirectSlotBonusSequence(spinsCnt,fin);setTimeout(fin,1800);});
              for(let sp=0;sp<spinsCnt;sp++){
                let spinData=a.executeSlotSpin();
                if(spinData){
                  let rem=Math.max(0,spinsCnt-a.slotCurrentSpinIndex);
                  let acc=sp===spinsCnt-1?payoutMult:Math.round((payoutMult*((sp+1)/spinsCnt))*100)/100;
                  a.slotAccumulator=acc;
                  i.isSlotSpinning=!1;
                  await new Promise(resP=>{let dn=!1,fin=()=>{if(!dn){dn=!0;resP();}};i.spinSlotReels(spinData,rem,acc,fin);setTimeout(fin,3200);});
                  await new Promise(resP=>setTimeout(resP,220));
                }
              }
              a.slotAccumulator=payoutMult;a.currentMultiplier=payoutMult;
              await new Promise(resP=>{let dn=!1,fin=()=>{if(!dn){dn=!0;resP();}};i.finishSlotSequence(payoutMult,fin);setTimeout(fin,2200);});
              y&&(y.textContent=V.formatMultiplier(payoutMult));
              if(payoutMult>0){Ue(totalWin,payoutMult);await new Promise(resP=>setTimeout(resP,900));Te();}
              else{await new Promise(resP=>setTimeout(resP,650));}
              i.resetCameraAndShipToBase&&i.resetCameraAndShipToBase();
              a.resetToIdle();
            }finally{r.turboMode=prevTurbo;}
          }else{
            let startEv=evList.find(x=>x&&x.type===\`round_start\`);
            let mines=Math.max(1,Math.min(4,Number(startEv?.mines)||1));
            let hasSh=!!(startEv?.shield||modeKey===\`base_shield\`||modeKey===\`super_descent\`);
            let gMode=modeKey===\`super_descent\`?\`super_descent\`:\`base\`;
            a.minesCount=mines;
            a.startBet(baseAmt,mines,gMode===\`super_descent\`,hasSh,gMode);
            i.ship.setShieldActive(hasSh,!1);
            U();
            let stepEvents=evList.filter(x=>x&&[\`lane_pick\`,\`golden_crate\`,\`alien_ufo\`,\`cat_crate\`,\`cat_boost\`,\`cat_9lives_save\`,\`pandora_open\`,\`titan_shield\`,\`shield_save\`,\`xray_scan\`,\`wheel_trigger\`].includes(x.type));
            let crashEv=evList.find(x=>x&&x.type===\`crash\`);
            let stepsToShow=stepEvents.length>0?stepEvents.slice(0,8):Array.from({length:Math.max(1,Math.min(5,payoutMult>0?Math.ceil(Math.log(Math.max(1.2,payoutMult))/Math.log(1.35)):1))},(_,idx)=>({type:\`lane_pick\`,lane:(idx*2+1)%Xy}));
            for(let k=0;k<stepsToShow.length;k++){
              let ev=stepsToShow[k];
              let lane=Number.isInteger(ev.lane)&&ev.lane>=0&&ev.lane<Xy?ev.lane:(k%Xy);
              await new Promise(r=>setTimeout(r,580));
              let stepM=payoutMult>0?Math.round((1+(payoutMult-1)*((k+1)/stepsToShow.length))*1e4)/1e4:Math.round((1+(k+1)*.2)*100)/100;
              a.currentMultiplier=stepM;a.currentRow=Math.min(15,k+2);
              y&&(y.textContent=V.formatMultiplier(stepM));
              i.ship.moveToLane&&i.ship.moveToLane(lane);
              H.playSafeStep&&H.playSafeStep(k+1);
            }
            await new Promise(r=>setTimeout(r,450));
            if(payoutMult>0){
              a.currentMultiplier=payoutMult;
              y&&(y.textContent=V.formatMultiplier(payoutMult));
              Ue(totalWin,payoutMult);
              await new Promise(r=>setTimeout(r,1100));
              Te();
            }else{
              if(crashEv&&Number.isInteger(crashEv.lane)&&i.ship.moveToLane)i.ship.moveToLane(crashEv.lane%Xy);
              a.state=B.CRASHED;
              y&&(y.textContent=\`0.00×\`);
              Ee();
              await new Promise(r=>setTimeout(r,1350));
            }
            a.resetToIdle();
          }
        }catch(err){console.error(\`[Replay] Playback error:\`,err);}
        isPlaying=!1;btn.disabled=!1;btn.textContent=l.replayWatchAgainBtn;
        y&&(y.textContent=V.formatMultiplier(payoutMult));
        U();
      });
    }
  });
}`;

replaceRange(
  'Replace Replay Fetch & Multi-Mode Execution Engine',
  'o){let e=V.session.replayParams,t=document.getElementById(`btn-replay-action`),n=!1;V.fetchReplayEvent().then(',
  'function z(){ve!==null',
  NEW_REPLAY_EXEC,
  false
);

// Bump cache-buster ?v=26 -> ?v=27 inside main bundle if present
js = js.replace(/\?v=26/g, '?v=27');

fs.writeFileSync(MAIN_PATH, js, 'utf8');
console.log('Wrote upgraded index-HRU1tOXc.js:', js.length, 'bytes');
