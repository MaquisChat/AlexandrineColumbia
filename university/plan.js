// The city grid is parallel to the Midway. Plan axes in feet are station
// east from the west gate and offset north. See SOURCES.md for registration.
function planUniversity(fair,plates){
 const {origin,angle}=fair.grounds.midway,c=Math.cos(angle),s=Math.sin(angle)
 const point=(x,y,z=0)=>[origin[0]+x*c-y*s,origin[1]+x*s+y*c,z]
 const good=p=>'https://archive.org/details/historyofunivers00good/page/'+p+'/mode/1up'
 const guide=p=>'https://archive.org/details/universityofchic00univ/page/'+p+'/mode/1up'
 const arch=id=>'https://architecture.uchicago.edu/locations/'+id+'/'
 const cite=p=>typeof p==='number'?good(p):p
 const ids=a=>a.map(n=>'UC-'+n)
 const {phases}=fair.history
 // Campus-only dates hold the surrounding landscape at the named fair
 // snapshot. Keep the 15 original slider positions in the fairgrounds view.
 function entry(id,title,note,source,photos,date,landscape){
  const campus={title,note,source: cite(source),records:ids(photos)}
  if(!date){phases.find(p=>p.id===id).campus=campus;return}
  const after=phases.findLastIndex(p=>p.id===landscape||p.landscape===landscape)
  phases.splice(after+1,0,{id,date,title,description:note,landscape,campus,
   source:'University of Chicago · '+title,url:campus.source,records:campus.records})
 }
 entry('works','Building on Ellis Avenue','Cobb Lecture Hall and three adjoining dormitories are rising along Ellis. The extent of the summer masonry is estimated.',223,[254,200])
 entry('uc-classes','First classes','Classes began October 1. Students passed under scaffolding at Cobb. The gym, library and press shared a temporary building still going up.',248,[254,260,200],'October 1892','works')
 entry('opening-day','Snell Hall opens','Women moved into Snell on April 15. Its first residents could see the Ferris wheel being erected across the Midway. Other spring construction stages are estimates.',261,[260,254,280])
 entry('fair','The June report','On June 26 Harper reported Snell, Kelly and Beecher occupied, Foster and Walker under roof, Ryerson at the third floor and Kent awaiting plumbing.',264,[254,260,274,280])
 for(const day of ['independence-day','illinois-day','douglass-day']){
  entry(day,'The summer building campaign','Kelly and Beecher are in use. The rooflines of Foster, Walker and the laboratories reflect the June report. Later summer progress is inferred.',264,[280,274,260])
 }
 for(const day of ['chicago-day','marine-day','closed']){
  entry(day,'Walker Museum','Walker was dedicated October 2. Foster Hall was finished that month. The two laboratories were nearing their January opening.',235,[274,280,254])
 }
 entry('january','The laboratories open','Kent Chemical Laboratory was presented on January 1. Ryerson was in use by then, six months before its dedication.',238,[274,260])
 entry('july','Ryerson dedicated','Ryerson Physical Laboratory was dedicated July 2, six months after classes began there. The building bears the year 1893.',238,[274,254])
 entry('salvage','The president’s residence','The new house at 59th and University is shown in progress. Work on Haskell Museum began that year. Its cornerstone was laid July 1.',240,[254,280])
 entry('uc-house','The president’s residence','The house stands at the northeast corner of 59th and University. The Haskell cornerstone was laid July 1.',240,[254,280],'December 1895','salvage')
 entry('uc-haskell','Haskell Museum','Haskell Oriental Museum opened July 2. The next day the University laid the cornerstones for four Hull laboratories.',299,[344,372],'July 1896','salvage')
 entry('park','Hull Court','Four biological laboratories, connecting cloisters and Cobb Gate define the north court. Green Hall is still a gap between the women’s residences.',304,[344,372,280])
 entry('uc-green','Green Hall','Green Hall opened January 1 between Kelly and Beecher. Its foundations had been laid years earlier with the adjoining halls.',313,[280],'January 1899','park')
 entry('uc-ellis','Ellis Hall','The single-story Ellis Hall opened west of Ellis Avenue in 1901. A west wing had been added to Foster Hall the year before.',342,[280],'October 1901','park')
 entry('uc-hitchcock','Hitchcock Hall','Hitchcock opened October 1. The Press and central heating plant stand west of Ellis. The temporary gym was being dismantled in stages.',342,[260,344],'October 1902','park')
 entry('uc-commons','Mitchell Tower','Students moved into the Tower Group. The temporary gym was gone by summer, clearing the approach to Hutchinson Commons.',347,[398,392],'October 1903','park')
 entry('uc-tower','The Tower Group','Mitchell Tower, Hutchinson Commons, Reynolds Club and Mandel Hall have replaced the temporary gym. Bartlett and the Law School opened in 1904.',347,[392,398,404],'Summer 1904','park')
 entry('uc-harper','Harper Memorial Library','Harper’s twin towers rise over 59th Street. The library was dedicated June 11. Its bridges connect the earlier buildings.',427,[486,480,404],'June 1912','park')
 entry('uc-stagg','Stagg Field','A concrete grandstand now borders the athletic field. The aerial photograph looks southeast across the quadrangles toward the Midway.',guide(71),[538,392],'Summer 1914','park')
 entry('uc-classics','Classics and Rosenwald','The new Classics Building joins the old Ellis Avenue range. Rosenwald Hall, adjoining Walker Museum, was dedicated in March.',436,[502,538],'Spring 1915','park')
 entry('uc-noyes','Ida Noyes Hall','The Tudor frontage of Ida Noyes Hall extends the University east along 59th Street. Its north wing housed the gymnasium.',442,[508,486],'June 1916','park')
 entry('jubilee','The Midway frontage','Look across the Midway toward Harper Library and the older halls. The plan follows the University’s illustrated guide.',guide('n1'),[538,486,508])
 entry('uc-bond','Bond Chapel','Bond Chapel and Swift Hall now occupy part of the southwest quadrangle. The chapel connects to the Divinity School by a passage.',arch('bond_chapel'),[538,502],'1926','jubilee')
 const archive=id=>'https://photoarchive.lib.uchicago.edu/db.xqy?one=apf2-'+id+'.xml'
 entry('uc-billings','The medical campus','Billings Hospital opened west of Ellis Avenue in 1927. The hospital wings represent the approximate extent of the complex.',archive('00780'),[538],'1927','jubilee')
 entry('uc-rockefeller','Rockefeller Chapel','The limestone chapel stands east of University Avenue. Its off-center tower reaches 207 feet.',arch('rockefeller_memorial_chapel'),[538,508],'October 1928','jubilee')
 entry('uc-research','Social science and chemistry','The Social Science Research Building was dedicated December 16–17. Jones Laboratory extends the chemistry range west of Kent.',archive('07443'),[486,538],'December 1929','jubilee')
 entry('uc-eckhart','The science quadrangle','Eckhart Hall extends the north campus. The Bobs Roberts hospital adds to the clinical buildings on the west.',archive('02134'),[344,538],'1930','jubilee')
 entry('uc-oriental','Oriental Institute','The new museum on 58th Street was dedicated December 5. Its collections were previously housed in Haskell.', 'https://archive.org/details/oi_third_handbook',[538,486],'December 1931','jubilee')
 entry('uc-international','International House','International House opens near Dorchester Avenue. Its central tower rises twelve stories above the Midway.',arch('international_house'),[508,538],'October 1932','jubilee')
 entry('museum','The University in 1933','The eastern campus now reaches International House. The earlier plates in Photos document the growth of the quadrangles through 1916.',arch('international_house'),[538,486,508])

 // Library catalogue identifiers, completion fields and views. Picture
 // dates and completion dates are independent. See SOURCES.md.
 const campusRecords={
  cobb:["apf2-01749", "1892", "Exterior, Aerial View 1", "Undated"],
  north:["apf2-02066", "1892", "Exterior 1", "Undated"],
  middle:["apf2-02066", "1892", "Exterior 1", "Undated"],
  south:["apf2-02066", "1892", "Exterior 1", "Undated"],
  gym:["apf2-03024", "1892", "From Northeast, 1893 1", "1893"],
  snell:["apf2-07438", "1893", "From East 1", "Undated"],
  green:["apf2-03012", "1899", "Exterior, from East 1", "1934"],
  foster:["apf2-02469", "1893", "Exterior, from East 1", "1893"],
  beecher:["apf2-00666", "1893", "Exterior, from West 1", "1900"],
  kelly:["apf2-04665", "1893", "Exterior, from West 1", "Undated"],
  kent:["apf2-04692", "1894", "Exterior, Auditorium 1", "1934"],
  ryerson:["apf2-07147", "1894", "Architectural Drawing: Floor plans 1", "Undated"],
  walker:["apf2-08290", "1893", "Architectural Drawing 1", "Undated"],
  president:["apf2-05913", "1895", "Exterior 1", "1934"],
  haskell:["apf2-03404", "1896", "Library, Interior 1", "Undated"],
  physiology:["apf2-03708", "", "Cloister 2", "Undated"],
  anatomy:["apf2-00300", "1897", "Exterior 1", "Undated"],
  botany:["apf2-01053", "1897", "Exterior, East 1", "Undated"],
  zoology:["apf2-08936", "1897", "Biological Library Reading Room 1", "1917"],
  cobbGate:["apf2-01691", "1897", "From North 1", "Undated"],
  ellis:["apf2-02195", "1901", "Exterior 1", "Undated"],
  hitchcock:["apf2-03526", "1902", "Architectural Drawing 1", "Undated"],
  press:["apf2-05937", "1902", "Cornerstone Laying 1", "1901-06-15"],
  plant:["apf2-05893", "1902", "Exterior 1", "Undated"],
  hutchinson:["apf2-03881", "1903", "Café, C-Shop 1", "1904"],
  reynolds:["apf2-06437", "1903", "Billiards Room 1", "Undated"],
  mitchell:["apf2-05227", "1903", "Alice F. Palmer Chimes 1", "1939-02"],
  mandel:["apf2-05018", "1903", "Exterior, from East 1", "Undated"],
  law:["apf2-07852", "1904", "Exterior view 1", "Undated"],
  bartlett:["apf2-00563", "1904", "Exterior 1", "Undated"],
  harper:["apf2-02693", "1912", "Architectural Drawing 1", "Undated"],
  classics:["apf2-01663", "1915", "Exterior, from North 1", "Undated"],
  rosenwald:["apf2-07043", "1915", "Architectural Drawing 1", "Undated"],
  ida:["apf2-04116", "1916", "Exterior, Cloister 1", "1923"],
  blaine:["apf2-00842", "1903", "Exterior 1", "Undated"],
  belfield:["apf2-00673", "1904", "Exterior 1", "Undated"],
  ricketts:["apf2-06494", "1914", "Exterior 1", "Undated"],
  stagg:["apf2-07589", "1913", "Architectural Drawing 1", "Undated"],
  swift:["apf2-08050", "1926", "Architectural Drawing 1", "Undated"],
  bond:["apf2-00984", "1926", "Exterior 1", "Undated"],
  chapel:["apf2-06558", "1928", "Architectural Drawing 1", "Undated"],
  oriental:["apf2-05409", "1931", "Construction Sequence 1", "1930-03-01"],
  international:["apf2-04346", "1932", "Architectural Drawing 1", "Undated"],
  jones:["apf2-04544", "1929", "Architectural Drawing 1", "Undated"],
  burton:["apf2-01173", "1931", "Architectural Drawing 1", "Undated"],
  eckhart:["apf2-02134", "1930", "Exterior Arch 1", "Undated"],
  judd:["apf2-04608", "1931", "Architectural Drawing 1", "Undated"],
  sunny:["apf2-07925", "1929", "Architectural Drawing 1", "Undated"],
  crown:["apf2-02419", "1932", "Exterior 1", "1977"],
  social:["apf2-07443", "1929", "Architectural Drawing 1", "Undated"],
  wieboldt:["apf2-08398", "1928", "Architectural Drawing 1", ""],
  billings:["apf2-00780", "1927", "Exterior 1", "Undated"],
  roberts:["apf2-00928", "1930", "Exterior 1", "Undated"],
  lyingIn:["apf2-01524", "1931", "Exterior 1", "Undated"]
 }
 const buildings=[]
 // An omitted phase inherits the last documented or estimated form. A null
 // removes a building. Footprints are envelopes, including inferred wings.
 function add(id,name,x,y,w,d,floors,changes,source,photos=[],kind='gothic',height){
  if(typeof changes==='string')changes={[changes]:'built'}
  const stages={}
  let state
  for(const p of phases){
   if(Object.hasOwn(changes,p.id))state=changes[p.id]
   if(state)stages[p.id]=state
  }
  const record=campusRecords[id]
  const catalog=record?{id:record[0],completion:record[1],view:record[2],date:record[3],
   url:'https://photoarchive.lib.uchicago.edu/db.xqy?one='+record[0]+'.xml'}:undefined
  buildings.push({id,name,x,y,w,d,floors,kind,height,stages,anchor:point(x,y),source:cite(source),catalog,refs:ids(photos)})
 }
 add('ground','Quadrangle walks',0,0,0,0,0,{works:'early','opening-day':'young',park:'mature'},guide('n1'),[200,538])
 const first={works:'shell','uc-classes':'roofed','opening-day':'built'}
 add('cobb','Cobb Lecture Hall',1380,755,80,160,4,first,224,[254])
 add('north','North Hall · Graduate Hall',1378,635.5,42,79,4,first,223,[254],'dorm')
 add('middle','Middle Divinity Hall',1378,540,50,112,5,first,223,[254],'dorm')
 add('south','South Divinity Hall',1378,444.5,42,79,4,first,223,[254],'dorm')
 add('gym','Temporary gymnasium, library and press',2011,1470,100,250,1,
  {'uc-classes':'base','opening-day':'built','uc-hitchcock':'partial','uc-commons':null},227,[260])
 add('snell','Snell Hall',1372,1502,42,105,4,{'uc-classes':'second','opening-day':'built'},261,[344],'dorm')
 const women={'uc-classes':'base','opening-day':'roofed',fair:'built'}
 add('kelly','Kelly Hall',2108,452,42,84,4,women,264,[280],'dorm')
 add('beecher','Beecher Hall',2108,640,42,84,4,women,264,[280],'dorm')
 add('green','Green Hall',2108,546,48,104,5,{'opening-day':'base','uc-green':'built'},313,[280],'dorm')
 const autumn={'uc-classes':'base','opening-day':'third',fair:'roofed','chicago-day':'built'}
 add('foster','Foster Hall',2106,382,60,56,5,autumn,230,[280])
 add('walker','Walker Museum',2011,762,101,50,3,autumn,235,[])
 const kent={'uc-classes':'base','opening-day':'roofed',fair:'built'}
 add('kent','Kent Chemical Laboratory',1602,1195,176,64,3,kent,guide(32),[344])
 add('theatre','Kent Chemical Theatre',1603,1270,57,86,2,kent,guide(33),[344])
 add('ryerson','Ryerson Physical Laboratory',1872,1201,174,72,3,
  {'opening-day':'second',fair:'third','illinois-day':'roofed',january:'built'},264,[274])
 add('field','Athletic field',1530,1970,392,563,0,{'opening-day':'built',salvage:'track','uc-stagg':null},guide(71))
 add('president','President’s House',2255,420,50,94,2,{salvage:'second','uc-house':'built'},240)
 add('haskell','Haskell Oriental Museum',1616,540,42,170,3,{'uc-house':'base','uc-haskell':'built'},'https://archive.org/details/jstor-3140258/page/n2/mode/1up',[480])
 for(const [id,title,x,y,w,d] of [['anatomy','Anatomy',1636,1575,122,55],['zoology','Zoology',1836,1575,122,55],
  ['physiology','Physiology',1600,1429,53,105],['botany','Botany',1872,1429,53,105]])
  add(id,'Hull · '+title,x,y,w,d,4,{'uc-haskell':'base',park:'built'},304,[344,372])
 add('cobbGate','Cobb Gate',1736,1575,78,24,1,'park',304,[372])
 for(const x of [1600,1872])add('cloister'+x,'Hull Court cloister',x,1514.5,12,66,1,'park',304,[344],'flat',14)
 add('fosterWing','Foster west wing',2057,380,38,40,4,'uc-ellis',guide(104),[280])
 add('hitchcock','Hitchcock Hall',1471,1574,154,44,3,'uc-hitchcock',guide(39),[344])
 add('ellis','Ellis Hall',1175,880,160,125,1,'uc-ellis',342,[],'brick')
 add('press','University Press',1223,1097,74,140,4,'uc-hitchcock',342,[],'brick')
 add('plant','Central heating plant',1109,1187,105,162,2,'uc-hitchcock',342,[],'brick')
 add('bartlett','Bartlett Gymnasium',2080,1847,80,200,2,'uc-tower',guide(70),[392],'gothic',47)
 add('hutchinson','Hutchinson Commons',1995,1561,145,75,2,'uc-commons',347,[398],'gothic',52)
 add('mitchell','Mitchell Tower',2084,1585,31,35,7,'uc-commons',guide(63),[392])
 add('reynolds','Reynolds Club',2106,1519,59,98,3,'uc-commons',347,[398])
 add('mandel','Mandel Hall',2087,1407,70,126,3,'uc-commons',347,[398])
 add('law','Law School',1885,555,80,175,3,'uc-tower',351,[404,480])
 add('blaine','Emmons Blaine Hall',3286,396,350,50,3,'uc-commons',353)
 add('belfield','Belfield Hall',3286,751,350,65,3,'uc-tower',355)
 for(const x of [3136,3443])add('blaine'+x,'Blaine · return wing',x,471,40,100,3,'uc-commons',353)
 add('schoolGym','High School gymnasium',3290,650,108,112,2,'uc-tower',guide(122))
 add('ryersonAnnex','Ryerson annex',1868,1305,64,56,3,'uc-harper',428,[274])
 add('harper','Harper Memorial Library',1736,400,262,81,6,'uc-harper',427,[486,480])
 add('eastBridge','Harper east passage',1831,454,65,17,1,'uc-harper',427,[480],'bridge')
 add('westBridge','Harper west passage',1616,439,22,25,1,'uc-harper',427,[480],'flat')
 add('stagg','Stagg Field grandstand',1400,1980,99,483,1,'uc-stagg',guide(71),[538])
 add('classics','Classics Building',1413,379,130,52,3,'uc-classics',437,[502])
 add('rosenwald','Julius Rosenwald Hall',1883,762,155,51,4,'uc-classics',436)
 add('ida','Ida Noyes Hall',2847,408,240,50,3,'uc-noyes',442,[508])
 add('idaGym','Ida Noyes gymnasium',2838,488,90,110,2,'uc-noyes',442,[508])
 add('swift','Swift Hall',1610,765,130,45,4,'uc-bond',arch('bond_chapel'))
 add('bond','Bond Chapel',1520,651,90,32,1,'uc-bond',arch('bond_chapel'),[],'gothic',40)
 add('chapel','Rockefeller Memorial Chapel',2450,583,102,265,6,'uc-rockefeller','https://www.rockefeller.uchicago.edu/the-spaces/rockefeller-architecture/')
 add('jones','Jones Chemical Laboratory',1417,1196,137,55,4,'uc-research','https://npgallery.nps.gov/NRHP/GetAsset/NRHP/67000005_text')
 add('oriental','Oriental Institute',2330,908,198,55,3,'uc-oriental','https://archive.org/details/oi_third_handbook')
 add('orientalWest','Oriental Institute · west range',2250,803,38,155,3,'uc-oriental','https://archive.org/details/oi_third_handbook/page/n2/mode/1up')
 add('orientalEast','Oriental Institute · east range',2408,811,39,139,3,'uc-oriental','https://archive.org/details/oi_third_handbook/page/n2/mode/1up')
 add('international','International House',4137,459,271,168,9,'uc-international',arch('international_house'),[],'flat')

 add('southWing','Swift south wing',1615,701,40,78,3,'uc-bond',archive('08050'))
 add('wieboldt','Wieboldt Hall',1542,398,128,76,4,'uc-rockefeller',archive('08398'))
 add('social','Social Science Research Building',1947,400,152,86,5,'uc-research',archive('07443'))
 add('eckhart','Eckhart Hall',2040,1193,158,69,3,'uc-eckhart',archive('02134'))
 add('eckhartWing','Eckhart east wing',2080,1274,69,93,3,'uc-eckhart',archive('02134'))
 add('sunny','Sunny Gymnasium',3611,683,109,221,2,'uc-research',archive('07925'))
 add('judd','Charles H. Judd Hall',3141,625,57,170,4,'uc-oriental',archive('04608'))
 add('crown','Henry Crown Field House',1951,2426,356,167,2,'uc-international',archive('02419'),[],'gothic',51)
 add('ricketts','Ricketts Laboratory',1130,1340,152,53,2,'uc-stagg',guide(20),[],'brick')
 add('burton','Burton–Judson Courts',1528,-423,337,37,4,'uc-oriental',archive('01173'))
 for(const [x,y,w,d] of [[1379,-531,39,178],[1548,-528,38,173],[1677,-542,38,200],[1465,-569,130,39],[1612,-588,90,37]])
  add('burton'+x,'Burton–Judson · court range',x,y,w,d,4,'uc-oriental',archive('01173'))
 add('billings','Albert Merritt Billings Hospital',1086,509,337,69,5,'uc-billings',archive('00780'))
 for(const x of [940,1230])add('billings'+x,'Billings · ward',x,416,47,117,4,'uc-billings',archive('00780'))
 add('billingsNorth','Billings · north range',1085,628,337,55,4,'uc-billings',archive('00780'))
 add('roberts','Bobs Roberts Hospital',792,551,200,55,4,'uc-eckhart',archive('00928'))
 for(const x of [715,866])add('roberts'+x,'Bobs Roberts · ward',x,440,45,165,4,'uc-eckhart',archive('00928'))
 add('lyingIn','Chicago Lying-In Hospital',471,502,149,44,4,'uc-oriental',archive('01524'))
 for(const x of [375,570])add('lyingIn'+x,'Chicago Lying-In · ward',x,500,45,281,4,'uc-oriental',archive('01524'))

 const views=[]
 function view(id,label,eye,target,vfov){
  views.push({id,label,eye:point(...eye),target:point(...target),vfov,campus:true,
   description:'University of Chicago · '+label+' · Use Timeline to compare the campus across years.',
   records:ids([254,280,344,538,486])})
 }
 view('university','Main quadrangles',[1050,42,729],[1735,972,27],53)
 view('university-ellis','Cobb and the dormitories',[1646,410,106],[1380,628,44],54)
 view('university-labs','Laboratories and Hull Court',[1727,925,201],[1736,1360,36],52)
 view('university-east','Women’s halls',[1864,404,124],[2100,546,39],57)
 view('university-midway','59th Street and the chapel',[2756,-240,411],[2100,572,62],54)
 view('university-schools','Ida Noyes to Dorchester',[3260,-718,582],[3375,560,48],52)
 view('university-medical','Medical campus',[140,32,520],[820,549,41],56)
 view('university-field','Athletic field',[1057,2700,512],[1728,1982,35],55)
 view('university-courts','Burton–Judson Courts',[1802,-892,258],[1528,-501,27],46)
 fair.photos.push(...plates)
 fair.grounds.university={origin,angle,views,buildings,plates,walk:point(1600,877,5.5),
  placement:'Feet east from Midway west gate and north from centerline. Registered approximately to the oak and modern streets.'}
}
planUniversity(FAIR,UNIVERSITY_PLATES)

// The operating fair has a continuous approach beneath the 2308 ft viaduct.
// The exposed boundaries of building sites include steps and scaffolding.
function universityWalk(e,n,plan){
 const dx=e-plan.origin[0],dy=n-plan.origin[1],c=Math.cos(plan.angle),s=Math.sin(plan.angle)
 const x=dx*c+dy*s,y=dy*c-dx*s
 if(y<305)return y>=-2&&Math.abs(x-2308)<=8 // overlap the Midway path
 if(y>1652||x<1286||x>2334)return false
 return !plan.buildings.some(b=>b.stages.fair&&b.id!=='ground'&&
  Math.abs(x-b.x)<b.w*.5+7&&Math.abs(y-b.y)<b.d*.5+7)
}
