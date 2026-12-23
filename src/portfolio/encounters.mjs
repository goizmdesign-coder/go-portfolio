const ja = [
  '青森県立美術館での個展「解体と記憶」から約3ヶ月後、文化庁メディア芸術クリエイター育成支援事業の成果発表展にて、《Texture Displaced》を東京で展示することになった。',
  '特定の土地やそこに暮らす人々との関係から生まれた作品を、その文脈から切り離して東京で展示することには、どのような意味があるのだろうか。',
  'もともとこの作品を制作するにあたり、小屋についての記憶を語る人がいなくなったとき、この彫刻はどのような存在感を放つのかを考えていた。誰が、何のために建て、どのように使っていたのか。そうした具体的な記憶が失われた後も、かつてそこに人の営みがあったという、ある種の匿名的な記憶を残すことはできないだろうか。',
  '小屋が建っていた土地から遠く離れ、その周囲の風景も、家族との関係も見えなくなった東京での展示は、図らずも、造形そのものの力を試す機会となった。',
  '私はこの作品の先に、使われなくなった建築が廃墟となって立ち並ぶ風景に代わり、それぞれの建築が異なる造形へと再構成され、彫刻となって点在する未来の風景を構想している。',
  '各地を移動しながら展示されるこの彫刻は、そうした未来の風景の一端を伝え歩く、私の分身のような存在でもある。',
  '青森県立美術館での展示では空洞のままにしていた彫刻の内部に、今回は外形と同じ形をした小さなランプシェードを設置した。建築がその用途を失い、人が立ち入ることのできなくなった内部空間は、いったい誰のものなのだろうか。',
  '彫刻の内側で静かにゆらめく光を通して、かつてそこにあった「家族」や「家」という存在、そして都市化の過程で失われていったコミュニティについて考えた。'
]
const en = [
  'About three months after my solo exhibition <em>Disassembly and Memory</em> at the Aomori Museum of Art, I exhibited <em>Texture Displaced</em> in Tokyo as part of the final exhibition of the Agency for Cultural Affairs’ Media Arts Creator Development Support Program.',
  'What does it mean to take a work that grew out of my relationship with a particular place and the people who live there, lift it out of that context, and show it in Tokyo?',
  'As I made the sculpture, I kept wondering what kind of presence it would have once no one was left to tell stories about the shed. Who built it, what was it built for, and how was it used? Even after those details have been forgotten, could the sculpture preserve a kind of anonymous memory, a sense that people once went about their lives here?',
  'In Tokyo, far from the site of the shed, neither the surrounding landscape nor the shed’s ties to my family were visible. The exhibition became an unexpected opportunity to see how much the sculptural form could convey on its own.',
  'Beyond this work, I imagine a future in which disused buildings, each reassembled into a different form, dot the landscape as sculptures. What might otherwise have become rows of ruins would take on a new shape.',
  'As the sculpture travels from one exhibition to the next, it becomes a kind of double of mine, carrying a glimpse of that future landscape wherever it goes.',
  'At the Aomori Museum of Art, I had left the sculpture hollow. In Tokyo, I placed a small lampshade inside it, identical in shape to the sculpture itself. Once a building has lost its purpose and people can no longer enter it, who does the space inside belong to?',
  'Watching the light flicker gently inside the sculpture, I thought about the family and the home that had once been there, and about the communities that have disappeared in the course of urbanization.'
]
export function encounters(body, jp) {
  const start = body.match(/<img\b[^>]*>/i)
  const end = body.search(/<p\b[^>]*>\s*<strong>Photo Credits<\/strong>/i)
  if (!start || end <= start.index) throw Error('ENCOUNTERS: check introduction and credit boundaries')
  const paragraphs = (jp ? ja : en).map(t => '<p>'+t+'</p>').join(' ')
  return body.slice(0,start.index+start[0].length)+' '+paragraphs+' '+body.slice(end)
}
