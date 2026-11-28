"""Render Bonder contact/pass poses as independent transparent PNGs.

Run from any directory with Python and Pillow. Art is authored on a 48×56 grid.
The feet pivot at (24, 51). The stage draws its own ground shadow. Character
colors, hair, clothing and insignia follow the art under public/assets/characters.
"""
from math import cos, sin, pi
from pathlib import Path
from PIL import Image, ImageDraw, ImageChops, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT / "v2/assets/bonders"
INK = "#201b31"

# skin shadow/mid/light, fabric shadow/mid/light, trim, hair shadow/mid/light.
COLORS = {
    "player": ("#8e472b","#cd8052","#f6ae70", "#192f53","#285684","#457ca1","#f5bb58","#382323","#583323","#815038"),
    "amari": ("#773e40","#a86251","#d98a69", "#252136","#3a344a","#53485c","#bb5dfa","#251c2d","#473041","#725060"),
    "renzo": ("#bb6762","#e79573","#ffd0a5", "#332337","#49303c","#68424a","#ff563a","#34212d","#633133","#93503a"),
    "erix": ("#cc9184","#ecc0a7","#ffe0bf", "#8c99aa","#d4d9d9","#fff7ed","#648194","#19202a","#34424c","#596370"),
    "warren_ellis": ("#a36955","#d79672","#f9bc92", "#9f929b","#e0d4c5","#fff5df","#dba955","#837a86","#b5aeb0","#eee6d7"),
}
PANTS, DENIM, BOOT = "#292a3b", "#39394a", "#232335"
WHITE = "#fff4d9"

class Pixel:
    def __init__(self, image, x=0, y=0):
        self.d = ImageDraw.Draw(image)
        self.x, self.y = x,y

    def points(self, pts):
        return [(round(x+self.x), round(y+self.y)) for x,y in pts]

    def poly(self, pts, color, outline=None):
        self.d.polygon(self.points(pts), fill=color, outline=outline)

    def line(self, pts, color, width=1):
        self.d.line(self.points(pts), fill=color, width=width)

    def dot(self, x, y, color):
        self.d.point(self.points([(x,y)]), fill=color)


def curls(p, side, back, colors):
    hair, mid, light = colors[7:]
    # The stepped outer contour includes individually drawn tufts.
    p.poly([(-11,-1),(-10,-3),(-11,-5),(-9,-6),(-8,-9),(-6,-8),(-5,-11),(-2,-10),(0,-12),(2,-10),(4,-11),(6,-9),(8,-9),(8,-7),(10,-7),(10,-5),(12,-4),(10,-1),(11,0),(9,2),(8,5),(6,4),(6,1),(4,0),(3,2),(0,0),(-3,2),(-5,1),(-6,4),(-8,3),(-9,5),(-9,1)],hair,INK)
    if back:
        p.poly([(-10,0),(-7,-4),(6,-4),(10,0),(8,5),(6,7),(2,8),(-4,7),(-8,5)],hair,INK)
    if side:
        p.poly([(-9,-3),(1,-5),(1,-1),(-3,2),(-4,6),(-7,5),(-9,3)],hair)
    for x,y in [(-8,-4),(-5,-7),(-2,-8),(2,-9),(6,-7),(7,-4),(2,-5),(-2,-3)]:
        p.line([(x-1,y+1),(x,y-1),(x+2,y-1)],mid)
    p.line([(-6,-7),(-5,-9),(-3,-9)],light)
    p.line([(0,-9),(2,-10),(3,-9)],light)
    p.dot(-8,-4,light)


