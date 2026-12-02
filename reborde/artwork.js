// Offline vector illustrations, composed separately for each photo slot.
function fallbackArtwork(key) {
  const ink = '#281432';
  const cream = '#fff5df';
  const names = { logo: 'REBORDE', semilla: 'Mercado Semilla', mesa: 'Mesa de Barrio', alacena: 'Alacena 21' };
  const textSlot = Object.hasOwn(names, key);
  const hero = key === 'hero';
  const wide = key.endsWith('-wide');
  const stageHeight = hero || wide ? 540 : 800;
  const view = textSlot ? '0 0 380 100' : `0 0 800 ${stageHeight}`;
  const svg = (content) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}">${content}</svg>`
  );

  if (textSlot) {
    return svg(`<text x="190" y="69" text-anchor="middle" font-family="sans-serif" font-size="36" font-weight="900" fill="${ink}">${names[key]}</text>`);
  }

  const palettes = {
    cacao: ['#dec4f4', '#754c9b'], toffee: ['#ffc775', '#e87b2d'], duo: ['#ffb7b1', '#dc797c'],
    rellenas: ['#ffc6a1', '#db7a54'], sarten: ['#dcc3eb', '#9365b5'], barritas: ['#ffa34a', '#a94726'],
    sandwich: ['#dce08d', '#799249'], crumble: ['#ffdc75', '#df9142'], bocados: ['#bd91d9', '#744a96']
  };
  const base = key.replace('-wide', '');
  const [light, deep] = palettes[base] ?? ['#4b2251', '#221127'];
  const defs = `<defs>
    <radialGradient id="stage" cx="66%" cy="28%" r="78%"><stop stop-color="${light}"/><stop offset="1" stop-color="${deep}"/></radialGradient>
    <radialGradient id="crumb" cx="37%" cy="28%" r="77%"><stop stop-color="#ffdc96"/><stop offset=".65" stop-color="#ce743e"/><stop offset="1" stop-color="#773321"/></radialGradient>
    <radialGradient id="cocoa" cx="43%" cy="36%" r="67%"><stop stop-color="#995133"/><stop offset=".77" stop-color="#5b2d22"/><stop offset="1" stop-color="#321612"/></radialGradient>
    <linearGradient id="chocolate" x2="70%" y2="100%"><stop stop-color="#ae6844"/><stop offset=".38" stop-color="#693523"/><stop offset="1" stop-color="#321916"/></linearGradient>
    <linearGradient id="toffee" x2="80%" y2="100%"><stop stop-color="#ffe08e"/><stop offset=".5" stop-color="#c46b28"/><stop offset="1" stop-color="#88421d"/></linearGradient>
    <linearGradient id="foil" x2="100%" y2="9%"><stop stop-color="#28143260"/><stop offset=".18" stop-color="#ffffff70"/><stop offset=".34" stop-color="#ffffff00"/><stop offset=".85" stop-color="#ffdfb02a"/><stop offset="1" stop-color="#33192550"/></linearGradient>
    <filter id="shadow" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="5" dy="15" stdDeviation="15" flood-color="#281432" flood-opacity=".48"/></filter>
  </defs>`;
  const spark = (x, y, size) => `<path fill="${cream}" opacity=".78" transform="translate(${x} ${y}) scale(${size / 20})" d="M0-20 4-6 14-14 8-3 20 0 7 4 14 14 4 8 0 20-4 7-14 14-7 4-20 0-7-4-14-14-4-7Z"/>`;
  const flecks = Array.from({ length: 66 }, (_, i) => {
    const angle = i * 2.39996;
    const r = Math.sqrt((i + .5) / 66) * 92;
    const x = Math.round(Math.cos(angle) * r);
    const y = Math.round(Math.sin(angle) * r * .77);
    return `<circle cx="${x}" cy="${y}" r="${1 + i % 4}" fill="${i % 2 ? '#ffe6b3' : '#4a201c'}" opacity=".48"/>`;
  }).join('');
  const chips = '<path d="m-70-28 25-16 19 16-14 23-25-5zM28-55l24 5 4 23-32 6-15-15zM48 9l23-8 19 19-17 22-31-13zM-33 35l24-16 22 16-2 25-32 5z" fill="url(#chocolate)"/>';
  const cookie = (x, y, scale = 1, angle = 0, dark = false) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
    <path d="M-110-10C-109-56-61-91-5-87 67-95 117-58 111 8 107 60 65 85 5 87-53 91-117 54-110-10Z" fill="url(#${dark ? 'cocoa' : 'crumb'})" stroke="#623224" stroke-width="3"/>
    ${flecks}${chips}
    <path fill="none" stroke="${dark ? '#f4e0c7' : 'url(#toffee)'}" stroke-width="${dark ? 4 : 9}" stroke-linecap="round" d="${dark ? 'm-29-59 6 1m52 51 7-2m-82 32 5 4m8 27 7 1m-45-83 4-4' : 'M-66 24C-19-4 4 21 51-13m-52 64c28-13 54-17 67-23'}"/></g>`;
  const pack = (x, y, scale, angle, dark) => {
    const bag = dark ? '#c99de2' : '#ff9f37';
    const stripe = dark ? ink : '#d6b3f5';
    return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
      <path d="M-91-171q-4-5 5-8H82q8 0 8 8L99 162q0 12-10 13H-89q-11 0-10-13Z" fill="${bag}" stroke="#60323c" stroke-width="2"/>
      <path d="M-98 72h196v91q0 12-10 12h-176q-10 0-10-13Z" fill="${stripe}"/>
      <path d="M-69 72h22v103h-22zm47 0h21v103h-21zm46 0h22v103H24zm46 0h20v103H70Z" fill="${bag}"/>
      <path d="M-91-171q-4-5 5-8H82q8 0 8 8L99 162q0 12-10 13H-89q-11 0-10-13Z" fill="url(#foil)"/>
      <path d="M-90-152H90m-88 9h86m-178 0h89" stroke="${ink}" stroke-opacity=".25" stroke-width="3"/>
      <text y="-61" fill="${ink}" text-anchor="middle" font-family="Impact,sans-serif" font-size="30" font-weight="900">REBORDE</text>
      <text y="-39" fill="${ink}" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="9">MASA PARA GALLETAS</text>
      <text y="43" fill="${ink}" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="10">${dark ? 'CACAO Y SAL' : 'TOFFEE Y AVELLANA'}</text>
    </g>`;
  };
  const cone = (x, y, fill) => `<path d="M${x-86} ${y+32}q-26-27 2-48 19-22 34-14 30-46 71-18 31-17 58 13 6 10 4 23 26 8 19 30-11 21-43 23l-107 4q-25 0-38-13Z" fill="${fill}" stroke="#bd9764" stroke-width="3"/>`;
  const board = (x, y, rx) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="58" fill="${cream}" stroke="#b18262" stroke-width="6"/>`;

  let scene;
  if (hero) {
    scene = `<path fill="#df7033" d="M472 367h234v73H472z"/><ellipse cx="589" cy="367" rx="117" ry="28" fill="#ff9e51"/>
      ${pack(679, 201, .78, 6, true)}${pack(530, 228, .8, -8, false)}
      ${cookie(580, 454, .93, -12, true)}${cookie(691, 432, .58, 18)}`;
  } else if (base === 'cacao' || base === 'toffee') {
    const y = wide ? 256 : 418;
    const dark = base === 'cacao';
    scene = `${board(420, y + 178, 263)}${pack(349, y - 32, wide ? .89 : 1.22, -9, dark)}
      ${cookie(577, y + 125, 1, 17, dark)}${cookie(565, y + 68, .87, -9, dark)}`;
  } else if (base === 'duo') {
    scene = `${board(405, 619, 275)}${pack(308, 376, 1.14, -12, false)}
      ${pack(512, 387, 1.1, 9, true)}${cookie(422, 597, .64, -12, true)}`;
  } else if (base === 'sarten') {
    scene = `<path d="M506 421q105-202 175-192 27 8 14 40L564 474Z" fill="#39242e"/>
      <ellipse cx="387" cy="466" rx="234" ry="173" fill="#39242e"/>
      <ellipse cx="387" cy="449" rx="208" ry="149" fill="#171019"/>${cookie(386, 431, 1.7, -10)}
      ${cone(393, 371, '#ffedbe')}`;
  } else if (base === 'crumble') {
    scene = `<ellipse cx="400" cy="610" rx="225" ry="43" fill="#381f2c35"/>
      <path d="m202 459 42 127q153 75 310 0l42-127Z" fill="${cream}" stroke="#a2613a" stroke-width="5"/>
      <path d="M253 485l28 108m30-103 16 119m33-101 5 113m62-109-5 106m55-123-17 112m59-126-30 104" stroke="#d2ab79" stroke-width="7"/>
      <ellipse cx="400" cy="459" rx="197" ry="96" fill="#a6304a"/>
      ${cookie(397, 435, 1.55, 5)}<path d="M268 471q55 15 92 0t38 21q36 30 84-4" fill="none" stroke="#cb3357" stroke-width="17" stroke-linecap="round"/>`;
  } else if (base === 'barritas') {
    const bar = (x, y, angle) => `<g transform="translate(${x} ${y}) rotate(${angle})"><path d="m-155-63 252-8 61 63-258 16Z" fill="url(#crumb)" stroke="#763a24" stroke-width="4"/><path d="m-100 8 258-16v51l-253 23-62-77v-52z" fill="url(#toffee)" stroke="#763a24" stroke-width="4"/>${flecks}${chips}</g>`;
    scene = `${board(400, 638, 240)}${bar(407, 559, 4)}${bar(389, 481, -7)}${bar(400, 393, 3)}`;
  } else if (base === 'bocados') {
    scene = `${board(402, 619, 244)}${cookie(313, 509, .95, 15)}${cookie(498, 504, .9, -15)}${cookie(399, 396, .96, -8)}
      <path d="M248 490q48-62 112-43 19 11 28 46-47-30-79 17-23 34-70 21zm180 8q34-58 114-41 23 7 44 42-52-25-81 10-24 30-73 18zm-98-123q44-71 114-43 28 10 41 43-35-21-64 0-32 33-91 25z" fill="url(#chocolate)"/>`;
  } else {
    scene = `${board(400, 605, 245)}${cookie(401, 520, 1.35, 9, true)}
      ${cone(395, 474, base === 'sandwich' ? '#fff1c7' : 'url(#chocolate)')}
      ${cookie(397, 401, 1.39, -12, true)}`;
  }

  return svg(defs + `<rect width="800" height="${stageHeight}" fill="url(#stage)"/>
    <path d="M0 ${stageHeight * .7}h800v${stageHeight}" fill="#290e1e21"/>
    ${hero ? spark(743, 86, 23) : spark(123, 131, 27) + spark(663, 154, 19)}
    <g filter="url(#shadow)">${scene}</g>`);
}
