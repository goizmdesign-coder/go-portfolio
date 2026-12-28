import images from './media16.mjs'
const host='https://www.goizumita.com'
const frame=src=>images[src]?.at(-1)?.[1]||src
function metadata(head,path,route,jp){
 const en=host+route, ja=host+'/jp'+(route==='/'?'':route)
 const url=host+path
 const title=head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1].trim().replace(/\s+/g,' ').replace(/"/g,'&quot;')
 const description=head.match(/<meta name="description" content="([^"]*)"/i)?.[1]||title
 const slug=route.startsWith('/projects/')?route.slice(10):'portfolio'
 const photo=host+'/gi16/og-'+slug+'.jpg'
 const values={'og:title':title,'og:description':description,'og:type':'website','og:url':url,
 'og:locale':jp?'ja_JP':'en_US','og:locale:alternate':jp?'en_US':'ja_JP',
 'og:image':photo,'og:image:width':'1200','og:image:height':'630','og:image:type':'image/jpeg','og:image:alt':title,
 'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':description,'twitter:image':photo,'twitter:image:alt':title}
 const social=Object.entries(values).map(([key,value])=>`<meta ${key.startsWith('og:')?'property':'name'}="${key}" content="${value}">`).join('')
 return head.replace(/<link\b(?=[^>]*(?:rel="canonical"|hreflang=))[^>]*>|<meta\b(?=[^>]*(?:property|name)="(?:og|twitter):)[^>]*>/gi,'')
 +`<link rel="canonical" href="${url}"><link rel="alternate" hreflang="ja" href="${ja}"><link rel="alternate" hreflang="en" href="${en}"><link rel="alternate" hreflang="x-default" href="${en}">`+social
}
export function deliver(html,path,jp,route){
 const archive=route==='/text', home=route==='/'
 let count=0
 html=html.replace(/<head\b[^>]*>[\s\S]*?(?=<\/head>)/i,h=>metadata(h,path,route,jp))
 // The existing home player changes img.src directly. Keep posters and its frame list in sync.
 if(home)html=html.replace(/data-frames="[^"]*"/g,list=>list.replace(/\/images\/[\w.\-]+/g,frame))
 return html.replace(/<main\b[^>]*>[\s\S]*?<\/main>/i,main=>main.replace(/<img\b[^>]*>/gi,tag=>{
  const src=tag.match(/\bsrc="([^"]+)"/)?.[1]
  if(!src)return tag
  const index=count++, set=images[src]
  let extra=' decoding="async"'+(index===0?' loading="eager" fetchpriority="high"':' loading="lazy"')
  tag=tag.replace(/ (loading|fetchpriority|decoding)="[^"]*"/gi,'')
  if(archive){
   tag=tag.replace(/ style="[^"]*"/g,'')
   const whole=src.includes('ytimg.com')||src.includes('diagonal-')||/\/texts\/(?:2|10|11|13|15)\.webp$/.test(src)
   extra+=` data-frame="${whole?'contain':'cover'}"`
   if(src.includes('shoten-'))extra+=' style="object-position:50% 49%"'
  }
  if(route==='/about'&&index===0&&src==='/images/portrait.png')return tag.replace('<img','<img'+extra)
  if(set){
   const size=archive?'(max-width:767px) 50vw, 350px':route==='/about'?(index>=2?'(max-width:660px) 47vw, 200px':'(max-width:810px) 96vw, 760px'):'(max-width:850px) 100vw, 800px'
   // Home slides are cropped vertically. Use the largest variant even for narrow cards.
   const variants=archive||home?[]:set.filter(([w],i)=>i===set.length-1||w>=800)
   if(variants.length>1)extra+=` srcset="${variants.map(([w,u])=>u+' '+w+'w').join(', ')}" sizes="${size}"`
   tag=tag.replace('src="'+src+'"','src="'+frame(src)+'"')
  }
  return tag.replace('<img','<img'+extra)
 }))
}
