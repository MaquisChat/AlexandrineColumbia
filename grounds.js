// Study 08. Coordinates on M1 are pixels from (1860,138) in the original scan.
// One similarity transform keeps the original Court axes. The guide map is
// schematic. Use Directory dimensions for known buildings, not paper lengths.
function makeGrounds(fair,midwayLots){
 const angle=-22*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle)
 const map=(u,v)=>[Math.round(3.16*(c*(u-829)+s*(v-1626))),Math.round(3.16*(s*(u-829)-c*(v-1626)))]
 const traced=points=>points.map(p=>map(...p))
 const east=map(-30,808), length=4620
 const mid=(station,offset=0)=>[Math.round(east[0]+(station-length)*c-offset*s),Math.round(east[1]+(station-length)*s+offset*c)]
 const midway={origin:mid(0),length,width:600,angle,wheel:mid(1845),station:1845,lots:midwayLots}
 const land=[mid(0,300),mid(length,300),...traced([
  [-28,110],[465,110],[525,257],[596,385],[703,497],[838,591],[866,678],[756,682],[754,759],
  [794,948],[865,1153],[952,1330],[985,1365],[1042,1344],[1075,1385]]),
  [895,370],[895,-328],...traced([[1190,1700],[1276,1842],[1390,1960],[1495,2085],[1578,2215],
   [1578,2333],[-30,2333],[-30,910]]),mid(length,-300),mid(0,-300)]
 const basin=[[-560,-900],[-560,-152]]
 for(let i=0;i<=16;i++)basin.push([-550-Math.round(150*Math.sin(i*Math.PI/16)),-Math.round(150*Math.cos(i*Math.PI/16))])
 const lagoon=[...basin,[-560,977],...traced([
  [246,1497],[180,1363],[183,1280],[213,1259],[218,935],[174,881],[153,834],[155,748],[235,729],
  [299,743],[311,702],[300,611],[241,590],[155,563],[185,496],[232,488],[306,514],[367,491],[467,488],
  [485,503],[476,531],[397,543],[390,573],[343,575],[327,626],[342,670],[331,736],[358,811],
  [397,833],[441,808],[520,768],[583,747],[620,689],[694,674],[733,681],[725,700],[666,705],
  [620,765],[533,805],[439,856],[411,860],[455,997],[475,1080],[539,1260],[563,1354]]),[-420,977],[-420,150],[530,150]]
 for(let i=1;i<=16;i++)lagoon.push([530+Math.round(150*Math.sin(i*Math.PI/16)),Math.round(150*Math.cos(i*Math.PI/16))])
 lagoon.push([-420,-150],[-420,-900])
 const water=[lagoon,traced([[1020,1990],[1036,1950],[1110,1926],[1178,1948],[1211,2003],[1183,2051],[1099,2081],[1051,2052]]),
  traced([[23,269],[24,190],[56,122],[69,161],[61,205],[41,279]]),traced([[12,320],[33,310],[28,396],[38,457],[18,447]])]
 const islands=[traced([[256,845],[300,834],[345,856],[379,845],[409,872],[441,967],[402,1046],[395,1128],
  [425,1195],[453,1238],[427,1306],[395,1354],[327,1360],[273,1374],[250,1277],[274,1188],[253,1138],[269,1055],[245,992],[258,928],[239,879]])]
 const pier=[2020,-229,2300,250,0]
 const lots=[],routes=[],bridges=[]
 function lot(name,center,w,d,a,kind,h){lots.push([name,...center,w,d,a,kind,h]);return center}
 function plot(name,u,v,w,d,kind='villa',h=43,a=angle){return lot(name,map(u,v),w,d,a,kind,h)}
 // Existing structures share the same map and clearances. They still use
 // the detailed builders in the Court rather than a second mass model.
 for(const [name,x,y,w,d] of [
  ['Administration',-1050,0,260,260],['Mines',-1300,645,350,700],['Electricity',-832,645,345,700],
  ['Manufactures',65,1138.5,787,1687],['Machinery',-1050,-565,850,500],['Agriculture',70,-545,800,500],
  ['Music Hall',697,370,246,140],['Casino',690,-370,260,140],['Peristyle',800,0,60,600],
  ['Columbian Fountain',-680,0,168,168],['Republic',530,0,62,62]])lot(name,[x,y],w,d,0,'court',0)
 const transport=lot('Transportation',[-1775,1090],250,960,0,'transport',165)
 lot('Transportation annex',[-2055,1090],275,905,0,'shed',50)
 const terminal=lot('Terminal Station',[-1615,8],120,600,0,'terminal',85)
 lot('Perron',[-1722,8],80,672,0,'shed',32)
 const woman=plot('Woman’s Building',86,812,200,400,'woman',60)
 const hort=plot('Horticulture',131,1098,287,1000,'horticulture',114)
 const art=plot('Palace of Fine Arts',305,417,500,320,'fineArts',125)
 for(const x of [169,441])plot('Fine Arts annex',x,349,200,120,'annex',48)
 const il=plot('Illinois',195,623,450,160,'illinois',235)
 const fish=plot('Fisheries',475,754,1100,200,'fisheries',71,0.055)
 const gov=lot('U.S. Government',[-42,2390],350,420,0,'government',150)
 const japan=plot('Hō-ō-den',291,900,179,92,'japan',42,angle+Math.PI/2)
 plot('Rose garden',381,1255,144,224,'garden',9)
 plot('Choral Building',119,1316,231,180,'theatre',78)
 plot('Children’s Building',93,911,125,80,'villa',38)
 plot('Service Building',40,1317,140,226,'annex',50)
 plot('Guard station',30,967,66,60)
 plot('Merchant Tailors',279,685,70,65)
 plot('Esquimaux exhibit grounds',-4,174,92,195,'compound',22)
 // State sites use M1's approximate centers. Shared forms show residential
 // scale and the distribution of sites, not a claim for specific house designs.
 for(const [name,u,v] of [
  ['Texas',183,139],['Utah',254,131],['Montana',294,141],['Idaho',331,140],['Virginia',378,145],['Iowa',465,179],
  ['Kansas',128,177],['North Dakota',87,225],['Nebraska',75,274],['South Dakota',68,340],
  ['Kentucky',200,194],['Arkansas',148,230],['Florida',199,234],['Minnesota',133,278],['Louisiana',174,276],
  ['Missouri',207,278],['West Virginia',261,193],['Territories',263,230],['Pennsylvania',268,273],
  ['Maryland',337,200],['Delaware',342,239],['New York',336,274],['New Jersey',404,203],['Connecticut',451,246],
  ['Massachusetts',405,269],['Vermont',440,280],['Maine',473,276],['Washington',69,397],
  ['Colorado',54,465],['Michigan',128,453],['Ohio',165,466],['Wisconsin',128,507],['Indiana',109,560]
 ])plot(name,u,v,79,64,'state',43+u%21)
 plot('California',36,570,144,351,'annex',66)
 for(const [name,u,v] of [
  ['Ceylon',530,359],['Norway',562,463],['Costa Rica',494,505],['Guatemala',428,556],['Colombia',516,577],
  ['Siam',552,586],['East Indies',494,608],['Brazil',381,630],['Venezuela',416,635],['Sweden',449,636],
  ['Germany',634,544],['Spain',673,574],['Canada',703,604],['Great Britain',785,646],
  ['New South Wales',610,601],['Banquet Hall',659,653],['Polish café',455,593],['Haiti',364,687]
 ])plot(name,u,v,84,64,'foreign',42+v%28)
 plot('Naval exhibit berth',841,742,315,68,'berth',22,angle-.09)
 plot('North pier',970,660,632,88,'jetty',5)
 plot('Life saving station',675,753,72,53)
 plot('U.S. hospital',564,1012,104,53,'villa',39,0)
 plot('Fire station',512,1030,54,50)
 plot('La Rabida',1137,1718,144,112,'cloister',40)
 plot('School exhibit',1172,1770,92,50)
 plot('Dairy Building',1130,1840,165,74,'annex',48,-1.15)
 const forest=plot('Forestry',1395,2083,200,500,'forest',60,angle+.99)
 plot('Leather and Shoe',1266,1950,150,575,'annex',56,angle+1.01)
 plot('Anthropology',1319,2124,222,390,'annex',49,angle+1.01)
 plot('Power house',1462,2227,172,88,'works',50)
 plot('Car shops',1293,2247,232,110,'shed',38)
 plot('French colonies',1201,2045,106,87,'compound',37)
 plot('German outdoor exhibits',952,2076,160,87,'compound',44)
 lot('Agriculture annex',[35,-929],644,189,0,'annex',56)
 lot('Machinery annex',[-1710,-571],432,456,0,'shed',54)
 lot('Machine shops',[-1250,-950],1100,114,0,'works',31)
 const stock=lot('Live Stock Pavilion',[-490,-1250],440,300,0,'arena',70)
 for(let i=0;i<9;i++)plot('Stock barns',432+92*i,2262,243,i===4||i===5?455:315,'barn',31)
 for(let i=0;i<5;i++)plot('Rail yards',59,1900+i*94,120,198,'shed',29)
 for(let i=0;i<5;i++)lot('Lake kiosk',[615,1850-310*i],50,48,0,'kiosk',35)

 function way(name,width,...points){routes.push({name,width,points})}
 function bridge(p,q,w){bridges.push([p,q,w])}
 const galleryGate=map(193,935), pavilion=map(158,806), midGate=map(2,808)
 const northCourt=[-610,1048],cross=[-1060,1048],mt=[-1532,1048],loop=[530,2048],lake=[530,498]
 const entrance=[-1505,218], station=[-1505,8], west=[-1060,218]
 const orchard=map(202,1264),island=map(313,1264),spring=map(313,959),japanGate=map(325,927)
 const doorway=[-1540,1090],gardens=map(224,1130),hortGate=map(201,1098)
 way('West court',52,[-863,218],west,entrance,station,[-1505,-208],[-863,-208])
 way('Mines avenue',55,west,[-1060,285],cross)
 way('Golden Door',54,entrance,mt,doorway,[-1540,1556],orchard)
 way('South lagoon',46,mt,cross,northCourt,[-375,1048])
 way('North Canal',35,[-610,269],northCourt)
 way('Manufactures promenade',45,[-375,270],[-375,1048],[-375,2048],[0,2048],loop)
 bridge([-560,1048],[-420,1048],46)
 way('Lake walk',53,[530,270],lake,[530,1150],[530,1650],loop,[530,2260],map(708,866))
 way('Government plaza',49,map(708,866),map(624,887),map(605,820),map(558,804),map(524,801),[-70,2755])
 way('Fisheries crossing',35,[-70,2755],map(481,845),[-282,2636],map(462,1020),[-375,2048])
 way('Horticultural avenue',46,orchard,gardens,hortGate, galleryGate,pavilion,map(149,707))
 way('Island walk',35,cross,map(349,1371),island,map(312,1170),map(316,1050),spring,japanGate,map(338,876),[-509,2720],[-360,2625])
 way('Rose crossing',30,orchard,island)
 way('East bridge',32,galleryGate,spring)
 bridge([-1099,1282],[-1073,1124],35)
 bridge(map(211,1264),map(248,1264),30)
 bridge([-987,2739],[-823,2631],32)
 const ilGate=map(195,680),state=map(303,304),artGate=map(302,480),pierArts=map(302,533)
 way('Fine Arts landing',36,artGate,pierArts)
 way('Midway connection',44,east,midGate,map(2,716),map(85,701),map(149,707),ilGate,map(257,677))
 way('Illinois avenue',40,ilGate,map(100,674),map(77,645),map(80,512),map(96,411),map(97,303),state,map(482,304))
 way('State avenue',34,state,map(302,244),map(302,166),map(213,168),map(159,165))
 way('Arts terrace',42,map(96,411),map(178,427),map(211,477),artGate,map(394,478),map(486,418),map(482,304))
 way('International court',37,map(486,418),map(500,468),map(532,508),map(582,546),map(575,618),map(505,640),[-2,3212],[-218,3156],[-322,3154])
 way('Fisheries terrace',32,[-360,2625],[-210,2665],[-70,2755])
 way('Foreign avenue',35,map(575,618),map(632,627),map(703,628),map(749,645),map(749,667),map(836,661),map(1030,661))
 const beach=[879,-171],wharf=[1770,-171], pierEnd=[3020,-171],southPark=[539,-895]
 way('Park Haven',48,lake,[856,498],[856,306],[856,0],beach,wharf,pierEnd)
 way('South inlet',40,[530,-268],[539,-493],southPark,[646,-774],[739,-738],[909,-753])
 way('Agricultural avenue',45,[-362,-270],[-362,-851],[-362,-1048],[-352,-1052],[-239,-1066],[-202,-1116],[415,-1116],southPark)
 way('South Canal',41,[-362,-851],[-620,-851],[-1330,-851],[-1955,-851],[-2010,-760],[-1970,-295],[-1840,-295])
 bridge([-420,-851],[-560,-851],41)
 way('Stock courts',40,[-362,-1048],[-490,-1048],[-812,-1048],map(643,2150),[-872,-1450],[-528,-1498],[-352,-1520],[-202,-1600],[255,-1880],[525,-1911],[584,-1840],[732,-1726])
 way('South pond',39,[415,-1116],[537,-1170],[695,-1488],[732,-1726],[844,-1740],[963,-1755])
 way('Midway Plaisance',78,mid(30),mid(520),mid(1220),mid(1500),mid(1610))
 for(const t of [-1,1])way(t===1?'Wheel north':'Wheel south',49,mid(1610),mid(1685,t*87),mid(1845,t*87),mid(2005,t*87),mid(2080))
 way('East Midway',78,mid(2080),mid(2195),mid(2308),mid(2420),mid(2680),mid(3250),mid(3508),mid(3642),mid(4100),east)

 const stops=[],interactions=[]
 function stop(label,p,q,h,target,records,note){
  const id='S'+(fair.stops.length+stops.length)
  stops.push([id,label,...p,5.5,...q,h,note])
  interactions.push({id:'coh.inspect.'+id,stop:id,target:'coh.'+target,radius:18,records})
 }
 stop('Terminal Station',station,terminal,53,'Terminal',['P2-036','M1'],'P2-036 · The railway terminus stood west of Administration.')
 stop('Golden Door',doorway,transport,52,'Transportation',['P2-041','P2-039'],'P2-041 · Look west at the Transportation Building’s gilded entrance.')
 stop('Horticulture',map(316,1050),hort,58,'Horticulture',['P2-043','M1'],'P2-043 · The glass dome overlooked the western arm of the lagoon.')
 stop('Wooded Island',island,map(381,1255),14,'Wooded_Island',['M1','P2-043'],'M1 · The rose garden occupied the southern part of Wooded Island.')
 stop('Hō-ō-den',japanGate,japan,20,'Wooded_Island',['P2-055','P2-054','M1'],'D1 · Three connected buildings formed the Japanese pavilion on Wooded Island.')
 stop('Fisheries',[-210,2665],fish,45,'Fisheries',['P2-053','M1'],'P2-053 · Look across the water toward the Fisheries arcade and polygonal ends.')
 stop('Government',map(462,1020),gov,79,'Government',['P2-054','M1'],'P2-054 · The U.S. Government Building faced the island.')
 stop('Woman’s Building',pavilion,woman,37,'Womans_Building',['P2-045','M1'],'P2-045 · Sophia Hayden designed the pavilion overlooking the lagoon.')
 stop('Illinois',ilGate,il,83,'Illinois',['P2-047','M1'],'P2-047 · The Illinois dome rose above the North Pond.')
 stop('Fine Arts',pierArts,art,55,'Fine_Arts',['P2-059','M1'],'P2-059 · The Palace of Fine Arts faced south toward the North Pond.')
 stop('State buildings',state,map(300,162),23,'State_Pavilions',['P2-063','M1'],'P2-063 · The state buildings formed a neighborhood north of Fine Arts. House designs are approximate.')
 stop('Foreign pavilions',map(575,618),map(641,560),26,'Foreign_Pavilions',['M1'],'M1 · National pavilions stretched toward the North Inlet. Individual buildings are schematic.')
 stop('Lakefront',lake,[675,368],42,'Lakefront',['M1'],'M1 · The lake promenade ran along the east side of Manufactures.')
 stop('Great Pier',wharf,[820,-206],46,'Great_Pier',['P2-083','M1'],'P2-083 · The moving sidewalk ran along the pier. Its platforms are shown stationary.')
 stop('La Rabida',[909,-753],map(1137,1718),33,'South_Grounds',['P2-084','M1'],'P2-084 · A reconstruction of La Rabida stood by the South Inlet.')
 stop('Stock pavilion',[-812,-1048],stock,44,'Stock_Grounds',['M1'],'M1 · The stock pavilion sat between the South Canal and the barns.')
 stop('Forestry',[844,-1740],forest,39,'South_Grounds',['M1'],'D1 · The Forestry Building used natural tree trunks in its colonnade.')
 stop('Midway entrance',east,mid(3970),19,'Midway',['P2-097','M1'],'P2-097 · Look west along the Midway toward the wheel and Washington Park.')
 stop('Irish Village',mid(3508),mid(3642,87),38,'Midway',['P2-093','P2-095'],'P2-093 · The Irish Village occupied a site on the north side of the boulevard.')
 stop('German Village',mid(2420),mid(2630,102),26,'Midway',['P2-099','P2-100'],'P2-099 · A view of the German Village entrance from the Midway.')
 stop('Ferris Wheel',mid(2195),midway.wheel,116,'Ferris_Wheel',['P2-091','P2-105','P2-098','W1-1','W1-2','W1-3','W1-4','W1-5','W1-6'],'P2-091 · Walk around either side of the wheel. The 36 passenger cars are shown at rest.')
 stop('Cairo Street',mid(1845,87),mid(1960,195),54,'Midway',['P2-103','M1'],'P2-103 · The street exhibit stood north of the wheel. The facade is a study of the fair concession.')
 stop('Old Vienna',mid(1500),mid(1220,-86),35,'Midway',['P2-106','P2-108'],'P2-106 · Old Vienna occupied a long frontage on the south side.')
 stop('West gate',mid(30),mid(900),28,'Midway',['P2-098','M1'],'M1 · Western limit of the Midway. Look east toward Jackson Park.')
 fair.midwayView={id:'C3',eye:[...mid(1560,-328),194],target:[...mid(1882,0),98],vfov:50,
  description:'Midway Plaisance · The original Ferris wheel had 36 passenger cars. Press M to walk the boulevard.'}
 fair.stops.push(...stops)
 fair.interactions.push(...interactions)
 return {land,water,islands,lots,routes,bridges,midway,pier,groundGrade:0,clearance:5,angle}
}
FAIR.grounds=makeGrounds(FAIR,MIDWAY_LOTS)

// The same centerlines and rounded joins build the physical roads and the
// point-walking region. The inset keeps visitors clear of railings.
function onFairPath(x,y,plan){
 for(const {points,width,midwayExhibit} of plan.routes){
  if(midwayExhibit)continue // Individual lots supply floors and walk bounds.
  const r=width/2-plan.clearance
  for(let j=1;j<points.length;j++){
   const [a,b]=points[j-1],[u,v]=points[j]
   if(x<Math.min(a,u)-r||x>Math.max(a,u)+r||y<Math.min(b,v)-r||y>Math.max(b,v)+r)continue
   const dx=u-a,dy=v-b
   const t=Math.min(1,Math.max(0,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)))
   if((x-a-t*dx)**2+(y-b-t*dy)**2<=r*r)return true
  }
 }
 return false
}
