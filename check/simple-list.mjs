// The components measured by check/simple.mjs. live: how to find it on the site, by its text and not by its class.
// A card made of several parts has views: root finds the card and parts finds each part, with the same code on the site and in Storybook.
const card = (name) => `(() => { let c = [...document.querySelectorAll('p')].find((e) => e.textContent.trim() === '${name}'); while (c && !(getComputedStyle(c).overflow === 'hidden' && c.textContent.includes('Gross Plot Ratio'))) c = c.parentElement; return c; })()`;
export const simple = {
  LoginButton: {
    live: `[...document.querySelectorAll('button')].find((e) => e.textContent.trim() === 'Log In' && e.getBoundingClientRect().width > 20)`,
    story: 'loginbutton--default', selector: 'button',
    // The style the red box marks in the pictures.
    liveRule: '.bg-secondary-400 {', vueRule: '.bg-\\(--color-login-button-fill\\) {',
  },
  GlsCard: {
    live: card('Brickland Close'), story: 'glscard--default', selector: 'a',
    liveRule: '.rounded-lg {', vueRule: '.rounded-\\(--radius-sm\\) {',
    views: [
      { story: 'glscard--default', root: card('Brickland Close'), hover: { Card: 'Shadow', 'Tags row': 'Opacity' }, parts: `{
        Card: root, Map: root.querySelector('img, canvas'), 'Tags row': up(text('Upcoming'), (s) => s.flexWrap === 'wrap'),
        'Status tag': text('Upcoming'), 'Launch date tag': text('Jun 2027'), 'Land use tag': text('Residential with Commercial'),
        'Site name': text('Brickland Close'), Location: text('D22 • Tengah • Brickland'),
        'Site area label': text('Est. Site Area'), 'Site area': text('23,300 sqm / 250,799 sqft'), 'Plot ratio label': text('Gross Plot Ratio'), 'Plot ratio': text('4') }` },
      { story: 'glscard--map-not-available', root: card('Slim Barracks Rise'), parts: `{ 'No map: grey box': text('Not available')?.parentElement, 'No map: text': text('Not available') }` },
    ],
  },
};
