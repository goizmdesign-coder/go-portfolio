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
 const controls=text?filterButtons([['writing','Writing'],['talks','Talks'],['press','Press']]):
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
function revolve(body,jp){
 const archive='https://denonken.com/archives/revolve/'
 const link=label=>`<a href="${archive}" target="_blank" rel="noopener noreferrer">${label} ↗︎</a>`
 const paragraphs=jp?[
  `「R/EVOLVE」は、武蔵野美術大学電子音楽研究会（電音研）による${link('第2回研究発表会')}である。`,
  '電音研では、音楽、映像、空間設計の三つの視点から、クラブでの体験を探ってきた。私たちがこれまでの発表で試みてきたのは、ステージを会場の中央に置き、観客が演者を取り囲み、どの方向からでも演奏を見られるようにすることだった。',
  '「R/EVOLVE」では、演者を囲む観客を、さらに映像と音で囲んだ。会場に沿って弧を描くスクリーンは、全長約21m、アスペクト比は7:1。中央のステージに目を向けると、演者の向こうにいる観客の姿も、その背後を流れる映像とともに視界に入る。',
  '泉田は空間設計の大部分を手がけ、施工をリードした。DJやVJを含む電音研の多くのメンバーとともに、ステージと曲面スクリーンを組み上げた。'
 ]:[
  `R/EVOLVE was the ${link('second research showcase')} of the Electronic Music Research Society (EMS) at Musashino Art University. We held it in the basement of Building 9.`,
  'At EMS, we explored the experience of being in a club through music, moving images and spatial design. In earlier events, we had moved the stage to the centre of the room so that the audience could gather around the performers on all sides.',
  'For R/EVOLVE, we surrounded the audience in turn with sound and moving images. A curved screen stretched some 21 metres around the room, with an aspect ratio of 7:1. Looking towards the stage, you could see other people in the audience beyond the performers, set against the images moving across the screen.',
  'Go Izumita was responsible for most of the spatial design and led the construction. He built the stage and curved screen together with many other EMS members, including DJs and VJs.'
 ]
 const date=jp?'2023.10.27 – 10.29｜武蔵野美術大学 9号館地下1階':'27–29 October 2023 | Musashino Art University, Building 9, B1'
 const credits='<p lang="en"><strong>Photo Credits</strong></p><p lang="en">Rei Sato / Taishi Tani</p>'
 const photos=[...body.matchAll(/<img\b[^>]*>/gi)]
 const first=photos[0],next=photos[1],start=body.indexOf('</h1>')+5
 if(!first||!next||start<5)throw Error('R/EVOLVE: check source markup')
 return body.slice(0,start)+'<p>'+date+'</p>'+first[0]+paragraphs.map(p=>'<p>'+p+'</p>').join('')+credits+body.slice(next.index)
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
  if(route==='/projects/revolve')body=revolve(body,jp)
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
 const result=projectLocations(deliver(html,path,jp,route),route,jp)
 if(route==='/text')return result.replaceAll('data-tags="notes"','data-tags="press"')
 return route.startsWith('/projects/')?galleryLayout(result):result
}

// Group only adjacent photographs, leaving the lead image, captions and disclosure in place.
function galleryLayout(html){
 return html.replace(/(<main\b[^>]*)(>)([\s\S]*?)<\/main>/i,(_,start,gt,body)=>{
  const shots=[...body.matchAll(/<figure\b[^>]*>[\s\S]*?<\/figure>|<img\b[^>]*>/gi)].filter(m=>/<img\b/i.test(m[0]))
  const grouped=[]
  for(const shot of shots.slice(1)){
   const last=grouped.at(-1)?.at(-1)
   if(!last||body.slice(last.index+last[0].length,shot.index).trim())grouped.push([])
   grouped.at(-1).push(shot)
  }
  for(const run of grouped.reverse()){
   const ratios=run.map(([tag])=>{
    const pair=tag.match(/aspect-ratio:\s*(?:auto\s*)?([\d.]+)\s*\/\s*([\d.]+)/i)
    return pair?Number(pair[1])/Number(pair[2]):1.5
   })
   const n=run.length,cost=Array(n+1).fill(Infinity),take=[]
   cost[n]=0
   // Prefer similar row heights, keeping the original order and avoiding lone images.
   for(let i=n-1;i>=0;i--){
    for(const count of [2,3]){
     if(i+count>n)continue
     const sum=ratios.slice(i,i+count).reduce((a,b)=>a+b,0)
     const score=cost[i+count]+Math.log(sum/2.85)**2+(count===3?0.025:0)
     if(score<cost[i]){cost[i]=score;take[i]=count}
    }
   }
   let rows=''
   for(let i=0;i<n;){
    const len=take[i]||1
    const cols=ratios.slice(i,i+len).map(r=>'minmax(0,'+r+'fr)').join(' ')
    rows+='<div class="photo-pair" style="grid-template-columns:'+cols+'">'+run.slice(i,i+len).map(m=>m[0]).join(' ')+'</div>'
    i+=len
   }
   body=body.slice(0,run[0].index)+rows+body.slice(run.at(-1).index+run.at(-1)[0].length)
  }
  return start+' data-project-gallery'+gt+body+'</main>'
 })
}

function projectLocations(html,route,jp){
 const sites={
  'africaya-renovation':jp?'東京都荒川区町屋':'Machiya, Tokyo',
  'architecture-complexity-mapping':jp?'東京都千代田区丸の内':'Marunouchi, Tokyo'
 }
 const uni=jp?'武蔵野美術大学':'Musashino Art University'
 if(route==='/projects')return html.replace(/<a\b[^>]*class="project-row"[^>]*>[\s\S]*?<\/a>/g,row=>{
  const key=row.match(/href="(?:\/jp)?\/projects\/([^"/]+)"/)?.[1]
  return sites[key]?row.replace('<div>'+uni+'</div>','<div>'+sites[key]+'</div>'):row
 })
 const key=route.split('/').pop()
 if(!sites[key]||route!=='/projects/'+key)return html
 const shop=key==='africaya-renovation'
 const prefix=(shop?'2022':'2024')+(jp?'｜':' | ')
 html=html.replace(prefix+uni,prefix+sites[key])
 if(shop)return html
  .replace(/武蔵野美術大学\s*造形学部建築学科、\s*2022年設計課題\s*\/\s*出題：鈴木明ゼミ\s*\/\s*指導：Gross Studio/,'設計テーマ：鈴木明ゼミ / 指導：Gross Studio')
  .replace(/Academic project from the\s+Department of Architecture at\s+Musashino Art University, 2022\.\s+Assignment: Akira Suzuki Seminar\.\s+Supervision: Gross Studio\./,'Design brief: Akira Suzuki Seminar / Supervision: Gross Studio')
 const intro='東京・丸の内を対象とした、高層建築の設計提案およびリサーチプロジェクト。'
 return html.replace('武蔵野美術大学建築学科での卒業設計として制作した、高層ビルの提案および研究プロジェクト。',intro)
  .replaceAll('武蔵野美術大学建築学科での卒業設計。',intro)
  .replace(/A proposal and research\s+project for high-rise\s+buildings\./,'A design proposal and research project exploring high-rise architecture in Marunouchi, Tokyo.')
  .replace(/<p>\s*Graduation design project\s+from the Department of\s+Architecture at Musashino\s+Art University\.\s*<\/p>/,'')
}
