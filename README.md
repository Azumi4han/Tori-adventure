# Tori-adventure

## Components
Since we don't use react or any another fancy framework, I decided to write some DOM functions from scratch to make easy to build this game.

## Static version
This branch runs entirely in the browser, so there is no Python backend and therefore no database., but game state(saves, scores, riddles) lives in `localStorage`.

Run locally:

```shell
$ cd frontend
$ npx serve .
```