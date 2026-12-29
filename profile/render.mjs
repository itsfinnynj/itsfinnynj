import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
const read=name=>JSON.parse(readFileSync(`profile/${name}.json`))
const config=read('config'), portrait=read('portrait')
const sample=!existsSync('profile/data/github.json')
const {stats,languages,calendar}=sample?{stats:[120,18,7,12,23],languages:{JavaScript:52,Dart:27,Java:21},calendar:{weeks:[]}}:read('data/github')
const repeat=(count,draw)=>Array.from({length:count},(_,index)=>draw(index)).join('')
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const letters={F:[31,16,16,30,16,16,16],I:[31,4,4,4,4,4,31],N:[17,25,25,21,19,19,17],Y:[17,17,10,4,4,4,4]}
mkdirSync('profile/cards',{recursive:true})
let markdown='',preview=''
for(const theme of ['dark','light']){
  const dark=theme==='dark'
  const [base,border,ink,muted,...reds]=(dark?'140A0B 2E1A1C FBF3EC A98F8B 24100F 5A0D12 9A1218 E1141A FF5A5E':'FBF3EC EAD3CC 1E0B0C 7A5E5A F1E2DD F7C6BF F08A80 E1141A 9A0B10').split(' ').map(hex=>'#'+hex)
  const square=(left,top,size,color,delay=left/1000)=>`<rect class="pop" style="animation-delay:${delay.toFixed(2)}s" x="${left}" y="${top}" width="${size}" height="${size}" rx="${Math.min(3,size/5)}" fill="${color}"/>`
  const text=(left,top,value,size=23,color=ink)=>`<text x="${left}" y="${top}" font-size="${size}" fill="${color}">${escape(value)}</text>`
  const heading=title=>square(38,32,17,reds[3])+text(72,49,title,24)
  preview+=`<section style="background:${dark?'#0d1117':'white'}">`
  function card(id,width,height,body,alt,link='',dynamic=false){
    const percent=width===1280?100:width===630?49:23
    const file=`profile/cards/${id}-${theme}.svg`
    const label=dynamic&&sample?'Sample data':''
    writeFileSync(file,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><title>${escape(alt)}</title><style>text{font-family:ui-monospace,Consolas,monospace;font-weight:550}@media(prefers-reduced-motion:no-preference){.pop{animation:build 12s infinite backwards;transform-box:fill-box;transform-origin:center}@keyframes build{0%,84%,100%{opacity:0;transform:scale(.1)}4%,80%{opacity:1;transform:scale(1)}}}</style><rect x="1" y="1" width="${width-2}" height="${height-2}" rx="20" fill="${base}" stroke="${border}" stroke-width="2"/>${body}${text(width-166,48,label,19,muted)}</svg>`)
    const image=`<img src="${file}" width="${percent}%" alt="${escape(alt+' '+label)}">`
    const wrap=value=>link?`<a href="${escape(link)}">${value}</a>`:value
    if(!dark)markdown+=wrap(`<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${id}-dark.svg">${image}</picture>`)+(percent===100||id==='languages'||['project1','project3','link3'].includes(id)?'\n\n':' ')
    preview+=wrap(image)+' '
  }
  const tones=dark?[reds[0],reds[1],reds[2],reds[3],reds[4],'#ffaaa0','#ffd2bf']:[reds[4],reds[3],'#ef544e',reds[2],'#f5ada4',reds[1],reds[0]]
  card('header',1280,420,repeat(1600,index=>square(34+index%40*9,30+Math.floor(index/40)*9,7,tones[portrait[index]],index%40*.02))+repeat(7,row=>repeat(29,column=>{
    const active=letters[config.name[Math.floor(column/6)]][row] & (16>>(column%6))
    return square(450+column*26,61+row*26,22,active&&column%6!==5?reds[4]:reds[(column*7+row*13)%5===0?1:0],column*.044)
  }))+text(450,304,config.role,32)+text(450,358,`@${config.username}  /  ${config.location}`,25,muted),`Finny Jose, ${config.role}, ${config.location}`)
  card('about',1280,320,heading('git log --graph')+text(960,49,'(HEAD -> main)',23,reds[4])+repeat(4,index=>{
    const [when,message]=config.about[index],top=109+index*56
    return `<g class="pop" style="animation-delay:${index*.3}s">${index?`<path d="M47 ${top-64}v56" stroke="${reds[2]}" stroke-width="4"/>`:''}${square(39,top-16,16,reds[4])}${text(75,top,createHash('sha256').update(message).digest('hex').slice(0,7),21,reds[4])}${text(200,top,message,23)}${text(1090,top,when,21,muted)}</g>`
  }),config.about.map(entry=>entry[1]).join(' '))
  card('stack',1280,218,heading('Tools')+repeat(config.stack.length,index=>{
    const left=102+index*153,tool=config.stack[index]
    return `<g class="pop" style="animation-delay:${index*.15}s" text-anchor="middle">${square(left-32,78,64,reds[1])}${text(left,121,tool.slice(0,2),28,ink)}${text(left,181,tool,20)}</g>`
  }),config.stack.join(', '))
  const labels=['Commits','PRs','Issues','Stars','Repos']
  card('stats',630,370,heading('GitHub activity')+repeat(5,index=>{
    const left=82+index*117,rows=Math.round(10*Math.log1p(stats[index])/Math.log1p(Math.max(1,...stats)))
    return `<g text-anchor="middle">${text(left,278-rows*18,stats[index],23)}${repeat(rows,row=>repeat(4,column=>square(left-35+column*18,286-row*18,15,reds[row===rows-1?4:3],row*.08+index*.1)))}${text(left,339,labels[index],19,muted)}</g>`
  }),labels.map((label,index)=>`${label}: ${stats[index]}`).join(', '),'',true)
  const sorted=Object.entries(languages).sort((first,second)=>second[1]-first[1])
  const sum=entries=>entries.reduce((total,entry)=>total+entry[1],0)
  const groups=sorted.slice(0,5)
  if(sorted.length>5)groups.push(['Other',sum(sorted.slice(5))])
  const colors=[reds[4],reds[3],reds[2],'#d38c57','#729d94','#897d98']
  const blocks=[]
  const legend=groups.map(([name],index)=>{
    const count=Math.round(100*sum(groups.slice(0,index+1))/sum(groups))-blocks.length
    blocks.push(...Array(count).fill(colors[index]))
    return square(320,98+index*39,16,colors[index])+text(350,114+index*39,name,18)+text(553,114+index*39,count+'%',18,muted)
  }).join('')
  card('languages',630,370,heading('Languages by size')+repeat(100,index=>square(38+index%10*25,87+Math.floor(index/10)*25,21,blocks[index]||reds[0],index*.013))+legend,'Language share by bytes in public non-fork repositories','',true)
  const days=calendar.weeks.flatMap(week=>week.contributionDays)
  let run=0,best=0,last=-1
  days.forEach((day,index)=>{
    run=day.contributionCount?run+1:0
    if(run>best){best=run;last=index}
  })
  const range=(end,count)=>count?`${days[end-count+1].date} / ${days[end].date}`:'No active days'
  card('streak',1280,302,heading('Contributions / past year')+repeat(days.length,index=>{
    const day=days[index],column=Math.floor((index+days[0].weekday)/7),highlight=index>last-best&&index<=last
    return square(36+column*16,103+day.weekday*16,13,highlight?reds[4]:reds[Math.min(3,Math.ceil(Math.log2(day.contributionCount+1)))],highlight?1+(index-last+best)/best:column*.015)
  })+text(36,264,days.length?`${days[0].date} to ${days.at(-1).date}`:'Awaiting GitHub data',20,muted)+text(912,101,`${calendar.totalContributions??0} contributions`,23)+text(912,153,`Current: ${run} days`,22)+text(912,182,range(days.length-1,run),18,muted)+text(912,231,`Longest: ${best} days`,22)+text(912,260,range(last,best),18,muted),`Past year: ${calendar.totalContributions??0} contributions, current streak ${run}, longest ${best}`,'',true)
  card('projects',1280,80,heading('Selected projects'),'Selected projects')
  config.projects.forEach(([name,description,language,tags],index)=>card('project'+index,630,193,heading(name)+text(36,102,description,19)+square(37,144,14,reds[4])+text(64,158,`${language}   /   ${tags}`,18,muted),`${name}: ${description}`,`https://github.com/${config.username}/${name}`))
  Object.entries(config.links).forEach(([name,url],index)=>card('link'+index,300,88,heading(name)+text(249,51,'↗',26,reds[4]),name,url))
  card('footer',1280,92,text(36,56,'git push origin main',24)+repeat(28,index=>square(370+index*19,38,15,reds[3],index*.05))+text(953,56,'Everything up-to-date',22,muted),'git push origin main: Everything up-to-date')
  preview+='</section>'
}
writeFileSync('README.md',markdown.trimEnd()+'\n')
writeFileSync('preview.html',`<!doctype html><meta charset="utf-8"><title>Finny Jose | GitHub preview</title><style>section{max-width:860px;margin:auto;padding:24px}img{vertical-align:top;margin-bottom:12px}</style>${preview}`)
