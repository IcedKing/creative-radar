import {existsSync,readFileSync,mkdirSync,writeFileSync,copyFileSync} from 'node:fs'
import {collector} from './collector.mjs'
const file='state/jobs.json'
const prior=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):null
const service=collector(':memory:',process.env,Date.now,prior)
await Promise.all([service.employers(),service.google()])
const output=service.report()
const data=JSON.stringify(service.dump(),null,1)
const report=JSON.stringify(output)
service.close()
const key=process.env.SERPAPI_KEY
if(key&&[key,encodeURIComponent(key)].some(value=>data.includes(value)||report.includes(value)))throw Error('Refusing to publish a secret')
mkdirSync('state',{recursive:true})
mkdirSync('public',{recursive:true})
writeFileSync(file,data)
writeFileSync('public/jobs.json',report)
copyFileSync('index.html','public/index.html')
console.log('Successful employer endpoints:',output.employer.ok,'/',output.employer.total)
console.log('Google Jobs:',output.google.configured?output.google.coverage.length+' completed searches':'secret missing')
if(output.google.issue)console.warn(output.google.issue)
