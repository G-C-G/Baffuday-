# AGOO! at home: card inventory

Built by `node tools/card-index.js`. Every card in the game appears once in `cards/master.csv`, with where it comes from.

**Unique cards in the whole game: 1668**

## Cards by country
Only filled where certain: a country pack, or the base deck's "Ghana life" section.

| Country | Cards |
|---|---|
| Ghana | 264 |
| The Gambia | 199 |
| South Africa | 191 |
| Nigeria | 177 |

27 of those are in more than one country's pack, so the table can add up to more than the cards below.

(Cards with no country: 868)

## Cards by kind

| Kind | Cards |
|---|---|
| country | 773 |
| west-africa (untagged) | 773 |
| generic | 95 |
| shared by countries | 27 |

## Cards by source (a card in two places counts in both)

| Source | Cards |
|---|---|
| library | 898 |
| pack:Ghana | 250 |
| pack:The Gambia | 199 |
| pack:South Africa | 191 |
| pack:Nigeria | 177 |
| base | 139 |

150 cards sit in more than one source. They are shown once in the game; the pack's meaning wins.

## What is not tagged yet
The West Africa library (898 cards) and the generic base deck have no country on each card. Tagging them needs a review, not a guess, so it is left blank.
