"""Portrait stage. Barlow and original parcel diagrams on warm paper."""
from functools import lru_cache
import math
from pathlib import Path
import re

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[4]
FONTS = ROOT / "courses/tiny-gpu/films/fonts"
PAPER, INK, MUTED = "#FAF8F4", "#182F35", "#4A6266"
TEAL, MINT = "#086B66", "#D2EAE0"
RUST, BLUSH = "#9F4432", "#F3D8C9"
OCHRE, GOLD = "#88571D", "#F4D69C"
RULE, WHITE = "#CBBFAE", "#FFFDFA"


@lru_cache(maxsize=80)
def font(size, bold=True):
    return ImageFont.truetype(str(FONTS / ("barlow-semibold.ttf" if bold else "barlow-medium.ttf")), size)


class Stage:
    def __init__(self):
        self.image = Image.new("RGB", (1080, 1920), PAPER)
        self.d = ImageDraw.Draw(self.image)
        self.words = 0
        self.smallest = 1920

    def label(self, x, y, value, size=52, color=INK, anchor="mm", bold=True, caption=False):
        value = str(value)
        f = font(size, bold)
        box = self.d.textbbox((x, y), value, font=f, anchor=anchor)
        if not (28 <= box[0] and box[2] <= 1052 and box[1] >= 20 and box[3] <= 1900):
            raise ValueError(f"Clipped text {value!r} at {box}")
        if not caption:
            self.words += len(re.findall(r"[\w%]+(?:[./-][\w%]+)*", value))
            self.smallest = min(self.smallest, size)
        self.d.text((x, y), value, font=f, fill=color, anchor=anchor)

    def line(self, pts, color=INK, w=5):
        self.d.line(pts, fill=color, width=w, joint="curve")

    def round(self, coords, fill=WHITE, color=INK, w=4, radius=23):
        self.d.rounded_rectangle(coords, radius, fill=fill, outline=color, width=w)

    def wrap(self, text, size, width, bold):
        lines = []
        for word in text.split():
            trial = (lines[-1] + " " + word) if lines else word
            if lines and font(size,bold).getlength(trial) <= width:
                lines[-1] = trial
            else:
                lines.append(word)
        return lines

    def heading(self, part, title):
        self.label(84, 190, f"MAILROOM  /  {part:02d}", 40, MUTED, "lm")
        self.line((84, 245, 996, 245), RULE, 3)
        for n,line in enumerate(self.wrap(title, 82, 910, True)):
            self.label(82, 350 + n * 86, line, 82, anchor="lm")

    def caption(self, line):
        if not line:
            return
        lines = self.wrap(line, 58, 855, False)
        assert len(lines) <= 3, line
        for n,txt in enumerate(lines):
            self.label(540, 1540 + n*75, txt, 58, INK, bold=False, caption=True)

    def parcel(self, x, y, scale=1, kind="plain"):
        # A folded carton: light top, paper front, inked side, sealing tape.
        def points(coords):
            return [(round(x + a*scale), round(y + b*scale)) for a,b in coords]
        def face(coords, fill):
            pts=points(coords)
            self.d.polygon(pts, fill=fill)
            self.line(pts+[pts[0]], INK, max(2,round(4*scale)))
        face([(-91,-34),(32,-66),(97,-38),(-26,0)], "#F4D8A7")
        face([(-91,-34),(-26,0),(-26,88),(-91,53)], "#B9956B")
        face([(-26,0),(97,-38),(97,51),(-26,88)], "#E2BF8A")
        face([(-59,-44),(-37,-50),(27,-20),(7,-13)], "#F8EAD3")
        face([(7,-13),(27,-20),(27,9),(7,16)], "#F8EAD3")
        if kind == "glass":
            # Keep the handling mark readable even on the smallest belt cartons.
            cx, cy = round(x + 31*scale), round(y + 24*scale)
            self.round((cx-24,cy-25,cx+24,cy+25),GOLD,OCHRE,3,6)
            self.d.polygon([(cx-16,cy-20),(cx+16,cy-20),(cx+11,cy-4),
                            (cx+4,cy+3),(cx-4,cy+3),(cx-11,cy-4)],fill=INK)
            self.line((cx,cy,cx,cy+19),INK,5)
            self.line((cx-10,cy+19,cx+10,cy+19),INK,5)
        elif kind in ("customs","large"):
            face([(46,4),(80,-6),(80,25),(46,35)], TEAL)
        else:
            face([(46,4),(80,-6),(80,25),(46,35)], WHITE)

    def arrow(self, x1, y1, x2, y2, color=TEAL):
        self.line((x1,y1,x2,y2),color,7)
        a=math.atan2(y2-y1,x2-x1)
        self.d.polygon([(x2,y2),(x2-25*math.cos(a-.5),y2-25*math.sin(a-.5)),
                        (x2-25*math.cos(a+.5),y2-25*math.sin(a+.5))], fill=color)

    def tag(self, x, y, text, fg=TEAL, bg=MINT, size=46):
        half=font(size).getlength(text)/2+30
        self.round((x-half,y-52,x+half,y+52),bg,fg,3,13)
        self.label(x,y,text,size,fg)

    def coin(self,x,y,live=True):
        self.d.ellipse((x-48,y-48,x+48,y+48), fill=GOLD if live else PAPER, outline=OCHRE if live else RULE,width=5)
        if live:
            self.d.ellipse((x-34,y-34,x+34,y+34),outline=OCHRE,width=3)
            self.line((x-7,y-16,x+8,y-21,x+8,y+20),OCHRE,6)
            # The hand-drawn numeral on the coin is visible text too.
            self.words += 1
            self.smallest = min(self.smallest, 41)

    def ticket(self,x,y,number):
        self.round((x-160,y-72,x+160,y+72), WHITE, INK)
        self.label(x-128,y,number,58,anchor="lm")
        for i,w in enumerate([3,9,5,4,10,4,7,3,8]):
            self.d.rectangle((x-5+i*11,y-35,x-5+i*11+w,y+35),fill=INK)


