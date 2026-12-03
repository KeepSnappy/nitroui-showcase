import { avatars, images, videos } from './assets/manifest'
import { configureBackend } from './api/config'
import { generateDb } from './api/db'
import { startAmbientPush } from './api/push'
import { installMockBackend } from './api/transport'
let prepared: Promise<void> | undefined
export function prepareLoop() {
  return prepared ??= (async () => {
    const config = configureBackend()
    installMockBackend()
    generateDb(config.seed)
    if (config.frozen) await Promise.all([...avatars, ...images.map(a=>a.thumb), ...videos.map(v=>v.thumb)].map(image=>image.loadImage()))
    startAmbientPush()
  })()
}
