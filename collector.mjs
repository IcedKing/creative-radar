import {DatabaseSync} from 'node:sqlite'
import {collect,sources} from './feeds.mjs'
const regions={au:'Australia',ca:'Canada',fr:'France',nz:'New Zealand',es:'Spain',ae:'United Arab Emirates',uk:'United Kingdom',us:'United States'}
const terms=['Graphic Designer','Creative Designer','Social Media Marketer','Creative Art Director']
export const tasks=terms.flatMap(q=>Object.entries(regions).map(([gl,place])=>({gl,place,q})))
for(let [gl,q] of [['fr','Graphiste'],['es','Diseñador gráfico'],['fr','Directeur artistique'],['es','Director de arte']])tasks.push({gl,place:regions[gl],q})
const minute=60000,day=1440*minute
export function collector(path,env=process.env,now=Date.now,state=null){
const db=new DatabaseSync(path)
db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS batches(id TEXT PRIMARY KEY, at INTEGER, rows TEXT);
CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY,v TEXT);
CREATE TABLE IF NOT EXISTS requests(at INTEGER);`)
const set=(k,v)=>db.prepare('INSERT OR REPLACE INTO meta VALUES(?,?)').run(k,JSON.stringify(v))
const get=k=>JSON.parse(db.prepare('SELECT v FROM meta WHERE k=?').get(k)?.v||'null')
const count=()=>db.prepare('SELECT count(*) n FROM requests WHERE at>?').get(now()-31*day).n
const save=(id,rows)=>db.prepare('INSERT OR REPLACE INTO batches VALUES(?,?,?)').run(id,now(),JSON.stringify(rows))
if(state){
for(const b of state.batches)db.prepare('INSERT INTO batches VALUES(?,?,?)').run(b.id,b.at,b.rows)
for(const m of state.meta)db.prepare('INSERT INTO meta VALUES(?,?)').run(m.k,m.v)
for(const r of state.requests)db.prepare('INSERT INTO requests VALUES(?)').run(r.at)
}
function dump(){
return Object.fromEntries(['batches','meta','requests'].map(t=>[t,db.prepare('SELECT * FROM '+t).all()]))
}
const limit=240
const period=215*minute
const pages=1
let scanning=false,collecting=false
async function employers(){
if(collecting||now()<(get('employerDue')||0))return
collecting=true
try{
let result=await collect((id,rows)=>save('e:'+id,rows))
set('employer',{ok:result.ok,total:result.total,attempt:now(),success:result.ok?now():get('employer')?.success})
set('employerDue',now()+10*minute)
}finally{collecting=false}
}
async function google(){
if(scanning||!env.SERPAPI_KEY||now()<(get('next')||0))return
scanning=true
try{
db.prepare('DELETE FROM requests WHERE at<=?').run(now()-31*day)
if(count()>=limit){set('issue','Request limit reached');return}
const i=get('cursor')||0,{gl,place,q}=tasks[i]
set('next',now()+minute)
const params=new URLSearchParams({engine:'google_jobs',location:place,gl,hl:['fr','es'].includes(gl)?gl:'en',q,api_key:env.SERPAPI_KEY})
const rows=[]
for(let p=0;p<pages;p++){
if(count()>=limit)break
db.prepare('INSERT INTO requests VALUES(?)').run(now())
let response=await fetch('https://serpapi.com/search.json?'+params,{signal:AbortSignal.timeout(30000)})
if(!response.ok)throw Error()
let data=await response.json()
if(!Array.isArray(data.jobs_results)&&!/hasn.t returned any results|no results/i.test(data.error||''))throw Error()
for(let job of data.jobs_results||[]){
const options=(job.apply_options||[]).filter(x=>/^https:\/\//i.test(x.link))
if(!options.length||!job.title||!job.company_name)continue
let link=options[0]
rows.push([job.title,job.company_name,job.location||place,link.link,'Google Jobs',place,link.title||'Application site'])
}
const token=data.serpapi_pagination?.next_page_token
if(!token)break
params.set('next_page_token',token)
}
db.exec('BEGIN IMMEDIATE')
try{
save('g:'+gl+':'+q,rows)
set('cursor',(i+1)%tasks.length)
if(i===tasks.length-1)set('ready',true)
set('success',now());set('issue',null);set('failures',0)
set('next',now()+(get('ready')?period:minute))
db.exec('COMMIT')
}catch(e){db.exec('ROLLBACK');throw e}
}catch{
const n=(get('failures')||0)+1
set('failures',n);set('issue','Search failed. Check the API key, quota and network.')
set('next',now()+Math.min(360,15*2**Math.min(n-1,5))*minute)
if(n%2===0)set('cursor',((get('cursor')||0)+1)%tasks.length)
}finally{scanning=false}
}
function report(){
let items=[],coverage=[]
for(let b of db.prepare('SELECT * FROM batches ORDER BY at DESC').all()){
let google=b.id.startsWith('g:')
if(now()-b.at>(google?Math.max(7*day,period*tasks.length*1.5):day))continue
if(google)coverage.push([b.id.slice(2),b.at])
for(let row of JSON.parse(b.rows)){row[7]=b.at;items.push(row)}
}
return {items,employer:get('employer')||{ok:0,total:sources.length},google:{configured:!!env.SERPAPI_KEY,coverage,total:tasks.length,last:get('success'),issue:get('issue'),used:count(),limit,next:get('next')},time:now()}
}
return {employers,google,report,dump,close:()=>db.close()}
}
