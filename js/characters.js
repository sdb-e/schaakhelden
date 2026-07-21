// ===== Sprites van Eleanor & Ward =====
// - Scène (schaaktafel) en portretten: uit de originele sheet (assets/spritesheet.png)
// - Losse figuren/emotes: uit de nieuwe sheets (sheet-eleanor.png / sheet-ward.png)
// Knippen: tools/slice-sprites.mjs en tools/slice-sprites2.mjs

export const SPRITES = {
  // originele sheet (de stijl van het eerste uur — favoriet!)
  chess: 'assets/sprites/chess.png',
  talking: 'assets/sprites/talking.png',
  pointing: 'assets/sprites/pointing.png',
  jumpUp: 'assets/sprites/jump-up.png',
  jumpPeak: 'assets/sprites/jump-peak.png',
  idlePair: 'assets/sprites/idle-pair.png',
  happyWard: 'assets/sprites/happy-ward.png',
  happyEleanor: 'assets/sprites/happy-eleanor.png',
  sadWard: 'assets/sprites/sad-ward.png',
  sadEleanor: 'assets/sprites/sad-eleanor.png',
  surprisedWard: 'assets/sprites/surprised-ward.png',
  surprisedEleanor: 'assets/sprites/surprised-eleanor.png',

  // losse figuren (nieuwe sheets — reserve, momenteel niet in gebruik)
  eleanorIdle: 'assets/sprites/eleanor-idle.png',
  eleanorWave: 'assets/sprites/eleanor-wave.png',
  eleanorPoint: 'assets/sprites/eleanor-point.png',
  eleanorMagic: 'assets/sprites/eleanor-magic.png',
  eleanorCheer: 'assets/sprites/eleanor-cheer.png',
  eleanorSad: 'assets/sprites/eleanor-sad.png',
  eleanorShock: 'assets/sprites/eleanor-shock.png',
  wardIdle: 'assets/sprites/ward-idle.png',
  wardWave: 'assets/sprites/ward-wave.png',
  wardPoint: 'assets/sprites/ward-point.png',
  wardCheer: 'assets/sprites/ward-cheer.png',
  wardHappy: 'assets/sprites/ward-happy.png',
  wardSad: 'assets/sprites/ward-sad.png',
  wardSurprised: 'assets/sprites/ward-surprised.png',
};

// Portretje per spreker in de dialoogbox.
export const PORTRAITS = {
  eleanor: SPRITES.happyEleanor,
  ward: SPRITES.happyWard,
};
