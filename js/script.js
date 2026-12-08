const ROOT_ENDPOINT = 'https://pokeapi.co/api/v2/';

const POKEMON_ENDPOINT = `${ROOT_ENDPOINT}pokemon/`;

const state = {
  fighter1: null,
  fighter2: null,
  pokemonList: [], 
};

const loadPokemonList = async () => {
  try {
    const response = await fetch(POKEMON_ENDPOINT + '?limit=1351');

    if (!response.ok) {
      console.error('No fue posible cargar los datos');
      return [];
    }

    const data = await response.json();

    const names = data.results.map((entry) => entry.name);

    return names;
  } catch (e) {
    console.error('La petición falló', e);
    return [];
  }
};

const init = async () => {
  showScreen('selection-screen');

  const statusMessage = document.querySelector('#list-status');
  statusMessage.textContent = 'Loading Pokémon list...';
  state.pokemonList = await loadPokemonList();
  if (state.pokemonList.length === 0) {
    statusMessage.textContent = 'Could not load the Pokémon list. Please refresh the page.';
    return;
  }
  statusMessage.textContent = '';
  const debouncedSearch1 = debounce(() => handleSearch(1), 300);
  const debouncedSearch2 = debounce(() => handleSearch(2), 300);
  document.querySelector('#search1').addEventListener('input', debouncedSearch1);
  document.querySelector('#search2').addEventListener('input', debouncedSearch2);
  document.querySelector('#suggestions1').addEventListener('click', (event) => handleSelect(event, 1));
  document.querySelector('#suggestions2').addEventListener('click', (event) => handleSelect(event, 2));
  document.querySelector('#fighter1').addEventListener('click', (event) => handleAttack(event, 1));
  document.querySelector('#fighter2').addEventListener('click', (event) => handleAttack(event, 2));
  document.querySelector('#play-again').addEventListener('click', resetGame);
  document.querySelector('#start-battle').addEventListener('click', startBattle);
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

    return fighter;
  } catch (e) {
    console.error('La petición falló', e);
    return null;
  }
};

const renderFighter = (fighter, side) => {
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

  const hpPercent = fighter.currentHp / fighter.hp * 100;

  container.innerHTML = `
    <img src="${spriteURL}" alt="${fighter.name}">
    <h2>${fighter.name}</h2>
    <div class = "hp-bar">
      <div class="hp-fill" style="width: ${hpPercent}%"></div>
    </div>
    <p>HP: ${fighter.currentHp}/${fighter.hp} </p>
    <div class="moves">${movesHTML}</div>`;
};

const startBattle = () => {
  renderFighter(state.fighter1, 1);
  renderFighter(state.fighter2, 2);
  document.querySelector('#battle-log').textContent = 'Choose a move!';
  showScreen('in-game-screen');
};

const showScreen = (screenID) => {
  const allScreens = document.querySelectorAll('.screen');

  allScreens.forEach((screen) => {
    screen.classList.remove('active');
  });

  const target = document.querySelector(`#${screenID}`);
  target.classList.add('active');
};

const renderSuggestions = (names, side) => {
  const container = document.querySelector(`#suggestions${side}`);

  const buttonsHTML = names
    .map((name) => `<button type="button">${name}</button>`)
    .join('');

  container.innerHTML = buttonsHTML;
};

const handleSearch = (side) => {
  const input = document.querySelector(`#search${side}`);
  const typed = input.value.toLowerCase().trim();

  if (typed === '') {
    renderSuggestions([], side);
    return;
  }

  const matches = state.pokemonList
    .filter((name) => name.startsWith(typed))
    .slice(0, 10);

  if (matches.length === 0) {
    const container = document.querySelector(`#suggestions${side}`);
    container.textContent = 'No Pokémon found';
    return;
  }

  renderSuggestions(matches, side);
};

const debounce = (fn, delay) => {
  let timerID;

  return () => {
    clearTimeout(timerID);
    timerID = setTimeout(fn, delay);
  };
};

const handleSelect = async (event, side) => {
  if (event.target.tagName !== 'BUTTON') {
    return;
  }

  const name = event.target.textContent;
  const container = document.querySelector(`#suggestions${side}`);

  container.innerHTML = '<p>Loading...</p>';

  state[`fighter${side}`] = null;

  document.querySelector(`#preview${side}`).innerHTML = '';
  document.querySelector('#start-battle').disabled = true;

  const input = document.querySelector(`#search${side}`);
  input.disabled = true;

  const fighter = await loadPokemon(name);
  input.disabled = false;

  if (fighter === null) {
    container.innerHTML = '<p>Pokemon not found</p>';
    return;
  }

  fighter.currentHp = fighter.hp;

  state[`fighter${side}`] = fighter;
  container.innerHTML = '';
  renderPreview(fighter, side);

  if (state.fighter1 !== null && state.fighter2 !== null) {
    document.querySelector('#start-battle').disabled = false;
  }
};

const handleAttack = (event, side) => {
  if (event.target.tagName !== 'BUTTON') return;

  let opponentSide = 2;
  if (side === 2) {
    opponentSide = 1;
  }

  const opponent = state[`fighter${opponentSide}`];
  const damage = Math.floor(Math.random() * 16) + 5;
  opponent.currentHp = Math.max(0, opponent.currentHp - damage);
  renderFighter(opponent, opponentSide);
  document.querySelector(`#fighter${opponentSide} img`).classList.add('hit');

  const attacker = state[`fighter${side}`];
  const move = event.target.textContent;
  document.querySelector('#battle-log').textContent = `${attacker.name} used ${move}! ${damage} damage`;

  if (opponent.currentHp === 0) {
    endBattle(side);
  }
};

const endBattle = (winnerSide) => {
  const winner = state[`fighter${winnerSide}`];

  const buttons = document.querySelectorAll('#in-game-screen button');
  buttons.forEach((button) => {
    button.disabled = true;
  });

  const message = document.querySelector('#results-screen p');
  message.textContent = `${winner.name} wins!`;

  setTimeout(() => showScreen('results-screen'), 1500);
};

const resetGame = () => {
  state.fighter1 = null;
  state.fighter2 = null;

  document.querySelector('#search1').value = '';
  document.querySelector('#search2').value = '';

  document.querySelector('#suggestions1').innerHTML = '';
  document.querySelector('#suggestions2').innerHTML = '';

  document.querySelector('#preview1').innerHTML = '';
  document.querySelector('#preview2').innerHTML = '';
  document.querySelector('#start-battle').disabled = true;

  showScreen('selection-screen');
};

const renderPreview = (fighter, side) => {
  const container = document.querySelector(`#preview${side}`);

  const movesHTML = fighter.moves
    .map((move) => `<button type="button" disabled>${move}</button>`)
    .join('');

  container.innerHTML = `
  <img src="${fighter.spriteFront}" alt="${fighter.name}">
  <h3>${fighter.name}</h3>
  <p>HP: ${fighter.hp}</p>
  <div class="moves">${movesHTML}</div>
  `;
};

init();
