# Train the post room sorter

A wrong desk delays a letter by a day. Four old receipts say that a Sun seal and East went to A, twice. A Moon seal and West went to B, twice. Today’s letter pairs Moon with East. How could a sorter get every receipt right and still delay the letter?

[Open the post room](index.html) in a browser. You can also try the first four choices on paper. All letters are fictional.

## 1 · Pick the rule

The sorter groups receipts by seal and looks at the most frequent desk in each group. It does the same for district. A tie within a group sends the letter to a clerk. A tie between the two rules goes to the seal. Which desk does the sorter pick for the new letter?

<details>
<summary>Compare your choice</summary>

Both rules got four right. The seal wins the tie, so Moon goes to B. The clerk checks the register. The letter should go to A. The four old receipts never separated the two clues.

</details>

## 2 · Change the evidence

In **Teach it**, add a copy of the machine’s wrong guess, then try the clerk's answer instead. With both clues available, which new record changes the rule? Try hiding the district.

<details>
<summary>Count the votes</summary>

Copying the guess adds a Moon from East marked B. That gives the seal rule five of five. The verified label A gives the district rule five of five. Among the three Moon letters, B still leads two to one. With only the seal, one correction cannot teach the missing distinction.

</details>

## 3 · Reserve some letters for a fair check

In **New mail**, predict how the rules handle **New stamp run**. Then try **Rain and new routes**. Separate mistakes from handoffs. Which rule sends more letters itself?

<details>
<summary>Open the register</summary>

The first run uses Moon East A twice, Sun West B twice, Sun East A and Moon West B. The seal gets two right and the district gets six. In rain, the district passes two hidden addresses and two from North to a clerk. It gets two right automatically. The seal gets four right and two wrong. A handoff takes time, which matters in the next choice.

</details>

## 4 · Price a wrong delivery

In **One clue**, charge 7 stamps for a mistake on the new stamp run. Send everything to A at no charge or pay for one clue per letter. A person can handle a letter for 4 stamps and is always correct in this example.

<details>
<summary>Compare four bills</summary>

Always A misses three for 21 stamps. Six seal readings cost 6 and four mistakes cost 28, for 34. District costs 12 and makes no mistakes. A clerk costs 24. Drop the penalty to 1 and the first plan costs only 3. Now try the rainy run with a penalty of 12. Which plan beats paying for four wasted district readings?

</details>

## 5 · Send a puzzle

In **Your desk**, change the fifth label from A to B. Predict who costs less in the new stamp run. Choose **Copy setup**. A partner with the same course can enter it in **Partner’s setup** and select **Try this setup**. The code carries the training receipts, available clues, delivery run and price. Share your predictions after both of you have decided.

Try `POST1-BR7-SEAMWBSEAMWBMEA` for the verified fifth receipt. While the code is open you can change any label, adjust the price and keep the new setup.

For a local coding exercise, choose **Save sorter.mjs**. Open a terminal in its folder. With Node.js 20 or later, run `node sorter.mjs`. The first output names the chosen clue. Change one desk in `design.examples`. The three letters mean seal, district and destination, so `MEA` means Moon, East, A. Predict which line of the bill will change first. Save and run again. Where does the example use the verified answers?

<details>
<summary>Check where the answers go</summary>

The function `fit` counts votes using labels in the training pile. It never sees the next run in training. During a test, `predict` reads only the chosen clue. The function `bill` consults a test letter's desk after a decision to price a mistake. If you use a test letter to improve the model, get a fresh run for your next claim.

</details>

## Try the same idea in words

[Sort the theatre inbox](../dispatch/index.html). Ask whether the model has learned who can fix the stage light or merely which day a note was written. Save the script or notebook there if you want to edit a text model.

Your dispatch history stays in the browser when storage is available. **My dispatches** can save a text copy. The editable setup holds one to ten printed records. It accepts no free-form mail. A small rule trained on these letters says nothing about real sorting accuracy.
