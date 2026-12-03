import {Image as HostImage} from 'nitro-ui-renderer'
import type {ImageLoader} from 'nitro-ui-renderer/hybrids'
import {appearance} from './native'
export function Image({source,style,recyclingKey,contentFit}:{source:ImageLoader;style?:object;recyclingKey?:string;contentFit?:'cover'|'contain';cachePolicy?:string}) {
  const v=appearance(style)
  return <HostImage image={source} resizeMode={contentFit??'cover'} recyclingKey={recyclingKey} layout={v.layout} style={v.style}/>
}
