// Maintain separate, streamable shell and exhibition groups. Builders
// enter the room after completing their exterior and before their fittings.
function buildPublicHall(kit,room){
 const {start,box,current}=kit,{x,y,w,d,kind,angle,node,interior,records}=room
 const at=hallFrame(room)
 function begin(name,details){
  start(name,['M1','D1',...records.filter(id=>id!=='M1')])
  Object.assign(current().userData,{details,materialAngle:angle,building:room.name,entranceStop:room.stop})
 }
 begin(node,'Interpretive exterior with open entrance')
 const floor=(u,v,b,l)=>box(...at(u,v),-.64,b,l,.49,'hallDeck',angle)
 // Fill to the exterior skin. Open courtyards retain the park grade.
 if(kind==='horticulture'){
  floor(0,0,w,226)
  for(const sign of [-1,1]){
   floor(0,441.5*sign,250,117)
   floor(-102,248*sign,46,270)
   floor(39,248*sign,74,270)
  }
 }else floor(0,0,w,d)
 function enter(){begin(interior,'Reconstructed visitor aisles with interpretive exhibits')}
 const layout={...room,at,enter}
 if(['mines','music','casino'].includes(kind))buildCourtHall(kit,layout)
 else if(['agriculture','machinery'].includes(kind))buildIndustrialHall(kit,layout)
 else{
  const builder=['terminal','transport','woman'].includes(kind)?buildWestHall:buildFairHall
  builder(kit,kind,x,y,angle,w,d,room.height,layout)
 }
 if(current().name!==interior)throw Error('Missing interior group for '+node)
}
