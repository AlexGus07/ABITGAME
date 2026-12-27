module.exports=(put,kit)=>{
 put('T:{InstancedMesh:Un,Group:ce','T:{BufferGeometry:Ie,Float32BufferAttribute:le,InstancedMesh:Un,Group:ce')
 // Keep joint transforms and instancing keys, substitute a chamfered unit profile.
 put('const cube=new T.BoxGeometry(),ball=',`const vertices52=${JSON.stringify(kit.coat)}
 const cube=new T.BufferGeometry()
 cube.setAttribute('position',new T.Float32BufferAttribute(vertices52.flatMap(v=>v.slice(0,3)),3))
 cube.setAttribute('normal',new T.Float32BufferAttribute(vertices52.flatMap(v=>v.slice(3)),3))
 const ball=`)
 put('part(0,.255,0,.17,.19,.113,shade)','part(0,.255,0,.17,.19,.113,shade);part(0,.33,.06,.076,.04,.016,WHITE)')
 put('limb(0,.29,0,.17,.19,.11,shade)','limb(0,.29,0,.17,.19,.11,shade);if(!lite)limb(0,.361,.057,.063,.042,.016,0xece7db)')
 put('put(-.24,.47,.94,1.53,.063,.49,WHITE)',`put(-.24,.47,.94,1.53,.063,.49,WHITE)
  for(const a of [-.89,-.57,-.25,.07,.39])put(a,.232,1.17,.029,.354,.016,0x855636)
  put(-.24,.058,1.171,1.42,.054,.024,INK)
  put(-.59,.841,.89,.432,.032,.279,0xc0cddb)
  for(const side of [-1,1])put(-.59+.117*side,.61,1.063,.043,.115,.065,0xc0cddb)`)
 put('put(0,.31,1.05,.94,.06,.47,WOOD)','put(0,.31,1.05,.94,.06,.47,WOOD);put(0,.28,1.05,.87,.026,.434,INK);put(.23,.35,1.05,.291,.016,.217,0xe9debc)')
 put('put(1.2,.35,1.33,.79,.64,.44,WOOD)','put(1.2,.35,1.33,.79,.64,.44,WOOD);put(1.2,.68,1.33,.82,.039,.47,WHITE)')
}

