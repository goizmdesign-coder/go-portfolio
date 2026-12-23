(()=>{
 const bar=document.querySelector('.go-tools')
 if(!bar)return
 const jp=document.documentElement.lang.startsWith('ja')
 const items=[...document.querySelectorAll('.project-row,.entries .entry')]
 const buttons=[...bar.querySelectorAll('[data-key]')]
 const input=bar.querySelector('input')
 const status=bar.querySelector('output')
 const clean=s=>s.normalize('NFKC').toLowerCase().replace(/[–—]/g,'-')
 const words=items.map(a=>clean(a.textContent+' '+a.dataset.words+' '+a.getAttribute('href')))
 let selected=''
 function update(){
  const tokens=clean(input?.value||'').trim().split(/\s+/)
  let total=0
  items.forEach((a,i)=>{
   a.hidden=!!((selected&&!a.dataset.tags.split(' ').includes(selected))||!tokens.every(t=>words[i].includes(t)))
   if(!a.hidden)total++
  })
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===selected)))
  status.hidden=!selected&&!input?.value
  status.textContent=total?total+' / '+items.length:(jp?'該当するプロジェクトがありません。':'No projects found.')
 }
 buttons.forEach(b=>b.onclick=()=>{selected=selected===b.dataset.key?'':b.dataset.key;update()})
 bar.querySelectorAll('[aria-controls]').forEach(b=>{
  const panel=document.getElementById(b.getAttribute('aria-controls'))
  b.onclick=()=>{
   panel.hidden=!panel.hidden
   b.setAttribute('aria-expanded',String(!panel.hidden))
   if(panel===input){if(panel.hidden){input.value='';update()}else input.focus()}
   else if(panel.hidden){selected='';update()}
  }
 })
 if(input){input.oninput=update;input.onkeydown=e=>{if(e.key==='Escape'){bar.querySelector('.go-search').click();bar.querySelector('.go-search').focus()}}}
 update()
})()
