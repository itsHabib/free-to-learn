# Which pixels have to wait?

Your program sets the brightness of a strip of pixels. Its old job was to read one correction per pixel from a single row. (Optional browser workbench: units 1–9 run in Node.js via `course.json`, while this unit adds no CLI checks and runs on the local or online workbench.) A **cycle** is one tick on the workbench clock. On each tick the group either runs one shared instruction or receives the corrections its memory can supply together. Pixels still waiting for a correction need another tick. All 32 reads fit in 1 model cycle. Now the artist wants a brighter left half and a darker right half. Each pixel also needs the first correction in its own row. You will predict the cost, then change the table so the same picture needs fewer cycles.

```text
if (x < split) shade = shade + 1
else           shade = shade - 1
correction = table[x * 32]
```

Here a **kernel** is the little program each pixel runs. A **lane** does the work for one pixel. Its number is `x` and the dividing line is `split = 16`. A **word** holds one correction. Rows sit end to end in the table. Will the pixels still finish in one tick if all the lanes start together?

## Make your prediction

From the course folder, start the workbench and open the address below. Enter your count before stepping through the kernel. Count through the correction read. The program applies that correction later.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory bench
```

[Open the pixel workbench](http://127.0.0.1:8000/warp-banks.html)

## Watch one half wait

On the first tick, follow the pixel just to the right of the dividing line. It needs the subtraction. While the left half adds, this pixel sits out. Step once. Which pixels change now?

One instruction goes out to a group called a **warp**. Several workers can run it, each on its own pixel. This is **SIMT**, short for single instruction, multiple threads. A thread is one worker's sequence of instructions. The **active mask** marks the lanes that take part in the current instruction.

When the lanes disagree at a branch, different groups take turns. That is **warp divergence**. The model spends one tick on each side that has work. Move the dividing line until just one lane adds. Then move it until no lane adds. Which move saves a tick?

## Follow the first word of each row

Put the dividing line back in the middle. Step to the read. The lanes meet again at the same line of code. Why is only one lane getting its word?

The correction table sits in **shared memory**, a store all the lanes can read. It has 32 parts called **banks**, each able to send one word per tick. Consecutive words go to consecutive banks. After the last bank the numbering wraps around.

![The first three pixel rows send their first word to one bank. With an extra slot per row, those words go to separate banks.](figures/warp-bank-rows.svg)

The **stride** is the distance in words between neighboring lanes' reads. Look at the first column in the figure. Each row starts one full trip around the banks after its neighbor. The lanes ask for different words at the same bank. This wait is a **bank conflict**. The first word goes out now. The rest stay in the queue.

With both sides occupied and a stride of 32 words, the count is 2 branch ticks plus 32 read ticks, or 34 cycles. That is 34 times the old single-row read. We count occupied instructions and bank service rounds. Testing the branch, finding addresses and rejoining the lanes have no separate charge in this model. Timing a physical GPU also depends on its compiler and hardware.

## Change the layout without changing a correction

Add an unused word to the end of every row when storing the table. This is **padding**. The lane still wants the same correction, at the start of the same row. Its new address must use the new row length. Changing only the reader would give the artist the wrong colours. Look at the same table before and after padding. The numbers are corrections. The three dots stand for the middle of a row. The dot at its end marks the extra slot.

```text
               first row      second row
original       7 … 5          9 … 2
padded         7 … 5 ·        9 … 2 ·
```

Finish the last row on paper. The remainder after dividing the word number by the number of banks gives the bank number.

```text
pixel     first word    bank
    0       0 × 33         0
    1       1 × 33         1
   31      31 × 33         ?
```

Try the padded row in the workbench. Follow the second pixel. Where is its word now? What happens to the last pixel on the same tick?

With a stride of 33 words, the branch still costs 2 ticks. The banks finish in 1 read tick, for 3 cycles altogether. The extra word advances each row's first correction by one bank. The row layout fixes the queue. It leaves both sides of the branch occupied.

## Predict a stride you haven't tried

Set the stride to four in your head first. Start at bank zero and take jumps of four around the ring. Once you land back at zero, later lanes start filling the same banks with fresh words. How many ticks will a bank need? Set the stride in the workbench and check the read rounds against your count.

Follow the bank numbers until you see the first repeat.

```text
pixel   0  1  2   3   4   5   6   7   8
bank    0  4  8  12  16  20  24  28   ?
```

There is a shortcut for a whole warp reading different words at a fixed stride. For 32 banks and a stride of 4, the sequence visits 8 banks before it repeats. Each of those banks serves 4 words. When the warp has one lane per bank (32 and 32 here), the number of rounds is the greatest common divisor of the bank count and stride. That is the largest whole number that divides both evenly. Dividing the bank count by that number gives the length of one trip before a bank repeats.

Does a stride of six take six read ticks? It visits only even banks. Starting at zero, the lanes visit every even bank once before the sequence returns to zero. Every occupied bank sees two words. Select six in the workbench and follow the first bank across both ticks.

Now try the same-word setting. All lanes ask one bank for the very same correction. The bank can send the word once to everyone who asked. This is a **broadcast**. The shortcut assumed that the words differed. For any read, count the distinct words at each bank and use the longest queue. Every bank can work during the same tick.

## Read the camera table

Open the camera problem beneath the trace (`cameraWord[x]` maps each 8-pixel group to one of four words: `0`, `32`, `1`, and `33`). Several pixels share a correction, and two banks can be busy at once. Predict the whole strip, then follow a pixel that waits. Explain which other pixels receive its word on the same tick. This time a stride alone cannot tell you the cost.

Lesson 7 counts how reads from a larger memory can be combined into one transfer. Here a bank queue belongs to one instruction reading the small shared store. Keep the two counts separate when explaining a slower kernel.

The bank layout and broadcast rule follow NVIDIA's description of shared memory. [CUDA C++ Best Practices Guide, Shared Memory and Memory Banks](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html#shared-memory-and-memory-banks)
