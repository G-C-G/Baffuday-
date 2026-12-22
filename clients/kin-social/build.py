# Kin Social "Friendsmas Pregame Community Mixer" deck. Picks existing Agoo cards (cards/master.csv) and adds new ones written for this room.
# Run from the repo root:  python3 -I clients/kin-social/build.py   -> clients/kin-social/deck.json and preview.html
import csv, json, html, sys
R = list(csv.DictReader(open('cards/master.csv', encoding='utf-8-sig')))
def find(name):
    n = name.lower(); hits = [x for x in R if x['card'].lower() == n]
    hits.sort(key=lambda x: (0 if 'Ghana' in x['country'] else 1 if x['scope'] == 'generic' else 2))
    return hits[0] if hits else None

OLD = {  # round -> existing cards
 "1 Welcome home": ["Akwaaba","Jollof wars","Detty December","Year of Return","Homecoming","Kotoka Airport","Trotro","Accra traffic","Chale","Aunty","Borga","Dumsor","WhatsApp family group","Voice note war","Power bank life","Black Stars","Azonto","Sarkodie","Black Sherif","Shatta Wale","Stonebwoy","KiDi","King Promise","Osu Oxford Street","Labadi Beach","Makola Market","Black Panther","Karaoke","Party","Selfie"],
 "2 Teach me": ["Waakye","Fufu","Kelewele","Shito","Kenkey","Banku","Red-red","Bofrot","Koose","Hausa Koko","Sobolo","Tilapia","Chop bar","Pure Water","Fan Milk","Keke","MoMo","Kente","Fugu","Sankofa","Panafest","Chale Wote","Ampe","Oware","Ludo","Kakum Canopy Walk","Aburi Botanical Gardens","Wli Falls","Mole National Park","Black Star Square","Highlife","Hiplife","Daddy Lumba","Kuami Eugene","Amaarae","Aswear","Abeg","Wahala","E be things","Herh","I beg","Yawa","One-touch","Ɛyɛ dɛ","Medaase","Maakye","Wo ho te sɛn?","Ghanaian Pidgin","Abi","I am coming","Kaba and slit"],
}
NEW = {
 "2 Teach me": [
  ("Day name","Akan name from the weekday you were born, like Kofi or Ama.","Prénom akan donné selon le jour de naissance, comme Kofi ou Ama.",1),
  ("Ghana time","Events start whenever people arrive, not when the flyer says.","Les événements commencent quand les gens arrivent, pas à l’heure affichée.",1),
  ("Bucket bath","Washing with a bucket and a cup when the tap runs dry.","Se laver avec un seau et une tasse quand le robinet est à sec.",1),
  ("Bargaining","Friendly price haggling at the market, starting at half.","Marchandage amical au marché, en commençant par la moitié du prix.",1),
  ("Too much pepper","Someone says it is mild and your mouth disagrees.","On vous dit que c’est doux, mais votre bouche n’est pas d’accord.",1),
  ("Plantain","Fried or roasted, loved on both sides of the Atlantic.","Frit ou grillé, adoré des deux côtés de l’Atlantique.",1)],
 "3 Both worlds": [
  ("Cookout","Backyard grill party with music, spades and plates for everyone.","Fête au barbecue au jardin avec musique, cartes et assiettes pour tous.",1),
  ("Spades","Fast partner card game known for loud table talk.","Jeu de cartes en équipe, connu pour ses taquineries à table.",1),
  ("HBCU homecoming","Big college weekend of marching bands, parades and reunions.","Grand week-end étudiant : fanfares, défilés et retrouvailles.",2),
  ("Step show","Team stomping and clapping routines performed in tight rhythm.","Numéros d’équipe mêlant pas frappés et claquements en rythme.",2),
  ("Electric Slide","Line dance everyone knows from weddings and cookouts.","Danse en ligne que tout le monde connaît des mariages.",1),
  ("Cupid Shuffle","Call-out line dance: to the right, to the left, now kick.","Danse en ligne guidée : à droite, à gauche, puis un coup de pied.",1),
  ("Soul food","Comfort cooking like greens, cornbread and baked mac and cheese.","Cuisine réconfortante : légumes verts, pain de maïs, macaronis gratinés.",1),
  ("Mac and cheese","Baked cheesy pasta, the holiday table’s most guarded dish.","Pâtes gratinées au fromage, le plat le plus convoité des fêtes.",1),
  ("Sweet potato pie","Spiced orange pie served at holiday dinners.","Tarte épicée à la patate douce servie aux repas de fête.",2),
  ("Soul Train","Classic TV dance show with its famous line of dancers.","Émission de danse culte avec sa célèbre haie de danseurs.",2),
  ("Barbershop","Neighbourhood spot for fresh cuts, jokes and big opinions.","Salon de quartier pour coupes, blagues et grands débats.",1),
  ("Family reunion","Matching T-shirts, big pots of food and yearly relatives.","T-shirts assortis, grandes marmites et parents vus une fois l’an.",1),
  ("Hair braiding","Hours in the chair for braids, chatting and watching films.","Des heures sur la chaise pour des tresses, entre discussions et films.",1),
  ("Thanksgiving","Late-November feast with turkey, sides and family debates.","Festin de fin novembre : dinde, accompagnements et débats en famille.",1),
  ("Airport pick-up","Relatives at arrivals with hugs and far too many questions.","Des proches à l’arrivée, avec des câlins et trop de questions.",1),
  ("DNA test","Mail-in kit that starts the ‘where are my people from?’ story.","Kit postal qui lance l’histoire « d’où viennent mes ancêtres ? ».",1),
  ("Jet lag","Wide awake at 3 a.m. and sleepy at lunch after a long flight.","Bien éveillé à 3 h du matin, somnolent à midi après un long vol.",1)],
 "5 Slang": [
  ("Delulu","Happily convinced something unlikely is definitely going to happen.","Convaincu et ravi qu’une chose improbable va sûrement arriver.",1),
  ("No cap","Slang for ‘I am not lying’.","Argot pour « je ne mens pas ».",1),
  ("Bussin","Slang for something so tasty it is hard to describe.","Argot pour un plat si bon qu’on ne sait plus quoi dire.",1),
  ("Slay","Doing something so well that everyone has to notice.","Réussir si bien que tout le monde doit le remarquer.",1),
  ("The ick","A tiny thing that suddenly turns you off someone.","Un petit détail qui vous fait soudain changer d’avis sur quelqu’un.",1),
  ("Main character","Living like the star of your own film.","Vivre comme la vedette de son propre film.",1),
  ("Touch grass","Friendly advice to log off and go outside.","Conseil amical : déconnectez-vous et allez dehors.",1),
  ("It’s giving","Slang for ‘it gives off the vibe of’.","Argot pour « ça donne l’ambiance de ».",2),
  ("Pick me","Someone trying too hard to be chosen over everyone else.","Quelqu’un qui force pour être choisi plus que les autres.",2),
  ("Simp","Someone who does way too much for a person they like.","Quelqu’un qui en fait beaucoup trop pour la personne qui lui plaît.",2),
  ("Lowkey","Slang for ‘a little’ or ‘secretly’.","Argot pour « un peu » ou « en secret ».",1),
  ("Green flag","A good sign in a person that makes you relax.","Un bon signe chez quelqu’un qui met à l’aise.",1),
  ("Beige flag","A harmless but weird habit that is neither good nor bad.","Une manie bizarre mais inoffensive, ni bonne ni mauvaise.",2),
  ("Glow up","A big and visible change for the better.","Un changement visible et très positif.",1),
  ("Cringe","That secondhand embarrassment that makes you wince.","Cette gêne par procuration qui fait grimacer.",1),
  ("FOMO","Fear of missing out on the party everyone is posting.","Peur de rater la fête dont tout le monde parle.",1),
  ("Adulting","Paying bills and doing chores while pretending to be calm.","Payer les factures et faire les corvées en faisant semblant d’être serein.",1),
  ("Hangry","So hungry that you are rude to everyone.","Tellement affamé qu’on devient désagréable.",1),
  ("Spill the tea","A request to share the gossip right now.","Demande de raconter tout de suite les potins.",1),
  ("Receipts","Proof, usually screenshots, that you are telling the truth.","Des preuves, souvent des captures d’écran.",2),
  ("Clapback","A quick, witty reply to someone’s jab.","Une réponse vive et spirituelle à une pique.",2),
  ("Gist","Pidgin for chatting or gossip; ‘come and gist’.","Pidgin pour discuter ou papoter ; « viens et gist ».",1),
  ("Japa","Nigerian slang for packing up and moving abroad.","Argot nigérian pour partir vivre à l’étranger.",2),
  ("Sapa","Slang for being completely broke.","Argot pour être complètement fauché.",2),
  ("Era","‘My ___ era’: the phase of life you are fully in.","« Mon ère ___ » : la phase que vous vivez à fond.",2),
  ("Baddie","Confident, stylish person who knows exactly how good they look.","Personne sûre d’elle et stylée, consciente de son allure.",1),
  ("Leng","UK slang for very good-looking.","Argot britannique pour très beau ou très belle.",2),
  ("Peng","UK slang for attractive, or just really excellent.","Argot britannique pour séduisant, ou tout simplement excellent.",2),
  ("Wagwan","UK and Jamaican greeting meaning ‘what is going on?’.","Salut britannique et jamaïcain signifiant « quoi de neuf ? ».",1),
  ("Mandem","UK slang for the group of guys you roll with.","Argot britannique pour la bande de potes avec qui on traîne.",2),
  ("Innit","UK tag meaning ‘isn’t it?’ added to the end of a sentence.","Terme britannique pour « n’est-ce pas ? » en fin de phrase.",1),
  ("Gassed","UK slang for being really excited or hyped.","Argot britannique pour être très excité ou survolté.",2),
  ("Peak","UK slang for something that is just bad luck or annoying.","Argot britannique pour une situation agaçante ou de la malchance.",2),
  ("Cheeky Nando’s","UK ritual of grabbing peri-peri chicken with friends.","Rituel britannique : un poulet peri-peri entre amis.",2),
  ("Bet","American slang for ‘okay, deal’ or ‘for sure’.","Argot américain pour « d’accord, ça marche » ou « sûr ».",1),
  ("Finna","American slang for ‘about to’, like ‘I’m finna go’.","Argot américain pour « sur le point de », comme « I’m finna go ».",2),
  ("Drip","American slang for effortlessly cool style and outfits.","Argot américain pour un style et des tenues très cool.",1),
  ("Fit check","Showing off your outfit before you head out.","Montrer sa tenue avant de sortir.",1),
  ("Hits different","Something feels special in a way nothing else does.","Quelque chose qui fait un effet unique, différent du reste.",2),
  ("Say less","American slang for ‘I get it, no need to explain’.","Argot américain pour « j’ai compris, pas besoin d’expliquer ».",2),
  ("Bae","A term of affection for your person or best friend.","Terme affectueux pour sa personne préférée ou son meilleur ami.",1),
  ("Squad","Your closest group of friends, always in the group photo.","Votre bande d’amis les plus proches, toujours sur la photo.",1),
  ("Y’all","Southern American word for ‘all of you’.","Mot du sud des États-Unis pour « vous tous ».",1),
  ("Small small","Ghanaian way of saying ‘little by little’ or ‘take it easy’.","Façon ghanéenne de dire « petit à petit » ou « doucement ».",1),
  ("Ei!","Ghanaian exclamation of surprise, shock or delight.","Exclamation ghanéenne de surprise, de choc ou de joie.",1),
  ("Fine girl","Ghanaian way of calling a girl or woman pretty.","Façon ghanéenne de dire qu’une fille ou une femme est jolie.",2),
  ("Fine boy","Ghanaian way of calling a guy handsome and well put together.","Façon ghanéenne de dire qu’un homme est beau et soigné.",2)],
 "4 Cheeky (clean)": [
  ("Situationship","Not quite dating, not quite single, definitely confusing.","Ni en couple ni célibataire, et clairement confus.",1),
  ("Red flag","A warning sign someone points out loudly about a date.","Signal d’alerte que quelqu’un pointe à voix haute à propos d’un rendez-vous.",1),
  ("First date","Nervous meal where everyone orders safe and laughs too much.","Repas timide où l’on commande prudent et rit trop.",1),
  ("Slide into the DMs","Sending a casual message to someone’s inbox with big hopes.","Envoyer un message décontracté avec de grands espoirs.",1),
  ("Ghosting","Disappearing from a chat without a single word.","Disparaître d’une conversation sans un mot.",1),
  ("Rizz","Slang for natural charm when talking to someone you like.","Argot pour le charme naturel face à quelqu’un qui nous plaît.",1),
  ("Love language","How you prefer to give and get affection: words, gifts, time.","Votre façon de donner et recevoir de l’affection : mots, cadeaux, temps.",2),
  ("Double text","Sending a second message before the first gets a reply.","Envoyer un second message avant la réponse au premier.",1),
  ("Meeting the parents","Best behaviour, firm handshake and a plate you must finish.","Bonne conduite, poignée de main ferme et assiette à finir.",1),
  ("Matching outfits","Friends or couples dressed alike for a party or photo.","Amis ou couples habillés pareil pour une fête ou une photo.",1),
  ("Secret Santa","Gift exchange where you buy for one random name.","Échange de cadeaux où l’on offre à un nom tiré au sort.",1),
  ("Wedding season","Months of invitations, fabric orders and packed dance floors.","Des mois d’invitations, de commandes de tissus et de pistes pleines.",1),
  ("Slow dance","Two people swaying close to an old love song.","Deux personnes se balançant sur une vieille chanson d’amour.",1),
  ("Hype man","The friend who loudly cheers you on in every room.","L’ami qui vous encourage bruyamment partout.",1),
  ("Plus-one","The guest you bring along, sometimes after much debate.","L’invité qu’on amène, parfois après bien des débats.",1),
  ("Group chat","Where the plans, memes and gossip all live.","Là où vivent les plans, les mèmes et les potins.",1),
  ("Wingman","The friend who talks you up so you do not have to.","L’ami qui vous met en valeur à votre place.",1),
  ("Pickup line","A cheesy opener someone swears will work.","Une phrase d’accroche ringarde dont on jure qu’elle marche.",1),
  ("Friend zone","When the person you like only sees you as a buddy.","Quand la personne qui vous plaît ne voit en vous qu’un ami.",1),
  ("Crush","Someone you like and pretend you do not.","Quelqu’un qui vous plaît et que vous faites semblant d’ignorer.",1),
  ("Catching feelings","Realising the casual thing is not casual anymore.","Réaliser que ce qui semblait léger ne l’est plus.",1),
  ("Soft launch","Hinting at a new relationship online without showing a face.","Laisser deviner une nouvelle relation en ligne sans montrer de visage.",2),
  ("Blind date","Meeting someone your friends set you up with.","Rencontrer quelqu’un choisi par vos amis.",1),
  ("Dating app","Swipe, match, and a very long wait for a reply.","Un swipe, un match et une très longue attente de réponse.",1),
  ("Late-night text","The message that says ‘you up?’ and means a lot more.","Le message « tu dors ? » qui veut dire bien plus.",2),
  ("Left on read","Seeing your message opened and never answered.","Voir son message lu mais sans réponse.",1),
  ("Talking stage","Chatting and flirting before anyone says what this is.","Discuter et flirter avant que personne ne dise ce que c’est.",2),
  ("Couple goals","A pair so in sync that everyone screenshots them.","Un duo si complice que tout le monde les prend en capture.",1)],
}

