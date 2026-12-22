#!/usr/bin/env python3
"""Build all five cuts, once each, into a new scratch run. See README.md."""
import argparse
from datetime import datetime, timezone
import hashlib
import json
import os
from pathlib import Path
import re
import statistics
import subprocess
import sys
import timeit
import wave

sys.dont_write_bytecode = True
from examples import buy, evidence
from speech import cache_key, ROOT, VOICE
from stage import frame
from PIL import Image
from story import FILMS

HERE = Path(__file__).resolve().parent
SCRATCH = Path("/Volumes/SANDISK-APFS/door-scratch/c6-cascade-renders")
DEFAULT_PIP = "/Users/mh/.local/share/uv/python/cpython-3.12.16-macos-aarch64-none/bin/python3.12"
RATE, FPS, SECONDS = 24000, 25, 38
FFMPEG = ["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error"]
AUDIENCE = "A viewer who knows what a parcel sorter does and has never seen this course."


def save_json(path, value):
    path.write_text(json.dumps(value, indent=2, ensure_ascii=False) + "\n")


def command(args):
    return subprocess.check_output(args, text=True)


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def stamp(seconds):
    ms = round(seconds * 1000)
    return f"00:00:{ms//1000:02d}.{ms%1000:03d}"


def paper_share(path):
    # Sample decoded phone frames. Allow the small color changes of YUV 4:2:0.
    with Image.open(path) as picture:
        sample = picture.convert("RGB").resize((98, 173))
        pixels = sample.tobytes()
    colors = zip(pixels[0::3], pixels[1::3], pixels[2::3])
    matches = sum(max(abs(v - edge) for v, edge in zip(rgb, (250,248,244))) <= 7
                  for rgb in colors)
    return matches / (sample.width * sample.height)


