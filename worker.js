const CORS={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET,POST,OPTIONS","Access-Control-Allow-Headers":"Content-Type"};
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{...CORS,"Content-Type":"application/json"}});
export default{async fetch(req,env){
 if(req.method==="OPTIONS")return new Response(null,{headers:CORS});
 const u=new URL(req.url);
 if(u.pathname==="/api/submit"&&req.method==="POST"){
  let b;try{b=await req.json()}catch{return J({error:"bad json"},400)}
  const ok=/^[KEBY][01][01][ab]$/.test(b.r)&&Number.isInteger(b.w)&&b.w>=-6&&b.w<=6&&Number.isInteger(b.d)&&b.d>=-3&&b.d<=3
   &&[b.k,b.e,b.b,b.y].every(n=>Number.isInteger(n)&&n>=0&&n<=14)&&b.k+b.e+b.b+b.y===14;
  if(!ok)return J({error:"invalid"},400);
  await env.DB.prepare("INSERT INTO results(r,w,d,k,e,b,y,lang) VALUES(?,?,?,?,?,?,?,?)").bind(b.r,b.w,b.d,b.k,b.e,b.b,b.y,b.l==="en"?"en":"tr").run();
  return J({ok:true});
 }
 if(u.pathname==="/api/stats"){
  const q=s=>env.DB.prepare(s);
  const [t,r,...c]=await env.DB.batch([q("SELECT COUNT(*) n FROM results"),q("SELECT r k,COUNT(*) n FROM results GROUP BY r"),...["w","d","k","e","b","y"].map(x=>q(`SELECT ${x} k,COUNT(*) n FROM results GROUP BY ${x}`))]);
  const m=x=>Object.fromEntries(x.results.map(o=>[o.k,o.n]));
  return J({total:t.results[0].n,byResult:m(r),dist:{w:m(c[0]),d:m(c[1]),K:m(c[2]),E:m(c[3]),B:m(c[4]),Y:m(c[5])}});
 }
 return J({error:"not found"},404);
}};
