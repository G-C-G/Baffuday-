# AGOO! at home: card inventory

Built by `node tools/card-index.js`. Every card in the game appears once in `cards/master.csv`, with where it comes from.

**Unique cards in the whole game: 1578**

## Cards by country
Only filled where certain: a country pack, or the base deck's "Ghana life" section.

| Country | Cards |
|---|---|
| Ghana | 264 |
| The Gambia | 199 |
| Nigeria | 177 |
| South Africa | 98 |

27 of those are in more than one country's pack, so the table can add up to more than the cards below.

(Cards with no country: 870)

## Cards by kind

| Kind | Cards |
|---|---|
| west-africa (untagged) | 775 |
| country | 681 |
| generic | 95 |
| shared by countries | 27 |

## Cards by source (a card in two places counts in both)

| Source | Cards |
|---|---|
| library | 898 |
| pack:Ghana | 250 |
| pack:The Gambia | 199 |
| pack:Nigeria | 177 |
| base | 139 |
| pack:South Africa | 98 |

148 cards sit in more than one source. They are shown once in the game; the pack's meaning wins.

## What is not tagged yet
The West Africa library (898 cards) and the generic base deck have no country on each card. Tagging them needs a review, not a guess, so it is left blank.
