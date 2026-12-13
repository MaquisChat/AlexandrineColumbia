// Surviving Chicago running orders give the numbering, not timings or blocking.
// WW-MAY describes a particular matinee. Preserve the discrepancies in the tour.
function planProgramme(fair){
 const show=fair.grounds.wildWest,programme={duration:0,cues:[]}
 const printing=['WW-PROGRAM','WW-BLAKELEY','WW-LOC']
 const eyewitness=['WW-MAY',...printing]
 function act(number,duration,title,note,records=eyewitness){
  programme.cues.push({number,start:programme.duration,duration,title,note,records})
  programme.duration+=duration
 }
 act(0,12,'Overture','The programme names the Cowboy Band and “The Star-Spangled Banner”. This short arrangement and the procession are new.',[...printing,'WW-OPEN'])
 act(1,12,'Grand Review','The May 8 Tribune places the review before three o’clock. The passing files and waiting rider draw on later tour footage (F01). Chicago’s formation is inferred.')
 act(3,15,'Horse race','Five entries in print. The May 8 account describes four racers and a winner in buckskin. This finish follows the reporter.')
 act(4,13,'Pony Express','The reporter saw a pony post-rider delivering mail. Here a courier passes two waiting riders on the way to the painted mountains.')
 act(5,16,'Prairie train','The Tribune saw a train of prairie schooners. This crossing shows the travelling party. The staged attack is omitted.')
 act(6,12,'Horsemanship','The programme bills Syrian and Arabian riders. The May report mentions Syrian horsemen. These circling passes are conjectural.')
 act(7,14,'Cossack parade','The reporter saw a dozen Cossacks in red on yellow ponies and heard them singing. The tune is uncertain.')
 act(10,14,'Women’s race','The programme lists a race for women. These lanes, riding habits and finishing order are illustrative.',printing)
 act(12,12,'Cavalry drill','The May report describes a mounted company riding up to a box. These ranks and turns interpret the printed cavalry exercises.')
 act(13,15,'Deadwood mail','Native performers staged a capture before Cody’s rescue. This reconstruction follows the six-horse team only. Open the Act 13 note for the history.',['WW-COACH','WW-TEAM',...eyewitness,'WW-ARRIVAL1','WW-ARRIVAL2','WW-NONECK'])
 act(19,12,'Salute','The printed close is a salute. This approach to the boxes borrows from the salute reported during the cavalry drill on May 7.')
 // Keep the complete order for interpretation even where there is no animation.
 programme.archiveOnly=[
  [2,'Annie Oakley','Marksmanship exhibition'],
  [8,'Johnny Baker','Marksmanship exhibition'],
  [9,'Mexican horsemen','Rope skills and horsemanship'],
  [11,'Cowboy games','Picking up objects and riding bucking horses'],
  [14,'Bareback race','A race for Native boys'],
  [15,'Settlement scene','A staged portrayal of Native life'],
  [16,'William F. Cody','Marksmanship exhibition'],
  [17,'Buffalo hunt','Staged hunt'],
  [18,'Two printed finales','The Newberry and Allen County copies advertise a cabin attack. The Library of Congress copy has Little Bighorn.']
 ]
 show.programme=programme
 show.records.push('WW-LOC','WW-BLAKELEY','WW-MAY','WW-COACH','WW-TEAM','WW-NONECK','WW-ARRIVAL1','WW-ARRIVAL2')
 fair.interactions.find(a=>a.stop===show.stops[1]).records.push('WW-MAY','WW-LOC','WW-BLAKELEY')
 const at=showFrame(show).at
 fair.detailViews.push({id:'C9',label:'Wild West · 1893 programme',eye:[...at(47,14),29],target:[...at(0,144),4.8],
  vfov:38,records:[...eyewitness,'WW-OPEN','WW-STAND'],
  description:'Selections from the Chicago programme · Anonymous performers in reconstructed scenes.'})
}
planProgramme(FAIR)
