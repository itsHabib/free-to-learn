# Who goes on?

At Moonbeam Cinema, a sign flashes three times before each film. A final star calls Fox onstage. A final moon calls Owl. You set the cue box that calls the actors. Can it get both shows right if it saves only the totals?

Open [index.html](index.html) in a browser. Everything works offline. Use a pointer or Tab and Enter. Each run earns 2 tickets per correct call. Keeping one extra flash costs 1 ticket for the pair of shows.

## Try it before reading the replay

Leave **Totals only** selected. Both shows have two stars and one moon. Pick Fox for the matinee because stars outnumber moons. Watch the midnight choice change too, then **Run both shows**.

## A worked replay

| Show | Flashes in order | Actor needed |
| --- | --- | --- |
| Matinee | star → star → moon | Owl |
| Midnight | star → moon → star | Fox |

The cue box looks up one actor for each reading. Equal totals give it one reading, so it calls Fox twice and earns 2 tickets. Switching both calls to Owl moves the mistake to midnight.

Select **Try these shows again**. Keeping the first flash costs 1 ticket and leaves both readings identical. Keeping the last flash gives the box two readings. Choose Owl for the matinee and Fox for midnight to earn 4 tickets, minus 1 for the extra flash.

**Play the encore** changes the flashes. Can you earn 3 tickets again? Past calls stay on the page until you reload.

## See the code

Copy the whole folder to try a different show. In [cue.js](cue.js), the first pair of lists in `shows` sets the matinee and midnight flashes. The function `summarize` builds the reading and `run` uses it to look up the actor. [app.js](app.js) connects the buttons to that lookup. Run `node check.mjs` in this folder with Node.js 20 or newer to check both pairs. No packages are needed.