def braids(p, side, back, colors, left=False):
    hair, mid, light=colors[7:]
    accent=colors[6]
    p.poly([(-10,2),(-10,-3),(-8,-7),(-7,-8),(-5,-9),(-2,-10),(1,-11),(6,-10),(8,-7),(10,-5),(10,2),(8,5),(7,1),(6,-3),(3,-6),(0,-6),(-5,-5),(-7,-2),(-8,3)],hair,INK)
    if back:
        p.poly([(-9,1),(-6,-7),(3,-9),(8,-4),(9,4),(6,8),(1,8),(-4,6),(-7,7)],hair)
    for i, x in enumerate([-8,-5,-2,1,4,7]):
        y=-9+(abs(i-2)//2)
        p.line([(x-2,0 if back else -4),(x-1,y+2),(x+1,y),(x+2,y+1)],mid,2)
        p.dot(x,y+1,light)
    strand_x=-5 if back or left else 5
    p.line([(strand_x-1,-8),(strand_x+1,-9),(strand_x+2,-7),(strand_x+3,-4),(strand_x+3,0)],accent,2)
    p.dot(strand_x,-9,"#e49bff")
    if not left:
        x=7 if not back else -8
        p.line([(x,-3),(x+1,0),(x,3),(x+1,6),(x,9),(x+1,11)],"#71359d",2)
        p.line([(x,2),(x,4)],accent)
        p.dot(x,8,accent)


def spikes(p, colors, kind, side, back):
    hair, mid, light=colors[7:]
    p.poly([(-10,3),(-9,-1),(-12,-3),(-8,-5),(-10,-9),(-5,-7),(-3,-11),(-1,-9),(4,-12),(3,-9),(9,-10),(7,-7),(11,-6),(9,-4),(12,-3),(9,-1),(10,1),(7,1),(7,4),(4,1),(3,-3),(0,-1),(-1,2),(-3,-1),(-6,2),(-6,5)],hair,INK)
    for pts in [[(-9,-4),(-5,-6),(-5,-3)],[(-4,-7),(0,-9),(2,-8)],[(2,-5),(7,-8),(8,-8)],[(5,-3),(9,-5),(8,-3)]]:
        p.line(pts,mid,2)
    p.line([(-4,-8),(-1,-9),(0,-9)],light)
    if kind=="renzo":
        p.poly([(-9,-8),(-4,-6),(-6,-2)],"#f35032")
        p.line([(7,-6),(10,-8),(8,-5)],"#f77539")
    if kind=="erix":
        p.poly([(-10,1),(-8,-4),(-11,-4),(-7,-7),(-7,-10),(-4,-9),(-2,-11),(0,-10),(1,-9),(-1,-6),(0,-4),(-2,0),(-3,-2),(-6,3),(-6,1),(-8,5)],"#d4d8d6")
        p.line([(-8,-5),(-4,-8),(-1,-8)],WHITE,2)
        p.line([(-5,-2),(-4,-5),(-2,-7)],"#faf5e7")
    if kind=="warren_ellis":
        p.line([(-9,-2),(-5,-5),(-1,-5),(5,-9)],"#f7edda",2)
        p.line([(-6,-7),(-2,-7),(1,-9)],"#ddd4c7")


def head(image, who, cx, cy, side, back=False, left=False):
    c=COLORS[who]
    shadow,skin,lit=c[:3]
    p=Pixel(image,cx,cy)
    # Side profiles need nose, ear, a single eye and front cheek to read at 1x.
    if side:
        p.poly([(-8,-3),(-3,-7),(4,-7),(7,-3),(7,0),(9,3),(8,4),(7,4),(7,6),(4,8),(0,8),(-5,6),(-7,3)],shadow,INK)
        p.poly([(-4,-4),(4,-5),(6,-2),(6,1),(8,3),(6,4),(6,6),(4,7),(0,6),(-3,3)],skin)
        p.line([(3,-2),(5,-1)],INK)
        p.line([(4,1),(7,1)],WHITE,2)
        p.line([(6,1),(6,2)],INK,2)
        p.dot(7,1,"#66504a")
        p.line([(2,4),(3,5),(4,5)],lit)
        p.line([(-5,1),(-4,0),(-2,1),(-2,3),(-4,4)],shadow,2)
        p.dot(-3,1,lit)
        if who=="amari":
            p.line([(4,3),(5,4),(6,3)],c[6])
    elif back:
        p.poly([(-9,-3),(-6,-7),(6,-7),(9,-2),(9,3),(6,6),(4,8),(-4,8),(-7,5),(-9,3)],shadow,INK)
        p.line([(-6,5),(-2,7),(3,7),(6,5)],skin)
    else:
        p.poly([(-8,-5),(-5,-7),(4,-7),(8,-5),(8,-1),(9,0),(10,1),(9,4),(7,4),(6,6),(3,8),(-2,8),(-6,6),(-7,4),(-9,4),(-10,2),(-9,0),(-8,0)],shadow,INK)
        p.poly([(-7,-4),(0,-6),(7,-4),(7,1),(6,4),(4,6),(1,7),(-2,7),(-6,4)],skin)
        p.line([(-6,-2),(-5,-3),(-2,-2)],INK)
        p.line([(2,-2),(5,-3),(6,-2)],INK)
        for x in [-5,3]:
            p.line([(x,0),(x+2,0)],"#593746")
            p.line([(x,1),(x+3,1)],WHITE,2)
            p.line([(x+2,1),(x+2,2)],INK,2)
            p.dot(x+2,1,"#6a4051" if who=="amari" else "#593d35")
        p.dot(0,3,lit)
        p.line([(0,5),(2,5)],shadow)
        p.dot(-5,3,lit)
        if who=="amari":
            p.line([(-7,2),(-5,4),(-3,3)],c[6])
            p.line([(7,2),(5,4),(4,4)],c[6])
        if who=="warren_ellis":
            p.line([(-7,0),(-7,2),(-6,3),(-3,3),(-2,2),(-2,0),(2,0),(2,2),(3,3),(6,3),(7,2),(7,0)],INK)
            p.line([(-4,6),(-1,7),(2,7),(4,6)],"#d8cabc",2)
    hair_layer = Pixel(image,cx,cy-1) if not back and who!="amari" else p
    if who=="player":
        curls(hair_layer,side,back,c)
    elif who=="amari":
        braids(p,side,back,c,left)
    else:
        spikes(hair_layer,c,who,side,back)


def leg(image, who, hip, knee, foot, side, back, far):
    c=COLORS[who]
    p=Pixel(image)
    hx,hy=hip
    kx,ky=knee
    fx,fy=foot
    p.line([(hx,hy),(kx,ky),(fx,fy-2)],INK,7 if not side else 6)
    p.line([(hx,hy),(kx,ky),(fx,fy-3)],PANTS if far else DENIM,5)
    if not far:
        p.line([(hx-1,hy+1),(kx-2,ky),(kx-1,ky+2)],"#51495a")
        if who in ["player","renzo","amari"]:
            p.line([(hx+1,hy+2),(kx+1,ky)],c[6] if who!="amari" else "#804ba5")
    if who in ["player","amari"]:
        p.line([(fx,fy-4),(fx,fy-2)], c[0] if far else c[1],4)
    direction=1 if side else 0
    p.poly([(fx-3,fy-2),(fx+2,fy-2),(fx+3+direction,fy),(fx+3+direction,fy+2),(fx-3,fy+2),(fx-4,fy+1)],BOOT,INK)
    shoe = {"player":"#e0dbcf","amari":"#9656c6","renzo":"#bb4b3e","erix":"#d8dee1","warren_ellis":"#615262"}[who]
    p.line([(fx-2,fy+1),(fx+2+direction,fy+1)],shoe)
    if who=="player":
        p.line([(fx-1,fy-2),(fx+1,fy-2)],"#e6ae50")
        p.dot(fx+2,fy,"#fff5dc")
    elif who=="amari":
        p.dot(fx+2,fy,c[6])

def arm(image,who,shoulder,elbow,hand,side,back,far,has_watch):
    p=Pixel(image)
    c=COLORS[who]
    sx,sy=shoulder
    ex,ey=elbow
    hx,hy=hand
    p.line([(sx,sy),(ex,ey),(hx,hy)],INK,6)
    p.line([(ex,ey),(hx,hy)],c[0] if far else c[1],4)
    p.line([(hx-1,hy-1),(hx-1,hy+1),(hx+1,hy+1)],c[0] if far else c[1],2)
    p.line([(sx,sy),(ex,ey)],c[3] if far else c[4],5)
    if who in ["warren_ellis","amari","erix","renzo"]:
        p.line([(ex,ey),(hx,hy-3)],c[3] if far else c[4],4)
        if who in ["renzo","amari"]:
            p.line([(sx-1,sy),(ex-1,ey)],c[6])
    if who=="player":
        p.line([(ex-2,ey),(ex+1,ey)],"#c7ccd4",2)
        if has_watch:
            p.line([(hx-2,hy-2),(hx+1,hy-2)],"#423343",2)
            p.dot(hx,hy-2,"#6ee7fa")
    if not far:
        p.dot(hx-1,hy,c[2])

def torso(image,who,x,y,side,back):
    p=Pixel(image,x,y)
    c=COLORS[who]
    shadow,mid,light,trim=c[3:7]
    width=5 if side else 8
    p.poly([(-width+2,0),(-3,-2),(3,-2),(width,0),(width+1,3),(width,7),(width,12),(width-2,14),(-width,14),(-width-1,11),(-width,6),(-width-1,3)],shadow,INK)
    p.poly([(-width+1,0),(width-2,0),(width-2,5),(width-1,8),(width-2,12),(-width+1,12),(-width+2,7)],mid)
    if back:
        if who in ["player","amari"]:
            p.poly([(-width,-1),(-4,0),(3,0),(width-1,-1),(width-1,2),(2,5),(-1,5),(-width+2,2)],light,INK)
            p.line([(-width+1,0),(-3,2),(1,3),(width-2,0)],trim if who=="player" else "#776188")
        p.line([(-width+1,12),(width-1,12)],"#aeb8c3" if who=="player" else light)
    elif side:
        if who=="player":
            p.poly([(1,0),(4,-1),(5,8),(5,12),(2,12),(3,7)],"#e9dfcc")
            p.line([(2,1),(3,5),(2,12)],trim)
            p.poly([(-5,-1),(-3,-2),(1,-1),(3,1),(-1,4),(-5,3)],light,INK)
        else:
            p.line([(3,0),(3,10)],trim)
            p.line([(-4,0),(-2,2),(2,2)],light)
    else:
        if who=="player":
            p.poly([(-4,-1),(-1,1),(1,1),(4,-1),(3,12),(-3,12)],"#fff3d8")
            p.line([(-5,-1),(-3,4),(-4,12)],trim)
            p.line([(5,-1),(3,4),(4,12)],trim)
            p.line([(-3,0),(0,3),(2,1)],"#44647a")
            p.poly([(5,3),(6,2),(7,3),(6,5)],"#d8e8e3")
            p.line([(-7,10),(-5,8)],"#44b0dd")
            p.line([(5,9),(7,11)],"#398bb7")
            p.line([(-3,11),(0,12),(3,11)],"#c4c8cd")
        elif who=="amari":
            p.poly([(-5,0),(-1,1),(2,1),(5,-1),(3,4),(-2,5)],shadow,INK)
            p.line([(2,4),(1,12)],light)
            p.line([(-5,12),(-2,11)],"#53485c")
            p.line([(-6,7),(-4,5),(-4,9)],"#a85cea")
            p.line([(5,8),(6,10)],trim)
        elif who=="renzo":
            p.line([(-6,0),(-4,2),(-5,6),(-3,7),(-4,13)],trim)
            p.line([(6,1),(4,3),(5,5),(5,8),(4,10)],trim)
        else:
            p.poly([(-3,-1),(2,-1),(3,12),(-1,13),(-3,7)],"#302d3b")
            p.line([(-5,0),(-3,4),(-4,6),(-2,8),(-2,13)],trim)
            p.line([(5,0),(3,4),(4,6),(3,10)],trim)
    if who in ["warren_ellis","erix"]:
        p.poly([(-width+1,9),(-3,10),(-2,15),(-4,21),(-width-2,20)],mid,INK)
        p.poly([(3,10),(width,9),(width+2,20),(6,21),(3,19)],light,INK)
        p.line([(-width,19),(-4,20)],trim)
    p.line([(-3,-2),(-1,-1),(2,-1),(3,-2)],c[0],2)

DIRECTIONS = ("down","left","right","up")

def sprite(who, face, frame):
    image=Image.new("RGBA",(48,56))
    side=face in ("left","right")
    back=face=="up"
    moving=frame != 0
    phase=(frame-1)*pi/4
    wave=cos(phase) if moving else 0
    rise=round(-abs(sin(phase))*1.2) if moving else 0
    sway=0 if side else round(wave)
    cx,cy=23+sway,15+rise
    tx,ty=cx,24+rise
    # Side-view gate has long horizontal travel. In front view the foreshortened
    # trailing shin and the high passing knee show which foot bears weight.
    legs=[]
    arms=[]
    for index in [-1,1]:
        step=index*wave
        lift=max(0,sin(phase)*index) if moving else 0
        if side:
            hip=(23+index,36+rise)
            foot=(round(23+step*7+index*1.7),round(49-lift*3))
            knee=(round(23+step*3+lift*3+1),round(43-lift*3+rise/2))
            shoulder=(cx-index,ty+2)
            elbow=(round(cx-2-step*4),round(ty+6-lift))
            hand=(round(cx+1-step*6),round(ty+10-abs(step)*1.5))
        else:
            # The front/rear stride reverses in screen space, while the same
            # anatomical wrist still carries the Sync device in the back view.
            depth=step*(-1 if back else 1)
            hip=(cx+index*3,36+rise)
            foot=(round(23+index*4+sway*0.4),round(49+depth*1.3-lift*4))
            knee=(round(23+index*3+step),round(43+depth-lift*3+rise/2))
            shoulder=(cx+index*8,ty+2)
            elbow=(round(cx+index*(9+max(0,depth))),round(ty+6-depth))
            hand=(round(cx+index*(9-max(0,depth)*2)),round(ty+10-depth*2))
        far=(index==-1) if side else step<0
        legs.append((far,(hip,knee,foot)))
        arms.append((far,(shoulder,elbow,hand),index==(-1 if back or face=="left" else 1)))
    for far,points in sorted(legs,reverse=True):
        leg(image,who,*points,side,back,far)
    if side:
        arm(image,who,*arms[0][1],side,back,True,arms[0][2])
        torso(image,who,tx,ty,side,back)
        arm(image,who,*arms[1][1],side,back,False,arms[1][2])
    else:
        for far,points,watch in sorted(arms,reverse=True):
            arm(image,who,*points,side,back,far,watch)
        torso(image,who,tx,ty,side,back)
    head(image,who,cx+(1 if side else 0),cy,side,back,face=="left")
    return image.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if face=="left" else image


def portrait(who):
    """Key residual green matte from the official portrait and trim edge debris."""
    directory=ROOT/"public/assets/characters"/who
    source=directory/("reference/fullbody.png" if who=="player" else "portraits/neutral.png")
    pic=Image.open(source).convert("RGBA")
    red,green,blue,alpha=pic.split()
    # A small feather in the chroma rejection preserves drawn strands.
    green_amount=ImageChops.subtract(green,ImageChops.lighter(red,blue))
    alpha=ImageChops.subtract(alpha,green_amount.point(lambda n: min(255,max(0,(n-18)*8))))
    alpha=alpha.point(lambda n: 0 if n<45 else n)
    # The legacy renders have isolated residuals at all four edges. Derive the
    # crop from the central subject only, leaving its fine linework untouched.
    if who=="player":
        bounds=alpha.getbbox()
        if not bounds:
            raise ValueError(f"Empty portrait for {who}")
        x0,y0,x1,y1=bounds
        height=round((y1-y0)*.41)
        center=(x0+x1)//2
        bounds=(center-height//2,y0,center+height//2,y0+height)
    else:
        inset=10
        inner=alpha.crop((inset,inset,pic.width-inset,pic.height-inset)).filter(ImageFilter.MedianFilter(5)).getbbox()
        if not inner:
            raise ValueError(f"Empty portrait for {who}")
        x0,y0,x1,y1=[k+inset for k in inner]
        size=max(x1-x0,y1-y0)
        center=(x0+x1)//2
        bounds=(center-size//2,y0,center+(size+1)//2,y0+size)
    pic.putalpha(alpha)
    pic=pic.crop(bounds)
    pic.thumbnail((260,260),Image.Resampling.LANCZOS)
    tile=Image.new("RGBA",(260,260))
    tile.alpha_composite(pic,((260-pic.width)//2,260-pic.height))
    return tile


def main():
    for who in COLORS:
        mobile=who in ("player","amari")
        for face in DIRECTIONS if mobile else ("down",):
            dest=DEST/who/face
            dest.mkdir(parents=True,exist_ok=True)
            frames=[sprite(who,face,i) for i in range(9 if mobile else 1)]
            if len(set(im.tobytes() for im in frames)) != len(frames):
                raise ValueError(f"Repeated pose in {who}/{face}")
            for index,im in enumerate(frames):
                bbox=im.getbbox()
                if not bbox or bbox[0]<1 or bbox[1]<1 or bbox[2]>=48 or bbox[3]>=56:
                    raise ValueError(f"Clipped pose {who}/{face}/{index}: {bbox}")
                im.save(dest/f"{index:02d}.png",optimize=True)
        portrait(who).save(DEST/who/"portrait.webp",quality=91,method=6)
    print("Wrote 72 directional Bonder frames, three NPC stills, and five portraits.")


if __name__=="__main__":
    main()
