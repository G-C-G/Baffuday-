# Kin Social game: master prompt and acceptance checks

Paste this at the start of any new session working on the Kin Social game.

## Prompt

You are helping Hinda Jah (Gold Coast Games, Accra) finish a custom Agoo game for Kin Social's "Friendsmas Pregame Community Mixer". Be direct, no hype. Label evidence vs estimate vs assumption. Name the weakest assumption of anything significant. Keep answers short. End any session with: what was decided, what changed, what is next.

The event: 50 to 60 strangers, mostly diaspora in Ghana (UK, US, Canada, Germany, Switzerland, Ghanaians). No alcohol. English only. The goal is strangers becoming friends, not only winning. Game time is about 15 minutes, but the host must be able to stop at any point.

Live links (GitHub Pages, repo g-c-g/baffuday-, deploy by pushing to main):
- Check-in: https://g-c-g.github.io/Baffuday-/kin-door.html
- Host / TV: https://g-c-g.github.io/Baffuday-/kin-host.html
- Event plan: https://g-c-g.github.io/Baffuday-/kin-plan.html

### Decisions already made (do not reopen without asking)

Check-in (black and white, colour-blocked): name + optional nickname; where do you live (Ghana, or Other with a world list); "If we became friends, what is one thing you would want us to do together?"; "Every friend group needs someone who... I am usually the one who..." (short); optional hot take (everyone will see it, no content rules). Tablets with a handler; QR codes in chunks of 20 scanned or pasted into the host laptop.

