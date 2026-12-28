(()=>{
 const bar=document.querySelector('.go-tools')
 if(!bar)return
 const items=[...document.querySelectorAll('.project-row,.entries .entry')]
 const buttons=[...bar.querySelectorAll('[data-key]')]
 const status=bar.querySelector('output')
 const projects=!!bar.querySelector('.go-categories')
 let selected=''
 function update(){
  let total=0
  for(const item of items){
   item.hidden=!!selected&&!item.dataset.tags.split(' ').includes(selected)
   if(!item.hidden)total++
  }
  for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.key===selected))
  status.hidden=!selected
  status.textContent=selected?total+' / '+items.length:''
 }
 for(const button of buttons)button.onclick=()=>{
  const key=button.dataset.key
  selected=!projects&&selected===key?'':key
  update()
 }
 update()
})()
