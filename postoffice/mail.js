const Post=(()=>{
 const moods=[
 ['安然','愿有人为你留灯，也有人陪你慢慢走。','今晚，想给你留一把窗边的椅子。坐下来吧，茶还热着。哪怕什么也不说，听一会儿窗外的风，也很好。','rose'],
 ['启程','愿你每次启程，都有迎面而来的好风。','如果还没想好下一站去哪儿，就先走到街角吧。去吃一顿热腾腾的早饭，看看清晨的街道。一段新旅程，也可以这样开始。',''],
 ['遇见','愿你推开的窗，恰好迎来春天。','我喜欢新日历翻开时，纸页轻轻响的那一声。空白的小格子里，会住进哪些陌生的名字，又会多出几条你喜欢的小路呢？','film'],
 ['释怀','愿往事有处安放，明天有光照进来。','有些话，写到这里就可以搁笔了。把这一页轻轻折好，夹进书里。等来年窗前的树又长出新叶，你再决定要不要翻开它。',''],
 ['好眠','愿你一夜好眠，醒来有热腾腾的早饭。','赶在新年钟声响起前，送你一个小小的假期。今晚只管把枕头拍松，挑个好梦。剩下的事，就留给睡饱了的明天吧。','rose'],
 ['向远','愿你行囊轻一点，沿途多几场好天气。','给新一年留一天空白吧。背一只轻巧的包，坐上平时不会坐的那班车。到了喜欢的地方，就下车走走。','film'],
 ['花开','愿你等的花，开在一个寻常的早晨。','我常常想，花开的那一刻大概很安静。也许是个普通的周二，你照例推开窗，忽然就看见枝头多了一抹颜色。','rose'],
 ['新晴','愿雨后的第一束光，落在你的肩上。','雨停之后，街边的小水洼里也能装下一整片天。愿你在往前走的时候，也偶尔低头，看看脚边那片刚洗过的蓝。','']
 ]
 const clean=(s,n)=>typeof s==='string'?Array.from(s.replace(/[\x00-\x1f<>&]/g,' ').replace(/\s+/g,' ').trim()).slice(0,n).join(''):''
 function compose({name,word,story,hope},i){
  const to=clean(name,12),[lot,wish,para,theme]=moods[i]
  if(!to)throw Error('请留下昵称')
  word=clean(word,12);story=clean(story,80);hope=clean(hope,40)
  const letter=[word?'你给这一年选了「'+word+'」这个词。我把它写在信纸上，停了一会儿。':'十二月快走到尽头了。很高兴，能在这一年的最后几天，给你写一封信。',
   story&&'你写下的那句「'+story+'」，我读了两遍。谢谢你，愿意把这一小段日子讲给我听。',para,
   hope?'你写下的心愿「'+hope+'」，我也替你许了一遍。希望来年的某一天，你能笑着说，真的如愿了。':'愿新的一年，有很多个傍晚，你走在回家的路上，心里想着，今天过得真好。'].filter(Boolean).join('\n\n')
  return {to,lot,wish,letter,theme,i,source:'邮局选文'}
 }
 const share=c=>new URL('letter.html#gift='+c.i+'-'+encodeURIComponent(c.to),location.href).href
 function read(){
  try{
   const gift=location.hash.match(/^#gift=([0-7])-(.+)$/)
   if(gift)return compose({name:decodeURIComponent(gift[2])},Number(gift[1]))
   if(/^#mine-[a-f0-9]{24}$/.test(location.hash)){
    const card=JSON.parse(sessionStorage.getItem(location.hash))
    if(card)return card
   }
  }catch{}
  location.replace('./')
  throw Error('请重新领取')
 }
 return {compose,share,read}
})()
