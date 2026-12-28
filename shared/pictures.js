/* Drawings used across the decks. Each is SVG markup centred on 0,0. All are original. */
window.Pic = (() => {
  const mail = (w = 40, h = 28, c = '') => `<path class="s ${c}" d="M${-w},${-h}H${w}V${h}H${-w}Z"/><path class="s n ${c === 'a' ? 'sa' : c === 'b' ? 'sb' : ''}" d="M${-w},${-h + 1}L0,${h * .25}L${w},${-h + 1}" style="fill:none"/>`;
  const face = '<circle class="ink" cx="-13" cy="-4" r="4.500"/><circle class="ink" cx="13" cy="-4" r="4.500"/>';
  return {
    mail,
    cloud: '<path class="s n sa" d="M-18,24l-5,14M0,24l-5,14M18,24l-5,14"/><path class="s fa" d="M-23,12a15 15 0 0 1 2-30 21 21 0 0 1 40-3 17 17 0 0 1 4 33z"/>',
    umbrella: '<path class="s n" d="M0,-30V34a9,9 0 0 1-18,0"/><path class="s fb" d="M-46,2a46,40 0 0 1 92,0q-11.500-10-23,0q-11.500-10-23,0q-11.500-10-23,0q-11.500-10-23,0z"/>',
    cat: `<path class="s fb" d="M-34,-12L-32,-46L-12,-32Q0,-36 12,-32L32,-46L34,-12Q40,30 0,34Q-40,30 -34,-12Z"/>${face}<path class="ink" d="M-5,7h10l-5,6z"/><path class="s n" d="M-20,10l-26,-4M-20,15l-26,4M20,10l26,-4M20,15l26,4" style="stroke-width:2.5"/>`,
    dog: `<path class="s fa" d="M-28,-26Q0,-44 28,-26Q38,22 0,38Q-38,22 -28,-26Z"/><path class="s fa" d="M-25,-29Q-54,-28 -46,16Q-30,12 -28,-8ZM25,-29Q54,-28 46,16Q30,12 28,-8Z"/>${face}<ellipse class="ink" cx="0" cy="13" rx="8" ry="6"/><path class="s n" d="M0,18v7" style="stroke-width:2.5"/>`,
    person: (c = '') => `<circle class="s ${c}" cx="0" cy="-26" r="17"/><path class="s ${c}" d="M-30,36Q-30,-2 0,-2Q30,-2 30,36Z"/>`,
    robot: '<path class="s n" d="M0,-34v-12"/><circle class="ink" cx="0" cy="-48" r="5"/><rect class="s fa" x="-28" y="-34" width="56" height="42" rx="8"/><circle class="ink" cx="-11" cy="-14" r="5"/><circle class="ink" cx="11" cy="-14" r="5"/><path class="s fa" d="M-20,14h40v24h-40z"/>',
    /* Aliens for lecture 4. The happy one is round and the sad one is square, so the shape alone tells them apart. */
    alien: (happy) => (happy
      ? '<path class="s n sa" d="M-10,-20L-17,-36M10,-20L17,-36"/><circle class="solid-a" cx="-18" cy="-38" r="5"/><circle class="solid-a" cx="18" cy="-38" r="5"/><circle class="s a" r="24"/><circle class="ink" cx="-9" cy="-5" r="4"/><circle class="ink" cx="9" cy="-5" r="4"/><path class="s n" d="M-11,6Q0,18 11,6"/>'
      : '<path class="s n sb" d="M-11,-20Q-14,-36 -28,-32M11,-20Q14,-36 28,-32"/><rect class="s b" x="-23" y="-22" width="46" height="45" rx="5"/><circle class="ink" cx="-9" cy="-5" r="4"/><circle class="ink" cx="9" cy="-5" r="4"/><path class="s n" d="M-10,14Q0,3 10,14"/>'),
    house: (c = '') => `<path class="s ${c}" d="M-34,34V-6L0,-36L34,-6V34Z"/><path class="s" d="M-9,34V10H9V34Z"/>`,
    mountain: '<path class="s" d="M-38,32L-8,-32L10,4L20,-10L40,32Z"/><path class="s n" d="M-20,-6l8,6 8,-8"/>',
    dragon: '<path class="s b" d="M-12,2L-46,-30L-30,-29L-22,-44L-8,-28L4,-4Z"/><path class="s b" d="M-40,32Q-46,6 -16,-2Q-10,-30 8,-33L4,-46L17,-36L25,-47L28,-32L46,-22L43,-12L24,-13Q19,-3 26,10Q32,30 16,32Z"/><circle class="ink" cx="24" cy="-25" r="3.500"/><path class="s n sb" d="M50,-10l9,5M47,-4l7,10"/>',
    chest: '<path class="s c" d="M-34,-6Q-34,-28 -14,-28H14Q34,-28 34,-6Z"/><rect class="s c" x="-34" y="-6" width="68" height="34"/><circle class="ink" cx="0" cy="4" r="6"/>',
    wheel: '<circle class="s n" r="74" style="stroke-width:13"/><circle class="s" r="18"/><path class="s n" d="M-18,0H-68M18,0H68M0,18V68" style="stroke-width:10"/><path class="s n sb" d="M0,-80V-66" style="stroke-width:7"/>',
    box: '<path class="s" d="M-34,-18H34L28,34H-28Z"/><path class="s n" d="M-20,-18Q-20,-44 0,-44Q20,-44 20,-18"/>',
  };
})();
