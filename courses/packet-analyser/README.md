# Read the wire: build a packet analyser

Early edition · ten lessons. Human learner trials are pending.

A client asks `harbour.test` for `tides.txt`. Parts of the reply have arrived, but the client still can't read the start of the file. Which packet lets it begin? You have a capture, a saved recording of packets from a simulated network. You'll build `peek` to read it and follow the exchange.

To see your first packet file, open a terminal in this folder and run the supplied example with Node.js 22 or newer. It reads the opening bytes of several captures and shows how the files identify their byte order and timestamp units.

```sh
node examples/01-bytes.mjs
```

You build `peek`, a command-line packet analyser in plain Node with no packages. It reads capture files, decodes every layer from Ethernet to HTTP, verifies the IPv4, TCP and UDP checksums, puts IP fragments and TCP streams back together, and selects packets with a filter language that follows Wireshark's display filters. The last lesson hands you a protocol nobody documented. You work out its format from captures, decode it in peek, and ship the same decoder as a Wireshark dissector, an extension that gives the captured bytes field names and values.

![peek's stages in order, records, layers, fragments, checksums, streams, applications, then the filter. Checksums run after fragments, so a rebuilt datagram's UDP checksum can be verified.](lessons/figures/pipeline.svg)

## What you need

- Node.js 22 or newer, for peek, the lab and its checks. No packages, account or network. The write route assumes you can already write JavaScript functions and loops.
- tcpdump, where your computer has it, as an optional second opinion in lessons 1 to 4. On a Mac, Apple's tcpdump 4.99.1 with libpcap 1.10.1 stops at a pcapng section written in big-endian byte order and prints wrong times when asked for nanoseconds (both observed 2026-11-25). The lab therefore compares only what tcpdump reads correctly, with times to the microsecond.
- Wireshark 4.4 or later with tshark, only for lesson 10's last step, the Lua dissector. Without it that one check reports BLOCKED, which is neither a pass nor a fail, and everything else runs.

## Start

Run every command from this folder, the one holding `lab.mjs`. Make your project by one of its three routes. Each makes `project/` inside this folder, which is where every command in the lessons looks for it. If you name another folder, use its path in place of `project`. Start it with one of these:

```sh
node lab.mjs start project write     # type the functions yourself
node lab.mjs start project supplied  # study working functions
node lab.mjs start project ai        # brief an agent to write the missing functions
```

Read the first lesson with `node lab.mjs lesson project 1`. It stops at each prediction.
Commit your answer with the command it shows, then run the lesson command again to
see what happens. The Markdown files are there to look back at after the exercise.

Each later lesson begins with `node lab.mjs next project N write` (or `supplied`, or `ai`), which fills or lists that lesson's functions and never overwrites code you wrote. Read it with `node lab.mjs lesson project N`. `node lab.mjs check project N` runs lesson N's checks and saves each attempt under `project/attempts/`. `node lab.mjs help` lists every command.

## Commands for the finished project

These commands use the analyser you build in the lessons. Try them once your project can decode the capture, rebuild streams and filter its results.

```sh
node project/peek/peek.mjs captures/harbour.pcapng
node project/peek/peek.mjs captures/harbour.pcapng \
  'tcp.port == 80 && ip.src == 192.0.2.10'
node project/peek/peek.mjs captures/harbour.pcapng \
  --fields ip.src,tcp.srcport,http.request.uri
node project/peek/peek.mjs captures/harbour.pcapng --follow 0
node project/peek/peek.mjs captures/harbour.pcapng --conv
```

## Comparing with Wireshark

Field names are Wireshark's (`ip.src`, `tcp.stream`, `dns.qry.name`), so a field you select in peek has the name you'd give `tshark -T fields`. The names match so that the two outputs can be compared. The author comparison with TShark 4.6.10 found differences in decoded fields and filter results. The comparison for the Gauge Link capstone passed, including the Lua dissector. Where peek's definition is narrower, the lesson says so. `tcp.analysis.retransmission` is one: peek sets it by sequence space alone, while Wireshark's flags, as documented in Wireshark 4.6, also weigh timing and acknowledgments, so the two can agree only on frames where those definitions coincide (lesson 7).

## What is in this folder

- `lessons/` holds the ten lessons and their figures.
- `captures/` holds every capture the lessons read, with `captures/README.md` saying what each holds. `truth/` holds what each sending program wrote, which the checks compare your rebuilt bytes with.
- `starter/` holds the project as you start it, with every function you will write still a stub for you to replace. `stages/` holds the project as it stands after each lesson. After your first check of lesson N, `node lab.mjs recover project N` copies its stage into `project/recovery/`.
- `checks/` and `expected/` hold the lab's checks and the expected fields, streams, tables and filter results they compare with.
- `examples/` holds small scripts and the outputs the lessons show.
- `practice/` holds the prediction questions and their answers. The lab asks them and saves your answer before it shows anything, so you need not read these files.
- `lab.mjs` is the lab, and `course.json` lists the lessons, routes and checks.

## Scope

This course teaches analysis only. Every capture is synthetic. The course's own scripts generated the traffic, with addresses reserved for documentation and names under `.test`, and no capture was recorded from a network. No lesson captures live traffic or explains how to. Two inputs that real analysers must handle are supplied for your code to read: TCP segments that resend bytes with different contents, in `streams.pcapng`, and a DNS name whose compression pointer loops, in `dns-loop.pcap`. Lesson 10's protocol was invented for the course, and its definition doesn't ship with it, so the captures are all you get.
