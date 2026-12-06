const ROOT_ENDPOINT = 'https://pokeapi.co/api/v2/';

const POKEMON_ENDPOINT = `${ROOT_ENDPOINT}pokemon/`;

let pokemonList = [];

const loadPokemonList = async () => {
  try {
    const response = await fetch (POKEMON_ENDPOINT + '?limit=1351');

    if (!response.ok) {
      console.error('No fue posible cargar los datos');
      return []; 
    }

    const data = await response.json();

    const names = data.results.map((entry) => entry.name);

    console.log(names);
    return names;
  } catch (e) {
    console.error ('La petición falló', e);
    return [];
  }
};

const init = async () => {
  pokemonList = await loadPokemonList();
};


const loadPokemon = async (pokemonId) => {
  try {
    const response = await fetch(POKEMON_ENDPOINT + pokemonId);

    if (!response.ok) {
      console.error('No fue posible cargar los datos');
      return null; 
    }

    const pokemon = await response.json();

    const fighter = {
      name: pokemon.name,
      spriteFront: 
        pokemon.sprites.versions['generation-iii']?.emerald.front_default ??
        pokemon.sprites.front_default,
      spriteBack: pokemon.sprites.versions['generation-iii']?.emerald?.back_default ??
        pokemon.sprites.back_default ??
        pokemon.sprites.other?.showdown?.back_default ??
        pokemon.sprites.front_default,
      hp: pokemon.stats.find((entry) => entry.stat.name === 'hp').base_stat,
      moves: pokemon.moves.slice(0, 4).map((entry) => entry.move.name),
    };

    console.log(fighter);
    return fighter;
  } catch (e) {
    console.error('La petición falló', e);
    return null;
  }
};

function renderFighter (fighter, side) {
  const container = document.querySelector(`#fighter${side}`);

  let spriteURL;

  if (side === 1) {
    spriteURL = fighter.spriteBack; 
  } else {
    spriteURL = fighter.spriteFront;
  }

  const movesHTML = fighter.moves
  .map((move) => `<button type="button">${move}</button>`)
  .join('');

  container.innerHTML = `
    <img src="${spriteURL}" alt="${fighter.name}">
    <h2>${fighter.name}</h2>
    <p>HP: ${fighter.hp}</p>
    <div class="moves">${movesHTML}</div>`;
};

const startBattle = async () => {
  const fighter1 = await loadPokemon('lucario');
  const fighter2 = await loadPokemon('dugtrio');

  renderFighter(fighter1, 1);
  renderFighter(fighter2, 2);

}

const showScreen = (screenID) =>{
  const allScreens = document.querySelectorAll('.screen');

  allScreens.forEach((screen) => {
    screen.classList.remove('active');    
});

const target = document.querySelector(`#${screenID}`);
target.classList.add('active');
};

//startBattle();
//showScreen('selection-screen')
init();
