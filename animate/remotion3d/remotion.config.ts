import { Config } from '@remotion/cli/config';
// The Blender models live with the 2.5D engine; Remotion serves them from there (staticFile('models/temple.glb')).
Config.setPublicDir('../origin3d/assets');
Config.setChromiumOpenGlRenderer('angle');   // WebGL in headless Chrome (three.js needs it)
Config.setVideoImageFormat('jpeg');
