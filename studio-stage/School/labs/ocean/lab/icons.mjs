const paths = {
  down: 'm6 9 6 6 6-6',
  left: 'm15 5-7 7 7 7',
  right: 'm9 5 7 7-7 7',
  arrow: 'M3 12h17m-6-6 6 6-6 6',
  play: 'M7 4v16l13-8Z',
  pause: 'M7 5h3v14H7zm7 0h3v14h-3z',
  forward: 'M18 5v14M6 6l8 6-8 6Z',
  previous: 'M6 5v14M18 6l-8 6 8 6Z',
  book: 'M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 1 1 0-4h13M4 5v14m4-12h7m-7 4h5',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.83c-1 .4-1 1.2-1 2.17m0 3v.1',
  expand: 'M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5',
  collapse: 'M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5',
  reset: 'M4 11a8 8 0 1 1 2 7M4 5v6h6',
  move: 'M3 12h18m-3-3 3 3-3 3M6 9l-3 3 3 3m6-12v18M9 6l3-3 3 3M9 18l3 3 3-3',
  cube: 'm12 2 9 5v10l-9 5-9-5V7Zm0 20V12M3 7l9 5 9-5m-13-3 9 5',
  ruler: 'm3 15 12-12 6 6-12 12Zm3-3 3 3m0-6 2 2m1-5 3 3',
  ghost: 'M4 18V9a7 7 0 0 1 14 0v9l-3-2-4 3-4-3zM8 9h.2M14 9h.2M22 11v10l-3-1',
  close: 'M6 6l12 12M6 18 18 6',
  plus: 'M4 12h16M12 4v16',
  hint: 'M9 17c0-3-4-4-4-8a7 7 0 1 1 14 0c0 4-4 5-4 8Zm1 4h4',
  code: 'm7 7-5 5 5 5m10-10 5 5-5 5m-4-13-3 16',
  check: 'm4 12 5 5L20 6',
  watch: 'M12 3a9 9 0 1 0 .01 0M12 7v5l4 3',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  wire: 'm3 5 18 1-1 13-18-1Z M3 5l17 14M2 18 21 6M12 5l-1 14M3 11l17 1',
};

export function icon(name) {
  const fill = ['play', 'pause'].includes(name) ? 'currentColor' : 'none';
  return (
    '<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="' +
    fill +
    '" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[name] +
    '"/></svg>'
  );
}