US = {"Cookout","Spades","HBCU homecoming","Step show","Electric Slide","Cupid Shuffle","Soul food","Mac and cheese","Sweet potato pie","Soul Train","Thanksgiving","Bet","Finna","Drip","Fit check","Hits different","Say less","Bae","Y’all"}
UK = {"Leng","Peng","Wagwan","Mandem","Innit","Gassed","Peak","Cheeky Nando’s"}
def aud(n): return 'US' if n in US else 'UK' if n in UK else 'all'
deck = []; missing = []
for rnd, names in OLD.items():
    for n in names:
        x = find(n)
        if not x: missing.append(n); continue
        deck.append(dict(round=rnd, card=x['card'], tier=int(x['tier'] or 2), en=x['meaning'], fr=x['meaning_fr'], src=x['in'] or x['scope'], new=False))
seen = {d['card'].lower() for d in deck}
for rnd, items in NEW.items():
    for n, en, fr, t in items:
        if n.lower() in seen: missing.append('(dup) ' + n); continue
        x = find(n)
        if x:
            deck.append(dict(round=rnd, card=x['card'], tier=int(x['tier'] or 2), en=x['meaning'], fr=x['meaning_fr'], src=x['in'] or x['scope'], new=False)); continue
        deck.append(dict(round=rnd, card=n, tier=t, en=en, fr=fr, src='new for Kin Social', new=True))
