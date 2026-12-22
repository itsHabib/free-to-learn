"""Build the landscape parcel-desk episode from the five-rung reference replay."""
import argparse
import json
import math
import os
from pathlib import Path
import subprocess
import sys
import wave

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
COURSE = HERE.parent.parent
sys.path.insert(0, str(COURSE.parents[1] / 'scripts/course-video'))
from pip_speech import RATE, load_model, write_line

# Each pair is a timed breath group, also used as selectable captions.
SCENES = [
    ('Which desk kept people waiting?', [
        'Welcome to Free to Learn. You run a parcel desk with two pickup lanes.',
        'A printed sorting table and a small trained model both send every parcel out.',
        'Which one kept people waiting longer? Watch what happens to the next parcel.']),
    ('The next parcel inherits a queue', [
        'The table sends westbound parcels west. This one has a detour. East would clear it sooner.',
        'Look at the next arrival. The table still has work lined up in the west lane.',
        'The trained model noticed the detour and sent that parcel east. Its lanes are clear.']),
    ('A confident choice can overfill a lane', [
        'Try a different arrival. East already has eight units of work. The lane holds nine.',
        'The quick model suggests east. Preview the load before you send the parcel.',
        'Ten would overflow. The rule blocks that move. A slower planner finds room in the other lane.']),
    ('Keep each shift together', [
        'A shift is one sequence of arrivals. Neighbors in the sequence share the same queues.',
        'If half a shift slips into practice and half into the exam, the exam can reward remembering that shift.',
        'Train on whole shifts. On others, measure how often confident guesses are wrong.',
        'Set the lowest score you trust. Below it, ask the planner, even if both lanes have room. Keep the final shifts sealed.']),
    ('Replay the whole shift', [
        'Now open those sealed shifts. Give every desk the same arrivals. Let its own choices build its queues.',
        'Try a sorting table, a tree that asks whether the label says west, and the trained model.',
        'Add the work ahead of each parcel, including its own. A shorter bar means less total waiting in this simulation.']),
    ('Change one thing: close a lane', [
        'The trained model cut waiting here. Tomorrow a pickup lane might close.',
        'Before choosing a winner again, predict which desk will ask for help. Replay the closure with the same rules.',
        'A desk that defers a parcel skips its wait. Compare both the waiting time and the number dispatched.']),
]
DESCRIPTIONS = [
    'Both dispatch tickets show the number of parcels dispatched in the sealed replay.',
    'Work left at the next arrival in the west lane compares the two policies on the first sealed shift.',
    'A separate guard probe projects the load beyond the lane limit. The rejected parcel takes the west lane.',
    'Whole shift tickets are divided into training, calibration and sealed test groups.',
    'The three bars use total wait from the three closed-loop replays with equal dispatch counts.',
    'An east-lane closure poses a new case for the learner to replay.',
]
PAPER, INK, GREEN, RUST, PALE = '#FAF8F4', '#192E30', '#247367', '#A34427', '#DFDED2'
NAMES = {'lookup': 'Sorting table', 'stump': 'One-question tree', 'specialist': 'Trained model'}
FONTS = COURSE.parent / 'tiny-gpu/films/fonts'
def font(size, bold=False):
    return ImageFont.truetype(str(FONTS / ('barlow-semibold.ttf' if bold else 'barlow-medium.ttf')), size)

