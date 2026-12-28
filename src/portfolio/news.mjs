import {metrics} from './metrics.mjs'
export function news(body,route,jp){
 const l=(a,b)=>jp?a:b
 const museum=l('弘前れんが倉庫美術館','Hirosaki Museum of Contemporary Art')
 const items=[
 ['talks','2027.05.01','https://www.hirosaki-moca.jp/events/15745/',l('泉田剛 トーク＋街歩きワークショップ','Go Izumita — Artist Talk and Walking Workshop'),museum+' / 13:30–16:30 JST','fujisaki-1'],
 ['press','2026.12.27','https://numero.jp/20261227-avant-garde/',l('大正⇄令和アヴァンギャルド展 — 《Texture Displaced》','Taisho ⇄ Reiwa Avant-garde — Texture Displaced'),'Numéro TOKYO','fujisaki-30'],
 ['talks','2026.12.25','https://www.youtube.com/watch?v=PGqwcXzYbBA','Lounge Talk — Technofossil × Capillary Drift','alter. Tokyo, 2026 / YouTube',null],
 ['talks','2026.12.25','https://www.youtube.com/shorts/VEN0PtfYYTc',l('大正⇄令和アヴァンギャルド展 — 泉田剛 コメント','Taisho ⇄ Reiwa Avant-garde — Go Izumita on his work'),museum+' / YouTube Shorts',null],
 ['press','2026.12.25','https://shotenkenchiku.com/products/detail.php?product_id=524',l('東京デザイン＆アートイベント2026 — Technofossil Archive','Tokyo Design &amp; Art Events 2026 — Technofossil Archive'),l('商店建築 2027年1月号','SHOTENKENCHIKU, January 2027'),'/texts/shoten-202701.webp'],
 ['talks','2026.12.24','https://www.youtube.com/watch?v=-FmnykzKKu4',l('アーティスト・リレートーク — 泉田剛、おおだいらまこ','Artist Relay Talk — Go Izumita and Mako Oodaira'),museum+' / YouTube',null],
 ['talks','2026.12.14','https://peatix.com/event/5288916',l('解体の建築学 — 人口減少世紀の建築を考える','The Architecture of Dismantling — Architecture in a Century of Population Decline'),'DIAGONAL RUN TOKYO','/texts/diagonal-5288916.png'],
 ['press','2026.12.10','https://newsdig.tbs.co.jp/articles/-/3147413?display=1',l('大正⇄令和アヴァンギャルド展 — 泉田剛 インタビュー','Taisho ⇄ Reiwa Avant-garde — Interview with Go Izumita'),l('青森テレビ','ATV Aomori Television')+' / TBS NEWS DIG','fujisaki-2'],
 ['press','2026.12.05','https://mutsushimpo.com/news/6oaepnhx/',l('「前衛」キーワードに大正と令和の作家展','The Avant-garde Connects Artists of the Taisho and Reiwa Eras'),l('陸奥新報','Mutsu Shimpo'),'fujisaki-15']
 ]
 const link=(i,label)=>'<a target="_blank" rel="noopener noreferrer" href="'+items[i][2]+'">'+label+' ↗︎</a>'
 if(route==='/text'){
 const youtube=id=>'https://i.ytimg.com/vi/'+id+'/maxresdefault.jpg'
 const fit='style="width:100%;aspect-ratio:3/2;object-fit:contain"'
 body=body.replace(/<a\b[^>]*href="https:\/\/www\.youtube\.com\/(?:watch\?v=|shorts\/)([\w-]{11})[^"]*"[^>]*>[\s\S]*?<\/a>/gi,
  (card,id)=>card.replace(/<img\b([^>]*?)src="[^"]*"/,(_,attrs)=>`<img${attrs}src="${youtube(id)}" ${fit}`))
 return metrics(body.replace(/<div class="entries"([^>]*)>/, (start,scope)=>start+items.map(([tag,date,url,title,source,image],i)=>{
 const src=image===null?youtube(url.slice(-11)):image.startsWith('/')?image:'/images/'+image+'.jpg'
 const label=i===0?l('開催予定','Upcoming'):tag==='talks'?l('トーク','TALK'):l('掲載','PRESS')
 return `<a data-tags="${tag}" class="entry" href="${url}" target="_blank" rel="noopener noreferrer"${scope}><img src="${src}" ${src.includes('shoten-')?'style="width:100%;aspect-ratio:3/2;object-fit:cover;object-position:50% 49%"':src.startsWith("/images/")?"":fit} alt="" loading="lazy"${scope}><span${scope}><span${scope}>${label}</span><strong${scope}>${title}</strong><span${scope}>${source} / ${date}</span></span></a>`
 }).join('')+`<script>if(Date.now()>=Date.parse('2027-05-01T16:30:00+09:00'))document.querySelector('.entries .entry span span').firstChild.nodeValue=document.querySelector('.entries .entry span span').textContent.replace(/開催予定|Upcoming/,'${l('トーク','TALK')}')</script>`),jp)
 }
 if(route==='/about')return body.replace(/Go_Izumita_CV_(JP|EN)\.pdf"/g,(s,lang,offset)=>body.slice(offset-7,offset)==='/about/'?'Go_Izumita_CV_'+lang+'_v13.pdf"':s).replace(/<h2([^>]*)>v Selected Press<\/h2>/,(head,scope)=>head+[1,4].map(i=>`<div class="row"${scope}><time${scope}>2026</time><div${scope}>${link(i,items[i][4]+' — '+(i===1?'Texture Displaced':'Technofossil Archive'))}</div></div>`).join(''))
 if(route==='/projects/texture-displaced')return body.replace(/<h2[^>]*>Photographs<\/h2>/,h=>'<h2>Video</h2>'+[5,3].map(i=>'<p>'+link(i,items[i][3])+'<br>'+items[i][4]+'</p>').join('')+h)
 if(route==='/projects/technofossilarchive')return body.replace(/<p[^>]*>\s*<strong>Photo Credits/,m=>'<p><strong>Video</strong></p><p>'+link(2,items[2][3])+'<br>'+items[2][4]+'</p>'+m)
 return body
}