Game screens (plain cream #EEE7D7, dark green text, green and red accents, not colour-blocked): the word only, no explanation when a card first shows. If the team gets it wrong and says Agoo (or the host presses A), the screen turns red, shows the meaning for 5 seconds with a draining bar, then the next card. Correct goes straight on. No "turn your back" line.

Before each turn the TV introduces the guesser: name, lives in, "If we became friends...", "Usually the one who...", hot take in red with a fire animation under it (host can hide it per turn). Guessing starts only when the host presses start.

Opening: Gold Coast Games logo, then Kin Social logo, then the poster. Closing: Gold Coast Games line plus the Instagram QR (@gold_coast_games).

Teams: even sizes, similar people grouped together (or shuffled), never more than 12 people in a team. Suggested splits shown once there are enough people (60 people: 5 or 6 teams; 100: about 10). Nobody who has guessed guesses again; if the person called up is not there, the host picks someone else. Late arrivals added during a topic play from the next topic; those added in a break or before a topic can play straight away. They are named on the TV.

Event-long format (if the event is about 4 hours): "One team per round" mode. Round k is played by Team k, a few guessers each, once an hour while everyone watches. Between rounds the TV shows standings and the next team (optional note); the host presses start. Scores are on different topics, so standings are for fun.

Night schedule (6 to 11pm): 6 rounds, 2 an hour (6-7, 7-8, 8-9pm), one team of 10 or 11 per round, everyone on the team guesses once, so 20 to 22 people play each hour; the host presses "The night: 6 rounds, 2 an hour" in setup, starts each round whenever. The host page has a Quick links block (TV screen, kin-door, kin-collect, kin-plan) and "End the game here and announce the winners" between any two rounds. Each round's topic and time window are chosen in setup and shown on the standby. Before each round the host boards new people and uses the call-out list; a missing person is swapped for a teammate or someone from the crowd and stays in the unplayed pool. Anyone who has guessed never guesses again (flag `pd`, separate from the ordering counter `pl`).

Intake, 3 sources: (1) tablet check-in kin-door.html on 2 tablets, (2) audience check-in kin-door.html?me=1 on guests' own phones (intro: Gold Coast Games logo, Kin Social logo, flyer; then the form; then their own QR to show the host; printable QR sign kin-sign.html with both logos), (3) the host's phone running kin-collect.html scanning those QR codes into one file. The host page Quick links block labels each link (tablets / audience / your phone) with a Copy link button. A hot take sound (assets/hot-take.mp3, 4 s) plays once when anyone starts typing a hot take on the check-in page. The check-in page keeps the screen awake and wipes a half-filled form after 2 minutes of no activity. The tablet check-in (no ?me) page: each tablet's "Save one file with everyone" button gives one file with all its people (one KP1 code, any size); the host loads both files with the + button or Load a file (no doubles). QR codes are size-aware (about 1.1 KB each, several per tablet) and only the backup; kin-collect scans them.

Teams on the night (waiting pool): no teams are made in advance. Before each round the next team (10 by default, max 12) is picked from people who have not played; host calls names; Missing, swap sends a person back to the pool and brings in the next one; late arrivals join the pool. Check-in must tell people to pick a unique name; duplicates are blocked on a device and flagged with a Rename button on the host page.

Projector mode: between rounds a + (or key I) opens a panel over the projected screen with file import and add-to-next-round (names or tap, played people included); Enter/game keys are disabled while it is open, Esc closes it. TV waiting page = flyer + check-in QR; standby has a small late-arrival QR. Phone intro page and TV waiting page use the flyer colour #EEE7D7.

People can only be added between rounds: a + at the top of the host (and projected) screen opens a file chooser. Flow: tablets/phones show QR codes; the host's phone page `kin-collect.html` scans them into one file (one KP1 code per line), emailed to the laptop; the + imports it and reports who was added, to which team, any duplicates, unreadable codes and teams with no round left, plus an import line kept on the host page until the next round starts.

Played status: every person is saved as played (`pd`, with `pr` = rounds played) or yet to play. Between rounds the host page shows a Players list with tap-to-toggle and an "Everyone back to yet to play" reset. People yet to play are always scheduled and offered first; a played person only plays again if the host toggles them or picks them by hand. The backup file (KP1 plus a KPS1 line) carries the statuses so a restore on a new laptop keeps them.

Re-adding people (not enough people left): between rounds the host can add anyone to the next round, played or not, by typing names or pressing "+ next round" in the Players list. The person is copied into the next round's team (or a new team if none is set, solo mode), as yet to play (`cp:1`); the old team keeps its score and marks. Works until topic 6.

Topics: 6 in a fixed order (Ice-breakers, Culture shock, Food and taste, Slang, Cheeky, Ghana right now). A short break screen between topics shows a countdown, the next topic and the topics after it. The host can stop at any point ("Stop here and show the winners", or key F) and gets the winner after N topics, or topic champions in 6-team mode. Ties are shown as ties; no points shows "No points yet".

Host keys: Enter next, Space correct, A Agoo, U undo, P pause, N next team, F finish, Esc exit.

Data safety: each tablet saves locally; host state survives a reload; Reset asks first; "Save backup file" and "Load a file" restore everyone.

### Not built or not tested
- Phone mode for Kin Social (tilt and voice). Only the TV/laptop version exists.
- Real camera QR scanning, real TV/projector readability, real venue Wi-Fi, real microphone.
- Two guessers per turn.
- A final between topic winners in 6-team mode.

### How to build and test
- Rebuild the Kin pages: `python3 -I clients/kin-social/make_tv.py` (host/door/team html at the repo root). Rebuild the deck: `python3 -I clients/kin-social/build.py`.
- Serve and test: `python3 -m http.server 8124` from the repo root, then `NODE_PATH=$(npm root -g) node qa/<test>.js`.
- Tests that must pass: kinfull, kinplay, kinsplit, kinbreak, kinstop, kindata, kindoor, kinnick, kinoth, kincb. Old kinflow and kinbal test the removed captain flow and are expected to fail.
- Push to the dev branch and to main, then wait until the live site shows the change before reporting.

## Acceptance checklist (run in the rehearsal)

1. Check in 6 people on a tablet: all fields save, nickname shows as `Name "Nick"`, half-filled form cannot save.
2. Show codes, paste/scan into the host: all 6 appear. Paste the same code twice: no duplicates.
3. Split into 3 teams: sizes within 1; "Group similar people" puts same answers together.
4. Set 45 s turns and 15 total minutes, press Fit: note under it shows minutes and cards.
5. Open the TV screen on the second display: opening sequence, then topic intro.
6. Play 3 turns: introduction first, nothing starts until start is pressed; word only; Agoo gives red meaning for 5 s then next card; correct goes straight on; undo works.
7. Break screen: countdown and upcoming topics shown; add one late arrival, TV names them.
8. Press F mid-topic: winner after N topics (or tie / no points yet); closing screen shows the Instagram QR and it scans.
9. Reload the host page mid-game: people, teams, scores and turn are kept. Save and load a backup file.
10. Time one full turn including introduction and walk-up. Compare with the plan's 85 s estimate.

## Weakest assumptions
- The 40 s handover is an estimate, never measured.
- Venue internet is assumed.
- Teams of 20 around one TV stay engaged and can hear.

## Between games drawer (+ button)
Compact right-hand drawer (440px), game visible behind. Steps: 1 Arrivals, 2 Players, 3 Attendance, 4 Team name, 5 Start. Back / Skip / Continue are separate; going back keeps all data; Skip never changes a status; closing and reopening keeps the step. New people always enter Late arrivals. Same pool, same rotation rules (`drawTeam`, `simPick`, tiers) every round. Test: `qa/kinwz.js` (50 checks, 5+ consecutive rounds).

## After Start the show
The night mode goes straight to the full-screen game (`present()`), the host page is not used again. Guesser swap and hide-hot-take are a bar on the ready screen (`syncGuest`). No native confirm/prompt dialogs anywhere in the game (`askUI`), because they exit full screen. Tests: `qa/kinlive.js`.

## Data safety
Tablet: draft form kept, unsaved-guests bar + beforeunload, red bar if storage fails, phone returns to QR. Host: kinTV + kinTV_bak (restore on damage), Reset keeps kinTV_undo (Undo reset), beforeunload while presenting, `gone` flag (Not coming tonight) excluded from `waiting()`. Tests: `qa/kinsafe.js`.

## Mixed deck, no topics
Every team gets a mix of all six kinds of cards (Ice-breakers, Culture shock, Food and taste, Slang, Cheeky, Ghana right now), dealt in a shuffled round robin, so nobody gets a kind they dislike. Cards seen earlier in the night come last (`S.usedC`). Two teams in one round never share a card. Screens say Round N and the team name, never a topic. The break screen shows who is up next, the people to call, standings, and a large QR (guest phone check-in) with "Want to play? Scan to check in."

## Turn rules
Only two answers: correct or Agoo. When the time runs out, the card on screen counts as Agoo and its meaning shows. The meaning shows for 7 seconds (`REVMS`). Going back returns to the previous card, and moving forward again always gives a new card, never one already seen. Meanings are 7 words or fewer. Cards are two words or fewer. New cards live in `cards-batch*.txt` (topic|card|meaning|tier|audience) and `CARD_PROMPT.md` writes them with ChatGPT.

## Round flow (night mode)
Break screen (Round N done, up next, who to call, join QR) -> host starts the round from the Gold Coast logo menu -> 10 second countdown (Enter skips) -> ground rules (Enter skips) -> first player slide (Meet ...) -> host presses Start -> turn runs. Later turns in the same round go straight from the player slide to the turn. No points are shown anywhere until the host chooses "Announce the winners" from the logo menu. The ending reveals second runner-up, first runner-up, best team, fastest team (best average right per turn), fastest player, then the scores, with a drum roll before each and confetti for the winners. There is no round limit.
