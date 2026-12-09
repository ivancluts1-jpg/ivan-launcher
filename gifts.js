/* EMPOWER GAMES  -  common TikTok gifts with pictures.
   Prices can change. Gifts that come in from TikFinity use their real price and picture.
   Add more like this: ['Gift Name', coins, 'picture code'] */
window.GIFT_IMG = 'https://cdn.tik.tools/gifts/';
window.GIFT_LIST = [
  ['Rose', 1, '933c865825b77305956e3e0a'],
  ['TikTok', 1, '6706c217e91aee89727e9128'],
  ['GG', 1, '6a70b1667a644ca96ed49b14'],
  ['Ice Cream Cone', 1, '22a29147f2391021931a74e6'],
  ['Heart Me', 1, '833d802f1fbe03cdfbc23e06'],
  ['Thumbs Up', 1, '5b31c55db80bbb0b049b1db6'],
  ['Love you so much', 1, '4703fd51b581c8c236deb8ed'],
  ['Panda', 1, '6f580c1d9d4a5ade1dc6baf9'],
  ['Butterfly', 1, '1547062015fb168e061cc907'],
  ['Finger Heart', 5, '3358993316faa3b1bb8afafe'],
  ['Rosa', 10, '78eeb0532240146079c98ba5'],
  ['Heart', 10, 'd835498c1b69f0f6da209b68'],
  ['Perfume', 20, 'f26f6828ad61f9e606817c91'],
  ['Doughnut', 30, 'cb24779798b255c3e47ddeac'],
  ['Paper Crane', 99, '33ebfac3531f2a3d5544abfc'],
  ['Hat and Mustache', 99, '61bd4167b99905a2ee47ba5a'],
  ['Cap', 99, 'aba25e1bb879ca08b7e04503'],
  ['Hand Heart', 100, '5bc43af05eb4feb4fbc6f57d'],
  ['Confetti', 100, 'a856d6da7857172047dadc6f'],
  ['Mishka Bear', 100, 'fd979ddefaa8954dd043b25f'],
  ['Sunglasses', 199, '1135f3ce8883c6e9ad12e387'],
  ['Corgi', 299, '19a71d0f2b326be049fff90e'],
  ['Rock Star', 299, '2acb0d57b0617f9680a96aff'],
  ['Prince', 500, '5a442c66c8a1ebe3a09ccbe3'],
  ['Money Gun', 500, '94b64e273a8ca5576db6bd4b'],
  ['Swan', 699, 'cb4f3f8e8dea7f9f26ee5e9d'],
  ['Train', 899, 'eb269abc99e078ea8d20459f'],
  ['Galaxy', 1000, '7845303b005d5c3953aa0c63'],
  ['Gerry the Giraffe', 1000, '42aaf8bb48b4b26b072b4599'],
  ['Watermelon Love', 1000, 'de0b8cecb674258c554d1e74'],
  ['Fireworks', 1088, '2e0d39b661589547c818259e'],
  ['Whale diving', 2150, 'ff15c35e880f51df88080c73'],
  ['Motorcycle', 2988, 'a2feb26b2c3a4a2a498b6868'],
  ['Private Jet', 4888, '5ea02f42737876ccc4a7d3a8'],
  ['Unicorn Fantasy', 5000, '2ffbaa65fba334c61e5895d0'],
  ['Sports Car', 7000, '8fc6b1ef6d21cd81f45457e1'],
  ['Interstellar', 10000, '7c821f1cfe7b7e4e9ef941bb'],
  ['Falcon', 10999, '4568fffccc602a595e568860'],
  ['Rosa Nebula', 15000, 'e1ec23744123c9f5c267dff6'],
  ['Lion', 29999, 'acd831210a9a1ed5ade671bb'],
  ['TikTok Universe', 44999, '8aa0babc31d440f9f090cd3b']
];
window.giftPicture = function (name) {
  const n = String(name || '').toLowerCase();
  try { const seen = JSON.parse(localStorage.getItem('ivanonly.gifts.seen')) || {};
    const s = Object.values(seen).find(x => String(x.name).toLowerCase() === n); if (s && s.img) return s.img; } catch (e) {}
  try { const all = JSON.parse(localStorage.getItem('ivanonly.giftpics')) || {}; if (all[n]) return all[n]; } catch (e) {}
  const g = window.GIFT_LIST.find(x => x[0].toLowerCase() === n);
  return g ? window.GIFT_IMG + g[2] + '.png' : '';
};
