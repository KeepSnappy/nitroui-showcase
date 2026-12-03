import {useLayoutEffect} from 'react'
import {useNavigation} from 'nitro-ui-navigation'
import type {ReactNode} from 'react'
type Nav={push:(name:string,params?:{id:string})=>void; setOptions:(options:{title:string})=>void}
export function useRouter() {
  const nav=useNavigation() as unknown as Nav
  return {push:(path:string)=>{
    const [,screen,id]=path.split('/')
    nav.push(screen!,id?{id}:undefined)
  }}
}
function Screen({options}:{options:{title:string;headerRight?:()=>ReactNode}}) {
  const nav=useNavigation() as unknown as Nav
  useLayoutEffect(()=>nav.setOptions({title:options.title}),[nav,options.title])
  return null
}
export const Stack={Screen}
export const useHeaderHeight=()=>0
