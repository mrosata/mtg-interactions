# mtg-graph

MTG card interaction graph — a build-time pipeline that ingests a Standard set from Scryfall and emits a graph artifact, plus a static React web app that browses it.

## Setup
```
npm install
```

## Build the card artifact
```
npm run build:cards -- --set <SET_CODE>
```

## Run the web app
```
cd app && npm install && npm run dev
```
