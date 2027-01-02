// Yayın akışını (XMLTV, ~11 MB) televizyonun kolayca okuyacağı küçük bir JSON'a çevirir.
// Kullanım: node araclar/rehber.mjs cikti.json
import { writeFile } from 'node:fs/promises';

const KAYNAK = 'https://raw.githubusercontent.com/ozgurgokce1905/loca-epg/guide/turkiye.xml';
const ONCE = 6 * 60, SONRA = 30 * 60;           // dakika

// index.html içindeki kisaAd() ile aynı olmalı
const sade = s => s.replace(/[İIı]/g, 'i').toLowerCase().replace(/ş/g, 's').replace(/ğ/g, 'g')
  .replace(/ü/g, 'u').replace(/[öô]/g, 'o').replace(/ç/g, 'c').replace(/[âá]/g, 'a').replace(/[îí]/g, 'i');
const kisaAd = s => sade(s).replace(/\b(f?hd|sd|4k|tv|canli)\b/g, '').replace(/[^a-z0-9]/g, '') || sade(s).replace(/[^a-z0-9]/g, '');

const coz = s => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const dakika = t => {
  const m = /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)\d*\s*(?:([+-])(\d\d)(\d\d))?/.exec(t || '');
  if (!m) return NaN;
  const kayma = m[6] ? (m[6] === '-' ? -1 : 1) * (+m[7] * 60 + +m[8]) : 0;
  return Date.UTC(m[1], m[2] - 1, m[3], m[4], m[5]) / 60000 - kayma;
};

const yanit = await fetch(KAYNAK);
if (!yanit.ok) throw new Error('Kaynak HTTP ' + yanit.status);
const xml = await yanit.text();
const simdi = Math.floor(Date.now() / 60000);

const adlar = {};
for (const m of xml.matchAll(/<channel\b[^>]*\bid="([^"]*)"[^>]*>([\s\S]*?)<\/channel>/g)) {
  const ad = /<display-name[^>]*>([^<]*)/.exec(m[2]);
  if (ad) adlar[m[1]] = kisaAd(coz(ad[1]));
}
const kimlik = {};
for (const m of xml.matchAll(/<programme\b([^>]*)>([\s\S]*?)<\/programme>/g)) {
  const al = a => (new RegExp('\\b' + a + '="([^"]*)"').exec(m[1]) || [])[1];
  const bas = dakika(al('start')), son = dakika(al('stop')), ad = /<title[^>]*>([^<]*)/.exec(m[2]);
  if (!ad || !(bas < simdi + SONRA) || !(son > simdi - ONCE) || son <= bas) continue;
  (kimlik[al('channel')] ||= []).push([bas, son - bas, coz(ad[1]).slice(0, 90)]);
}
// Aynı kanal birkaç kaynakta varsa en dolu olanı alınır
const k = {};
for (const [id, p] of Object.entries(kimlik)) {
  const ad = adlar[id];
  if (ad && (!k[ad] || p.length > k[ad].length)) k[ad] = p.sort((a, b) => a[0] - b[0]);
}
const suan = Object.values(k).filter(p => p.some(x => x[0] <= simdi && x[0] + x[1] > simdi)).length;
console.log(Object.keys(k).length + ' kanal, şu an programı bilinen ' + suan);
if (suan < 20) throw new Error('Rehber eksik; eski dosya korunuyor');
await writeFile(process.argv[2] || 'rehber.json', JSON.stringify({ uretim: simdi, k }));
