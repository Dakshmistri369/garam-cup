// The double-click version embeds textures so that the browser can use WebGL offline.
import classic from './classic.png'
import ritual from './ritual.png'
import morning from './morning.png'
globalThis.coffeeTextures = {'classic.png':classic, 'ritual.png':ritual, 'morning.png':morning}
import('./source/main.js')
