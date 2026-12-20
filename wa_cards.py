# Builds assets/wa-deck.js (the AGOO! West Africa Edition deck) from wa_raw.txt.
# Run: python3 -I wa_cards.py   It prints a report: counts, glued entries it split, duplicates it dropped, prompts over two words.
import re, json, random

RAW = open('wa_raw.txt', encoding='utf-8').read()
KEEP = ['TikTok', 'YouTube', 'WhatsApp', 'ChatGPT', 'CapCut', 'MoMo', 'WiFi', 'PlayStation', 'DJ', 'GRWM', 'FESPACO', 'AFCON', 'FIFA', 'MMA', 'MHD', 'DML']   # words with a capital inside that must not be split
CATS = {1: 'Everyday', 2: 'Food & Drink', 3: 'Music & Film', 4: 'Internet', 5: 'Culture', 6: 'Social', 7: 'Sports & Play', 8: 'Places', 9: 'Lifestyle'}
ROLE = {1: 'local', 2: 'food', 3: 'music', 4: 'tech', 5: 'local', 6: 'play', 7: 'sport', 8: 'travel', 9: 'local'}
SCREEN = {'nollywood', 'kumawood', 'ghallywood', 'ivorian cinema', 'senegalese film', 'african magic', 'kannywood', 'ghana comedy', 'stand up', 'red carpet', 'talent show', 'reality tv', 'soap opera', 'telenovela', 'film awards', 'music video', 'celebrity interview'}
GAMING = {'playstation', 'xbox', 'nintendo switch', 'mobile gaming', 'esports', 'gaming cafe', 'lan party', 'fifa game', 'ea sports', 'game controller', 'oware', 'ayo', 'ludo', 'whot', 'ampe', 'pilolo', 'chaskele', 'draughts', 'dame'}

