import { Config } from '@remotion/cli/config';
// The Blender models live with the 2.5D engine; Remotion serves them from there (staticFile('models/temple.glb')).
Config.setPublicDir('../origin3d/assets');
Config.setChromiumOpenGlRenderer('swangle'); // WebGL on the CPU (no graphics card in the cloud); three.js needs it
Config.setVideoImageFormat('jpeg');
