// Reuses rugfather sprite sheet as placeholder — swap when new art arrives
const bossSpriteSheet = new Image();
bossSpriteSheet.src = 'assets/sprites/levels/rugcoAlley/rugfather-sprite.png';
const bossDeadSprite = new Image();
bossDeadSprite.src = 'assets/sprites/levels/rugcoAlley/rugfather-dead.png';

export const PILOT_SPRITES = {
  idle:       { image: bossSpriteSheet, animated: false, frame: 3, frameWidth: 256, frameHeight: 256 },
  faceCamera: { image: bossSpriteSheet, animated: false, frame: 1, frameWidth: 256, frameHeight: 256 },
  spin: { image: bossSpriteSheet, animated: true, frameSequence: [
    {frame:2,mirror:false},{frame:3,mirror:false},{frame:4,mirror:false},
    {frame:5,mirror:false},{frame:6,mirror:false},{frame:5,mirror:true},
    {frame:4,mirror:true},{frame:3,mirror:true}
  ], frameDuration: 150, frameWidth: 256, frameHeight: 256 },
  blink:  { image: bossSpriteSheet, animated: false, frame: 0,  frameWidth: 256, frameHeight: 256 },
  attack: { image: bossSpriteSheet, animated: true,  frameSequence: [7,8,9,10,11], frameDuration: 200, frameWidth: 256, frameHeight: 256 },
  hit:    { image: bossSpriteSheet, animated: false, frame: 12, frameWidth: 256, frameHeight: 256 },
  dead:   { image: bossDeadSprite,  animated: true,  frameSequence: [0,1,2,3,4],  frameDuration: 200, frameWidth: 256, frameHeight: 256 }
};
