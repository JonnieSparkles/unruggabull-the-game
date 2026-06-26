const bossSheet = new Image();
bossSheet.src = 'assets/sprites/levels/helicopter/rugco-sky-wrecker.png';

// Sheet: 1536×1024, 3 cols × 2 rows, 512×512 per frame
// Row 0: col 0 = idle hover 1, col 1 = idle hover 2, col 2 = firing
// Row 1: col 0 = bomb drop,    col 1 = damaged/hit,  col 2 = explosion
export const PILOT_SPRITES = {
  idle: {
    image: bossSheet, animated: true,
    frameSequence: [0, 1], frameDuration: 400,
    srcRow: 0
  },
  faceCamera: {
    image: bossSheet, animated: false, frame: 1,
    srcRow: 0
  },
  firing: {
    image: bossSheet, animated: false, frame: 2,
    srcRow: 0
  },
  bomb: {
    image: bossSheet, animated: false, frame: 0,
    srcRow: 1
  },
  hit: {
    image: bossSheet, animated: false, frame: 1,
    srcRow: 1
  },
  dead: {
    image: bossSheet, animated: false, frame: 2,
    srcRow: 1
  }
};