def picture(scene, data, phase):
    frame = Image.new('RGB', (1920, 1080), PAPER)
    d = ImageDraw.Draw(frame)
    def label(x, y, value, size, color=INK, anchor='lm', bold=False):
        d.text((x,y), str(value), font=font(size,bold), fill=color, anchor=anchor)
    def units(x, y, total, color):
        for i in range(total):
            left = x + i * 75
            d.rounded_rectangle((left,y-33,left+66,y+33),8,fill=color)
            d.line((left+36,y-30,left+36,y-12), fill=PAPER, width=7)
    label(118,128,SCENES[scene][0],82,bold=True)
    if scene == 0:
        for row, name in enumerate(['lookup','specialist']):
            y = 350 + 260*row
            label(135,y,NAMES[name],61)
            d.rounded_rectangle((797,y-75,1590,y+75),25,outline=GREEN,width=6)
            label(1193,y,str(data['results'][name]['dispatched'])+' dispatched',73,GREEN,'mm',True)
    elif scene == 1:
        label(130,278,'Work left at the next arrival',53)
        label(870,355,'East',53,GREEN)
        label(1310,355,'West',53,GREEN)
        for row, name in enumerate(['lookup','specialist']):
            y = 470+240*row
            next_input = data['results'][name]['trace'][2]['input']
            label(135,y,NAMES[name],61)
            for x,side in [(870,'east'),(1310,'west')]:
                n=next_input[side]
                d.line((x,y+43,x+245,y+43),fill=PALE,width=8)
                if n: units(x,y,n,RUST)
                else: label(x,y,'Empty',57,GREEN)
    elif scene == 2:
        g=data['guard']
        for i,n in enumerate([g['before'],g['projected']]):
            y=395+i*230
            label(135,y,['Current load','Proposed load'][i],64)
            units(760,y,n, GREEN if i==0 else RUST)
        d.line((1430,300,1430,710), fill=INK,width=8)
        label(1430,270,'Limit 9',50,INK,'mm')
        if phase:
            label(1695,805,'Reroute '+g['lane'],60,GREEN,'rm',True)
    elif scene == 3:
        for i,(key, name) in enumerate([('train','Learn'),('calibration','Set trust cutoff'),('test','Sealed exam')]):
            y=330+i*202
            label(135,y,name,62)
            units(798,y,data['shifts'][key], [GREEN,'#587994',RUST][i])
    elif scene == 4:
        maximum=max(r['totalWait'] for r in data['results'].values())
        for row,(name,result) in enumerate(data['results'].items()):
            y=337+row*195
            label(135,y,NAMES[name],60)
            width=round(670*result['totalWait']/maximum)
            d.rounded_rectangle((740,y-35,740+width,y+35),8,fill=GREEN if name=='specialist' else '#778886')
            label(795+width,y,result['totalWait'],67,bold=True)
        label(137,585,'Westbound?',39,GREEN)
        label(740,880,'Total wait in work units',48)
    else:
        for row,(name,tag,color) in enumerate([('East','Closed',RUST),('West','Open',GREEN)]):
            y=385+row*265
            label(135,y,name+' pickup',66)
            d.line((720,y,1570,y),fill=PALE,width=20)
            d.rounded_rectangle((950,y-68,1390,y+68),26,fill=color)
            label(1170,y,tag,76,PAPER,'mm',True)
    return frame

def stamp(seconds):
    ms=round(seconds*1000)
    return f'00:{ms//60000:02}:{ms//1000%60:02}.{ms%1000:03}'

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('output', type=Path, help='fresh output folder')
    parser.add_argument('--tooling',type=Path, default=Path(os.environ.get('KOKORO_TOOLING','/Volumes/CLAUDE-WORK/ftl-island-lessons-20261122/tooling')))
    args=parser.parse_args()
    dest=args.output.resolve()
    dest.mkdir(parents=True,exist_ok=False)
    data=json.loads(subprocess.check_output(['node',HERE/'replay.mjs']))
    (dest/'replay.json').write_text(json.dumps(data,indent=2)+'\n')
    model=load_model(args.tooling)
    audio=bytearray()
    cues,transcript,segments=[],[],[]
    def pause(t): audio.extend(b'\0\0'*round(t*RATE))
    def now(): return len(audio)/2/RATE
    for index,(heading,lines) in enumerate(SCENES):
        start=now()
        pause(1.1)
        for j,line in enumerate(lines):
            path=dest/f'{index+1}-{j+1}.wav'
            write_line(model,line,path,voice='af_heart',speed=.65,trim_padding=True)
            at=now()
            with wave.open(str(path),'rb') as f: audio.extend(f.readframes(f.getnframes()))
            cues.append(f'{stamp(at)} --> {stamp(now())}\n{line}')
            pause(.75)
        pause(1.2)
        # Use whole video frames at 24 fps; the assembled audio stays aligned.
        count=math.ceil((now()-start)*24)
        pause(count/24-(now()-start))
        for phase,duration in enumerate([count//2,count-count//2]):
            path=dest/f'scene-{index+1}-{phase}.png'
            picture(index,data,phase).save(path)
            segments.append(f"file '{path.name}'\nduration {duration/24:.7f}")
        marker='picture' if index==5 else 'output'
        transcript.append(f'**{int(start)//60:02}:{int(start)%60:02}**\n\n*On screen [{marker}]: {DESCRIPTIONS[index]}*\n\n'+' '.join(lines))
    with wave.open(str(dest/'narration.wav'),'wb') as f:
        f.setparams((1,2,RATE,0,'NONE','not compressed'))
        f.writeframes(audio)
    for name,content in [('english.vtt','WEBVTT\n\n'+'\n\n'.join(cues)+'\n'),('transcript.md','# Which parcel desk kept people waiting?\n\n'+'\n\n'.join(transcript)+'\n')]:
        (HERE/name).write_text(content)
        (dest/name).write_text(content)
    (dest/'shots.txt').write_text('\n'.join(segments)+f"\nfile '{path.name}'\n")
    subprocess.run(['ffmpeg','-v','error','-f','concat','-safe','0','-i','shots.txt','-i','narration.wav','-i','english.vtt',
        '-map','0:v','-map','1:a','-map','2:s','-c:v','libx264','-preset','fast','-threads','2','-r','24',
        '-pix_fmt','yuv420p','-c:a','aac','-c:s','mov_text','-metadata:s:s:0','language=eng','-movflags','+faststart',
        '-t',str(now()),'parcel-desk-replay.mp4'],cwd=dest,check=True)
    print(dest/'parcel-desk-replay.mp4')
if __name__=='__main__': main()
