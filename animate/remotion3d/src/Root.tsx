import React from 'react';
import { Composition } from 'remotion';
import { TempleShot } from './TempleShot';

// 9:16 shorts at 30 fps, like the 2.5D engine. Add a new <Composition> for each new 3D scene.
export const Root: React.FC = () => (
  <Composition id="TempleShot" component={TempleShot} width={1080} height={1920} fps={30} durationInFrames={90}
    defaultProps={{ model: 'temple', title: 'THE ORIGIN OF THINGS' }} />
);
