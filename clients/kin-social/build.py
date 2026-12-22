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
 "6 Me too": [
  ("Mum’s Tupperware","A tub that never holds what it says.","Une boîte qui ne contient jamais ce qu’annonce l’étiquette.",1),
  ("Indomie suitcase","A case full of noodles and snacks.","Une valise pleine de nouilles et de snacks.",1),
  ("Twi guilt","You understand it all, but cannot reply.","On comprend tout, mais on ne sait pas répondre.",1),
  ("Mum’s Twi voice","The language switch when you are in trouble.","Le changement de langue quand vous avez des ennuis.",1),
  ("Name fail","The teacher gets your name wrong, again.","Le prof se trompe encore une fois sur votre nom.",1),
  ("African aisle","One tiny shelf at the supermarket.","Un tout petit rayon au supermarché.",1),
  ("Plantain chips","The suitcase snack that never survives.","Le snack de valise qui ne survit jamais.",1),
  ("New cousin","A relative you meet for the first time.","Un parent que vous rencontrez pour la première fois.",1),
  ("Marriage question","The one every auntie asks.","Celle que toutes les tantes posent.",1),
  ("Time zone call","Calling home at the worst hour.","Appeler la maison à la pire heure.",1),
  ("Video call mum","Mum waves at the ceiling.","Maman fait coucou au plafond.",1),
  ("Two accents","You sound different with family.","Vous parlez autrement avec la famille.",1),
  ("Airport heat","The warm wall that hits you on arrival.","Le mur de chaleur qui vous frappe à l’arrivée.",1)],
 "7 Life abroad": [
  ("Winter coat","The big jacket you wear for months.","Le gros manteau porté pendant des mois.",1),
  ("First snow","Everyone stops to film it.","Tout le monde s’arrête pour la filmer.",1),
  ("Public transport","Buses and trains instead of trotros.","Bus et trains au lieu des trotros.",1),
  ("Tipping","Paying extra, and nobody explains how much.","Payer en plus, sans que personne explique combien.",1),
  ("Central heating","Warm rooms while it freezes outside.","Des pièces chaudes quand il gèle dehors.",1),
  ("Weather talk","Small talk about the rain.","La discussion polie sur la pluie.",1),
  ("Self-checkout","Scanning your own groceries.","Scanner soi-même ses courses.",1),
  ("Queueing","Waiting in line, politely, in silence.","Faire la queue poliment et en silence.",1),
  ("Tim Hortons","Canada’s favourite coffee stop.","L’arrêt café préféré des Canadiens.",2),
  ("Poutine","Chips, gravy and cheese curds.","Frites, sauce brune et fromage en grains.",2),
  ("Hockey","Canada’s favourite sport, played on ice.","Le sport préféré du Canada, joué sur glace.",2),
  ("Closed Sundays","Shops shut and the streets go quiet.","Les magasins ferment et les rues se taisent.",2),
  ("Late trains","The train says five minutes, then twenty.","Le train annonce cinq minutes, puis vingt.",2),
  ("Swiss chocolate","The famous treat from the Alps.","La friandise célèbre des Alpes.",2),
  ("Fondue","A pot of melted cheese to share.","Un pot de fromage fondu à partager.",2),
  ("Swiss trains","Trains that really do run on time.","Des trains vraiment à l’heure.",2)],
 "8 How to not mess up": [
  ("Right hand only","For eating, greeting and handing over.","Pour manger, saluer et donner.",1),
  ("Greet the room","Say hello to everyone first.","Saluer tout le monde d’abord.",1),
  ("Elders first","Greet and serve them first.","Les saluer et les servir en premier.",1),
  ("Snap handshake","A handshake ending in a finger snap.","Une poignée de main qui finit par un claquement de doigts.",1),
  ("Ask the fare","Agree the price before the ride.","Convenir du prix avant la course.",1),
  ("Bring something","Never arrive empty-handed.","Ne jamais arriver les mains vides.",2),
  ("Wait small","Could be five minutes or an hour.","Cinq minutes ou une heure, qui sait.",1),
  ("On my way","Still at home, shoes not on.","Toujours à la maison, chaussures pas mises.",1),
  ("Traffic excuse","The reason for being two hours late.","La raison d’un retard de deux heures.",1)],
 "10 2026 wrap-up":"What we all saw in 2026: sport, music, films, memes, AI.","9 More Ghana": [
  ("Kokonte","Dark fufu made from dried cassava.","Fufu foncé à base de manioc séché.",2),
  ("Gob3","Beans, gari and fried plantain.","Haricots, gari et plantain frit.",1),
  ("Ampesi","Boiled yam or plantain with stew.","Igname ou plantain bouilli avec sauce.",1),
  ("Tatale","Spiced plantain pancakes.","Galettes de plantain épicées.",2),
  ("Sugar bread","Soft, sweet loaf from the bakery.","Pain moelleux et sucré de boulangerie.",1),
  ("Light soup","Thin, spicy tomato soup with meat.","Soupe de tomate épicée et légère.",1),
  ("Groundnut soup","Peanut soup, often with rice balls.","Soupe d’arachide, souvent avec du riz.",1),
  ("Okro stew","Green slippery stew, great with banku.","Sauce verte glissante, parfaite avec le banku.",2),
  ("Tom Brown","Toasted porridge many grew up on.","Bouillie grillée de notre enfance.",1),
  ("Rice water","Thin, sweet rice porridge.","Bouillie de riz fine et sucrée.",2),
  ("Fried yam","Golden yam chunks with pepper sauce.","Morceaux d’igname dorés, sauce pimentée.",1),
  ("Zoomkoom","Chilled millet drink with ginger.","Boisson de mil fraîche au gingembre.",2),
  ("Aprapransa","Palm nut soup with roasted maize meal.","Soupe de noix de palme et maïs grillé.",3),
  ("Meat pie","Flaky pastry filled with spiced meat.","Pâte feuilletée farcie de viande épicée.",1),
  ("Shawarma","Wrapped grilled meat, an Accra favourite.","Viande grillée en wrap, favori d’Accra.",1),
  ("Drop","A taxi hired just for you.","Un taxi pris rien que pour vous.",1),
  ("Bolt","Ride app popular in Accra.","Application de course populaire à Accra.",1),
  ("Aayalolo","Accra’s bus rapid transit service.","Le bus à haut niveau de service d’Accra.",2),
  ("Metro Mass","Government buses across Ghana.","Les bus publics du Ghana.",2),
  ("Circle","Busy interchange in central Accra.","Grand carrefour du centre d’Accra.",1),
  ("Pragya","Three-wheeled bike for people and cargo.","Tricycle pour personnes et marchandises.",2),
  ("Tema Station","Huge trotro hub in central Accra.","Grande gare de trotros d’Accra.",2),
  ("Trotro station","Where trotros wait until full.","Là où les trotros attendent d’être pleins.",1),
  ("Waka","Pidgin for walking around.","Pidgin pour se promener.",1),
  ("Chop","Pidgin for eat.","Pidgin pour manger.",1),
  ("Paa","Twi for ‘very’, added for emphasis.","Twi pour « très », pour insister.",1),
  ("Ayekoo","‘Well done’, said with warmth.","« Bravo », dit chaleureusement.",1),
  ("Yoo","Accra for ‘okay’.","Accra pour « d’accord ».",1),
  ("Gyakie","Singer of the hit ‘Forever’.","Chanteuse du tube « Forever ».",1),
  ("Efya","Soulful singer from Accra.","Chanteuse soul d’Accra.",2),
  ("Joey B","Accra rapper with a smooth flow.","Rappeur d’Accra au flow fluide.",2),
  ("Fuse ODG","UK-born star behind ‘Antenna’.","Star née au Royaume-Uni, « Antenna ».",1),
  ("Samini","Dancehall star known as Batman.","Star du dancehall surnommée Batman.",2),
  ("Kojo Antwi","Highlife and soul legend.","Légende du highlife et de la soul.",2),
  ("Kwabena Kwabena","Highlife singer with a gentle sound.","Chanteur highlife au son doux.",3),
  ("Kwesi Arthur","Rapper behind ‘Grind Day’.","Rappeur de « Grind Day ».",2),
  ("Ghana Music Awards","The big night for top artists.","La grande nuit des meilleurs artistes.",2),
  ("Abedi Pele","Three-time African Footballer of the Year.","Trois fois Ballon d’or africain.",1),
  ("Michael Essien","Midfield powerhouse who starred at Chelsea.","Milieu puissant, star de Chelsea.",1),
  ("Asamoah Gyan","Ghana’s top scorer at World Cups.","Meilleur buteur ghanéen en Coupe du monde.",1),
  ("Thomas Partey","Ghana’s star midfielder.","Le milieu vedette du Ghana.",1),
  ("Mohammed Kudus","Skilful winger known for dribbling.","Ailier technique et dribbleur.",1),
  ("Van Vicker","Ghanaian actor in Nollywood hits.","Acteur ghanéen des succès de Nollywood.",2),
  ("Majid Michel","Leading Ghanaian film actor.","Grand acteur de cinéma ghanéen.",2),
  ("Jackie Appiah","Ghanaian actress, a Nollywood regular.","Actrice ghanéenne régulière de Nollywood.",2),
  ("Nadia Buari","Actress from Ghana and Nollywood.","Actrice du Ghana et de Nollywood.",2),
  ("Lil Win","Kumawood comedian and actor.","Comédien et acteur de Kumawood.",2),
  ("Kumawood","Kumasi’s hit-making film industry.","L’industrie du film à succès de Kumasi.",1),
  ("Michael Blackson","Ghanaian-born US stand-up comic.","Humoriste américain né au Ghana.",1),
  ("Idris Elba","Actor with a Ghanaian mother.","Acteur à la mère ghanéenne.",1),
  ("Boris Kodjoe","Actor with a Ghanaian father.","Acteur au père ghanéen.",2)],
 "10 2026 wrap-up": [
  ("World Cup 2026","48 teams, three host countries.","48 équipes, trois pays hôtes.",1),
  ("World Cup final","Spain beat Argentina in extra time.","L’Espagne bat l’Argentine en prolongation.",1),
  ("Bad Bunny","Spotify’s most-streamed artist again.","L’artiste le plus écouté de Spotify, encore.",1),
  ("Halftime show","Bad Bunny’s Super Bowl set, in Spanish.","Le show de Bad Bunny au Super Bowl, en espagnol.",1),
  ("Spotify Wrapped","Your year in songs, posted everywhere.","Votre année en chansons, partagée partout.",1),
  ("Djo","Joe Keery’s band had Spotify’s top song.","Le groupe de Joe Keery a le titre n°1 de Spotify.",2),
  ("KPop Demon Hunters","Animated hit with an Oscar-winning song.","Film d’animation à la chanson oscarisée.",1),
  ("Brand New Day","The year’s biggest movie worldwide.","Le plus gros film de l’année dans le monde.",1),
  ("Toy Story 5","The sequel that passed a billion dollars.","La suite qui dépasse le milliard de dollars.",1),
  ("The Odyssey","Christopher Nolan’s epic film.","Le film épique de Christopher Nolan.",2),
  ("Minions & Monsters","The yellow crew’s new movie.","Le nouveau film des petits jaunes.",1),
  ("Super Mario Galaxy","The plumber’s space movie sequel.","La suite spatiale du plombier au cinéma.",1),
  ("Bieberchella","Bieber’s surprise Coachella moment.","Le moment surprise de Bieber à Coachella.",2),
  ("Punch the Monkey","The lonely monkey everyone adopted online.","Le singe solitaire adopté par tout le web.",1),
  ("Geeked Patrick","The SpongeBob reaction meme.","Le mème de réaction de Bob l’éponge.",2),
  ("Crazy Squidward","Another SpongeBob reaction meme.","Un autre mème de réaction de Bob l’éponge.",2),
  ("Ominous saxophones","Dramatic sax over any tense moment.","Du saxo dramatique sur tout moment tendu.",2),
  ("Dr Pepper jingle","An ad song that became a meme.","Un jingle publicitaire devenu mème.",2),
  ("AI dancing cats","Cats dancing in endless AI videos.","Des chats qui dansent dans des vidéos d’IA.",1),
  ("Microdrama","One-minute soap operas in your feed.","Des feuilletons d’une minute dans votre fil.",2),
  ("AI slop","Mass-made AI videos filling the feed.","Des vidéos d’IA en masse dans votre fil.",1),
  ("Jogodo","Wizkid and Asake’s big collab.","La grosse collab de Wizkid et Asake.",1),
  ("Asake","Nigerian star with the top streams.","Star nigériane aux meilleurs streams.",1),
  ("Tyla","South African star topping US Afrobeats.","Star sud-africaine en tête des Afrobeats US.",2)],
 "4 Cheeky (clean)": [
  ("Situationship","Not quite dating, not quite single, definitely confusing.","Ni en couple ni célibataire, et clairement confus.",1),
  ("Red flag","A warning sign someone points out loudly about a date.","Signal d’alerte que quelqu’un pointe à voix haute à propos d’un rendez-vous.",1),
  ("First date","Nervous meal where everyone orders safe and laughs too much.","Repas timide où l’on commande prudent et rit trop.",1),
  ("Slide in the DMs","Sending a casual message to someone’s inbox with big hopes.","Envoyer un message décontracté avec de grands espoirs.",1),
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
CA = {"Tim Hortons","Poutine","Hockey"}
DE = {"Closed Sundays","Late trains"}
CH = {"Swiss chocolate","Fondue","Swiss trains"}
def aud(n): return 'US' if n in US else 'UK' if n in UK else 'CA' if n in CA else 'DE' if n in DE else 'CH' if n in CH else 'all'

TRIM = {
 "Day name":("Akan name from your birth weekday.","Prénom akan selon le jour de naissance."),
 "Ghana time":("Events start when people arrive.","Ça commence quand les gens arrivent."),
 "Bucket bath":("Washing with a bucket and a cup.","Se laver avec un seau et une tasse."),
 "Bargaining":("Friendly haggling at the market.","Marchandage amical au marché."),
 "Too much pepper":("‘Mild,’ they said. Your mouth disagrees.","« Doux », disaient-ils. Votre bouche proteste."),
 "Cookout":("Backyard grill party with music.","Barbecue au jardin avec de la musique."),
 "Spades":("Partner card game with loud table talk.","Jeu de cartes en équipe, très bruyant."),
 "HBCU homecoming":("College weekend of bands and reunions.","Week-end étudiant : fanfares et retrouvailles."),
 "Step show":("Team stomping and clapping routines.","Numéros d’équipe de pas et de claquements."),
 "Electric Slide":("The line dance everyone knows.","La danse en ligne que tout le monde connaît."),
 "Cupid Shuffle":("Line dance: right, left, now kick.","Danse en ligne : droite, gauche, coup de pied."),
 "Soul food":("Comfort cooking: greens, cornbread, mac.","Cuisine réconfort : légumes, pain de maïs."),
 "Mac and cheese":("Baked cheesy pasta for the holidays.","Pâtes gratinées au fromage pour les fêtes."),
 "Soul Train":("Classic TV dance show.","Émission de danse culte."),
 "Barbershop":("Fresh cuts, jokes and big opinions.","Coupes fraîches, blagues et grands avis."),
 "Hair braiding":("Hours in the chair for braids.","Des heures sur la chaise pour des tresses."),
 "Thanksgiving":("Late-November turkey feast.","Festin de dinde de fin novembre."),
 "Airport pick-up":("Hugs and too many questions at arrivals.","Câlins et trop de questions à l’arrivée."),
 "DNA test":("The ‘where are my people from?’ kit.","Le kit « d’où viennent mes ancêtres ? »."),
 "Jet lag":("Awake at 3 a.m., sleepy at lunch.","Éveillé à 3 h, somnolent à midi."),
 "Delulu":("Sure the unlikely will happen.","Sûr que l’improbable va arriver."),
 "Bussin":("So tasty you cannot explain it.","Si bon qu’on ne sait pas l’expliquer."),
 "Slay":("Doing it so well everyone notices.","Le faire si bien que tout le monde le voit."),
 "The ick":("A tiny thing that turns you off.","Un petit détail qui refroidit."),
 "Pick me":("Trying too hard to be chosen.","Qui force pour être choisi."),
 "Simp":("Does too much for their crush.","En fait trop pour son crush."),
 "Beige flag":("A weird habit, neither good nor bad.","Une manie bizarre, ni bonne ni mauvaise."),
 "Cringe":("Secondhand embarrassment.","La gêne par procuration."),
 "FOMO":("Fear of missing the party.","Peur de rater la fête."),
 "Adulting":("Paying bills while pretending to cope.","Payer les factures en faisant semblant."),
 "Receipts":("Proof, usually screenshots.","Des preuves, souvent des captures."),
 "Era":("‘My ___ era’: your current phase.","« Mon ère ___ » : votre phase actuelle."),
 "Baddie":("Confident, stylish, knows it.","Sûr de soi, stylé, et le sait."),
 "Peng":("UK slang for attractive or excellent.","Argot britannique : beau ou excellent."),
 "Wagwan":("UK greeting: ‘what is going on?’","Salut britannique : « quoi de neuf ? »."),
 "Innit":("UK tag meaning ‘isn’t it?’","Terme britannique pour « n’est-ce pas ? »."),
 "Peak":("UK slang for bad luck or annoying.","Argot britannique : malchance, agaçant."),
 "Cheeky Nando’s":("A UK chicken run with friends.","Un poulet entre amis, version britannique."),
 "Bet":("US slang for ‘okay, deal’.","Argot américain : « d’accord, ça marche »."),
 "Finna":("US slang for ‘about to’.","Argot américain : « sur le point de »."),
 "Drip":("US slang for cool style.","Argot américain pour un style cool."),
 "Hits different":("Feels special in its own way.","Fait un effet à part."),
 "Say less":("US slang: ‘got it, no need to explain’.","Argot américain : « compris »."),
 "Bae":("Term of affection for your person.","Terme affectueux pour sa personne."),
 "Squad":("Your closest group of friends.","Votre bande d’amis proches."),
 "Small small":("Ghanaian for ‘little by little’.","Ghanéen pour « petit à petit »."),
 "Ei!":("Ghanaian cry of surprise or delight.","Cri ghanéen de surprise ou de joie."),
 "Fine girl":("Ghanaian for a pretty girl.","Ghanéen pour une jolie fille."),
 "Fine boy":("Ghanaian for a handsome guy.","Ghanéen pour un beau garçon."),
 "Red flag":("A warning sign in a date.","Un signal d’alerte chez un rendez-vous."),
 "Slide in the DMs":("A casual message with big hopes.","Un message décontracté, plein d’espoir."),
 "Ghosting":("Vanishing without a word.","Disparaître sans un mot."),
 "Rizz":("Natural charm with someone you like.","Le charme naturel face à quelqu’un."),
 "Love language":("How you give and get affection.","Votre façon de donner et recevoir."),
 "Double text":("A second message before a reply.","Un second message avant la réponse."),
 "Meeting the parents":("Best behaviour and a full plate.","Bonne conduite et assiette pleine."),
 "Matching outfits":("Dressed alike for a party or photo.","Habillés pareil pour une fête ou photo."),
 "Secret Santa":("Gifts for a randomly drawn name.","Des cadeaux pour un nom tiré au sort."),
 "Hype man":("The friend who cheers you on loudly.","L’ami qui vous encourage bruyamment."),
 "Plus-one":("The guest you bring along.","L’invité qu’on amène."),
 "Wingman":("The friend who talks you up.","L’ami qui vous met en valeur."),
 "Catching feelings":("The casual thing stops being casual.","Le léger devient sérieux."),
 "Soft launch":("Hinting at a new love online.","Laisser deviner un nouvel amour en ligne."),
 "Dating app":("Swipe, match, wait for a reply.","Swipe, match, attente de réponse."),
 "Late-night text":("The ‘you up?’ message.","Le message « tu dors ? »."),
 "Left on read":("Opened, never answered.","Lu, jamais répondu."),
 "Couple goals":("A pair everyone screenshots.","Un duo que tout le monde capture."),
}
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
for d in deck:
    if d['new'] and d['card'] in TRIM: d['en'], d['fr'] = TRIM[d['card']]
for d in deck: d['for']=aud(d['card'])

GH_SLANG = {"Small small","Ei!","Fine girl","Fine boy","Gist","Japa","Sapa"}
S1_GH = {"Michael Essien","Asamoah Gyan","Mohammed Kudus","Thomas Partey","Idris Elba","Boris Kodjoe","Michael Blackson","Gyakie","Fuse ODG","Efya","Abedi Pele","Shawarma","Meat pie","Sugar bread","Bolt","Circle","Kumawood","Fried yam","Tom Brown","Waka","Chop","Yoo"}
def session(d):
    r = d['round']
    if r.startswith('10 '): return '1 Ice-breakers'
    if r.startswith('9 '): return '1 Ice-breakers' if d['card'] in S1_GH else '3 Living modern Africa'
    if r.startswith(('1 ','4 ')): return '1 Ice-breakers'
    if r.startswith('2 '): return '3 Living modern Africa'
    if r.startswith('5 '): return '3 Living modern Africa' if d['card'] in GH_SLANG else '2 Culture shock'
    return '2 Culture shock'
for d in deck: d['session']=session(d)
json.dump(deck, open('clients/kin-social/deck.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(deck), 'cards;', sum(d['new'] for d in deck), 'new;', 'missing/skipped:', missing)
rounds = sorted({d['session'] for d in deck})
note = {"1 Ice-breakers":"Easy and funny. Strangers warm up.","2 Culture shock":"Life abroad, both worlds, US and UK slang, how not to mess up.","3 Living modern Africa":"Food, music, Ghana and Naija slang, everyday life.","1 Welcome home":"Opening round. Almost everyone knows these. Easy laughs.","2 Teach me":"One side knows, the other asks. The explanation is the bonding.","3 Both worlds":"Black American and Ghanaian touchstones, side by side.","4 Cheeky (clean)":"Dating and party culture, no alcohol, nothing explicit.","10 2026 wrap-up":"What we all saw in 2026: sport, music, films, memes, AI.","9 More Ghana":"More Ghana food, transport, slang, music, sport and screen.","6 Me too":"The small struggles every diaspora person knows.","7 Life abroad":"Things locals can ask about; abroad people can explain.","8 How to not mess up":"Ghana etiquette and time, the funny way.","5 Slang":"Gen Z and millennial slang, plus a little Naija and Ghana street talk."}
h = ['<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Kin Social deck</title><style>body{margin:0;background:#F2C75C;color:#14101C;font:15px/1.4 system-ui,sans-serif;padding:18px 16px 40px}h1{font-size:24px;margin:0 0 4px}h2{margin:26px 0 2px;font-size:19px}p.s{margin:0 0 10px;color:#3a3220}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:9px}.c{background:#fff;border:1px solid rgba(20,16,28,.35);border-radius:12px;padding:10px 11px}.c b{display:block;font-size:16px}.c small{color:#444}.n{float:right;background:#14101C;color:#F2C75C;border-radius:8px;font-size:11px;padding:1px 7px;margin-left:6px}.t{color:#888;font-size:11px}</style><h1>Kin Social: Friendsmas Pregame Mixer</h1><p class=s>%d cards, %d new. Draft for review.</p>' % (len(deck), sum(d['new'] for d in deck))]
for r in rounds:
    cs = [d for d in deck if d['session'] == r]
    h.append('<h2>%s &middot; %d</h2><p class=s>%s</p><div class=g>' % (html.escape(r), len(cs), note[r]))
    for d in cs:
        h.append('<div class=c>%s<b>%s</b><small>%s</small><div class=t>tier %d &middot; %s</div></div>' % (('<span class=n>NEW</span>' if d['new'] else '')+('<span class=n style="background:#a3200f;color:#fff">%s only</span>' % d['for'] if d['for']!='all' else ''), html.escape(d['card']), html.escape(d['en']), d['tier'], html.escape(d['src'])))
    h.append('</div>')
open('clients/kin-social/preview.html', 'w', encoding='utf8').write(''.join(h))
