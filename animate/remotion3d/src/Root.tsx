import React from 'react';
import { Composition } from 'remotion';
import { TempleShot } from './TempleShot';

// 9:16 shorts at 30 fps, like the 2.5D engine. Add a new <Composition> for each new 3D scene.
// PropReveal: any Blender prop (props: model, title, ground, sky) framed from its size — a 3 s hero shot.
export const Root: React.FC = () => (
  <>
    <Composition id="PropReveal" component={TempleShot} width={1080} height={1920} fps={30} durationInFrames={90}
      defaultProps={{ model: 'temple', title: 'THE ORIGIN OF THINGS', ground: '#d8a860', sky: '#8ec9f0' }} />
    <Composition id="TempleShot" component={TempleShot} width={1080} height={1920} fps={30} durationInFrames={90}
      defaultProps={{ model: 'temple', title: 'THE ORIGIN OF THINGS', ground: '#d8a860', sky: '#8ec9f0' }} />
  </>
);
