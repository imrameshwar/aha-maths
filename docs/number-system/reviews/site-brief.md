# Brief for the ten reviewers of the real site

You review **the site a learner meets**, in a browser, in your own role. You do not read its code, its script or earlier reviews: a learner cannot. The owner wants a site that students of all kinds, from struggling to very bright, will love: a story, 3D simulations and games, on a phone with one thumb, in English and Hindi. It should look like the work of a top studio.

**What is finished, and what you judge:** the opening, the three doors, the map, Chapter 1 (game: Night Loader), Chapter 2 (game: The Cage), and two games from later chapters, Goat Bridge and The Gap Game. Chapters 3 to 9, the Practice Room and the daily-life pages come in the next phase; pencilled places on the map are meant to be closed. Do not mark them down for being absent.

## How to use the site

A browser stays open for you, like a phone in your hand (360 × 640). From `/Users/rameshwar/YoutubeWorkspace/AhaMathsWebsite/number-system`:

    node test/hand.mjs YOURNAME open                       fresh phone, first visit
    node test/hand.mjs YOURNAME tap "Next"                 by the words on a button, or: tap 180,300
    node test/hand.mjs YOURNAME drag 60,300 200,120        slow finger; also: wait 1500 · scroll 300 · back · reload · see · key Tab
    node test/hand.mjs YOURNAME tap "Next" , wait 800 , tap "Next"      several at once, with " , " between
    node test/hand.mjs YOURNAME open ch2 hi                straight to a page; add hi, flat, calm, tablet, wide, text=2

Every call prints the words and buttons on the screen, and the path of a picture. **Open the pictures with Read**: you judge what is seen, not only the words. Look at a picture at least at every new scene, every task and every surprise; when only the words changed you may go by the words. To save looking, `node shots/sheet.mjs shots/YOURNAME-a.png 560 shots/hand-YOURNAME-3.png shots/hand-YOURNAME-4.png …` puts up to seven phones side by side (run it from `number-system/`, paths relative to where you stand).
Pages: `opening doors map setup family ch1 ch2 loader-1…4 cage-1…10 goat-1…10 gap-1…6`. Pictures cannot show movement or sound: to see movement, take several `see` one after another; say plainly what you could not judge.

**Play honestly in your role.** Make the mistakes your person would make, get bored where they would, ask for hints when they would. Solve things yourself. Do not look anything up in the repository. Start from the very beginning (`open`), as a first visit.

## What to save

`docs/number-system/reviews/site-round-1/YOURROLE.md`, short, in plain English:

1. **Scores out of 10:** overall, opening, Chapter 1, Chapter 2, each game you played. 8 means "I would happily put this in front of real learners now"; 10 is the best you know anywhere. Be fair and strict; a kind score helps nobody, and neither does a harsh one for show.
2. **Serious problems** (would make your person stop, learn something false, get stuck, or feel ashamed). For each: where (page, step, language), what you did, what happened, picture path, a fix in one line. Write "none" if there are none.
3. **Up to six smaller problems**, most valuable first, in the same form.
4. **What works**, three lines at most.
5. **What would make it an 8** (or a 9), in order. And what you did not see or could not judge.

Check a problem twice before you call it serious. A tool slip (a tap that missed) is not the site's fault. When you name a wrong fact or reason, show the sums.

**Rules.** Change no file except your own review. No git. Do not stop or start servers. Start no agents. Pictures and throw-away files only in `number-system/shots/`. **The hand gives you 75 calls and then stops**, so put several taps in one call where you know the way, and open at most about 35 pictures. Save a first version of your review after 40 calls, so nothing is lost.
Finish with a message of under 200 words: scores, serious problems, the one change you want most.
