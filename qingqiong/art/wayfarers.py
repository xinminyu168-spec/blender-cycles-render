"""The three small silhouettes on the way to the carved gallery.
Local coordinates are metres, Y up, characters face -Z. The headdress,
backpack and separate layers of the costume are editable mesh islands.
"""
exec(open(str(__import__('pathlib').Path(__file__).with_name('forms.py')),encoding='utf8').read())
rng=random.uniform
def hexes(c):
 return tuple(bytes.fromhex(c)) if type(c)==str else tuple(c)
def shaded(c,k):
 return [v*k for v in hexes(c)]
def meshColors(name,vs,fs,cs):
 ob=mesh(name,vs,fs,None)
 col=ob.data.color_attributes.new(name='color',type='BYTE_COLOR',domain='POINT')
 for i,v in enumerate(cs):col.data[i].color_srgb=(*[max(0,min(1,x/255)) for x in v],1.)
 return ob
def loop(pts,r,c,n=6):
 tube([(*p,r) for p in pts+[pts[0]]],c,n)
def loft(rows,color,n=32,fold=0,hem=0,roll=0):
 # (height, center, depth offset, radius across, radius back, multiplier)
 verts=[];faces=[];cs=[]
 for j,(y,x,z,w,d,k) in enumerate(rows):
  t=j/(len(rows)-1)
  for i in range(n):
   a=2*pi*i/n
   f=sin(13*a+.517*cos(4*a)+2*t)+.44*sin(21*a-.6*t)
   r=1+f*fold*(.1+t*.9)
   R=hem*t**3*(.28*sin(6*a)+.21*cos(7*a)-.84*cos(a))
   v=(x+w*sin(a)*r,y+R+roll*sin(a)*t,z+d*r*cos(a))
   verts.append(v)
   cs.append(shaded(color,k*(1+min(.221,fold*1.39)*f)))
   if j:
    b=(i+1)%n;u=(j-1)*n
    faces.append((u+i,u+b,u+n+b,u+n+i))
 meshColors('weave',verts,faces,cs)
 return verts[-n:]
def leaf(a,b,w,height,c,pin=None,n=9,fold=0):
 A=V(a);B=V(b);v=(B-A).normalized();u=V(w)
 u-=v*v.dot(u);u.normalize()
 N=v.cross(u).normalized()
 vs=[];fs=[];cs=[];mid=[]
 for j in range(n+1):
  t=j/n
  root=A.lerp(B,t)+N*height*sin(t*pi)
  for i in range(5):
   z=(i-2)*.5
   p=root+u*(V(w).length*z*(.014+max(.0,sin(pi*t))**.68))+N*((1-abs(z))*.008+z*fold*sin(t*5))
   vs.append(p)
   cs.append(shaded(c,.57+.34*t+.18*(1-abs(z))+.11*cos(i*2.91+t*1.386)))
   if i==2:mid.append(p)
   if i*j:
    q=len(vs)-1;fs.append((q-6,q-1,q,q-5))
 meshColors('leaf',vs,fs,cs)
 if pin:tube([(*v,.004*(1-.84*j/n)) for j,v in enumerate(mid)],pin,5)