for d in deck: d['for']=aud(d['card'])
json.dump(deck, open('clients/kin-social/deck.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(deck), 'cards;', sum(d['new'] for d in deck), 'new;', 'missing/skipped:', missing)
rounds = sorted({d['round'] for d in deck})
note = {"1 Welcome home":"Opening round. Almost everyone knows these. Easy laughs.","2 Teach me":"One side knows, the other asks. The explanation is the bonding.","3 Both worlds":"Black American and Ghanaian touchstones, side by side.","4 Cheeky (clean)":"Dating and party culture, no alcohol, nothing explicit.","5 Slang":"Gen Z and millennial slang, plus a little Naija and Ghana street talk."}
h = ['<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Kin Social deck</title><style>body{margin:0;background:#F2C75C;color:#14101C;font:15px/1.4 system-ui,sans-serif;padding:18px 16px 40px}h1{font-size:24px;margin:0 0 4px}h2{margin:26px 0 2px;font-size:19px}p.s{margin:0 0 10px;color:#3a3220}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:9px}.c{background:#fff;border:1px solid rgba(20,16,28,.35);border-radius:12px;padding:10px 11px}.c b{display:block;font-size:16px}.c small{color:#444}.n{float:right;background:#14101C;color:#F2C75C;border-radius:8px;font-size:11px;padding:1px 7px;margin-left:6px}.t{color:#888;font-size:11px}</style><h1>Kin Social: Friendsmas Pregame Mixer</h1><p class=s>%d cards, %d new. Draft for review.</p>' % (len(deck), sum(d['new'] for d in deck))]
for r in rounds:
    cs = [d for d in deck if d['round'] == r]
    h.append('<h2>%s &middot; %d</h2><p class=s>%s</p><div class=g>' % (html.escape(r), len(cs), note[r]))
    for d in cs:
        h.append('<div class=c>%s<b>%s</b><small>%s</small><div class=t>tier %d &middot; %s</div></div>' % (('<span class=n>NEW</span>' if d['new'] else '')+('<span class=n style="background:#a3200f;color:#fff">%s only</span>' % d['for'] if d['for']!='all' else ''), html.escape(d['card']), html.escape(d['en']), d['tier'], html.escape(d['src'])))
    h.append('</div>')
open('clients/kin-social/preview.html', 'w', encoding='utf8').write(''.join(h))
