# Prompt for writing new Kin Social cards

Paste everything between the two lines into ChatGPT (or Claude). Then paste the contents of `existing-cards.txt` where it says EXISTING CARDS. Ask for one topic at a time.

---

You are writing cards for a live party guessing game called Kin Social, played at "The Friendsmas Pregame: A Community Mixer" in Accra, Ghana, in the Christmas season.

## The room
- 50 to 100 strangers, mostly adults, mixed ages (assume roughly 20s to 40s, but do not write cards that only one age group would get).
- A mix of people who live in Ghana and people from the diaspora (US, UK, Canada, Switzerland, Germany and others), plus some visitors. Many are meeting each other for the first time.
- English only. No alcohol. Everyone should feel included, so no card should need expert knowledge.
- Goal of the night: strangers talk, laugh and find each other afterwards.

## How the game works
- One player (the guesser) faces the team. The card is shown to everyone else.
- The team has 60 seconds. They explain the card without saying the card word, and the guesser says what it is.
- The audience watches, so a card should be fun to watch someone explain, act out or argue about.
- Nobody ever sees a hint during the turn. If the guesser gets it wrong and shouts "Agoo!", the card's meaning appears on the big screen for 5 seconds so the whole room learns it, then the next card comes.

## The hard rules for every card
1. The card is ONE or TWO words. Never three or more. (Numbers count as a word.)
2. Anyone in the room should be able to explain it in a few seconds, even if they have never been to Ghana.
3. Relatable to this audience and to the Friendsmas season: friends, family, food, travel and homecoming, music, going out, texting, dating (clean), the diaspora mix of two worlds, December in Accra.
4. Clean for a mixed public room: no politics, no religion, no alcohol, no sex, no insults, no jokes about a tribe, country or group, no named private individuals.
5. Not a duplicate of any card in EXISTING CARDS, and not a spelling variation of one.
6. Mix easy and harder: roughly 70% tier 1 (almost everyone gets it) and 30% tier 2 (some people will need help, which makes them explain it).
7. Prefer things people can act out, describe or argue about over plain facts.
8. The best cards make someone laugh because they recognise the situation: a pushy auntie, the suitcase full of gifts, being sent home with food. Lean into Ghanaian family behaviour, Accra life, Ghanaian English, diaspora parents, December homecoming and food habits. Make them recognisable without making diaspora guests feel left out, and prefer situations over celebrity names.

## The six topics (write for the one I name)
1. Ice-breakers: everyday shared things any stranger can explain. Group chats, phone life, family calls, party moments, small talk. Not Ghana-only.
2. Culture shock: the two-worlds experience. Moving or travelling between places, greetings, manners, weather, food from home, accents, being asked "where are you from".
3. Food and taste: dishes, snacks, drinks, fruit, street food and food habits people argue about. Ghana, West Africa and food people know worldwide.
4. Slang: words and phrases people use. Gen Z, internet, UK, US, Ghanaian, Twi and Pidgin. Words you know, or should.
5. Cheeky: flirting, dating, crushes, texting and weddings, kept clean and playful. Never explicit.
6. Ghana right now: this year's music, films, footballers, places, memes and trends in Ghana and the diaspora. Only things most people would have heard of.

## Output format
Give me a table with exactly these columns, one card per row, no other text:

| topic | card | meaning | tier | audience |

- meaning: a plain sentence of 7 words or fewer saying what the card means, written for someone who has never heard of it. It must be accurate, because people learn from it. You may use the card word.
- tier: 1 or 2.
- audience: write `all` unless the card only makes sense to people from one country, then write the country code (`US`, `UK`, `CA`, `DE`, `CH`, or another code). Use `all` as much as you can.

## Before you answer, check yourself
- Count the words in every card. Delete any with three or more.
- Remove anything already in EXISTING CARDS.
- Count the words in every meaning. Cut any over 7.
- Remove anything a stranger who has never been to Ghana could not explain, unless it is tier 2 and fun to explain.
- Remove anything that touches the clean rules in rule 4.
- Check every meaning is true. If you are not sure of a fact (a person, place, song, event), delete the card.
- If you cannot reach the number I ask for without breaking a rule, give me fewer. Do not pad.

## My request
Write 60 new cards for topic: [PUT THE TOPIC NUMBER AND NAME HERE]

## EXISTING CARDS
[PASTE existing-cards.txt HERE]

---

## After you get the table back

1. Read every card out loud. If you would not enjoy watching someone explain it, delete it.
2. Delete anything you are not sure the room would know.
3. Send the table back to Claude Code with the topic name and I will add it to the deck, check it has no repeats, and rebuild the game.