def face(x,y,z,skin,hair,elf=False):
 # A sculpted tapered jaw with lids set into a brow, ears, lips and eyes.
 f=lambda a,b,c:(x+a,y+b,z+c)
 levels=[(.127,.014,.012,.01),(.116,.004,.067,.071),(.079,.001,.101,.105),(.03,.001,.108,.107),(-.012,0,.101,.102),(-.046,-.009,.096,.094),(-.076,-.019,.084,.084),(-.103,-.041,.063,.064),(-.121,-.073,.038,.033),(-.125,-.077,.009,.01)]
 loft([(y+dy,x,z+dz,rx,rz,.984+.61*dy) for dy,dz,rx,rz in levels],skin,36)
 egg(f(0,.023,.037),(.111,.123,.103),hair,n=26)
 for s in [-1,1]:
  egg(f(.088*s,.003,.02),(.028,.073,.078),hair,b=-.33,n=14)
  # Warm shadow inside the elongated pinna.
  if elf:
   tube([(*f(s*.073,-.029,.002),.039),(*f(s*.132,.007,.041),.052,.029),(*f(s*.202,.041,.078),.028,.017),(*f(s*.292,.109,.11),.002)],'c26c43',14)
   tube([(*f(s*.089,-.036,.032),.01),(*f(s*.128,.001,.077),.031,.014),(*f(s*.197,.033,.088),.022,.013),(*f(s*.266,.092,.11),.0008)],'84422c',12)
   tube([(*f(s*.081,.004,.021),.012),(*f(s*.139,.038,.071),.009),(*f(s*.224,.074,.11),.005),(*f(s*.29,.107,.11),.001)],'f9b477',8)
  else:egg(f(.099*s,-.034,0),(.02,.033,.017),skin)
  egg(f(.107*s,-.064,.004),(.008,.011,.009),'d99650',n=10)
  tube([(*f(.107*s,-.064,.004),.002),(*f(.114*s,-.103,.017),.0025)],'efc170',6)
  egg(f(.114*s,-.111,.017),(.006,.013,.006),'7bb09b',n=8)
  ex=.041*s
  egg(f(ex,-.012,-.093),(.024,.011,.008),'f0d8b5')
  egg(f(ex*.96,-.012,-.099),(.0107,.011,.005),'533428',n=12)
  egg(f(ex*.96,-.012,-.103),(.006,.008,.003),'211612',n=10)
  egg(f(ex*.96-.003,-.008,-.1061),(.0029,.003,.0014),'fff5c1',n=8)
  tube([(*f(.018*s,-.015,-.1),.0018),(*f(.032*s,-.002,-.103),.0025),(*f(.055*s,-.001,-.1),.0037),(*f(.069*s,-.009,-.089),.001)],'381e1b',7)
  tube([(*f(.016*s,.016,-.104),.003),(*f(.041*s,.024,-.1),.005),(*f(.058*s,.026,-.093),.004),(*f(.082*s,.017,-.073),.001)],'44251b',8)
  tube([(*f(.014*s,-.047,-.116),.003),(*f(.008*s,-.047,-.117),.002)],'784334',6)
 tube([(*f(0,.012,-.097),.009),(*f(0,-.024,-.108),.009),(*f(0,-.04,-.115),.014,.011),(*f(0,-.047,-.114),.011,.008)],skin,11)
 egg(f(0,-.075,-.102),(.024,.008,.005),'b86753')
 tube([(*f(-.027,-.07,-.099),.001),(*f(0,-.072,-.108),.002),(*f(.026,-.07,-.099),.001)],'7b3c30',8)
def hand(wrist,end,s,skin):
 a=V(wrist);b=V(end)
 v=(b-a).normalized()
 u=V((.18,.11,.87));u=(u-v*u.dot(v)).normalized()
 tube([(*a,.024),(*a.lerp(b,.57),.034,.029),(*b,.032,.018)],skin,11)
 for j in range(4):
  k=(j-1.5)*.0143
  q=b+u*k
  m=q+v*(.036-.006*abs(j-1))
  p=m+v*(.033-.006*abs(j-1))+V((-.008*s,.004,0))
  tube([(*q,.008),(*m,.0074),(*p,.005)],skin,8)
 q=a.lerp(b,.44)
 tube([(*q,.014),(*(q-u*.038+v*.011),.013),(*(q-u*.05+v*.043),.006)],skin,8)
def boot(x,z,s,coat,traveller):
 # Soles sit on Y=0. The heel presses into the wrapped leather upper.
 egg((x,.047,z-.043),(.059,.044,.119),'383029',n=18)
 egg((x,.069,z-.04),(.058,.052,.111),coat,n=18)
 tube([(x,.069,z,.055),(x+.01*s,.145,z+.008,.046),(x+.006*s,.218,z+.012,.052),(x,.276,z+.014,.065)],coat,13)
 for i in range(7):
  t=.104+i*.02;k=.05+.009*(i/7)
  loop([(x+.008*s+sin(a*pi/8)*k,t+.012*sin(a*pi/8+i*3.14),z+.013+k*cos(a*pi/8)) for a in range(16)],.008,'977044' if i in (0,4) else '624631')
