import projects from 'virtual:projects';
import { resolveMedia } from './paths';
export default projects.map(resolveMedia);
