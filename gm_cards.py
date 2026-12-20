# Builds assets/pack-gambia.js (AGOO! The Gambia Edition, DRAFT pending review) from gm_raw.txt.
# Run: python3 -I gm_cards.py
import json, re
EASY = set(x.lower() for x in '''Attaya|Tapalapa|Naming Ceremony|Koriteh|Tobaski|Ramadan|Friday Prayer|Palm Wine|Baobab Juice|Ginger Juice|Akara|Grilled Fish|Kora|Griot|Banjul|Atlantic Ocean|River Gambia|Baobab Tree|Mangroves|Pelican|Kingfisher|Hippopotamus|Nile Crocodile|Scorpions|Oware|Ludo|Draughts|Street Football|Beach Football|Wrestling Match|Christmas Lights|Henna Night|Family Reunion|Gambian Flag|Independence Day|Roots|Alex Haley|Slave Trade|Tourism Industry|Harmattan|Wet Season|Dry Season|Tie-Dye|Batik Cloth|Wood Carving|Homecoming|Smiling Coast|Wedding Season|Sunday Best|Eid Clothes|Tailor Shop|Head Tie|Grand Boubou|Football Pitch|Fish Balls|Fresh Oysters|Groundnut Stew'''.split('|'))
HARD = set(x.lower() for x in '''Ebbeh|Chereh|Plasas|Nyambeh|Wonjo Juice|Jaliba Kuyateh|Tata Dindin|Ifang Bondi|Musa Ngum|Alhaji Bai Konte|Dembo Konte|Bala|Tama Drum|Basse Santa|Farafenni|Kerewan|Mansa Konko|Tanji|Six-Gun Battery|Albreda|Fort Bullen|Bainunka|Karoninka|Manjago|Serahule|Jola Languages|Aku English|Pulaar|Soninke|First Republic|Second Republic|1994 Coup|Senegambia Confederation|Kankurang|Kankurang Mask|Kiang West|Tanji Reserve|Red Colobus|Humpback Dolphin|Sacred Ibis|Bakary Gassama|Assan Ceesay|Ablie Jallow|Ebrima Colley|Kanifing|Fanals|Queen Scorpions|2017 Transition|Wassu Circles|Juffureh Village|Kunta Island|Cape Point|Oyster Creek'''.split('|'))
sec, role, cards, seen = '', '', [], set()
for line in open('gm_raw.txt', encoding='utf-8'):
    line = line.strip()
    if not line: continue
    if line.startswith('## '):
        sec, role = [x.strip() for x in line[3:].split('|')]; continue
    w, m = [x.strip() for x in line.split('::', 1)]
    assert w.lower() not in seen, w; seen.add(w.lower())
    t = 1 if w.lower() in EASY else 3 if w.lower() in HARD else 2
    cards.append([w, m, t, role, sec])
js = 'window.PACKS=window.PACKS||{};\nwindow.PACKS["The Gambia"]=%s;\n' % json.dumps({'status': 'draft', 'cards': cards}, ensure_ascii=False)
open('assets/pack-gambia.js', 'w', encoding='utf-8').write(js)
long_ = [c[0] for c in cards if len(c[0].split()) > 2]
print(len(cards), 'cards; tiers', [sum(1 for c in cards if c[2] == t) for t in (1, 2, 3)], '; over two words:', long_)
