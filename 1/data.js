async function loadPlaylists() {
  try {
    const res = await fetch('1/playlists.json', { cache: 'no-store' });
    if (!res.ok) {
      console.warn('Playlists fetch returned status', res.status);
    }
    const playlists = await res.json();

    const hitsGrid = document.getElementById('hitsGrid');
    hitsGrid.innerHTML = '';

    playlists.forEach(pl => {
      const card = document.createElement('div');
      card.className = 'hit-card';
      const cover = pl.coverUrl ? pl.coverUrl : 'placeholder.svg?height=160&width=160';
      card.innerHTML = `
        <div class="hit-card-cover">
          <img src="${cover}" alt="${pl.name}" />
          <button class="hit-play-btn"><i class="fas fa-play"></i></button>
        </div>
        <div class="hit-card-info">
          <h3 class="hit-card-title">${pl.name}</h3>
          <p class="hit-card-artist">${pl.artist}</p>
        </div>
      `;
      hitsGrid.appendChild(card);
    });
  } catch (err) {
    console.error('Error loading playlists:', err);
  }
}

async function loadArtists() {
  try {
    const res = await fetch('1/artists.json', { cache: 'no-store' });
    if (!res.ok) {
      console.warn('Artists fetch returned status', res.status);
    }
    const artists = await res.json();

    const artistsGrid = document.getElementById('artistsGrid');
    artistsGrid.innerHTML = '';

    artists.forEach(ar => {
      const card = document.createElement('div');
      card.className = 'artist-card';
      const img = ar.imageUrl ? ar.imageUrl : 'placeholder.svg?height=160&width=160';
      card.innerHTML = `
        <div class="artist-card-cover">
          <img src="${img}" alt="${ar.name}" />
          <button class="artist-play-btn"><i class="fas fa-play"></i></button>
        </div>
        <div class="artist-card-info">
          <h3 class="artist-card-name">${ar.name}</h3>
          <p class="artist-card-type">Artist</p>
        </div>
      `;
      artistsGrid.appendChild(card);
    });
  } catch (err) {
    console.error('Error loading artists:', err);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadPlaylists();
  loadArtists();
});
