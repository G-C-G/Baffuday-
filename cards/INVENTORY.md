# AGOO! at home: card inventory

Built by `node tools/card-index.js`. Every card in the game appears once in `cards/master.csv`, with where it comes from.

**Unique cards in the whole game: 1448**

## Cards by country
Only filled where certain: a country pack, or the base deck's "Ghana life" section.

| Country | Cards |
|---|---|
| Ghana | 264 |
| The Gambia | 199 |
| Nigeria | 118 |

17 of those are in more than one country's pack, so the table can add up to more than the cards below.

(Cards with no country: 885)

## Cards by kind

| Kind | Cards |
|---|---|
| west-africa (untagged) | 788 |
| country | 546 |
| generic | 97 |
| shared by countries | 17 |

## Cards by source (a card in two places counts in both)

| Source | Cards |
|---|---|
| library | 898 |
| pack:Ghana | 250 |
| pack:The Gambia | 199 |
| base | 139 |
| pack:Nigeria | 118 |

128 cards sit in more than one source. They are shown once in the game; the pack's meaning wins.

## What is not tagged yet
The West Africa library (898 cards) and the generic base deck have no country on each card. Tagging them needs a review, not a guess, so it is left blank.
