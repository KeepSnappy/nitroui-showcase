import { useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type Ref } from 'react'
import { List, createListDataSource, View as HostView, type ListRenderers } from 'nitro-ui-renderer'
export interface FlashListRef<T> { scrollToOffset(arg:{offset:number;animated:boolean}):void }
type Group<T> = { entries:T[]; base:number; role:'items'|'header'|'footer'|'empty'; element?:ReactNode }
type Props<T> = {
  ref?:Ref<FlashListRef<T>>;testID:string;data?:readonly T[];keyExtractor:(item:T,index:number)=>string
  renderItem:(info:{item:T;index:number})=>ReactNode; getItemType?:(item:T,index:number)=>string|number;numColumns?:number
  onRefresh?:()=>void;refreshing?:boolean;onEndReached?:()=>void;onEndReachedThreshold?:number;onStartReached?:()=>void;onStartReachedThreshold?:number
  ListHeaderComponent?:ReactNode;ListFooterComponent?:ReactNode;ListEmptyComponent?:ReactNode
  maintainVisibleContentPosition?:{startRenderingFromBottom?:boolean;autoscrollToBottomThreshold?:number}
  [key:string]:unknown
}
function Cell<T>({group, current}:{group:Group<T>;current:{current:Props<T>}}) {
  const p=current.current, count=p.data?.length??0
  useEffect(()=>{
    if(group.role!=='items'||!count)return
    if(group.base===0)p.onStartReached?.()
    if(group.base+group.entries.length>=count)p.onEndReached?.()
  },[group.base,group.role,group.entries.length,count,p.onEndReached,p.onStartReached])
  if(group.role!=='items')return group.element
  const children=group.entries.map((item,offset)=><CellItem key={p.keyExtractor(item,group.base+offset)} node={p.renderItem({item,index:group.base+offset})}/>)
  return (p.numColumns??1)>1 ? <HostView layout={{flexDirection:'row',gap:2}}>{children}</HostView> : children
}
function CellItem({node}:{node:ReactNode}) {return node}
export function FlashList<T>(props:Props<T>) {
  const current=useRef(props);current.current=props
  const [source]=useState(()=>createListDataSource<{row:Group<T>}>({isContentEqualByType:{row:(a,b)=>{
    const x=a.data,y=b.data
    return x.role===y.role && x.base===y.base && x.element===y.element && x.entries.length===y.entries.length && x.entries.every((e,i)=>e===y.entries[i])
  }}}))
  const renderers=useMemo<ListRenderers<{row:Group<T>}>>(()=>({row:({item})=><Cell group={item.data} current={current}/>}),[])
  const [requested,setRequested]=useState<string>()
  const rows=useMemo(()=>{
    const input=props.data??[], columns=props.numColumns??1
    const list:{type:'row';key:string;data:Group<T>}[]=[]
    function slot(role:'header'|'footer'|'empty',element:ReactNode) {if(element)list.push({type:'row',key:'slot:'+role,data:{role,entries:[],base:-1,element}})}
    slot('header',props.ListHeaderComponent)
    for(let i=0;i<input.length;i+=columns){
      const key=props.keyExtractor(input[i]!,i)
      list.push({type:'row',key:'item:'+key,data:{role:'items',entries:input.slice(i,i+columns),base:i}})
    }
    if(!input.length)slot('empty',props.ListEmptyComponent)
    slot('footer',props.ListFooterComponent)
    return list
  },[props.data,props.keyExtractor,props.numColumns,props.ListHeaderComponent,props.ListFooterComponent,props.ListEmptyComponent])
  useLayoutEffect(()=>source.replaceData(rows),[rows,source])
  useImperativeHandle(props.ref,()=>({scrollToOffset:()=>setRequested(rows[0]?.key)}),[rows])
  const anchorKey=requested??(props.maintainVisibleContentPosition?.startRenderingFromBottom?rows[rows.length-1]?.key:undefined)
  return <HostView layout={{flex:1}}><List dataSource={source} renderers={renderers}
    anchorItem={anchorKey?{type:'row',key:anchorKey,alignment:requested?0:1}:undefined}
    refreshControl={props.onRefresh?{onRefresh:props.onRefresh,refreshing:!!props.refreshing}:undefined}/></HostView>
}
