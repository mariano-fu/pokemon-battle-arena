const ROOT_ENDPOINT = 'https://pokeapi.co/api/v2/';

const ITEM_ENDPOINT = `${ROOT_ENDPOINT}item/`;

const POKEMON_ENDPOINT = `${ROOT_ENDPOINT}pokemon/`;

const loadItems = async (itemId) => {
  try {
    const response = await fetch(ITEM_ENDPOINT + itemId);
    const item = await response.json();

    if (response.ok) {
      console.log(item);

      console.log({
        name: item.name,
        price: item.prices[0].sell_price,
        sprite: item.sprites.default,
      });

      return {
        name: item.name,
        price: item.prices[0].sell_price,
        sprite: item.sprites.default,
      };
    } else {
      console.error('No fue posible cargar los datos');
    }
  } catch (e) {
    console.error('La petición falló', e);
  }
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
      sprite: pokemon.sprites.versions['generation-iii'].emerald.back_shiny,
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

const drawItems = async () => {
  const items = document.querySelector('.items');
  const item1 = await loadItems(1);

  items.innerHTML += `
    <div>${item1.name}</div>`;

  const item2 = await loadItems(2);
  items.innerHTML += `
    <div>${item2.name}</div>`;
};

drawItems();
loadPokemon('pikachu');