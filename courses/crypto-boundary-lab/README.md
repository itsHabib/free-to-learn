# The update on the bench

A weather station has a sealed firmware update waiting. Your job is to decide whether the installer may see its contents. By the end you will have a sender journal, a receipt check and a C function that decides whether a verified update fits this station.

Start in this directory. Run the first exercise with Python 3.10 or newer.

```sh
python3 workshop.py queue
```

You’ll see four requests from a sender that restarts between rows. Which ones should it accept? Open [lesson 1 in your browser](reader/01.html) or [read its Markdown](lessons/01.md) to record your prediction and repair the sender.

| Lesson | What you change or investigate |
|---|---|
| [1 · One number per key](lessons/01.md) | Make an issuance journal survive a sender restart. |
| [2 · Who saw the bytes?](lessons/02.md) | Check a receipt before its contents reach a parser. |
| [3 · Which label did the publisher sign?](lessons/03.md) | Distinguish an authenticated delivery label from the publisher’s signed release details. |
| [4 · Can this station install it?](lessons/04.md) | Write a release policy in C. Give a verdict for the same update on two unfamiliar stations. |

Open the [byte bench](index.html) in a browser to inspect the course records offline. On a phone you can explore the records. Use a computer to edit and run the lab. Start with basic Python functions, a C comparison and a terminal.

Run `python3 lab.py preflight` for the native toolchain. The lab uses a C compiler, OpenSSL 3 or newer with its development headers and crypto library. On a Mac the build looks for Homebrew’s openssl@3. Set OPENSSL_PREFIX to another suitable installation if needed. The Python-only starter above has no install step. The course keys and repeatable fixtures are for local study. No device is flashed. Keep your original predictions, later revisions and any help you used in separate notes under `attempts/`.

After the final dispatch, an admitted station gets a copy of the signed ARM diagnostic in your attempt folder. Use `file attempts/*.elf` to identify it. Compare its SHA-256 with the digest in the result record. The payload is a real compiled fixture intended for offline inspection. [Fixture source and build receipt](fixtures/README.md)

Original code uses MIT and original lesson prose and illustrations use CC BY 4.0, with Free to Learn attribution. See [License](LICENSE.md) for details.
