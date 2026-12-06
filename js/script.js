const ROOT_ENDPOINT = 'https://pokeapi.co/api/v2/';

const POKEMON_ENDPOINT = `${ROOT_ENDPOINT}pokemon/`;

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

loadPokemon('rayquaza');