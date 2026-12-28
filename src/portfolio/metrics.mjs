// Runtime of the full recording in seconds, including episodes linked at a timestamp.
const recordings = {
  PGqwcXzYbBA:3771, VEN0PtfYYTc:35, '-FmnykzKKu4':3076,
  ufw1q5aOuwA:1018, LhqX_t2V5bY:1488, BIuaFwuc8PE:2996,
  '36Sj9W23UGLl7kkoL8NeoW':2425.5, '0nsJf2QeTB8P2B020XSVbG':1602.22
}
// Japanese body text including headings, excluding whitespace, captions and end matter.
const essays = {nc569d8b19d42:2664, naf24f6197b20:3091, ecba241aea7f:4712}
export function metrics(body,jp){
 return body.replace(/<a\b[^>]*class="entry"[^>]*>[\s\S]*?<\/a>/g,card=>{
  const url=card.match(/href="([^"]+)"/)?.[1]||''
  const seconds=Object.entries(recordings).find(([id])=>url.includes(id))?.[1]
  const count=Object.entries(essays).find(([id])=>url.includes(id))?.[1]
  let value=''
  if(seconds)value=seconds<60?seconds+(jp?'秒':' sec'):Math.round(seconds/60)+(jp?'分':' min')
  if(count)value=count.toLocaleString('en-US')+(jp?'字':' chars (JP)')
  if(url.includes('peatix.com/event/5288916'))value=jp?'イベント全体150分':'150 min event'
  if(url.includes('hirosaki-moca.jp/events/15745'))value=jp?'全体180分':'180 min event'
  if(!value)return card
  return card.replace(/(<span[^>]*>\s*<span[^>]*>)([^<]+)(<\/span>)/,(_,start,label,end)=>start+label+' / '+value+end)
 })
}