EASY = set(x.lower() for x in '''Chale|Trotro|Okada|Market Woman|Traffic Jam|Low Battery|Power Bank|Group Chat|Voice Note|Missed Call|Payday|Landlord|Taxi Driver|Bus Fare|Street Football|Hair Salon|Barber Chair|Generator Set|Mobile Money|Data Bundle|Phone Credit|Church Service|Wedding Guest|School Fees|Taxi Fare|Fuel Price|Sachet Water|Harmattan|Water Seller|Bread Seller|Open Market|Street Hawker|Hot Season
|Jollof Rice|Fried Rice|Fufu|Banku|Kenkey|Waakye|Suya|Plantain Chips|Boiled Yam|Fried Yam|Fried Fish|Grilled Fish|Grilled Chicken|Meat Pie|Samosa|Spring Roll|Puff Puff|Chin Chin|Coconut|Sugarcane|Roasted Corn|Boiled Corn|Cashew Nuts|Dates|Palm Oil|Palm Wine|Pepper Soup|Shito|Gari|Goat Meat|Groundnut Soup|Kelewele|Dodo|Cassava|Roasted Plantain|Fried Plantain|Party Jollof
|Afrobeats|Wizkid|Burna Boy|Davido|Sarkodie|Shatta Wale|Stonebwoy|Black Sherif|Tems|Rema|Reggae|Hip Hop|Dancehall|Gospel Music|DJ Set|Live Band|Music Video|Dance Video|Nollywood|Red Carpet|Reality TV|Stand Up|Fela Kuti|Highlife|Amapiano|Talent Show|Music Awards|Concert Night
|TikTok|Instagram|WhatsApp|Facebook|YouTube|Snapchat|X Twitter|Telegram|Viral Video|Screenshot|Hashtag|Influencer|Live Stream|Giveaway|ChatGPT|Deepfake|WiFi Password|Blue Tick|Last Seen|Funny Tweet|Video Call|Photo Edit|Video Edit|Podcast Host|Online Seller|Flash Sale
|Kente|Dashiki|Agbada|Ankara|Headwrap|Waist Beads|Chief|Oba|Djembe|Talking Drum|Cornrows|Locs|Henna Art|Africa Day|Independence Day|Easter Monday|Eid|Traditional Wedding|Naming Ceremony|Braided Hair|Gold Jewellery|Beadwork|Wax Print|African Print|Traditional Wear
|First Date|Blind Date|Double Date|Date Night|Best Man|Bridesmaid|Groomsman|Birthday Cake|Road Trip|Photo Bomb|Group Photo|Pool Party|Beach Party|Game Night|Movie Night|Surprise Party|House Party|Third Wheel|Plus One|Wedding Dance|Gift Exchange|Photo Booth|Sing Along|Truth Dare|Girls Night|Boys Night|Old Friend|New Friend|Birthday Cake|Group Holiday
|Football|Black Stars|Super Eagles|Elephants|World Cup|AFCON|Penalty Shootout|Free Kick|Yellow Card|Red Card|Goalkeeper|Striker|Referee|Basketball|Volleyball|Marathon|PlayStation|Xbox|Nintendo Switch|Esports|Ludo|Draughts|Boxing Match|Table Tennis|Mohamed Salah|Sadio Mane|Asamoah Gyan|Abedi Pele|Michael Essien|Samuel Eto’o|George Weah|Olympics|Premier League|Champions League|La Liga|Serie A|Corner Kick|Extra Time|Golden Boot|Penalty Save|Midfielder|Defender|Wrestling Match|Cycling Race|Track Meet|Long Jump|High Jump|Game Controller
|Accra|Lagos|Abuja|Kumasi|Abidjan|Dakar|Cape Coast|Tamale|Sahara Desert|Niger River|Volta River|Elmina Castle|National Theatre|Kantamanto Market|Independence Square
|Detty December|Rainy Season|Harmattan Season|Street Food|Beach Club|Rooftop Party|Fashion Show|Fresh Juice|Sunday Brunch|Sunday Service|Live Concert|Weekend Market|Night Bus|Bank Alert|Street Kebab|Roadside Grill|Beach Weekend'''.replace('\n', '').split('|'))
HARD = set(x.lower() for x in '''Tuo Zaafi|Akple|Afang Soup|Ogbono Soup|Bitterleaf Soup|Efo Riro|Chinchinga|Attiéké|Attieke|Alloco|Garba|Kedjenou|Poulet Braisé|Thieboudienne|Yassa Poulet|Mafé|Domoda|Benachin|Stockfish|Bofrot|Koose|Moi Moi|Tom Brown|Pap|Ogi|Kunu|Zobo|Sobolo|Bissap|Pito|Brukina|Lamugin|Asaana|Tchapalo|Deguè|Bouye|Ataya|Bissap Juice|Baobab Juice|Groundnut|Nkate Cake|Tiger Nuts|Dawadawa|Iru|Locust Beans|Prekese|Crayfish|Cassava Flour|Cassava Leaves|Semovita|Tuwo Shinkafa|Amala|Eba|Yam Fufu|Jollof Wars|Red Oil
|Mbalax|Zouglou|Coupé Décalé|Afrohouse|Afrobeat|Fuji Music|Juju Music|Drill Music|Rai Music|Bikutsi|Makossa|Angelique Kidjo|Youssou N’Dour|Salif Keita|Didi B|Josey|Serge Beynaud|Magic System|Debordo Leekunfa|Toofan|King Mensah|M.anifest|Gyakie|Fally Ipupa|Innoss’B|Diamond Platnumz|Nandy|MHD|Dadju|Mapouka|Agbadza|Kpanlogo|Ghallywood|Kannywood|Kumawood|Ivorian Cinema|Senegalese Film|Olamide|Ruger|Shallipopi|P-Square|2Baba|D’banj|Portable|Flavour|Simi|Hiplife|Azonto|Shaku Shaku|Zanku|Kukere|Skelewu|Legwork|Gwara Gwara
|GRWM|POV Video|Stan Culture|Creator House|DM Slide|Naija Twitter|Senegal Twitter|Ivorian TikTok|Creator Economy|Stitch Video|Duet Video
|Fugu|Batakari|Adinkra|Bogolan|Bazin|Boubou|Gele|Aso Oke|Lappa|Pagne|Sankofa|Gye Nyame|Ananse|Mami Wata|Sundiata|Griot|Jali|Homowo|Akwasidae|Hogbetsotso|Odwira|Damba|Durbar|Tabaski|FESPACO|Chale Wote|Libation|Twi|Ga|Ewe|Fante|Yoruba|Igbo|Hausa|Wolof|Bambara|Dioula|Fulani|Mandinka|Akan|Mossi|Fon|Edo|Ijaw|Temne|Queenmother|Emir|Sultan|Linguist|Royal Stool|Kora|Balafon|Shekere|Agogo Bell|Sabar Drum|Dunun
|Syli National|Indomitable Lions|Stallions|Leone Stars|Wild Beasts|Cheetahs|Rashidi Yekini|Tony Yeboah|Kalidou Koulibaly|Achraf Hakimi|Riyad Mahrez|Nwankwo Kanu|Yaya Toure|Oware|Ayo|Whot|Ampe|Pilolo|Chaskele|Dame
|Takoradi|Koforidua|Ho|Yamoussoukro|Bouaké|Saint Louis|Thiès|Bobo Dioulasso|Porto Novo|Lomé|Kara|Buchanan|Bo|Kankan|Bissau|Praia|Mindelo|Banjul|Serrekunda|Niamey|Zinder|Nouakchott|Rosso|Marché Treichville|Dantokpa Market|Bunce Island|Mount Nimba|Pendjari Park|Gulf Guinea|Mount Cameroon|Jabi Lake|Tarkwa Bay|Elegushi Beach|Assinie Beach|Grand Bassam|Aburi Hills|Obudu Plateau
|Maquis Spot|Buka Joint|Attaya Time|Orange Money|Wave Transfer'''.replace('\n', '').split('|'))
AREA = re.compile(r'(Centre|Plateau|Central|Grand|Bay|Phase|Mainland|Riviera|Circle|Oxford|Island)$')