def queue(s, beat, p, t):
    n, customs = t["planner_reviews"]
    rates = t["seconds_per_parcel"]
    if beat == 0:
        for i,kind in enumerate(t["parcels"]):
            s.parcel(185+158*i,865,0.77,kind)
        s.label(540,1080,"4 domestic   ·   1 customs",52)
        s.tag(540,654,"Senior planner reviews all five",RUST,BLUSH)
    elif beat == 1:
        for name, y, color in (("Fast sorter",680,TEAL),("Senior planner",1020,RUST)):
            s.label(86,y,name,55,color,"lm")
            s.label(974,y,f"{rates[name]}s per parcel",50,color,"rm")
        for i in range(n-1): s.parcel(175+i*134+154*p,809,0.63)
        s.parcel(211+78*p,1140,.65,"customs")
        for y in (930,1255): s.line((85,y,980,y),RULE,3)
    elif beat == 2:
        s.parcel(305,900,1.75,"customs")
        s.arrow(515,910,650,910)
        s.tag(810,912,"Customs")
        s.label(540,1215,"1 planner review",60)
    else:
        all_time, customs_time = t["planner_seconds"]
        receipt(s, "Senior planner", [("All parcels",f"{n} reviews · {all_time}s"),
                                     ("Customs only",f"{customs} review · {customs_time}s")],p)


def receipt(s, title, rows, p):
    s.round((110,590,970,1282),WHITE,RULE,4,18)
    if title:
        s.label(170,685,title,56,anchor="lm")
        s.line((170,755,910,755),RULE,4)
    for i,(name,val) in enumerate(rows):
        y=(866 if title else 782)+i*126
        color=TEAL if i==len(rows)-1 else MUTED
        s.label(170,y,name,52,color,"lm")
        s.label(900,y,val,72,color,"rm")


def sorter(s, beat, p, t):
    if beat == 0:
        s.parcel(536,860,2.1,"customs")
        s.label(540,1110,"Overseas return",56)
        s.tag(540,1240,"Domestic stamp?",RUST,BLUSH)
    elif beat == 1:
        s.round((130,650,950,1165),WHITE,INK)
        s.label(540,744,"Domestic stamp",66)
        s.label(540,917,f'{t["confidence"]}%',145,TEAL)
        if p>.48: s.tag(540,1160,"Rejected at customs",RUST,BLUSH)
    elif beat == 2:
        s.label(540,685,f'{t["wrong"]} returns rejected',56,RUST)
        for i in range(t["wrong"]):
            x=260+280*i
            s.parcel(x,850,1.0,"customs")
            s.line((x-30,1000,x+30,1060),RUST,12)
            s.line((x-30,1060,x+30,1000),RUST,12)
    else:
        s.parcel(290+70*p,900,1.4,"customs")
        s.arrow(520,935,674,935)
        s.tag(815,935,"Senior planner")
        s.label(540,1195,"Overseas return",55)


def wallet(s,beat,p,t):
    n=t["before"] if beat!=1 else t["short_wallet"][1]
    s.round((138,736,942,1060), MINT if n else WHITE, TEAL if n else MUTED,5,32)
    s.label(540,810,"Postage wallet",51,TEAL if n else MUTED)
    for i in range(4): s.coin(344+130*i,940,live=i<n)
    if beat==0: s.tag(540,1195,"Label costs at least 3 coins",OCHRE,GOLD)
    elif beat==1: s.tag(540,1195,"Senior planner holds parcel",RUST,BLUSH)
    elif beat==2:
        s.label(540,1170,f'Basic stamp: {t["price"]} coins',60)
        s.label(540,1260,f'{n} coins fit',52,TEAL)
    else:
        price, fee = t["price"], t["surcharge"]
        s.tag(540,1170,f"{price} + {fee} fee = {price+fee} coins · blocked",RUST,BLUSH)


