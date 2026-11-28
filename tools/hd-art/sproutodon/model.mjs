// Sproutodon model sheet. Local artwork is authored in bind-pose units.
// Joints rotate and translate only; no pose can resize the skull or torso.
const ink = '#293b2a';
const skin = 'url(#skin)';
const underside = 'url(#cream)';
const deg = Math.PI / 180;
const radii = (x) => Number(x).toFixed(2);
const r = radii;
const group = (transform, children) => `<g transform="${transform}">${children}</g>`;
const tr = (x,y,angle=0,content='') => group(`translate(${r(x)} ${r(y)}) rotate(${r(angle)})`,content);
const path = (d,fill,stroke='none',w=2.7) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const shell = (d,fill) => path(d,fill,ink,3.0);
const line = (d,col,w=1.6) => path(d,'none',col,w);
const dot = (x,y,rx,ry,color) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/>`;
const gradient = (id,colors,x2='75%',y2='100%') => `<linearGradient id="${id}" x1="15%" y1="0%" x2="${x2}" y2="${y2}">${colors.map(([at,col])=>`<stop offset="${at}%" stop-color="${col}"/>`).join('')}</linearGradient>`;
const defs = '<defs>'+[
  gradient('skin',[[0,'#e6fa9c'],[28,'#c2e879'],[67,'#a5d665'],[100,'#7ab152']]),
  gradient('face',[[0,'#e9f9a9'],[37,'#d8ee91'],[76,'#b4da78'],[100,'#80ba73']]),
  gradient('cream',[[0,'#fff4be'],[43,'#ffe7a1'],[75,'#edce83'],[100,'#d4ab68']]),
  gradient('shade',[[0,'#92bb5f'],[60,'#68a15b'],[100,'#447c56']]),
  gradient('leaf',[[0,'#b5ec5c'],[35,'#7bc452'],[75,'#42934e'],[100,'#286e49']]),
  gradient('sunleaf',[[0,'#f0ff8a'],[34,'#ceec5e'],[80,'#89ba47'],[100,'#648e41']]),
  gradient('amber',[[0,'#4a241d'],[32,'#93491d'],[63,'#ec8f22'],[82,'#ffd64e'],[100,'#fff09c']],'20%'),
  gradient('moss',[[0,'#b9cf45'],[42,'#809f38'],[79,'#5c7e36'],[100,'#45663a']]),
  gradient('claw',[[0,'#fffad2'],[50,'#ffebaf'],[100,'#cdab74']]),
  gradient('back',[[0,'#d8ee85'],[43,'#a9d969'],[100,'#68a35a']]),
].join('')+'</defs>';

// Leaves have distinct central ribs and tapered lateral veins. Normal slots
// carry pigmentation; the large crown leaves silhouette independently.
function leaf(x,y,width,height,angle,bright=false) {
  const d = 'M0 0 C-7 -4 -17 -12 -19 -25 C-22 -40 -20 -51 -20 -64 C-12 -63 9 -61 19 -48 C28 -33 22 -15 0 0Z';
  const inside = path('M0 0 Q-6 -29 -19 -63 C-8 -57 12 -49 17 -38 C18 -22 10 -10 0 0Z',bright?'#d4ef65':'#84c455');
  const veinColor=bright?'#90ae45':'#4d9554';
  const veins=line('M0 -1 Q-9 -39 -19 -61 M-5 -21 Q-13 -29 -18 -29 M-10 -37 Q-16 -43 -19 -43 M-6 -26 Q1 -32 12 -35 M-12 -43 Q-6 -47 0 -49',veinColor,1.35);
  const gleam=path('M-17 -59 Q-4 -54 7 -45 Q-4 -51 -14 -53Z',bright?'#f6ffa0':'#c0ed78');
  return tr(x,y,angle,group(`scale(${r(width/43)} ${r(height/65)})`,shell(d,bright?'url(#sunleaf)':'url(#leaf)')+inside+veins+gleam));
}
function claw(x,y,angle=0,small=false) {
  const shape=shell('M-5 -1 Q-5 -9 1 -11 Q6 -12 8 -7 Q9 -2 4 6 Q1 10 -2 9 Q-6 7 -5 -1Z','url(#claw)');
  return tr(x,y,angle,(small?group('scale(.78)',shape):shape));
}
function moss(x,y,w,h,seed) {
  // Fixed patches with a scalloped edge and overlapping flat shadow planes.
  const rand=(i)=>{const a=Math.sin(i*12.9898+seed*78.233)*43758.5453;return a-Math.floor(a);};
  let edge='M-40 0';
  const pts=[[-35,-7],[-24,-9],[-13,-13],[4,-13],[18,-9],[31,-7],[40,-1],[35,3],[30,4],[28,8],[23,7],[21,10],[13,9],[10,14],[4,12],[1,15],[-4,11],[-10,12],[-16,9],[-22,10],[-24,6],[-30,7],[-31,4],[-36,5]];
  for(let i=0;i<pts.length;i++){
    const [px,py]=pts[i], [nx,ny]=pts[(i+1)%pts.length];
    edge+=` Q${px} ${py} ${r((px+nx)*.5)} ${r((py+ny)*.5)}`;
  }
  let shapes=path(edge+'Z','url(#moss)');
  for(let i=0;i<22;i++){
    const px=(rand(i*3)-.5)*66, py=(rand(i*3+1)-.5)*(19-Math.abs(px)*.23);
    const v=1.9+rand(i*3+2)*3.7;
    const colors=['#9fb73d','#a9bf44','#769238','#c0cc50','#688432'];
    shapes+=path(`M${r(px-v)} ${r(py)} l${r(v*.45)} ${r(-v*.84)} l${r(v*.64)} ${r(v*.34)} l${r(v*.63)} ${r(-v*.22)} l${r(v*.36)} ${r(v*.79)} l${r(-v*.70)} ${r(v*.55)} z`,colors[i%5]);
  }
  return tr(x,y,0,group(`scale(${r(w/80)} ${r(h/30)})`,shapes));
}
function sprout(turn,tilt,back=false) {
  const stem=shell('M-3 2 Q-6 -12 -1 -30 L4 -29 Q0 -14 3 0Z','#729b40')+line('M0 -3 Q-1 -15 2 -26','#c3db59',1.4);
  return group(`rotate(${r(tilt)})`,stem+leaf(1,-24,37,62,-56+turn*.35,!back)+leaf(1,-24,44,72,64+turn*.55,back));
}
function eye(x,y,angle,far,blink,alert) {
  if(blink>.83)return tr(x,y,angle,line('M-12 3 Q-2 -4 11 2',ink,3.4));
  const w=far?.72:1, sy=1-blink*.62;
  const outline='M-15 7 Q-18 -5 -11 -17 Q-5 -26 4 -23 Q16 -22 18 -6 Q19 10 11 18 Q3 25 -7 18 Q-13 15 -15 7Z';
  const iris=dot(2,0,12.2,20.0,'url(#amber)')+dot(3,-3,5.8,13.6,'#512719')+
    path('M-7 11 Q-1 21 10 13 Q6 19 0 19 Q-5 18 -7 11Z','#ffe477')+
    dot(2,-11,4.7,6.3,'#ffffec')+dot(7.4,7.4,2.3,2.7,'#fff9ae')+
    line('M-4 14 l1 3 M0 15 l.5 3 M8 12 l-1 3','#ffd75c',1.25);
  let parts=path(outline,'#fcf9df',ink,2.5)+iris+
    path('M-16 5 Q-19 -10 -10 -19 Q-2 -28 6 -24 Q15 -22 17 -12 Q13 -19 5 -20 Q-9 -21 -16 5Z','#354233')+
    line('M-12 13 Q-7 20 -3 19','#a99c68',1.1);
  if(alert)parts+=path('M-15 -22 Q-9 -26 -3 -23 L13 -16 L13 -13 Q3 -14 -7 -18 Q-12 -19 -15 -22Z','#42523a');
  return tr(x,y,angle,group(`scale(${w} ${r(sy)})`,parts));
}
function mouth(front,expression) {
  if(front){
    const happy=expression==='smile'||expression==='open';
    return line('M-8 -1 l-2 -2 M8 -1 l2 -2','#67784e',2.1)+
      (happy?shell('M-31 11 Q-11 18 0 18 Q14 18 30 9 Q17 32 2 31 Q-12 31 -31 11Z','#7e3e37')+
      path('M-10 25 Q1 18 14 23 Q8 31 0 30Z','#e99072')+
      path('M-20 15 l6 2 -2 5Z M15 16 l7 -3 -2 7Z','#fff7ce'):
      line('M-29 11 Q-15 16 -4 14 Q1 11 6 14 Q19 16 29 9','#4c5837',2.5));
  }
  const happy=expression==='smile'||expression==='open';
  return line('M16 -1 q3 -5 7 -3 M46 -2 q2 -4 5 -3','#6d804c',2.2)+
    (happy?shell('M-26 12 Q-12 22 4 20 Q27 18 48 8 Q42 21 29 29 Q15 38 0 34 Q-14 31 -26 12Z','#783b37')+
    path('M-7 31 Q7 19 26 26 Q14 36 2 33Z','#e69377')+
    path('M-16 17 l8 3 -3 6Z M34 14 l8 -3 -3 7Z','#ffface'):
    line('M-24 13 Q-8 22 3 18 Q26 16 48 9','#4c5837',2.4));
}
function head(front,back,pose) {
  const broad='M-72 -2 C-72 -44 -45 -68 -6 -69 C34 -72 59 -58 69 -26 C76 -8 69 2 76 13 C84 28 63 43 42 52 C24 64 1 68 -25 60 C-54 52 -77 32 -73 12Z';
  const three='M-71 1 C-75 -30 -54 -57 -31 -66 C-8 -76 23 -73 43 -61 C62 -48 72 -27 69 -8 Q70 2 78 8 Q91 17 87 31 Q82 44 61 51 Q45 62 15 65 C-15 66 -42 54 -60 38 Q-75 26 -71 1Z';
  let art=shell(front||back?broad:three,back?'url(#back)':'url(#face)');
  if(back) {
    art+=path('M-71 1 Q-63 32 -46 40 Q-18 59 16 56 Q49 55 73 31 Q62 50 39 54 Q6 71 -25 59 Q-56 49 -69 31 Q-74 19 -71 1Z','#88b960');
    art+=moss(-3,-53,90,29,37)+moss(-14,-31,20,10,16);
    art+=line('M-51 -34 Q-44 -44 -37 -47','#e6f697',3);
  } else if(front) {
    art+=path('M-68 12 Q-61 38 -29 48 Q4 66 34 50 Q59 39 71 20 Q68 43 41 52 Q6 70 -24 59 Q-52 49 -67 33Z','#98c66b');
    art+=moss(-2,-54,92,31,26)+moss(4,-34,24,11,18);
    art+=eye(-35,-4,-3,false,pose.blink,pose.alert)+eye(34,-5,3,false,pose.blink,pose.alert);
    art+=path('M-30 22 Q-11 9 1 13 Q17 12 31 19 Q23 26 -3 27Z','#e1ed9b');
    art+=tr(0,23,0,mouth(true,pose.face));
  } else {
    art+=path('M-68 7 Q-64 31 -46 39 Q-15 59 14 57 Q53 56 84 31 Q82 44 60 51 Q30 70 4 64 Q-33 60 -57 41 Q-72 30 -68 7Z','#94c473');
    art+=path('M-65 -9 Q-64 -44 -38 -59 Q-23 -67 -6 -67 Q-30 -61 -46 -49 Q-58 -34 -65 -9Z','#eff7ae');
    art+=path('M-60 -5 Q-46 0 -48 13 Q-51 24 -36 34 Q-21 40 -10 40 Q-37 46 -53 31 Q-66 20 -60 -5Z','#bad67c');
    art+=path('M-39 29 Q-29 31 -23 25 Q-14 22 -7 25 Q1 29 5 37 Q24 47 57 36 Q53 47 35 51 Q12 59 -11 47 Q-26 40 -39 29Z','#e7ed93');
    art+=path('M-41 -35 Q-27 -48 -10 -44 Q-23 -42 -32 -32Z','#ecf4aa');
    art+=moss(-9,-53,97,32,28)+moss(-1,-34,22,11,9);
    art+=eye(52,-10,-5,true,pose.blink,pose.alert)+eye(-15,-4,-5,false,pose.blink,pose.alert);
    art+=path('M-16 22 Q-3 20 11 13 Q26 5 41 9 Q48 13 64 10 Q78 9 83 16 Q89 27 79 32 Q63 24 47 26 Q21 33 -5 30Z','#ddec92');
    art+=line('M19 13 Q29 8 37 12','#f1f9b1',2.4)+tr(14,20,0,mouth(false,pose.face));
    art+=line('M-49 14 q5 4 8 3 M-53 19 q3 2 6 2','#a4c377',1.7);
    art+=dot(-34,22,2.2,1.25,'#d4bd77')+dot(-28,23,1.6,1.1,'#cbb875')+dot(-29,18,1.5,1,'#cfbe78');
    art+=line('M58 9 q6 -1 11 2','#edf5a4',1.6);
  }
  const rootX=front||back?-1:-10;
  return art+tr(rootX,-59,0,sprout(pose.leaf,pose.crest,back));
}

function body(front,back) {
  const d='M-39 -62 C-18 -78 19 -78 39 -61 C56 -43 60 -22 64 1 C69 27 59 49 42 61 C15 79 -22 76 -46 57 C-70 40 -76 8 -65 -18 Q-55 -47 -39 -62Z';
  let body=shell(d,'url(#back)');
  body+=path('M-61 -21 Q-66 25 -44 43 Q-21 66 16 64 Q48 62 61 37 Q53 62 25 68 Q-12 81 -43 60 Q-73 40 -70 12 Q-69 -11 -61 -21Z','#78ab5d');
  if(!back){
    const belly=front?'M-24 -51 Q-7 -62 12 -55 C32 -48 45 -21 47 5 C48 34 31 53 11 58 Q-11 64 -29 48 C-45 34 -48 8 -43 -16 Q-39 -41 -24 -51Z':'M-4 -54 Q15 -62 30 -49 Q53 -27 58 1 Q61 31 42 48 Q22 62 1 57 Q-23 53 -32 33 Q-45 4 -32 -22 Q-20 -48 -4 -54Z';
    body+=path(belly,underside);
    if(front) body+=path('M-30 -45 Q-11 -62 11 -54 Q30 -47 37 -29 Q17 -40 -1 -36 Q-18 -34 -34 -20 Q-38 -35 -30 -45Z','#e4c380');
    else body+=path('M-23 -39 Q-1 -64 23 -52 Q41 -44 48 -27 Q33 -34 15 -31 Q-3 -30 -27 -11 Q-32 -26 -23 -39Z','#dfbe79');
    body+=path(front?'M-35 9 Q-38 29 -20 42 Q-6 53 19 49 Q3 62 -15 54 Q-32 45 -35 31Z':'M-32 -1 Q-34 29 -15 42 Q6 57 38 44 Q21 62 -1 55 Q-24 51 -30 31Z','#efcd84');
    body+=line(front?'M-35 22 Q-29 42 -14 48':'M-23 27 Q-18 43 -3 48','#efd38e',2.4);
  } else {
    body+=moss(-2,-52,75,23,19)+leaf(-15,5,21,43,-35)+leaf(0,14,22,39,50,true);
    body+=path('M35 -45 Q57 -17 56 7 Q56 26 49 40 Q64 26 61 4 Q59 -24 43 -42Z','#c2e379');
  }
  return body;
}
// Rounded, continuous silhouettes follow the rig's joints. Distal points
// turn around their hinge while skin overlaps naturally over the joint.
function rotatePoint(x,y,angle) {
  const a=angle*deg;
  return [x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
}
function offset(pt,x,y){return [pt[0]+x,pt[1]+y];}
function curve(points,closed=true){
  const n=points.length, pt=i=>points[closed?(i+n)%n:Math.max(0,Math.min(n-1,i))];
  let d='M'+pt(0).map(r).join(' ');
  for(let i=0;i<(closed?n:n-1);i++){
    const a=pt(i-1),b=pt(i),c=pt(i+1),e=pt(i+2);
    d+=' C'+[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6,...c].map(r).join(' ');
  }
  return d+(closed?'Z':'');
}
function tail(pose,back) {
  const root=rotatePoint(-48,-3,pose.tail);
  const far=(x,y)=>offset(root,...rotatePoint(x,y,pose.tail+pose.tailTip));
  const near=(x,y)=>rotatePoint(x,y,pose.tail);
  const contour=[near(15,-22),near(-12,-19),near(-40,-13),far(-12,-10),far(-34,-26),far(-49,-47),
    far(-51,-66),far(-56,-69),far(-63,-48),far(-63,-28),far(-56,-6),far(-42,10),far(-20,20),near(-38,22),near(2,18),near(18,4)];
  let art=back?path(curve(contour),'url(#back)')+line(curve(contour.slice(1,-2),false),ink,2.8):shell(curve(contour),'url(#back)');
  const shade=[near(12,10),near(-24,13),far(-21,12),far(-42,4),far(-57,-18),far(-61,-44),
    far(-61,-26),far(-56,-6),far(-42,9),far(-20,19),near(-38,21),near(2,17)];
  art+=path(curve(shade),'#79ad62');
  const m=far(-36,-22);
  art+=tr(m[0],m[1],pose.tail+pose.tailTip-16,moss(0,0,24,10,36));
  art+=line(curve([far(-55,-57),far(-52,-42),far(-46,-33)],false),'#e4efa1',2.2);
  return tr(-38,21,0,art);
}
function leg(p,far,front,back) {
  const tp=(x,y)=>rotatePoint(x,y,p.thigh);
  const knee=tp(-3,33);
  const lower=(x,y)=>offset(knee,...rotatePoint(x,y,p.thigh+p.shin));
  const ankle=lower(0,17);
  const foot=(x,y)=>offset(ankle,...rotatePoint(x,y,p.toe));
  const toe=back?20:front?19:30;
  const contour=[tp(-17,-10),tp(-4,-15),tp(10,-10),tp(18,4),tp(18,18),lower(13,-5),lower(11,7),
    foot(11,-6),foot(toe-1,1),foot(toe,8),foot(toe-8,12),foot(-10,12),foot(-21,8),foot(-22,2),
    foot(-17,-6),lower(-17,6),tp(-26,23),tp(-29,11),tp(-25,-1)];
  let art=shell(curve(contour),far?'url(#shade)':skin);
  const shadow=[tp(-25,13),tp(-21,24),lower(-8,5),foot(-12,-4),foot(-20,1),foot(-18,6),foot(-8,8),
    foot(13,6),foot(toe-1,5),foot(toe-1,8),foot(toe-8,11),foot(-10,11),foot(-20,7),foot(-21,2),
    foot(-16,-6),lower(-16,6),tp(-25,22)];
  art+=path(curve(shadow),far?'#65905b':'#8abb69');
  if(!far) art+=tr(0,0,p.thigh,back?moss(-6,3,27,11,13):leaf(-7,15,16,33,-32)+leaf(-6,15,13,23,68,true));
  let feet;
  if(back)feet=line('M-15 8 Q-1 12 12 9','#709860',1.5);
  else{
    const positions=front?[-13,1,13]:[5,16,25];
    feet=positions.map((x,i)=>claw(x,7,i===0?15:i===1?9:4,true)).join('');
  }
  art+=tr(ankle[0],ankle[1],p.toe,feet);
  return art;
}
function arm(p,far,back) {
  const upper=(x,y)=>rotatePoint(x,y,p.shoulder);
  const elbow=upper(-2,25);
  const lower=(x,y)=>offset(elbow,...rotatePoint(x,y,p.shoulder+p.elbow));
  const contour=[upper(-15,-10),upper(-4,-16),upper(8,-12),upper(17,-2),upper(18,12),
    lower(15,-4),lower(17,5),lower(16,18),lower(11,29),lower(1,33),lower(-12,31),
    lower(-19,22),lower(-21,11),lower(-18,0),upper(-22,13),upper(-21,1)];
  let art=shell(curve(contour),far?'url(#shade)':skin);
  const shade=[upper(-20,8),upper(-15,16),lower(-12,3),lower(-11,18),lower(-3,25),lower(9,26),
    lower(15,20),lower(10,28),lower(1,32),lower(-12,30),lower(-18,21),lower(-20,11),lower(-17,0),upper(-21,13)];
  art+=path(curve(shade),far?'#69955d':'#8cba67');
  art+=tr(0,0,p.shoulder,moss(-2,-7,30,13,far?12:5));
  const marks=far?'':leaf(-4,16,16,30,-18)+leaf(-4,15,11,19,59,true);
  const nails=back?'':claw(-12,27,11,true)+claw(-1,31,0,true)+claw(10,26,-9,true);
  art+=tr(elbow[0],elbow[1],p.shoulder+p.elbow,marks+nails);
  return art;
}

const poseKeys=['hipX','lift','torso','hx','hy','neck','nearArm','nearElbow','farArm','farElbow','nearHip','nearKnee','farHip','farKnee','tail','tailTip','leaf','crest'];
const neutral=[0,0,-4,13,-91,1,-10,-16,-28,2,5,5,-8,15,0,1,0,0];
// Key poses specify rotations in degrees and translations in model pixels.
const clips={
  strike:[
    [-4,0,-8,11,-91,-4,15,6,-20,0,14,0,-8,8,8,10,-3,-4],
    [-9,0,-13,7,-92,-9,33,22,-6,5,19,-3,-9,3,14,12,-7,-8],
    [-11,0,-13,6,-91,-7,47,15,3,4,21,2,-12,8,18,10,-9,-8],
    [1,2,1,17,-90,4,-18,-25,-33,0,3,-2,6,9,-4,4,4,4],
    [14,5,10,23,-87,6,-62,-19,-48,11,-11,4,16,-1,-16,-17,12,8],
    [13,3,8,23,-88,3,-70,-13,-29,7,-6,9,13,2,-19,-11,8,6],
    [3,0,-2,18,-90,-1,-27,-12,-22,2,1,10,0,8,-8,1,-3,-3],neutral],
  heavy:[
    [-3,0,-7,11,-88,-4,10,-12,-17,13,17,-23,-2,-12,9,8,-6,-5],
    [-4,0,-10,9,-85,-8,11,-33,-13,-17,27,-44,19,-35,15,12,-9,-5],
    [-3,9,-8,10,-92,-8,-32,-47,-52,-30,8,-30,-15,-4,13,11,-14,-6],
    [3,25,0,14,-97,-10,-83,-35,-72,-33,-21,-9,6,-32,-2,1,-12,-9],
    [6,13,5,20,-89,0,-40,-17,-49,-15,-33,7,1,9,-16,-9,8,8],
    [8,0,9,19,-82,14,13,-7,-7,8,33,-52,23,-43,-29,-15,21,14],
    [4,0,2,17,-86,5,-8,-9,-25,3,21,-27,11,-23,-11,-4,7,3],neutral],
  cast:[
    [-4,0,-6,10,-90,-4,7,-1,-20,8,10,-5,-7,10,7,5,-5,-3],
    [-6,0,-10,8,-90,-6,28,-15,-4,-3,16,-13,-8,6,14,12,-9,-8],
    [-4,0,-8,10,-91,-10,-2,-64,-28,-49,14,-9,-5,8,15,9,-14,-8],
    [0,1,-2,14,-94,-11,-42,-48,-55,-33,4,0,0,8,2,-3,-8,-9],
    [4,2,5,19,-93,-8,-79,-25,-76,-22,-8,8,7,7,-13,-12,8,3],
    [5,1,5,19,-90,-4,-70,-36,-68,-31,-7,11,9,6,-18,-14,14,7],
    [2,0,0,16,-89,0,-34,-27,-47,-16,1,8,2,8,-9,-2,6,4],neutral],
  hurt:[
    neutral,[1,0,3,20,-87,-1,-16,-4,-23,6,-3,17,0,10,-4,-2,2,1],
    [-10,4,-17,2,-96,-17,4,-66,-23,-52,-16,13,-7,-9,16,18,-16,-13],
    [-14,7,-21,-3,-98,-13,13,-44,-9,-38,-23,1,-16,-1,21,21,-13,-10],
    [-10,2,-14,2,-92,-9,20,-28,-6,-27,-10,24,-6,19,13,15,-8,-8],
    [-6,0,-11,6,-88,-5,9,-13,-15,-16,16,-22,4,-15,7,8,-3,-3],
    [-2,0,-6,10,-88,-2,-2,-15,-22,-5,11,-10,-2,1,2,4,1,0],neutral],
  guard:[
    neutral,[-3,0,-7,9,-88,-3,-15,-43,-38,-24,15,-11,3,-6,8,4,-1,-4],
    [-6,0,-9,6,-85,5,-23,-68,-46,-51,24,-31,13,-24,14,7,-2,-7],
    [-7,0,-10,5,-84,8,-21,-76,-52,-53,27,-37,19,-30,17,12,-5,-8],
    [-7,0,-9,6,-85,7,-23,-73,-51,-56,26,-35,18,-28,15,14,-3,-7],
    [-5,0,-8,8,-86,4,-21,-64,-47,-48,23,-28,12,-19,11,10,1,-4],
    [-2,0,-6,10,-88,0,-16,-40,-35,-25,14,-12,4,-8,5,4,0,-2],neutral],
  signature:[
    [-3,0,-5,10,-88,0,5,1,-12,9,13,-9,-1,-6,6,5,-4,-3],
    [-6,0,-11,5,-83,2,28,-29,4,-11,29,-45,20,-36,18,16,-11,-8],
    [-5,4,-12,5,-87,-7,3,-72,-23,-62,13,-24,5,-21,18,12,-15,-12],
    [0,19,-5,11,-97,-14,-75,-52,-89,-38,-14,-30,-11,-26,4,1,-17,-11],
    [5,24,3,18,-98,-15,-134,-16,-128,-11,-34,-8,-17,-24,-12,-7,-14,-8],
    [10,0,11,23,-82,14,-35,28,-17,22,37,-56,26,-47,-26,-21,27,15],
    [7,0,7,20,-83,8,-17,-2,-28,5,31,-44,18,-29,-20,-12,15,8],neutral],
};
function poseFor(clip,frame) {
  const angle=frame*Math.PI/4, s=Math.sin(angle), z=Math.cos(angle);
  let v,face='calm',blink=0,alert=false;
  if(clip.startsWith('walk')){
    const front=clip!=='walk';
    v=[0,0,-4+z*1.6,13,-91+Math.abs(s)*2,1+z*1.3,
      -9-s*(front?18:34),-16+z*10,-24+s*(front?17:32),-4-z*13,
      4+s*(front?19:27),Math.max(0,-z)*(front?22:31),-4-s*(front?19:27),Math.max(0,z)*(front?22:31),
      1+s*7,-5+z*8,z*5,s*3];
    face='smile';
  } else if(clip==='idle'){
    v=neutral.slice(); v[4]+=s*1.8;v[5]+=s*1.2;v[6]+=s*2.1;v[14]+=s*4;v[15]+=z*5;v[16]+=s*4;v[17]+=z*2;
    blink=frame===6?.96:0;
    face='smile';
  } else {
    v=clips[clip][frame].slice();
    if(frame===7){ v[6]-=2; v[14]-=3; v[16]+=1; }
    alert=clip!=='hurt' && frame>0 && frame<7;
    face=({strike:[3,4,5],heavy:[4,5],cast:[4,5],signature:[3,4,5,6]}[clip]||[]).includes(frame)?'open':'calm';
    blink=clip==='hurt'&&frame>=2&&frame<=4?.9:0;
  }
  return {...Object.fromEntries(poseKeys.map((k,i)=>[k,v[i]])),face,blink,alert};
}

function sole(p){
  const a=p.thigh*deg, b=(p.thigh+p.shin)*deg;
  return (-3*Math.sin(a)+33*Math.cos(a))+17*Math.cos(b)+13;
}
export const CLIPS=['idle','strike','heavy','cast','hurt','guard','signature','walk','walk-up','walk-down'];
export function frameSVG(clip,index,portrait=false){
  const p=poseFor(clip,index);
  const front=clip==='walk-down',back=clip==='walk-up',flat=front||back;
  const near={thigh:p.nearHip,shin:p.nearKnee,toe:0},far={thigh:p.farHip,shin:p.farKnee,toe:0};
  const closeLegX=flat?-26:-23, farLegX=flat?28:26;
  const nearSwing=flat?Math.sin(index*Math.PI/4):0;
  const closeLegY=flat?39-Math.max(0,nearSwing)*11:39,farLegY=flat?39-Math.max(0,-nearSwing)*11:32;
  const hipY=448-p.lift-Math.max(closeLegY+sole(near),farLegY+sole(far));
  const arms=(nearSide)=>{
    const side=nearSide?1:-1;
    const shoulder=nearSide?p.nearArm:p.farArm, elbow=nearSide?p.nearElbow:p.farElbow;
    const a={shoulder:flat?(nearSide?10:-10)+side*(shoulder+15)*.72:shoulder,elbow:flat?side*elbow*.65:elbow};
    return tr(flat?(nearSide?-53:53):(nearSide?-42:37),-40+(flat?side*nearSwing*2:nearSide?2:-3),p.torso*.60,arm(a,!nearSide&&!flat,back));
  };
  const headX=flat?0:p.hx, headY=p.hy;
  const nearLeg=tr(closeLegX,closeLegY,0,leg(near,false,front,back));
  const farLeg=tr(farLegX,farLegY,0,leg(far,!flat,front,back));
  const bodyPart=tr(0,0,p.torso,body(front,back));
  const skull=tr(headX,headY,flat?p.neck*.45:p.neck,head(front,back,p));
  let model;
  if(flat){
    const tailView=back?tr(24,20,9+Math.sin(index*Math.PI/4)*6,group('scale(-.77 .88)',tail(p,true))):tr(-7,11,15,group('scale(.8 .9)',tail(p,false)));
    model=(back?'':tailView)+farLeg+nearLeg+bodyPart+arms(false)+arms(true)+(back?tailView:'')+skull;
  } else {
    model=(portrait?'':tail(p,false))+farLeg+arms(false)+bodyPart+nearLeg+skull+arms(true);
  }
  const x=flat?255:243+p.hipX;
  const positioned=tr(x,hipY,0,model);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="${portrait?'141 115 220 220':'0 0 512 512'}">${defs}${positioned}</svg>`;
}
