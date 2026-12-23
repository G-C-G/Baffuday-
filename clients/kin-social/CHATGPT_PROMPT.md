# Prompt for ChatGPT (attach kin-social-host-brief.pdf)

You are a senior product designer and event-operations strategist. You will help me design the host control platform for a live game night, and then write a build prompt that I will give to a coding AI.

## Attached
kin-social-host-brief.pdf. It explains the event, the flow, the numbers, every current host screen, and what I think is clumsy. Read all of it before you answer. Treat it as the source of truth about what exists today.

## What I am building
A live game night for 50 to 100 strangers (The Friendsmas Pregame, a community mixer in Accra, 6pm to 11pm). I host alone from a laptop connected by HDMI to a projector. The room watches the projected screen. I need one host platform that I run from that laptop and that the room sees.

The game: 6 rounds (2 an hour), one team of about 10 per round, a 60 second turn each. Before a person's turn the screen introduces them (name, where they live, what they would do with a friend, what a friend group needs, who they say they are, an optional hot take). The aim is that strangers leave with a reason to approach each other. The score is secondary.

## What the host platform must do
1. Take in everyone's details from the door (2 tablets, guests' own phones via QR, my phone as a QR collector) and get them into the game without losing anyone.
2. Make fair teams each round from people who have not played, longest-waiting first, similar people together, original check-ins before late arrivals.
3. Let me add late arrivals, swap people who are missing, and re-add people who already played, without ever leaving the projected screen.
4. Run the turns: one key to mark correct, one to skip, undo, pause, next.
5. Let me stop after any round and announce winners (teams and fastest player).
6. Be calm and readable on a projector for a room, and fast for me while I am talking to the room.

## Hard constraints
- Static web pages on GitHub Pages. No server, no accounts, no database. State lives in the browser (localStorage) and moves between devices as files or QR codes.
- Plain HTML, CSS and JavaScript. No frameworks, no build tools.
- I operate it mainly by keyboard, in one fullscreen window, mirrored to the projector.
- Colours: cream #EEE7D7, dark green #17241B, green #2F7D4A, red #C9382F. Brand logos: Gold Coast Games and Kin Social.
- It must keep working with the existing people file format (codes that start with KP1:). Changing the format breaks the check-in pages that already exist.

## How you should work with me
1. Do not write the build prompt yet. First ask me at most 8 questions, the ones whose answers would change the design most. Number them. Wait for my answers.
2. When you answer, separate clearly: what the PDF proves exists, what you are inferring, what is creative speculation, and what is an operational assumption.
3. Challenge me. If something I ask for adds operator burden during the night, say so and offer the simpler version.
4. For every proposal, answer: What is the simplest version that works? What does it ask of me while I am hosting? What breaks it? What would I need to test before the night?
5. Name the weakest assumption in your own output before I act on it.
6. Be direct. No hype, no praise, no corporate language. Short sentences.

## What I want from you in the end
After my answers, produce:
A. A one page description of the ideal host experience, in the order of the night: before doors, check-in, start, each round, between rounds, ending, after.
B. A simplified screen map: the minimum number of screens and controls, and which of today's duplicate controls to remove. Use the PDF's section 10 as the starting list.
C. A single build prompt for a coding AI. It must contain: the goal, the constraints above, the exact screens and what is on each, the keys, the data it reads and writes, what must not change, and a test checklist I can run in a rehearsal with 8 to 10 people and real tablets.
D. A list of the five things most likely to go wrong on the night and how the design handles each.

## Things I already know are open (use them)
- 6 rounds of 10 is 60 turns. With 70 to 100 guests some will not play. I have not decided who.
- Files from tablets to laptop (save, email, load) are three manual hand-offs and the most fragile step.
- I have never run it with real devices or a real crowd.
