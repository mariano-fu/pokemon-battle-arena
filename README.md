# Pokémon Battle Arena

A two-Pokémon battle game for Web Development 1, built with HTML, CSS, JavaScript and PokéAPI.

**Play it here:** https://mariano-fu.github.io/pokemon-battle-arena/

**Video (2 min):** https://youtu.be/Qp6Tn_K6QAI

## How to play

1. Search for a Pokémon on each side and pick one.
2. Press **Start battle!**
3. Click any move to deal 5 to 20 random damage. There are no turns, and the battle log shows what each hit did.
4. The first Pokémon to reach 0 HP loses. Press **Play again** to choose two new ones.

## How the code works

- **Load** functions fetch data from PokéAPI.
- **Render** functions draw it on the page.
- **Handle** functions respond to typing and clicks.
- `state` keeps the fighters and the name list in one place.

## Run it locally

```bash
npm install
npm run dev
```

## Credits

- Data and sprites: [PokéAPI](https://pokeapi.co/)
- Font: Press Start 2P (Google Fonts)
- Background: [Pixel art Pokémon themed background GIF](https://www.deviantart.com/a96on487/art/Pixel-art-Pokemon-themed-background-Gif-1334217770) by A96on487 on DeviantArt