/* Hand-made line icons — no emoji. */
(function () {
  const P = {
    cup: '<path d="M6 5h12l-1.6 14H7.6z"/><path d="M8.2 10h7.6"/>',
    bottle: '<path d="M10 3h4v3l1.5 3v9a2.5 2.5 0 0 1-2.5 2.5h-1A2.5 2.5 0 0 1 8.5 18V9L10 6z"/><path d="M9.5 13h5"/>',
    can: '<path d="M4 19h11l2-7H7z"/><path d="M15 12l4-5M8 19v2h6v-2"/>',
    bucket: '<path d="M5 7h14l-2.2 13H7.2z"/><path d="M8 7a4 4 0 0 1 8 0"/>',
    barrel: '<path d="M7.5 4h9L18 20H6z"/><path d="M6.7 9h10.6M6.3 15h11.4"/>',
    tote: '<rect x="5" y="4" width="14" height="16" rx="1"/><path d="M5 9h14M5 14h14M9.7 4v16M14.3 4v16"/>',
    truck: '<path d="M2 17h3l2-7h6v7h2"/><path d="M13 10h4l3 3v4h-2"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>',
    barge: '<path d="M3 15h18l-3 5H6z"/><path d="M8 15V8h4v7M12 8V4h1"/><path d="M5 11h2"/>',
    tank: '<rect x="4" y="7" width="16" height="13" rx="1.5"/><path d="M4 12h16M9 7V4h6v3"/>',
    silo: '<path d="M7 21V8l5-5 5 5v13z"/><path d="M7 12h10M10 21v-4h4v4"/>',
    cistern: '<path d="M4 9h16v11H4z"/><path d="M4 9l4-4h8l4 4M8 14h8"/>',
    basin: '<path d="M3 12h18c0 5-4 8-9 8s-9-3-9-8z"/><path d="M6 8c2-3 10-3 12 0"/>',
    tower: '<path d="M8 21l-2-6 6-3 6 3-2 6z"/><path d="M12 12V4M9 8l3-2 3 2"/>',
    hand: '<path d="M9 21V11h6v10"/><path d="M9 8h6l3-3M7 8h2"/><path d="M11 21v-4h2v4"/>',
    electric: '<rect x="3" y="9" width="11" height="9" rx="1"/><path d="M14 12h3l3 3v3h-6"/><path d="M7 4L5 8h4L7 12"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.8 4.8l2.1 2.1M17.1 17.1l2.1 2.1M19.2 4.8l-2.1 2.1M6.9 17.1l-2.1 2.1"/>',
    turbine: '<circle cx="12" cy="12" r="8"/><path d="M12 12l5-5M12 12l-5 5M12 12V4M12 12v8"/>',
    siphon: '<path d="M3 6h10a4 4 0 0 1 4 4v8"/><path d="M14 18h6M5 6v4"/>',
    mega: '<path d="M4 14h16l-2 6H6z"/><path d="M8 14V8h8v6M12 8V3M9.5 5L12 3l2.5 2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.5 1.5M17.6 17.6l1.5 1.5M19.1 4.9l-1.5 1.5M6.4 17.6l-1.5 1.5"/>',
    wind: '<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h16a3 3 0 1 1-3 3"/><path d="M3 16h8a2.5 2.5 0 1 1-2.5 2.5"/>',
    generator: '<rect x="4" y="8" width="16" height="11" rx="1"/><path d="M8 8V5h8v3M8 12h4M8 15h2M15 12v4"/>',
    hydro: '<path d="M12 3s6 6.5 6 10a6 6 0 0 1-12 0c0-3.5 6-10 6-10z"/><path d="M4 21h16"/>',
    nuclear: '<circle cx="12" cy="12" r="1.8"/><path d="M12 3a10 10 0 0 0-5 1.4l2.6 4.6A4 4 0 0 1 12 8z"/><path d="M16.7 20.6A10 10 0 0 0 20.7 14h-5.3a4 4 0 0 1-2.3 2.1z"/><path d="M7.3 20.6A10 10 0 0 1 3.3 14h5.3a4 4 0 0 0 2.3 2.1z"/>',
    cloth: '<path d="M4 5h16v14H4z"/><path d="M4 9h16M4 13h16M4 17h16M8 5v14M14 5v14"/>',
    sand: '<path d="M7 3h10M7 21h10"/><path d="M8 3c0 5 8 5 8 8s-8 5-8 10M16 3c0 5-8 5-8 8s8 5 8 10"/>',
    carbon: '<circle cx="8.5" cy="8.5" r="3"/><circle cx="15.5" cy="15.5" r="3"/><circle cx="15.5" cy="7" r="2.2"/><circle cx="7.5" cy="16.5" r="2.2"/>',
    membrane: '<path d="M4 6h16M4 10h16M4 14h16M4 18h16"/><path d="M8 4v16M16 4v16"/>',
    uv: '<path d="M12 2v20M2 12h20M5 5l14 14M19 5L5 19"/><circle cx="12" cy="12" r="3.5"/>',
    lab: '<path d="M9 3h6M10 3v5l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 17l-5-9V3"/><path d="M7.5 15h9"/>',
    box: '<path d="M4 8l8-4 8 4v9l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v9"/>',
    kiosk: '<path d="M5 10h14l-1-5H6z"/><path d="M5 10v10h14V10M9 20v-5h6v5"/>',
    factory: '<path d="M3 20V9l5 3V9l5 3V9l5 3v8z"/><path d="M16 9V4h4v5M7 16h2M12 16h2M17 16h2"/>',
    globe: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c3 3 3 13 0 16M12 4c-3 3-3 13 0 16"/>',
    duck: '<path d="M4 15c0-4 3-7 7-7 1-4 6-4 7 0 4 0 6 2 6 5 0 3-3 4-6 4H8c-3 0-4-1-4-2z"/><path d="M16 8l4-1 .6 2.4-3.6 1.2"/><circle cx="17" cy="9" r=".6" fill="currentColor"/>',
    sound: '<path d="M4 9h3l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 0 1 0 7"/><path d="M18.5 6a8.5 8.5 0 0 1 0 12"/>',
    muted: '<path d="M4 9h3l5-4v14l-5-4H4z"/><path d="M16 9l5 6M21 9l-5 6"/>',
    reset: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/>',
    droplet: '<path d="M12 3s6 6.5 6 10a6 6 0 0 1-12 0c0-3.5 6-10 6-10z"/>',
    coin: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10.2c0-1.4 5-1.4 5 0s-5 1.4-5 3.6 5 1.4 5 0"/>',
    bolt: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
    check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
    lock: '<rect x="5" y="10" width="14" height="10" rx="1.5"/><path d="M8.5 10V7a3.5 3.5 0 0 1 7 0v3"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>'
  };

  const wrap = (body) =>
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';

  const icons = {};
  Object.keys(P).forEach((key) => { icons[key] = wrap(P[key]); });
  window.ICONS = icons;
  window.svgIcon = (name) => icons[name] || icons.gear;
})();
