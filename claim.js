export default async function handler(req,res){
const H={Authorization:'Bearer '+process.env.PAYSTACK_SECRET_KEY,'Content-Type':'application/json'};
const ps=(p,o)=>fetch('https://api.paystack.co'+p,{headers:H,...o}).then(r=>r.json());
if(req.method==='GET'){const d=await ps('/bank?country=nigeria&perPage=100');return res.json((d.data||[]).map(b=>({n:b.name,c:b.code})))}
if(Date.now()<Date.UTC(2026,11,27,23))return res.status(403).json({m:'Not yet, Vicky 😏'});
const{bank,acct,confirm}=req.body||{};
if(!/^\d{10}$/.test(acct||''))return res.status(400).json({m:'Account number must be 10 digits'});
const r=await ps(`/bank/resolve?account_number=${acct}&bank_code=${encodeURIComponent(bank)}`);
if(!r.status)return res.status(400).json({m:'Could not verify this account'});
if(!confirm)return res.json({name:r.data.account_name});
const rc=await ps('/transferrecipient',{method:'POST',body:JSON.stringify({type:'nuban',name:r.data.account_name,account_number:acct,bank_code:bank,currency:'NGN'})});
if(!rc.status)return res.status(400).json({m:'Could not set up transfer'});
const t=await ps('/transfer',{method:'POST',body:JSON.stringify({source:'balance',amount:Number(process.env.GIFT_NAIRA||5000)*100,recipient:rc.data.recipient_code,reason:'Happy Birthday Vicky from Miracle',reference:'vicky-bday-gift-2026-a1'})});
if(!t.status)return res.status(400).json({m:/reference/i.test(t.message||'')?'Gift already claimed 💗':'Transfer failed, tell Miracle'});
res.json({ok:1,amount:process.env.GIFT_NAIRA||5000});}
