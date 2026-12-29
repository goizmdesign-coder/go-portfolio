import { deliver } from './delivery.mjs'
import { news } from './news.mjs'
import { encounters } from './encounters.mjs'
import sizes from './sizes.mjs'
const museum='https://www.hirosaki-moca.jp/exhibitions/avant-garde/'
const projects={
 'texture-displaced':'art research',
 'disassembly-and-frames':'art exhibition',
 'disassembly':'art exhibition',
 'encounters':'art exhibition',
 'technofossilarchive':'art exhibition research',
 'architecture-complexity-mapping':'architecture research',
 'revolve':'architecture',
 'africaya-renovation':'architecture'
}
const filterButtons=labels=>labels.map(([k,l])=>`<button type="button" data-key="${k}" aria-pressed="false">${l}</button>`).join('')
function toolbar(text,jp){
 const controls=text?filterButtons([['writing','Writing'],['talks','Talks'],['press','Press'],['notes','Research Notes']]):
 `<div class="go-categories">${filterButtons([['','All'],['art','Art'],['exhibition','Exhibitions'],['architecture','Architecture & Space'],['research','Research']])}</div>`
 return `<div class="go-tools" role="group" aria-label="${jp?'絞り込み':'Filters'}">${controls}<output hidden class="go-status" aria-live="polite"></output></div>`
}
// Keep each section's original links, anchors and nested content together.
function aboutColumns(body){
 const changes=[]
 for(const m of body.matchAll(/<div\b[^>]*\bid="(?:statement|cv|press|contact)"[^>]*>\s*<h1\b[^>]*>[\s\S]*?<\/h1>/g)){
  const start=m.index+m[0].length
  const tags=/<\/?div\b[^>]*>/gi
  tags.lastIndex=start
  let depth=1,tag
  while((tag=tags.exec(body))){
   depth+=tag[0][1]==='/'?-1:1
   if(!depth){changes.push([start,tag.index]);break}
  }
 }
 for(const [start,end] of changes.reverse()){
  body=body.slice(0,start)+'<div class="go-section-copy">'+body.slice(start,end)+'</div>'+body.slice(end)
 }
 return body
}
const statements = {
  "jp": [
    "建築の終わりから、風景をつくる。",
    "建築が増えることで形づくられてきた風景が、これからは建築が減ることでも形づくられていく。",
    "私は、建築をどのように終わらせるかもまた、建築家の仕事であると考えている。",
    "建築としての役割を終えた物質に、もう一度形を与える。建物の姿が忘れられ、そこに暮らした人々の記憶が途絶えた後も、かつて人がいたことを想像させるような形を。",
    "人が暮らすための風景をつくるように、人がいなくなった後の風景をつくることはできないだろうか。"
  ],
  "en": [
    "Where buildings end, landscapes begin.",
    "Just as the addition of buildings has shaped our landscapes, their removal will increasingly shape them too.",
    "I believe that deciding how a building comes to an end is also part of an architect’s work.",
    "I give new form to materials that have ceased to serve their purpose in a building. Long after the building itself has been forgotten and all memory of those who lived there has faded, I want that form to evoke the presence of people who were once there.",
    "Just as we shape landscapes for people to live in, can we shape landscapes for when they are gone?"
  ]
}
function updateStatement(body,jp){
 const [title,...paragraphs]=statements[jp?'jp':'en']
 const content='<h2 class="lead">'+title+'</h2>'+paragraphs.map(p=>'<p>'+p+'</p>').join('')
 return body.replace(/(<div\b[^>]*\bid="statement"[^>]*>\s*<h1\b[^>]*>[\s\S]*?<\/h1>)\s*(?:<p\b[^>]*>[\s\S]*?<\/p>\s*)+(?=<\/div>)/,
   (_,heading)=>heading+content)
}
export function edit(html,path,css,client){
 path=path.replace(/\/+$/,'')||'/'
 const jp=/^\/jp(\/|$)/.test(path), base=jp?'/jp':'', route=path.slice(base.length)||'/'
 const work=base+'/projects/texture-displaced'
 if(!html.includes('site-header')||html.includes('id="go-edition"'))return html
 html=html.replace('</head>',()=>`<style id="go-edition">${css}</style></head>`)
 .replace(/<header\b[^>]*>[\s\S]*?<\/header>/i,h=>h.replace(/<a\b[^>]*class="[^"]*nav-store[^"]*"[^>]*>\s*Store\s*<\/a>/i,a=>a.replace(/href="[^"]*"/,`href="${base}/about#contact"`).replace(/ (target|rel)="[^"]*"/g,'').replace('Store','Contact')))
 .replace(/<footer>\s*<\/footer>/g,'')
 .replace('</body>','<footer class="go-store"><a href="https://goizm.base.shop/" target="_blank" rel="noopener noreferrer">Store</a></footer></body>')
 const main=(fn)=>{html=html.replace(/(<main\b[^>]*>)([\s\S]*?)(<\/main>)/i,(_,start,body,end)=>start+fn(body)+end)}
 if(route==='/projects/texture-displaced'){
  html=html.replace(/<header\b[^>]*>[\s\S]*?<\/header>/i,h=>h.replace(/<a\b[^>]*class="nav-(jp|en|texts)\b[^"]*"[^>]*>/gi,(a,key)=>a.replace(/href="[^"]*"/, 'href="'+(key==='texts'?base+'/text':(key==='jp'?'/jp':'')+route)+'"')))
 }
 if(route==='/'){
  main(body=>`<section class="go-on" aria-label="On View"><b>On View</b><a href="${museum}" target="_blank" rel="noopener noreferrer">${jp?'大正⇄令和アヴァンギャルド展':'Taisho ⇄ Reiwa Avant-garde'} &#8599;&#65038;</a><span>${jp?'弘前れんが倉庫美術館':'Hirosaki Museum of Contemporary Art'}</span><time>2026.12.04 – 2027.05.16</time></section><script>if(Date.now()>=Date.parse('2027-05-17T00:00:00+09:00'))document.querySelector('.go-on').hidden=true</script>`+body)
 }
 if(route==='/projects'||route==='/text'){
  const text=route==='/text'
  main(body=>{
   if(!text)body=`<a class="project-row" href="${work}"><div>Texture Displaced</div><div>${jp?'彫刻':'Sculpture'}</div><div>${jp?'青森県藤崎町':'Fujisaki, Aomori'}</div><div>2025–2026</div></a>`+body
   return toolbar(text,jp)+body.replace(/<a\b[^>]*class="(?:project-row|entry)"[^>]*>[\s\S]*?<\/a>/gi,a=>{
    let tags
    if(text){
     tags=/トーク|ポッドキャスト|>\s*(TALK|PODCAST)S?\s*</i.test(a)?'talks':
      /エッセイ|漫画|>\s*(ESSAY|COMIC)\s*</i.test(a)?'writing':
      /creators\.j-mediaarts\.bunka\.go\.jp|中間面談|初回面談|最終面談|クリエイター座談会/i.test(a)?'notes':'press'
    }else{
     const slug=a.match(/projects\/([^"?#/]+)/)?.[1]
     tags=projects[slug]||''
    }
    return a.replace('<a ',`<a data-tags="${tags}" `)
   })
  })
  html=html.replace('</body>',()=>`<script>${client}</script></body>`)
 }
 if(route==='/about')main(b=>b.replace(/(<h2[^>]*>\s*v\s*)Texture Displaced/i,`$1<a href="${work}">Texture Displaced</a>`))
 if(route.startsWith('/projects/'))main(body=>{
  body=body.replace(/(<p\b[^>]*>\s*)(Members\s*\/\s*Credits|Exhibition|Support|Photo Credits|Photos?|Credits)(\s*<\/p>)/gi,'$1<strong>$2</strong>$3')
  if(route==='/projects/revolve'&&!body.includes('Photo Credits')){
   body=body.replace(/(<\/p>\s*)(?=<img\b)/i,'$1<p lang="en"><strong>Photo Credits</strong></p> <p lang="en">ReiSato / TaishiTani</p> ')
  }
  if(!body.includes('<strong>Photo Credits</strong>')){
   body=body.replace(/<p\b[^>]*>\s*(?:Exhibition )?Photo(?:graphy)?(?:\s*:\s*| by )[^<]+<\/p>/i,
    credit=>'<p lang="en"><strong>Photo Credits</strong></p>'+credit)
  }
  if(route==='/projects/encounters')body=encounters(body,jp)
  if(['/projects/disassembly','/projects/disassembly-and-frames','/projects/encounters'].includes(route))
   body=body.replace(/(<img\b[^>]*>)/,`<a class="go-related" href="${work}">Texture Displaced →</a>$1`)
  const photos=[...body.matchAll(/<img\b[^>]*>/gi)]
  if(photos.length>5){
   const figures=body.includes('<figure>')
   const from=figures?body.lastIndexOf('<figure>',photos[5].index):photos[5].index
   const to=figures?body.indexOf('</figure>',photos.at(-1).index)+9:photos.at(-1).index+photos.at(-1)[0].length
   const video=body.slice(from,to).match(/<div class="video-wrapper"[^>]*>[\s\S]*?<\/div>/)?.[0]||''
   const rest=body.slice(from,to).replace(video,'').replace(/<img\b[^>]*>/gi,i=>i.includes('loading=')?i:i.replace('<img','<img loading="lazy"'))
   body=body.slice(0,from)+`<details class="go-more"><summary><span class="more">View all photographs</span><span class="less">Show fewer photographs</span></summary>${rest}</details>`+video+body.slice(to)
  }
  return body
 })
 if(route.startsWith('/projects/')||route==='/about'){
  main(body=>body.replace(/<img\b[^>]*>/gi,img=>{
   const key=img.match(/src="[^"]*\/([^/"]+)"/)?.[1]
   const size=sizes[key]
   if(!size||/ (width|height|style)=/.test(img))return img
   return img.replace('<img',`<img style="aspect-ratio:auto ${size[0]}/${size[1]}"`)
  }))
 }
 // Preserve the Press Kit's 2:3 cover crop instead of the source image ratio.
 if(route==='/about')main(body=>body.replace(/<div\b[^>]*class="photos"[^>]*>[\s\S]*?<\/div>/g,
  grid=>grid.replace(/ style="aspect-ratio:auto \d+\/\d+"/g,'')))
 if(route==='/about')main(body=>body.replace(
  /(<h1\b[\s\S]*?<\/nav>)\s*(<figure\b[^>]*class="portrait-figure"[^>]*>[\s\S]*?<\/figure>)/,
  '<div class="go-profile"><div class="go-intro">$1</div>$2</div>'))
 if(route==='/about')main(body=>body.replace(
  /(<div\b[^>]*id="works"[^>]*>\s*<h1\b[\s\S]*?<\/h1>\s*<figure\b[\s\S]*?<\/figure>)([\s\S]*?)(?=<\/div>)/,
  '$1<div class="go-work-copy">$2</div>'))
 main(body=>news(body,route,jp))
 if(route==='/about')main(body=>aboutColumns(updateStatement(body,jp)))
 return deliver(html,path,jp,route)
}
