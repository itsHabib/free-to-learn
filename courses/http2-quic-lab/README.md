# HTTP/2 and QUIC: Head-of-Line Blocking Lab

Eight interactive lessons on transport and application framing: why
multiplexing six streams onto one TCP connection makes one lost packet
worse, and how QUIC, QPACK, 0-RTT and connection migration change that.

## Run

```sh
node serve.mjs 8787        # serves ./ with a self-only CSP
open http://127.0.0.1:8787/
```

The page is static: `index.html`, `style.css`, `course.js` (renderer),
`lessons.js` (content), `net-transport.js` (simulation models). No build.

## Check

```sh
node --test tests/http2-quic.test.mjs
node serve.mjs 8794 & node tests/playwright-sweep.mjs http://127.0.0.1:8794/ <path-to-playwright/index.mjs>; kill %1
```

The test file covers the simulation models, a static CSP scan (no inline
script, style or on* attributes) and the lesson-text rules: jargon defined
at first use, code slices at most 6 lines by 44 characters, prose budget,
and no closing pitch. The sweep clicks every control in every lesson at
390px and 1280px and fails on any page error, console error or horizontal
overflow.

## Model, not measurement

Every number comes from `net-transport.js`: one RTT per request, a 3 RTT
recovery delay per lost packet, connections already open unless the lesson
says otherwise. The lessons say so where it matters.
