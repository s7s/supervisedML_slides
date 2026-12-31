/* Full screen and landscape, for every browser. Used by the main page (index.html) and by every lecture (deck.js).

   Full screen: one name for the standard call and the older one of Safari. iPhones offer neither to web pages.
   Landscape: Android browsers can turn the phone, but only in full screen. Safari on iPhone and iPad, apps that open
   links inside themselves, and some tablets cannot. There the lecture itself is drawn sideways (.turned in deck.css).
   That depends only on how the screen is now, so as soon as the phone really turns, the lecture is drawn normally. */
window.Stage = (() => {
  const touch = matchMedia('(pointer: coarse)'), root = document.documentElement;
  const enter = root.requestFullscreen || root.webkitRequestFullscreen;
  // Old browsers have only window.orientation: 0 or 180 is upright on phones and iPads.
  const upright = () => (screen.orientation?.type ? screen.orientation.type.startsWith('portrait') : (window.orientation ?? 0) % 180 === 0);
  const full = (page = document) => !!(page.fullscreenElement || page.webkitFullscreenElement);
  return {
    can: !!enter && !!(document.fullscreenEnabled ?? document.webkitFullscreenEnabled),
    full,
    // Opened from the home screen, the course has no browser bars, so it already fills the screen.
    app: () => navigator.standalone === true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches,
    // Fills the screen, then turns the phone where the browser can. Old Safari returns no promise.
    async enter(e) {
      await enter.call(e, { navigationUI: 'hide' });
      if (touch.matches) await screen.orientation?.lock?.('landscape');
    },
    leave: () => (document.exitFullscreen || document.webkitExitFullscreen).call(document),
    events: ['fullscreenchange', 'webkitfullscreenchange'],
    // A narrow window on a screen that is already wide (two apps side by side) stays upright.
    turned: () => touch.matches && innerWidth < innerHeight && upright(),
  };
})();
