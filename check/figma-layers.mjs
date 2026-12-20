// Which Figma layer shows each part. Used by the Spec check pages (ui.mdx) and by check/figma-pictures.mjs, so both always mean the same layer.
// A new component in Figma: add its layers here first.
export const layers = {
  // Each part's layers in Figma: the picture, the layer in the file, and what it is when there are two.
  LaunchCard: {
    'Card': [['card', '358-1389', 'The card'], ['body', '358-1402', 'Around the text']],
    'Photo': [['photo', '358-1390']],
    'Tags row': [['tags', '358-1391']],
    'New tag': [['tagNew', '358-1392', 'The tag'], ['tagNew-text', 'I358-1392;357-1398', 'Its text']],
    'Tenure tag': [['tagPlain', '358-1394', 'The tag'], ['tagPlain-text', 'I358-1394;357-1396', 'Its text']],
    'Completion tag': [['tagLast', '358-1400', 'The tag'], ['tagLast-text', 'I358-1400;357-1396', 'Its text']],
    'Project name': [['name', '358-1404']],
    'Address': [['address', '358-1405']],
    'Sale RealValue label': [['label', '358-1409']],
    'Help icon': [['helpIcon', '358-1410']],
    'Sale price': [['value', '358-1413']],
    'Red change badge': [['changeDown', '358-1415', 'The badge'], ['changeDown-text', 'I358-1415;357-1412', 'Its text']],
    'Grey change badge': [['changeNone', '358-1427', 'The badge'], ['changeNone-text', 'I358-1427;357-1404', 'Its text']],
    'Sales bar': [['bar', '405-1426']],
    'Sold share': [['barSold', 'I405-1426;405-1406']],
    'Available share': [['barLeft', 'I405-1426;405-1407']],
    'Sold text': [['sold', '358-1435']],
    'Units sold text': [['soldUnits', '358-1436']],
    'Units available text': [['available', '358-1437']],
    'Transactions panel': [['panel', '358-1438']],
    'Transactions number': [['number', '358-1444']],
  },
  LoginButton: {
    'Normal': [['normal', '385-1415', 'The button'], ['normal-text', '385-1416', 'Its text']],
    'Under the pointer': [['hover', '385-1417']],
  },
};
// The other states are copies of the same card in Figma, so only the card and the parts that swap have their own layers.
export const stateCards = {
  LaunchCard: {
    'Price Up': { card: '405-1435', 'changeDown-text': 'I358-1415;357-1408', barSold: 'I405-1426;405-1410', barLeft: 'I405-1426;405-1411' },
    'No Sales Data': { card: '405-1502' },
  },
};
export const figmaLayers = (name, look, state) => {
  const own = stateCards[name]?.[state], parts = layers[name]?.[look === 'Green change badge' ? 'Red change badge' : look];
  if (!state || state === 'Default') return parts;
  return own && parts?.map(([pic, node, what]) => [`${state.replaceAll(' ', '-')}-${pic}`, pic === 'card' ? own.card : `I${own.card};${(own[pic] ?? node).replace(/^I/, '')}`, what]);
};