def timeline(part, cache, work):
    lines = [line for scene in FILMS[part - 1].scenes for line in scene.lines]
    samples = []
    for line in lines:
        with wave.open(str(cache / (cache_key(line) + ".wav"))) as w:
            assert (w.getframerate(), w.getnchannels(), w.getsampwidth()) == (RATE, 1, 2)
            samples.append(w.readframes(w.getnframes()))
    # Scale voice timing with pitch-preserving WSOLA. Keep natural syllable
    # lengths within each line and reserve time for looking before each beat.
    target_voice = SECONDS * (.749 if part in (2, 3, 5) else .741)
    # The final comparison appears halfway through Part 5. Keep the replay
    # hidden through 19 s even when the two opening scenes have shorter lines.
    chunks = [samples[:4], samples[4:]] if part == 5 else [samples]
    chunk_frames = SECONDS * RATE // len(chunks)
    lead, between = RATE, int(RATE * .32)
    raw, beats, cues = bytearray(), [], []
    for chunk in chunks:
        tempo = sum(len(s) for s in chunk) * len(chunks) / (2 * RATE * target_voice)
        utterances = []
        for sample in chunk:
            adjusted = subprocess.run(FFMPEG + ["-f","s16le","-ar",str(RATE),"-ac","1","-i","pipe:0",
                      "-af",f"atempo={tempo:.7f}","-f","s16le","pipe:1"],
                      input=sample, stdout=subprocess.PIPE, check=True).stdout
            utterances.append(adjusted)
        scenes = len(chunk) // 2
        quiet = chunk_frames - sum(len(s)//2 for s in utterances)
        tail, remainder = divmod(quiet - scenes * (lead + between), scenes)
        assert tail > 0
        for beat in range(scenes):
            beats.append(len(raw)/(2*RATE))
            raw.extend(bytes(2*lead))
            for i in range(2):
                start = len(raw)/(2*RATE)
                raw.extend(utterances[2*beat+i])
                cues.append((start, len(raw)/(2*RATE), lines[len(cues)]))
                if i == 0:
                    raw.extend(bytes(2*between))
            raw.extend(bytes(2 * (tail + (remainder if beat == scenes-1 else 0))))
    assert len(raw) == 2 * SECONDS * RATE
    with wave.open(str(work / "voice.wav"), "wb") as out:
        out.setparams((1,2,RATE,0,"NONE","not compressed"))
        out.writeframes(raw)
    return beats+[SECONDS], cues


def build(part, cache, run):
    film = FILMS[part-1]
    work, docs = run / film.slug, HERE / film.slug
    work.mkdir()
    docs.mkdir(exist_ok=True)
    beats, cues = timeline(part,cache,work)
    truth = evidence()
    vtt = "WEBVTT\n\n" + "\n\n".join(f"{stamp(a)} --> {stamp(b)}\n{s}" for a,b,s in cues) + "\n"
    (docs/"short.vtt").write_text(vtt)
    segments = [f"# {film.title}\n"]
    for i,scene in enumerate(film.scenes):
        kind = "output" if scene.output else "picture"
        if part==5 and i in (0,2):
            kind = "picture" if i==0 else "output"
        marker = f"{kind}, answer" if i==film.answer else kind
        segments += [f"**00:{round(beats[i]):02d}**",
                     f"*On screen [{marker}]: {scene.picture}*", " ".join(scene.lines)]
    (docs/"transcript.md").write_text("\n\n".join(segments)+"\n")

    # Change a frame only when a cue changes or a diagram moves. ffconcat
    # holds clean frames. The final master has a constant playback rate.
    steps = {0, FPS*SECONDS}
    for a,b,_ in cues:
        steps.update([round(a*FPS),round(b*FPS)])
    for a,b in zip(beats,beats[1:]):
        steps.update(round((a+(b-a)*k/20)*FPS) for k in range(20))
    bounds = sorted(steps)
    concat = ["ffconcat version 1.0"]
    max_words, min_px = 0, 1920
    for n,(first,last) in enumerate(zip(bounds,bounds[1:])):
        t=first/FPS
        # Quantise scene and caption boundaries to the same frame clock.
        beat=max(i for i,start in enumerate(beats[:-1]) if round(start*FPS)<=first)
        caption=next((v for a,b,v in cues if round(a*FPS)<=first<round(b*FPS)), "")
        progress=max(0,min(1,(t-beats[beat])/(beats[beat+1]-beats[beat])))
        result=frame(part,beat,film.scenes[beat],progress,caption,truth)
        file=f"still-{n:03}.png"
        result.image.save(work/file, compress_level=1)
        max_words=max(max_words,result.words)
        min_px=min(min_px,result.smallest)
        concat.extend([f"file '{file}'",f"duration {(last-first)/FPS:.6f}"])
    concat.append(f"file '{file}'")
    (work/"stills.ffconcat").write_text("\n".join(concat)+"\n")
    master=work/(film.slug+".mp4")
    command(FFMPEG+["-f","concat","-safe","0","-i",work/"stills.ffconcat","-i",work/"voice.wav",
           "-vf",f"fps={FPS}","-t",str(SECONDS),"-c:v","libx264","-threads","2","-preset","veryfast","-crf","19",
           "-pix_fmt","yuv420p","-c:a","aac","-b:a","112k","-movflags","+faststart",master])
    command(FFMPEG+["-i",master,"-f","null","-"])
    streams=json.loads(command(["ffprobe","-v","error","-show_entries","stream=codec_name,width,height,duration,r_frame_rate",
                             "-of","json",master]))["streams"]
    assert (streams[0]["width"],streams[0]["height"])==(1080,1920)
    assert abs(float(streams[0]["duration"])-SECONDS)<1/FPS
    assert abs(float(streams[1]["duration"])-SECONDS)<1/FPS
    frames=work/"phone-frames"
    frames.mkdir()
    # One frame for each spoken cue, plus the actual opening without captions.
    keyframes = {2: [22.0], 5: [18.96, 19.8]}.get(part, [])
    for at in sorted([0] + [(a+b)/2 for a,b,_ in cues] + keyframes):
        command(FFMPEG+["-ss",f"{at:.3f}","-i",master,"-vf","scale=390:-1","-frames:v","1",
                        frames/f"{at:06.3f}s.png"])
    minimum_paper = min(paper_share(path) for path in frames.glob("*.png"))
    assert minimum_paper >= .45
    packet=work/"cold"
    command(["node",ROOT/"scripts/cold-read.mjs","pack","--audience",AUDIENCE,"--film",master,
             "--frames",frames,"--out",packet,docs/"short.vtt"])
    meter=json.loads(command([sys.executable,ROOT/"scripts/course-video/cutmeter.py",docs/"short.vtt",
                      docs/"transcript.md","--video",master,"--short","--json"]))
    speech=sum(b-a for a,b,_ in cues)
    # Distinguish deliberate rests from shorter natural spaces inside speech.
    detector=subprocess.run(["ffmpeg","-hide_banner","-i",master,"-vn","-af","silencedetect=n=-40dB:d=0.30",
                            "-f","null","-"],capture_output=True,text=True,check=True).stderr
    quiet=sum(float(v) for v in re.findall(r"silence_duration: ([\d.]+)",detector))
    wpm=meter["wpm_while_speaking"]
    assert 25 <= 100*quiet/SECONDS <= 30, f"Detected quiet: {100*quiet/SECONDS:.2f}%"
    assert 25 <= 100*(1-speech/SECONDS) <= 30
    assert meter["words"]<=56 and wpm<=125 and meter["words"]/SECONDS<=1.5
    assert meter["real_share"]>=.5 and meter["answer_at"]<=20
    metrics={
        "master_sha256":sha(master),"render":str(master.relative_to(run.parent)),
        "streams":streams,"voice":VOICE,"spoken_words":meter["words"],"speech_seconds":round(speech,3),
        "speaking_wpm":wpm,"first_voice_seconds":cues[0][0],"authored_silence_percent":round(100*(1-speech/SECONDS),2),
        "detected_quiet_percent_40dB_300ms":round(100*quiet/SECONDS,2),
        "max_noncaption_words_per_frame":max_words,"min_label_px":min_px,"background":"#FAF8F4",
        "min_decoded_paper_percent_sampled":round(minimum_paper*100,2),
        "answer_segment_starts_seconds":round(beats[film.answer],3),"cutmeter_real_output_fraction":meter["real_share"],
        "vtt_sha256":sha(docs/"short.vtt"),"transcript_sha256":sha(docs/"transcript.md"),
        "full_decode":"pass","phone_review_frames":str(frames.relative_to(run.parent)),
    }
    if part==3:
        repeats=timeit.repeat(lambda:buy(4,3,2),number=100000,repeat=7)
        metrics["example_guard_median_microseconds_per_call"]=round(statistics.median(repeats)*1e6/100000,4)
    save_json(docs/"metrics.json",metrics)
    save_json(work/"cutmeter.json",meter)
    save_json(work/"fixture-output.json",truth)
    print(f"{film.slug}: {meter['words']} words, {wpm} speaking wpm, {metrics['authored_silence_percent']}% rests, "
          f"{metrics['detected_quiet_percent_40dB_300ms']}% detected quiet; {master}",flush=True)


if __name__ == "__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("parts",type=int,nargs="*",choices=range(1,6))
    p.add_argument("--scratch",type=Path,default=SCRATCH)
    options=p.parse_args()
    cache=options.scratch/"voice-cache"
    env={**os.environ,"PYTHONDONTWRITEBYTECODE":"1","OMP_NUM_THREADS":"1"}
    subprocess.run([os.environ.get("PIP_PYTHON",DEFAULT_PIP),HERE/"speech.py",cache],env=env,check=True)
    run=options.scratch/datetime.now(timezone.utc).strftime("render-%Y%m%dT%H%M%S%fZ")
    run.mkdir(parents=True)
    for part in options.parts or range(1,6):
        build(part,cache,run)