def scans(s,beat,p,t):
    if beat in (0,3):
        good,total=t["sibling_score" if beat==0 else "grouped_score"]
        s.round((130,620,950,1205), WHITE, RULE)
        s.label(540,740,"Test scans correct",58)
        s.label(540,920,f"{good} / {total}",136,TEAL if beat==0 else RUST)
        s.label(540,1098,f"{total} test scans scored" if beat==0 else "New parcels",54,MUTED)
        return
    s.label(292,655,"Practice",54)
    s.label(782,655,"Test",54)
    s.line((540,710,540,1200),RULE,4)
    groups=[("A","G"),("A","G")] if beat==2 else [("A","A"),("G","G")]
    for n,(left,right) in enumerate(groups):
        s.ticket(295,835+n*202,left)
        s.ticket(780,835+n*202,right)
    s.label(540,1288,"Whole parcels" if beat==2 else "Same tracking ID",55,TEAL if beat==2 else RUST)


REPLAY_COLUMNS = (164, 314, 464, 614, 764, 914)


def batch(s, rail_y, parcels):
    for x, (large, glass) in zip(REPLAY_COLUMNS, parcels):
        scale = .66 if large else .53
        s.parcel(x, rail_y - scale * 88, scale, "glass" if glass else "plain")


def parcel_order(s, y):
    s.label(214,y,"Parcels #1 to #6",48,TEAL,"lm")
    s.arrow(550,y,878,y)


def glass_jam(s, p, parcels):
    rail_y = 1040
    big_x, glass_x = REPLAY_COLUMNS[1], REPLAY_COLUMNS[3]
    stopped = p >= .5
    s.round((93,rail_y,987,1114),WHITE,INK,5,37)
    angle = 720 * min(p, .5)
    for x in range(134,987,90):
        s.d.ellipse((x-18,1059,x+18,1095),outline=MUTED,width=4)
        s.d.arc((x-11,1066,x+11,1088),angle,angle+100,fill=MUTED,width=4)
    # Draw the leaders behind the cartons so they meet the upper outlines.
    s.line((big_x,824,big_x,950),MUTED,5)
    s.line((glass_x,824,glass_x,971),RUST if stopped else OCHRE,6)
    s.label(big_x,795,"#2 Big box",48,MUTED)
    s.tag(glass_x,770,"#4 Fragile glass",RUST if stopped else OCHRE,BLUSH if stopped else GOLD,48)
    batch(s,rail_y,parcels)
    if stopped:
        s.line((glass_x-13,1064,glass_x+13,1090),RUST,6)
        s.line((glass_x-13,1090,glass_x+13,1064),RUST,6)
    parcel_order(s,1225)


def replay_row(s, y, text, delivered):
    s.label(112,y,text,56,anchor="lm")
    for i,x in enumerate(REPLAY_COLUMNS):
        if i < delivered:
            s.round((x-54,y+65,x+54,y+141),MINT,TEAL,4,14)
            s.line((x-24,y+104,x-8,y+121,x+26,y+84),TEAL,8)
        elif i == delivered:
            s.round((x-54,y+65,x+54,y+141),BLUSH,RUST,5,14)
            s.line((x-17,y+86,x+17,y+120),RUST,8)
            s.line((x-17,y+120,x+17,y+86),RUST,8)
        else:
            s.round((x-54,y+65,x+54,y+141),PAPER,RULE,3,14)


def belt(s, beat, p, t):
    zone, size, trained = t["delivered"]
    parcels = t["replay_parcels"]
    if beat==0:
        s.tag(540,620,"Same batch")
        for i,x in enumerate(REPLAY_COLUMNS, 1):
            s.label(x,727,f"#{i}",44,MUTED)
        for y in (875,1075,1275):
            s.line((98,y,982,y),RULE,4)
            batch(s,y,parcels)
        parcel_order(s,1380)
    elif beat==1:
        glass_jam(s,p,parcels)
    elif beat==2:
        replay_row(s,630,"By zone: big box jams",zone)
        replay_row(s,925,"By size: glass jams belt",size)
        replay_row(s,1220,"Trained Fast sorter: size + glass",trained)
    else:
        receipt(s,"",list(zip(("By zone","By size","Fast sorter"),t["delivered"])),p)
        s.label(540,1380,"Interactive studio: freetolearn.world",56,TEAL)



def frame(part, beat, scene, progress, caption, truth):
    stage=Stage()
    stage.heading(part,scene.heading)
    [queue, sorter, wallet, scans, belt][part-1](stage,beat,progress,truth)
    stage.caption(caption)
    if stage.words > 18 or stage.smallest < 40:
        raise ValueError(f"Part {part} beat {beat+1}: {stage.words} words / {stage.smallest}px")
    return stage
