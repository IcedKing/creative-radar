const boards={ogilvymena:"Ogilvy MENA",ogilvy:"Ogilvy",wppmedia:"WPP Media",landor:"Landor",nascompany:"Nas Company",tamara:"Tamara",binance:"Binance",addepar1:"Addepar",deliveroo:"Deliveroo",monks:"Monks",vml:"VML",sonymusicentertainment:"Sony Music",careem:"Careem",hugeinc:"Huge",rga:"R/GA",dept:"DEPT",thetradedesk:"The Trade Desk",doordashusa:"DoorDash",duolingo:"Duolingo",figma:"Figma",boosta:"Boosta",oliver:"OLIVER",webflow:"Webflow",reddit:"Reddit",spotify:"Spotify",appen:"Appen",roblox:"Roblox",canva:"Canva",interbrand:"Interbrand",thefarmersdog:"The Farmer’s Dog"}
Object.assign(boards,{"alliedmaker":"Allied Maker","morganmorganjobsapplynow":"Morgan & Morgan, P.A.","jackmortonworldwide":"Jack Morton Worldwide","addepar1":"Addepar","evolvevacationrental":"Evolve","hillhousehome":"Hill House Home","mercury":"Mercury","apparatus":"APPARATUS","zetaglobal":"Zeta Global","moversshakers":"Movers+Shakers","thenewyorktimes":"The New York Times","prophet":"Prophet","forter":"Forter","saylor":"Saylor Agency","whalarinc":"Whalar Group","robinhood":"Robinhood","amorepacificusinc":"AMOREPACIFIC US, INC","theweathercompany":"The Weather Company"})
const sources=Object.entries(boards).map(([k,c])=>['https://boards-api.greenhouse.io/v1/boards/'+k+'/jobs',c])
for(let [k,q] of [['AccorHotel','graphic designer'],['AccorHotel','social media'],['Klick1','art director'],['Exinity','art director'],['PublicisGroupe','designer'],['PublicisGroupe','art director'],['Rrdonnelley','art director'],['Equinox','art director'],['TheNielsenCompany','art director']]) sources.push(['https://api.smartrecruiters.com/v1/companies/'+k+'/postings?limit=100&q='+encodeURIComponent(q),k,true])


for(let c of ['canva','wealthsimple','spotify','binance','kraken','theathletic','vinted','zoox','matchgroup','later','ketchapp'])sources.push(['https://api.lever.co/v0/postings/'+c+'?mode=json',c,false,'Lever'])
for(let c of ['notion','deel','ramp','linear','replit','vanta','anthropic','perplexity','openai','cursor','elevenlabs','zapier','shopify','figma','airwallex','safetywing'])sources.push(['https://api.ashbyhq.com/posting-api/job-board/'+c,c,false,'Ashby'])
async function collect(onBatch){
let ok=0
await Promise.allSettled(sources.map(async ([url,c,smart,type])=>{
let items=[];let r=await fetch(url,{referrerPolicy:"no-referrer",credentials:"omit",signal:AbortSignal.timeout(14000)})
if(!r.ok)return
let data=await r.json(),list=type==="Lever"?data:smart?data.content:data.jobs
if(!Array.isArray(list))return
for(let j of list){
if(j.isListed===false)continue;let t=j.title||j.name||j.text||'',l=j.location||{}
if(!/graphic[s ]*design|creative design|social (media|marketing)|art director|creative director|graphiste|directeur artistique|director de arte|diseñador gráfico|diseñadora gráfica|director de arte|directrice artistique|redes sociales|designer.{0,10}graphic/i.test(t))continue
let u=type?j.applyUrl||j.jobUrl||j.hostedUrl:smart?'https://jobs.smartrecruiters.com/'+c+'/'+j.id:j.absolute_url
if(!/^https:\/\//i.test(u))continue
let region=l.country||''
try{region=new Intl.DisplayNames(['en'],{type:'region'}).of(region.toUpperCase())}catch{}
items.push([t,j.company?.name||j.company_name||c,smart?[l.city,region].filter(Boolean).join(', '):(type==='Lever'?j.categories?.location:type==='Ashby'?j.location:l.name)||'Location unspecified',u,type||(smart?'SmartRecruiters':'Greenhouse')])
}
onBatch(url,items);ok++
}))
return {ok,total:sources.length,time:Date.now()}
}

export {collect,sources}