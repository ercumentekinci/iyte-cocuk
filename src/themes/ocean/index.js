// Okyanus tema paketi. Çekirdek (bağlantı, görüntü işleme) temadan bağımsızdır;
// başka bir tema (uzay, orman...) aynı arayüzle eklenebilir.

import { creatures, creatureById, creatureByCode, styles } from './templates.js';
import { STYLE_PARAMS, createCreature, updateCreature, separate, drawCreature } from './movement.js';
import { createScene } from './scene.js';

export const theme = {
  id: 'ocean',
  name: 'Dijital Deniz Dünyası',
  creatures,
  styles,
  creatureById,
  creatureByCode,
  movement: { STYLE_PARAMS, createCreature, updateCreature, separate, drawCreature },
  scene: { create: createScene },
  labels: {
    place: 'okyanus',
    send: 'Okyanusa Gönder',
    sending: 'Okyanusa gönderiliyor…',
    lookAtScreen: 'Büyük ekrana bak!',
    joined: 'okyanusa katıldı',
    freeDrawing: 'Serbest çizim',
  },
};