def satchel(p,w=.127,c='966540'):
 x,y,z=p
 egg((x,y,z),(w,w*.78,w*.56),c,b=.19,n=20)
 egg((x,y+.031,z+w*.433),(w*.962,w*.517,w*.22),'bf8151',b=.19,n=16)
 tube([(x,y+w*.577,z+w*.651,.012),(x,y-.039,z+w*.714,.011)],'473526',7)
 egg((x,y,z+w*.761),(.012,.011,.007),'c9b05b',n=8)
def plume(c):
 # Split launch feathers over a lighter downy core.
 x,y,z=c
 for j in range(97):
  a=j*2.399962
  f=sqrt(j/97)
  d=.126*f
  length=.341-.113*f+.031*sin(a*14.472)
  base=(x+.047*cos(a)*f,y-.06,z+.058*sin(a)*f)
  p=(x+.041+cos(a)*d,y+length,z+.048+sin(a)*d)
  t=.013+.017*(1.-f)
  leaf(base,p,(t*cos(a+.68),.001,t*sin(a+.68)),.032+f*.049,random.choice(['e9e2c3','ece8d1','b9a987','f7f4e5','d3cfad','fffdef']),None,10,.006)
 for j in range(43):
  a=j*2.399
  u=cos(a);v=sin(a);r=.044+.156*j/43
  tube([(x+.041*u,y-.044,z+.041*v,.006),(x+r*u*.781,y+.15,z+r*v*.811,.007),(x+r*u*.954+.041,y+.271-.07*j/43,z+r*v+.05,.0038),(x+r*u+.051,y+.378-.119*j/43,z+r*v+.094,.00031)],'fff1cb',5)

