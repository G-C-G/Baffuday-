# QA for AGOO! at home

Run `bash qa/run-all.sh` from the repo root before every deploy. It starts a local server, plays the game on a simulated phone (fake microphone and speech) and checks the family flow, roster, leaderboard anti-cheat, voice phrases, warnings, Agoo/Correct buttons, Go back, microphone prompt, local-word matching and auto-learning.

Needs Node with Playwright and Python 3. Everything is simulated: a real phone with a real voice still has to be tested by hand.
