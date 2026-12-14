// Ready-made sets by era. In a story:  import { LIB } from '../../origin3d/library.js';
//   sets: { palace: W => LIB.ottomanPalace(W, { people: [...], props: [...] }) }
// Each takes the same options as W.room / W.outdoor; your props and people are added to the set's own.
const add = (base, o = {}) => ({ ...base, ...o, props: [...(base.props || []), ...(o.props || [])], people: o.people || [], cards: o.cards || [] });

export const LIB = {
  // a sultan's hall: Iznik tile walls, columns, arches, cushions, a carpet, a day window with a light shaft
  ottomanPalace: (W, o) => W.room(add({ wallTex: 'iznik', floor: 'carpet', floorOpts: { color: '#8e2a30' }, w: 14, d: 10, h: 6, window: 'day', grade: ['#e8a040', .14],
    props: [['arch', [0, 0, -4.9], { w: 4, h: 4.2 }], ['column', [-4.6, 0, -3], { h: 6 }], ['column', [4.6, 0, -3], { h: 6 }], ['cushion', [-3.2, 0, -3.6]], ['cushion', [3.2, 0, -3.6], { color: 0x1f5a7a }]] }, o)),
  // the city outside: white houses, domes, minarets, golden light, gulls and a harbour
  ottomanCity: (W, o) => W.outdoor(add({ sky: 'golden', town: 'ottoman', townRadius: [18, 40], ground: 'dirt', road: 'cobble', birds: true, smoke: [[10, 5, -22]], walkers: [{ a: [-12, 0, -4], b: [12, 0, -4], n: 5, era: 'old' }], water: { size: [90, 30], pos: [0, .02, -30] } }, o)),
  // Amsterdam, 1600s: canal houses with stepped gables, a canal with a boat, merchants walking
  dutchStreet: (W, o) => W.outdoor(add({ sky: 'day', town: 'dutch', townRadius: [14, 30], road: 'cobble', water: { size: [60, 8], pos: [0, .02, -9], color: 0x3a6a6a }, birds: true, trees: 4,
    walkers: [{ a: [-12, 0, -2], b: [12, 0, -2], n: 6, era: '1600s' }], props: [['boat', [3, 0, -9]], ['barrel', [-2.6, 0, -1]], ['crate', [-3.4, 0, -.8]]] }, o)),
  // a Pilgrim village, autumn: log cabins, a fence, smoke, falling leaves
  pilgrimVillage: (W, o) => W.outdoor(add({ sky: 'golden', ground: 'grass', groundOpts: { color: '#8aa04a' }, trees: 12, mountains: 0x7a8a6a, weather: 'leaves', smoke: [[-5.5, 4.4, -8], [7, 4.4, -12]], birds: true,
    props: [['cabin', [-6, 0, -8], { ry: .3 }], ['cabin', [7, 0, -12], { ry: -.4 }], ['fence', [-3, 0, -3]], ['barrel', [2.6, 0, -2]], ['tree', [4, 0, -4], { color: 0xd87a2a }]] }, o)),
  // a 1930s office: wood floor, plaster walls, desks, filing cabinets, a phone, a city window
  office1930: (W, o) => W.room(add({ wallTex: 'plaster', wall: '#c8b890', floor: 'planks', window: 'city', grade: ['#d0a060', .12],
    props: [['officedesk', [1.5, 0, -2.6]], ['chair', [1.5, 0, -1.6]], ['cabinet', [-4.6, 0, -3.8]], ['cabinet', [-3.6, 0, -3.8]], ['phone', [2.1, 1.05, -2.6], { contact: false }], ['shelf', [4.6, 0, -4]]] }, o)),
  // a 1980s lab: tiles, lab benches with glassware, a beige computer, a chalkboard
  lab1980: (W, o) => W.room(add({ wallTex: 'plaster', wall: '#d8e0d8', floor: 'tiles', floorOpts: { color: '#e8e8e0', color2: '#a8b0a8' }, window: 'day', grade: ['#80c0b0', .1],
    props: [['labbench', [-1.8, 0, -3]], ['labbench', [2.2, 0, -1.6], { ry: -.3 }], ['computer', [2.6, 1.05, -1.6], { ry: -.3, contact: false }], ['chalkboard', [0, 0, -4.4]]] }, o)),
  // a 1950s diner: checkered floor, counter, red stools, jukebox, neon
  diner1950: (W, o) => W.room(add({ wallTex: 'stripes', wall: '#e8d8b0', wall2: 'rgba(200,40,40,.25)', floor: 'tiles', floorOpts: { color: '#f4f4f0', color2: '#1d1d1d', n: 8 }, grade: ['#ff8aa0', .1],
    props: [['counter', [0, 0, -3]], ['stool', [-2, 0, -2.1]], ['stool', [-.7, 0, -2.1]], ['stool', [.6, 0, -2.1]], ['stool', [1.9, 0, -2.1]], ['jukebox', [-5, 0, -3.8]], ['neon', [2.5, 3.6, -4.4], { text: 'DINER' }]] }, o)),
  // a modern city: glass towers, asphalt road, traffic, people
  modernCity: (W, o) => W.outdoor(add({ sky: 'day', town: 'modern', townRadius: [20, 46], road: 'asphalt', roadW: 10, ground: 'asphalt', birds: true,
    traffic: [{ a: [-40, 0, -6], b: [40, 0, -6], n: 5, kind: 'car' }, { a: [-40, 0, -6], b: [40, 0, -6], n: 1, kind: 'bus' }], walkers: [{ a: [-10, 0, -1], b: [10, 0, -1], n: 7, era: 'modern' }], props: [['lamppost', [-3, 0, -1.4]], ['lamppost', [4, 0, -1.4]]] }, o)),
  // a 1860s street: brick rows, carriages, gas lamps
  street1860: (W, o) => W.outdoor(add({ sky: 'golden', town: '1860s', townRadius: [16, 34], road: 'cobble', ground: 'cobble', traffic: [{ a: [-30, 0, -6], b: [30, 0, -6], n: 3, kind: 'carriage' }], walkers: [{ a: [-10, 0, -1.5], b: [10, 0, -1.5], n: 5, era: '1860s' }], smoke: [[8, 8, -18]], props: [['lamppost', [-3, 0, -1]], ['lamppost', [3.5, 0, -1]]] }, o)),
  // the host's studio: a desk, a big screen behind, warm light
  newsroom: (W, o) => W.room(add({ wallTex: 'wallpaper', wall: '#2a2a3a', wall2: 'rgba(255,255,255,.06)', floor: 'planks', floorOpts: { color: '#5a3a2a' }, window: null, grade: ['#c06040', .12],
    props: [['hostdesk', [0, 0, -1.2], { title: o && o.title }], ['shelf', [-4.8, 0, -4]], ['shelf', [4.8, 0, -4]]] }, o)),
  // under the sea: sand, rocks, kelp, fish, bubbles, rippling light
  underwater: (W, o) => W.underwater(add({}, o)),
  // on the moon with the Earth in the sky and a rocket
  moon: (W, o) => W.space(add({}, o)),
  // railway: a steam train going past the village, hills, birds
  railway: (W, o) => W.outdoor(add({ sky: 'golden', ground: 'grass', trees: 10, mountains: true, birds: true, traffic: [{ a: [-60, 0, -8], b: [60, 0, -8], n: 1, kind: 'train' }], props: [['house', [-6, 0, -16], { color: 0xe9cba2 }], ['fence', [-4, 0, -3]]] }, o)),
  // a harbour: water, sailing ships, gulls, a stone quay
  harbour: (W, o) => W.outdoor(add({ sky: 'day', ground: 'stone', town: 'old', townRadius: [26, 44], water: { size: [120, 40], pos: [0, .02, -26] }, birds: true, traffic: [{ a: [-50, 0, -26], b: [50, 0, -26], n: 2, kind: 'ship' }], props: [['barrel', [-2, 0, -1.5]], ['crate', [2.2, 0, -1.2]]] }, o)),
  // a cosy 1800s home at night: fireplace, tree, snow outside
  homeNight: (W, o) => W.room(add({ wallTex: 'wallpaper', wall: '#7a3b32', floor: 'planks', window: 'snownight', grade: ['#ff9050', .16],
    props: [['fireplace', [3.2, 0, -4.1]], ['xmastree', [-3.6, 0, -2.6]], ['sofa', [0, 0, -3.4], { color: 0x2f5d8a }], ['frame', [-1.6, 3, -4.45], { w: 1, h: 1.2, draw: (x, w, h) => { x.fillStyle = '#4a6a5a'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8d8a0'; x.beginPath(); x.arc(w / 2, h * .4, w * .25, 0, 6.3); x.fill(); } }]] }, o)),
};
