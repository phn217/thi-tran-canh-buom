// Biển hiệu: vẽ chữ lên một tấm bảng, tối thì sáng đèn.
import * as THREE from 'three';
import { canvasTexture } from './build.js';

const signs = new Map();

export function signMat(text, bg, fg, w = 512, h = 160) {
  const key = text + bg + w;
  if (signs.has(key)) return signs.get(key);
  const map = canvasTexture(w, h, x => {
    x.fillStyle = bg;
    x.fillRect(0, 0, w, h);
    x.strokeStyle = fg;
    x.lineWidth = 6;
    x.strokeRect(12, 12, w - 24, h - 24);
    x.fillStyle = fg;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    const words = w === h && text.includes(' ') ? text.split(' ') : [text];
    let s = 120;
    const wide = () => Math.max(...words.map(t => x.measureText(t).width));
    do {
      s -= 2;
      x.font = `${s}px Bungee`;
    } while (wide() > w - 56 || s * words.length > h * 0.78);
    words.forEach((t, i) => x.fillText(t, w / 2, h / 2 + s * 0.06 + (i - (words.length - 1) / 2) * s * 1.02));
  });
  const m = new THREE.MeshLambertMaterial({
    map,
    emissive: '#ffffff',
    emissiveMap: map,
    emissiveIntensity: 0,
    side: w === h ? THREE.DoubleSide : THREE.FrontSide,
  });
  signs.set(key, m);
  return m;
}

export const lightSigns = e => {
  for (const m of signs.values()) m.emissiveIntensity = e;
};