def tailor(person):
 sprite=person==0;walker=person==1
 key=['sylvan','seeker','guide'][person]
 coat=['645543','bcae83','514832'][person]
 skin=['c5875e','e0a87a','ba7d53'][person]
 hair=['4b3630','4b3028','251b14'][person]
 silk=['d6bd87','ded4b1','8e5b38'][person]
 jade=['548266','24654d','58705a'][person]
 waist=['8c4129','66452d','473020'][person]
 h=[1.567,1.606,1.624][person]
 shift=-.091 if sprite else 0
 # Ankles and knees are at different phases. One boot is forward but both land.
 for s in [-1,1]:
  x=s*(.171 if sprite else .094);z=(.136 if sprite else .079)*s
  foot='3e3524' if sprite else '795038' if walker else '493829'
  boot(x,z,s,foot,walker)
  m=(.121*s-.021 if sprite else .099*s,.477,z*.687-.074)
  tube([(.093*s,.902,0,.092),(.098*s,.732,z*.21,.096),(*m,.069),(x,.354,z+.016,.064),(x,.236,z+.012,.046)],'59422f' if sprite else 'b0875b' if walker else '434038',17)
  if not walker:
   for j in range(4):
    y=.535+j*.057
    tube([(.119*s-.017,y,z*.583-.062,.075+j*.006),(.117*s-.017,y+.04,z*.551-.047,.084+j*.006)],'655b40' if sprite else '615642',14)
  if sprite:
   leaf((s*.17,.942,.077),(s*.229,.54,.219+.037*s),(.098,.059,0),.066,'91a070','ddba79')
   leaf((s*.134,.929,.157),(s*.055,.693,.221),(.076,.057,0),.061,'b2ac75','bd975a')
 if walker:
  rows=[(1.08,0,0,.135,.103,1),(.97,0,0,.171,.133,.81),(.866,0,.021,.207,.164,.91),(.76,.01,.035,.211,.19,.73),(.656,.02,.049,.225,.204,.82),(.531,.012,.052,.248,.227,.977),(.432,0,.069,.243,.228,1.04),(.406,0,.073,.241,.224,.93)]
  loop(loft(rows,silk,82,.077,.031),.0061,'9b653a')
  rows=[(y+.023,x,z,w+.026,d+.029,k) for y,x,z,w,d,k in rows[:-1]]
  loop(loft(rows,'bdbc97',82,.076,.031,.018),.006,'977649')
 else:
  rows=[(1.103,0,0,.148,.123,.87),(.961,.014,0,.177,.141,1.),(.874,.021,0,.208,.155,.843),(.737,.032,.016,.223,.178,1.)]
  loop(loft(rows,jade if sprite else coat,65,.064,.048,.015),.008,'b98b56')
 # Tunic tapers between the gathered waist, ribs and shoulder seam.
 Q=lambda t:shift*t
 rows=[(h-.125,Q(1),.014,.076,.064,.86),(1.423,Q(.964),0,.201,.111,1.048),(1.367,Q(.811),-.016,.198,.124,.96),(1.252,Q(.71),-.011,.169,.132,.899),(1.134,Q(.43),0,.142,.116,.941),(1.043,Q(.211),0,.144,.128,.786),(.948,0,0,.163,.128,.962)]
 loop(loft(rows,coat,52,.038,.026),.008,'d5a762')
 tube([(0,.967,0,.153,.134),(-.01,1.017,0,.15,.132)],waist,26)
 for y in [.957,1.009]:
  loop([(.16*sin(i*pi/18),y+.013*sin(.68*i),.138*cos(i*pi/18)) for i in range(36)],.008,'a77c54')
 # A raised fitted belt with punched bronze edging, buckle and coin purse.
 for c in [0,1]:
  loop([(.197*sin(a*pi/32),.978-.04*c+.008*cos(a*pi/16),.177*cos(a*pi/32)) for a in range(64)],.022,waist,9)
 for y in [.913,1.002]:
  loop([(.196*sin(a*pi/24),y+.008*cos(a*pi/12),.18*cos(a*pi/24)) for a in range(48)],.007,'b89155',7)
 egg((0,.961,-.185),(.053,.051,.021),'b09051',n=17)
 egg((0,.961,-.205),(.035,.034,.014),jade,n=16)
 egg((0,.961,-.219),(.016,.018,.007),'b7ad69',n=10)
 satchel((-.194,.914,-.081),.093,waist)
 for j in range(17):
  a=j*tau18
  egg((.217*sin(a),.958,.201*cos(a)),(.005,.006,.005),'f6b876',n=6)
 tube([(shift,1.381,0,.089),(shift,h-.113,.015,.061),(shift,h-.041,0,.072)],skin,15)
 face(shift,h,0,skin,hair,sprite)
 for s in [-1,1]:
  sh=V((shift*.849+.189*s,1.373,.018))
  if sprite and s<0:
   e=V((-.446,1.102,-.131));w=V((-.579,1.189,-.369));p=V((-.626,1.223,-.414))
  elif sprite:
   e=V((.296,1.185,.094));w=V((.393,.944,.045));p=w+V((.032,-.067,-.021))
  elif s>0 and not walker:
   e=V((.322,1.123,.007));w=V((.342,1.12,-.248));p=w+V((.008,.008,-.076))
  else:
   e=V((.246*s,1.105,-.019));w=V((.267*s,.89,-.089));p=w+V((-.007*s,-.063,-.031))
  tube([(*sh,.079),(*sh.lerp(e,.327),.068),(*e,.045),(*e.lerp(w,.3),.046),(*w,.028)],skin if sprite or walker else waist,14)
  tube([(*sh,.084),(*sh.lerp(e,.377),.082),(*sh.lerp(e,.578),.076)],coat,16)
  for j in range(5 if sprite else 2):
   q=sh.lerp(e,j*.084+.224)
   tube([(*q,.087),(*q.lerp(e,.11),.079)],'ac966b' if j%2 else waist,14)
  tube([(*e.lerp(w,.667),.046),(*w,.037)],'8e6338',13)
  for j in [.721,.904]:tube([(*e.lerp(w,j),.045),(*e.lerp(w,j+.061),.045)],'d2b065',14)
  hand(w,p,s,skin)
  # Several layers of bark plates. The surface follows the shoulder arc.
  for k in range(4):
   a=V((shift+.052*s,1.534-.023*k,.032))
   m=sh+V((.036*s,.091-.024*k,.116))
   z=sh.lerp(e,.121+k*.063)+V((.03*s,0,-.031))
   tube([(*a,.032),(*m,.042),(*z,.021)],hair if k==3 and sprite else silk,10)
  for j in range(9):
   t=j/9
   x=shift+s*(.021+.19*t)
   v=(x,1.44-.032*t,.119)
   tip=(x+s*.063,1.223+.043*sin(j)+.116*t,.149-t*.092)
   leaf(v,tip,(.049,.046,.022),-.043,random.choice([jade,coat,silk]),'b69a62',7)
  tube([(shift+s*.206,1.423,.019,.032),(shift+s*.122,1.383,.151,.028),(-.051*s,.99,.157,.021),(s*.064,.876,.148,.012)],waist,9)
  for j in range(3):
   x=shift+s*(.071+.014*j)
   tube([(x,h+.048,-.062,.019),(x+s*.028,h-.004,-.036,.014),(x+.045*s,h-.109,.008,.006),(x+.068*s,h-.147,-.029,.001)],hair,7)
 # A folded collar, placket and woven border over the padded bodice.
 for s in (-1,1):
  base=shift+.136*s
  band=[(shift+s*.061,1.481,.076,.031),(base,1.453,-.02,.043),(base,1.418,-.103,.046),(shift+s*.087,1.372,-.154,.033),(shift*.752,1.297,-.161,.028)]
  tube(band,jade if s==-1 else silk,13)
  for bias in (-1,1):
   tube([(x+.021*bias,y,z-.025,.006) for x,y,z,r in band],'c8954c',7)
  for j in range(7):
   q=j/7
   egg((shift*(.81-.51*q)+s*.054,1.287-q*.303,-.155+.019*q),(.011,.012,.011),'b08d53',n=8)
  for j in range(3):
   x=shift+.194*s
   D=V((s*(-.189 if sprite and s<0 else .098),-.188,-.056)).normalized()
   A=V((x,1.426,.024))
   p=A+D*(.033+j*.042)
   tube([(*p,.105-j*.002),(*(p+D*.034),.101-j*.002)],['946338','a0875f','62432b'][j],16)
 for j in range(4):
  y=1.305-.074*j
  tube([(shift*.744-.044,y,-.168,.009),(shift*.71,y-.036,-.181,.011),(shift*.65+.044,y,-.168,.008)],waist,8)
 egg((shift*.91,1.391,-.17),(.027,.037,.014),'c3a26e',n=14)
 egg((shift*.91,1.39,-.182),(.015,.023,.01),'47837b',n=12)
 if sprite:
  # A white fan of seed fibre rises from an ochre leaf crown.
  loop([(shift+.112*sin(i*pi/14),h+.074,.112*cos(i*pi/14)) for i in range(28)],.016,'b54730')
  for j in range(13):
   a=j*pi/6.5
   leaf((shift+.095*sin(a),h+.029,.099*cos(a)),(shift+.143*sin(a),h+.208,.143*cos(a)),(.043*cos(a),.011,-.043*sin(a)),.027,'9a3e1f','d2824a')
  plume((shift,h+.165,.02))
  for j in range(28):
   x=shift+rng(-.087,.085)
   tube([(x,h+.105,.064,.019),(x,h+.002,.137,.024),(x+.046,h-.116,.129,.017),(x+.052,h-.231,.147,.001)],random.choice(['665140','745641','463025','866451']),7)
  satchel((.176,.931,.167),.134,'584632')
  # A thin, luminous folded petal in the open hand.
  leaf((-.602,1.197,-.394),(-.742,1.396,-.488),(.052,-.023,.068),.033,'fff2bc','ae864c',13)
  leaf((-.608,1.197,-.398),(-.708,1.362,-.541),(.048,-.023,.046),-.021,'f9e5ac',None,11)
 if walker:
  # Open olive hood with inner linen facing. The small cowl stays down.
  rows=[(h+.178,-.028,.053,.011,.012,1.01),(h+.126,-.017,.014,.087,.118,1.02),(h+.047,.003,.008,.129,.147,.962),(h-.006,.0,.044,.131,.127,.86),(h-.121,.002,.077,.134,.107,.837),(h-.166,.0,.108,.174,.118,.783)]
  loop(loft(rows,'9a956e',44,.047,.019),.011,'c7a476')
  for s in [-1,1]:
   tube([(0,h+.14,-.056,.025),(s*.111,h+.064,-.092,.016),(s*.123,h-.029,-.031,.019),(s*.151,h-.146,.088,.026)],silk,12)
  for j in range(27):
   x=rng(-.081,.119)
   tube([(x,h-.087,.083,.027),(x+.052,h-.164,.133,.026),(x+.043,1.32,.17,.013),(x+.147,1.215+sin(1.7*j)*.05,.202,.006)],'695133' if j%3 else '423323',7)
  # Living green mantle. Each panel is edged and veined.
  for s in [-1,1]:
   for i in range(6):
    a=(i+1)/6
    leaf((s*.08,1.328,.182),(s*(.092+.214*a),1.423+.131*a,.17+.082*a),(.071,-.049,-.022),.013,'349361' if i%2 else '215a3c','8a9557')
  satchel((.204,1.017,.12),.109)
 if not sprite and not walker:
  # Reed rain cloak with a leather roll, flask and knotted walking stick.
  for j in range(45):
   a=(j-22)*.072
   w=.022+.006*cos(j)
   leaf((sin(a)*.187,1.438,.098*cos(a)),(sin(a)*.31,.789+.127*cos(6.21*a)+.039*sin(14.95*a),.279*cos(a)+.078),(w*cos(a),.024,-w*sin(a)),.042,random.choice(['6a6243','564631','452d24','626149']),None,7)
  satchel((0,1.168,.284),.209,'72442c')
  tube([(-.202,1.316,.259,.093),(.208,1.316,.259,.093)],'886e48',19)
  for x in [-.14,.14]:tube([(x-.018,1.316,.259,.103),(x+.019,1.316,.259,.103)],'422923',17)
  egg((0,h+.066,.018),(.116,.084,.127),hair,n=21)
  for j in range(21):
   x=(j-10)*.0094;q=abs(x)/.1
   tube([(x,h+.107,.069,.024),(x*.789+.014,h+.143,-.022,.026),(x,h+.097-.02*q,-.083,.019),(x-.025,h+.069-.038*q+.016*sin(11*j),-.097,.002)],'281e16' if j%2 else '38281e',7)
  for i in range(47):
   x=rng(-.103,.102);y=h+.071+.059*random.random()
   tube([(x,y,0,.021),(x*1.065,h,.103,.03),(x-.032,h-.109,.165,.013),(x-.053,h-.203,.17,.001)],random.choice(['3c3223','291f18','604b31']),6)
  tube([(.404,.006,-.291,.022),(.353,1.103,-.298,.021),(.359,1.661,-.272,.025),(.388,1.789,-.271,.018),(.431,1.826,-.247,.012),(.449,1.803,-.225,.006)],'4b3827',10)
  for i in range(11):
   y=1.25+i*.029
   tube([(.353,y,-.289,.023),(.353,y+.026,-.287,.026)],'965b2f' if i%2 else 'c68b4b',8)
 finish(key,person*1.16)
tau18=2*pi/17
for i in range(3):tailor(i)
for o in bpy.context.scene.objects:o.hide_set(False)
bpy.ops.wm.save_as_mainfile(filepath=str(dest.parents[1]/'work'/'林灵与行旅.blend'),compress=True)