def tier(w, cat):
    k = w.lower()
    if k in EASY: return 1
    if k in HARD: return 3
    if cat == 8 and AREA.search(w): return 3
    return 2

def split_glued(tok):
    for i, k in enumerate(KEEP): tok = tok.replace(k, '\x01%d\x02' % i)
    tok = re.sub(r'([a-zéèàç.])([A-Z])', lambda m: m.group(1) + '\x03' + m.group(2), tok)
    parts = tok.split('\x03')
    out = []
    for p in parts:
        p = re.sub(r'\x01(\d+)\x02', lambda m: KEEP[int(m.group(1))], p).strip()
        if p: out.append(p)
    return out

blocks = re.split(r'^\s*(\d)\.\s+.*$', RAW, flags=re.M)
cats = {}
for i in range(1, len(blocks), 2): cats[int(blocks[i])] = blocks[i + 1]
rep = {'glued': [], 'dups': [], 'long': [], 'counts': {}, 'fixed_case': []}
seen = {}
deck = []
for n in sorted(cats):
    toks = []
    for t in cats[n].replace('\n', ' | ').split('|'):
        t = t.strip()
        if not t: continue
        sp = split_glued(t)
        if len(sp) > 1: rep['glued'].append('%s -> %s' % (t, ' / '.join(sp)))
        toks.extend(sp)
    rep['counts'][n] = len(toks)
    for w in toks:
        if w[0].islower(): rep['fixed_case'].append(w); w = w[0].upper() + w[1:]
        if len(w.split()) > 2: rep['long'].append(w)
        key = w.lower()
        if key == 'agoo': rep['dups'].append('Agoo (cat %d): removed, it is the skip word in the game' % n); continue
        if key in seen: rep['dups'].append('%s (cat %d, first in cat %d)' % (w, n, seen[key])); continue
        seen[key] = n
        deck.append((w, n))

# master order: nine categories round-robin so every block of ten mixes themes, fixed shuffle so it is the same on every phone
rnd = random.Random(2026)
per = {n: [w for w, c in deck if c == n] for n in cats}
for n in per: rnd.shuffle(per[n])
order, i = [], 0
while any(per[n] for n in per):
    for n in sorted(per):
        if per[n]: order.append((per[n].pop(), n))
tiers = {w: tier(w, c) for w, c in deck}
roles = {}
for w, c in deck:
    r = ROLE[c]
    if w.lower() in SCREEN: r = 'screen'
    if w.lower() in GAMING: r = 'play'
    roles.setdefault(r, []).append(w)
    if c == 3 and w.lower() in SCREEN: pass
js = 'window.WA_ORDER=%s;\nwindow.WA_TIER=%s;\nwindow.WA_ROLES=%s;\n' % (
    json.dumps([[w, CATS[c]] for w, c in order], ensure_ascii=False), json.dumps(tiers, ensure_ascii=False), json.dumps(roles, ensure_ascii=False))
open('assets/wa-deck.js', 'w', encoding='utf-8').write(js)
print('categories (raw prompts each):', rep['counts'])
print('kept', len(deck), 'unique prompts; dropped', len(rep['dups']), 'duplicates')
print('tiers: easy %d, medium %d, hard %d' % tuple(sum(1 for v in tiers.values() if v == t) for t in (1, 2, 3)))
print('roles:', {k: len(v) for k, v in roles.items()})
print('glued entries split (%d):' % len(rep['glued'])); print('  ' + '\n  '.join(rep['glued']))
print('lower-case fixed:', rep['fixed_case']); print('over two words:', rep['long'])
print('duplicates dropped:'); print('  ' + '\n  '.join(rep['dups']))
