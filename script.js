const poke_container = document.getElementById('poke-container');
const searchInput = document.getElementById('search');

const dropdown = document.querySelector('.type-dropdown');
const display = document.getElementById('typeDisplay');
const checkboxes = document.querySelectorAll('.type-menu input');
const typeMenu = document.querySelector('.type-menu');

const pokemon_count = 1200;
const BATCH_SIZE = 25;
const allPokemons = [];

const colors = {
  fire: '#ff6b6b',
  grass: '#51cf66',
  electric: '#ffd43b',
  water: '#4dabf7',
  ground: '#e6b566',
  rock: '#868e96',
  fairy: '#f783ac',
  poison: '#9775fa',
  bug: '#a9e34b',
  dragon: '#748ffc',
  psychic: '#ff922b',
  flying: '#e7f5ff',
  fighting: '#ffa8a8',
  normal: '#dee2e6',
  ice: '#a5d8ff',
  steel: '#adb5bd',
  dark: '#495057'
};

const main_types = Object.keys(colors);

/* ---------------- DROPDOWN ---------------- */

display.addEventListener('click', () => {
  dropdown.classList.toggle('active');
});

document.addEventListener('click', e => {
  if (!dropdown.contains(e.target)) dropdown.classList.remove('active');
});

typeMenu.addEventListener(
  'wheel',
  e => {
    e.preventDefault();
    typeMenu.scrollTop += e.deltaY * 0.6;
  },
  { passive: false }
);

/* ---------------- HELPERS ---------------- */

function getSelectedTypes() {
  return Array.from(checkboxes)
    .filter(cb => cb.checked)
    .map(cb => cb.value);
}

/* ---------------- FETCH ---------------- */

async function fetchPokemons() {
  for (let i = 1; i <= pokemon_count; i += BATCH_SIZE) {
    const batch = [];

    for (let j = i; j < i + BATCH_SIZE && j <= pokemon_count; j++) {
      batch.push(
        fetch(`https://pokeapi.co/api/v2/pokemon/${j}`)
          .then(r => r.json())
          .catch(() => null)
      );
    }

    const results = await Promise.all(batch);
    const valid = results.filter(Boolean);

    allPokemons.push(...valid);
    appendPokemons(valid); // ✅ sirf naye add
  }
}

/* ---------------- APPEND (NO CLEAR) ---------------- */

function appendPokemons(list) {
  const fragment = document.createDocumentFragment();

  list.forEach(pokemon => {
    if (document.getElementById(`poke-${pokemon.id}`)) return;
    fragment.appendChild(createPokemonCard(pokemon));
  });

  poke_container.appendChild(fragment);
}

/* ---------------- FULL RENDER (FILTER ONLY) ---------------- */

function renderPokemons(list) {
  poke_container.innerHTML = '';
  const fragment = document.createDocumentFragment();

  list.forEach(pokemon => {
    fragment.appendChild(createPokemonCard(pokemon));
  });

  poke_container.appendChild(fragment);
}

/* ---------------- CARD ---------------- */

function createPokemonCard(pokemon) {
  const pokemonEl = document.createElement('div');
  pokemonEl.className = 'pokemon';
  pokemonEl.id = `poke-${pokemon.id}`;

  pokemonEl.dataset.name = pokemon.name.toLowerCase();
  pokemonEl.dataset.types = pokemon.types.map(t => t.type.name).join(',');

  const id = pokemon.id.toString().padStart(3, '0');
  const types = pokemon.types.map(t => t.type.name);
  const type = main_types.find(t => types.includes(t)) || 'normal';

  pokemonEl.style.border = `1px solid ${colors[type]}55`;

  pokemonEl.innerHTML = `
    <div class="img-container">
      <img 
        loading="lazy"
        decoding="async"
        src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.id}.png">
    </div>
    <div class="info">
      <span class="number">#${id}</span>
      <h3 class="name">${pokemon.name}</h3>
      <small class="type">
        Type: <span style="color:${colors[type]}">${types.join(', ')}</span>
      </small>
    </div>
  `;

  return pokemonEl;
}

/* ---------------- FILTER ---------------- */

function filterPokemons() {
  const searchValue = searchInput.value.toLowerCase();
  const selectedTypes = getSelectedTypes();

  const filtered = allPokemons.filter(pokemon => {
    const nameMatch = pokemon.name.includes(searchValue);
    const typeMatch =
      selectedTypes.length === 0 ||
      pokemon.types.some(t => selectedTypes.includes(t.type.name));

    return nameMatch && typeMatch;
  });

  requestAnimationFrame(() => renderPokemons(filtered));
}

/* ---------------- DEBOUNCE ---------------- */

function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/* ---------------- EVENTS ---------------- */

checkboxes.forEach(cb => cb.addEventListener('change', filterPokemons));
searchInput.addEventListener('input', debounce(filterPokemons, 300));

/* ---------------- INIT ---------------- */

fetchPokemons();
