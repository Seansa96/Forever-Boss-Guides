(() => {
  'use strict';
  const scriptBase = new URL('.', document.currentScript.src);
  const slug = text => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const aliases = {chillwind: 'chillhowl', 'kathriss-the-haunted': 'kathris-the-haunted', 'gharalis-the-cursed': 'gharalis-the-abyssal'};
  const panels = [...document.querySelectorAll('.raid-panel')];
  const cards = [];

  for (const panel of panels) {
    const raw = panel.querySelector('.source-notes');
    const headingTag = raw.dataset.heading.toUpperCase();
    let card, body;
    for (const node of [...raw.children]) {
      if (node.tagName === headingTag && node.textContent.trim() !== 'Bosses') {
        const name = node.textContent.trim().replace(/:$/, '');
        const key = slug(name);
        const portrait = aliases[key] || key;
        card = document.createElement('article');
        card.className = 'boss-card';
        card.id = `${panel.dataset.raid}-${key}`;
        card.dataset.name = name;
        card.dataset.raid = panel.dataset.raid;
        const header = document.createElement('header');
        header.className = 'boss-header';
        const label = document.createElement('div');
        const kicker = document.createElement('p');
        kicker.className = 'eyebrow';
        kicker.textContent = 'ENCOUNTER NOTES';
        const title = document.createElement('h3');
        const permalink = document.createElement('a');
        permalink.href = `#${card.id}`;
        permalink.textContent = name;
        title.append(permalink);
        label.append(kicker, title);
        const imageLink = document.createElement('a');
        imageLink.className = 'boss-portrait';
        const raidPath = panel.dataset.raid === 'barrow' ? 'the-barrow-deeps' : 'hyjal-summit';
        imageLink.href = `https://www.method.gg/images/guides/raids/${raidPath}/${portrait}.png`;
        imageLink.title = 'Boss portrait via Method · Blizzard Entertainment';
        imageLink.target = '_blank';
        imageLink.rel = 'noopener noreferrer';
        const image = document.createElement('img');
        image.src = new URL(`bosses/${portrait}.png`, scriptBase).href;
        image.alt = `${name} boss portrait`;
        image.loading = 'lazy';
        image.width = 220;
        image.height = 220;
        imageLink.append(image);
        header.append(label, imageLink);
        body = document.createElement('div');
        body.className = 'boss-body';
        card.append(header, body);
        raw.append(card);
        cards.push(card);
      } else if (card && node.tagName !== 'HR') {
        if (/^H[1-6]$/.test(node.tagName)) {
          const replacement = document.createElement(node.textContent.trim() === 'Abilities' || node.textContent.trim() === 'Strategy' ? 'h4' : 'h5');
          replacement.textContent = node.textContent;
          body.append(replacement);
        } else {
          body.append(node);
        }
      }
    }
    for (const node of [...raw.children]) if (!node.classList.contains('boss-card')) node.remove();
  }

  for (const card of cards) {
    const body = card.querySelector('.boss-body');
    if (!body.children.length) {
      card.classList.add('notes-pending');
      const note = document.createElement('p');
      note.className = 'pending-note';
      note.textContent = 'Strategy notes to come as we progress.';
      body.append(note);
      continue;
    }
    const mechanics = document.createElement('div');
    mechanics.className = 'mechanics';
    const strategy = document.createElement('div');
    strategy.className = 'strategy';
    let destination = mechanics;
    for (const node of [...body.children]) {
      if (node.tagName === 'H4' && node.textContent.trim() === 'Strategy') destination = strategy;
      destination.append(node);
    }
    body.append(mechanics);
    if (strategy.children.length) body.append(strategy);
  }

  // Keep the original link available, and load Twitch only on request.
  for (const link of document.querySelectorAll('.boss-body a[href*="twitch.tv/"]')) {
    const clip = new URL(link.href).pathname.split('/clip/')[1];
    if (!clip) continue;
    const container = document.createElement('div');
    container.className = 'clip-container';
    const button = document.createElement('button');
    button.className = 'clip-button';
    button.type = 'button';
    button.textContent = 'Play positioning clip';
    button.addEventListener('click', () => {
      const iframe = document.createElement('iframe');
      const params = new URLSearchParams({clip, parent: location.hostname, autoplay: 'false'});
      iframe.src = `https://clips.twitch.tv/embed?${params}`;
      iframe.title = 'Anara Chillwind: Lunar Cascade positioning';
      iframe.allow = 'fullscreen';
      iframe.allowFullscreen = true;
      container.replaceChildren(iframe);
    }, {once: true});
    container.append(button);
    link.closest('p').after(container);
  }

  const search = document.querySelector('#boss-search');
  const nav = document.querySelector('#boss-nav');
  let currentRaid = 'barrow';
  const setFilter = () => {
    const query = search.value.trim().toLowerCase();
    nav.replaceChildren();
    let shown = 0;
    for (const card of cards.filter(item => item.dataset.raid === currentRaid)) {
      card.hidden = !!query && !card.textContent.toLowerCase().includes(query);
      if (card.hidden) continue;
      shown++;
      const anchor = document.createElement('a');
      anchor.href = `#${card.id}`;
      anchor.textContent = card.dataset.name;
      nav.append(anchor);
    }
    document.querySelector('#no-results').hidden = shown !== 0;
    document.querySelector('#search-status').textContent = query ? `${shown} matching boss section${shown === 1 ? '' : 's'}` : '';
  };
  const selectRaid = raid => {
    currentRaid = raid;
    for (const panel of panels) panel.hidden = panel.dataset.raid !== raid;
    for (const link of document.querySelectorAll('.raid-choice')) {
      link.classList.toggle('active', link.dataset.raid === raid);
      if (link.dataset.raid === raid) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    search.value = '';
    setFilter();
  };
  const followHash = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const target = document.getElementById(id);
    const raid = id === 'hyjal' || id.startsWith('hyjal-') ? 'hyjal' : id === 'barrow' || id.startsWith('barrow-') ? 'barrow' : currentRaid;
    if (raid !== currentRaid) selectRaid(raid);
    if (target?.classList.contains('boss-card') && target.hidden) {
      search.value = '';
      setFilter();
    }
    if (target) requestAnimationFrame(() => target.scrollIntoView({block: 'start'}));
  };
  search.addEventListener('input', setFilter);
  window.addEventListener('hashchange', followHash);
  selectRaid(location.hash.startsWith('#hyjal') ? 'hyjal' : 'barrow');
  followHash();
})();
