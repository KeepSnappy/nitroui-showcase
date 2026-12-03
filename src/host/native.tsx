import { isValidElement, useCallback, useLayoutEffect, useState, useMemo, useRef, type ReactNode, type Ref } from 'react'
import { View as HostView, Text as HostText, ScrollView as HostScroll, ScrollViewContent, TextInput as HostInput, useKeyboardInset, useRootContext, TapGestureRecognizer } from 'nitro-ui-renderer'
import type { TextInput as NativeInput } from 'nitro-ui-renderer/hybrids'

type Values = Record<string, any>
type Style = object | false | undefined | null
export type Props = {style?:Style; testID?:string; children?:ReactNode; [key:string]:any}
export const StyleSheet = { create:<T extends object>(s:T)=>s, hairlineWidth:1/3, absoluteFill:{position:'absolute',top:0,bottom:0,left:0,right:0} }
export function useWindowDimensions() {
  const controller = useRootContext()
  const [size, setSize] = useState(() => {
    const { width, height } = controller.view.getFrame()
    return { width, height }
  })
  useLayoutEffect(() => {
    const subscription = controller.addOnSizeChangedListener(setSize)
    const { width, height } = controller.view.getFrame()
    setSize(previous => previous.width === width && previous.height === height ? previous : { width, height })
    return () => subscription.remove()
  }, [controller])
  return size
}
export function flatten(s:Style):Values { return Array.isArray(s) ? Object.assign({}, ...s.map(flatten)) : s || {} }
const layoutKeys = new Set('position top left right bottom flex flexDirection flexWrap gap rowGap columnGap flexShrink flexGrow justifyContent alignItems alignSelf width height aspectRatio minWidth minHeight maxWidth maxHeight margin marginTop marginBottom marginLeft marginRight marginHorizontal marginVertical padding paddingTop paddingBottom paddingLeft paddingRight paddingHorizontal paddingVertical overflow borderWidth'.split(' '))
export function appearance(value:Style) {
  const s=flatten(value)
  const layout:Values={}
  for (const [k,v] of Object.entries(s)) if (layoutKeys.has(k)) layout[k]=v
  const style={ background:s.backgroundColor, cornerRadius:s.borderRadius, borderColor:s.borderColor, opacity:s.opacity }
  return {layout,style, s}
}
export function View({style,children,testID}: Props) {
  const v=appearance(style)
  if (v.s.display==='none') return <HostView layout={{width:0,height:0,overflow:'hidden'}}>{children}</HostView>
  return <HostView layout={v.layout} style={v.style}>{children}</HostView>
}
const weights:Record<string,any>={'400':'regular','500':'medium','600':'semibold','700':'bold','800':'heavy',bold:'bold'}
function labelContent(node:ReactNode):string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(labelContent).join('')
  if (isValidElement<{children?:ReactNode}>(node)) return labelContent(node.props.children)
  return ''
}
export function Text({style,children,testID,numberOfLines}:Props) {
  const v=appearance(style)
  const content = labelContent(children)
  return <HostText layout={v.layout} style={v.style} color={v.s.color} fontSize={v.s.fontSize}
    fontWeight={weights[v.s.fontWeight]} numberOfLines={numberOfLines} textAlign={v.s.textAlign} lineHeight={v.s.lineHeight}>
    {v.s.textTransform==='uppercase' ? content.toUpperCase() : content}
  </HostText>
}
export function Pressable({style,children,testID,disabled,onPress}:Props) {
  const v=appearance(typeof style==='function' ? style({pressed:false}):style)
  const action=useRef(onPress);action.current=onPress
  const gestures=useMemo(()=>{const t=new TapGestureRecognizer();t.onTap=()=>action.current?.();return [t]},[])
  return <HostView layout={v.layout} style={v.style} gestureRecognizers={disabled?undefined:gestures}>{children}</HostView>
}
export function ScrollView({style,contentContainerStyle,children,testID}:Props) {
  const v=appearance(style)
  return <HostView layout={v.layout} style={v.style}><HostScroll layout={{flex:1}}><ScrollViewContent layout={appearance(contentContainerStyle).layout}>{children}</ScrollViewContent></HostScroll></HostView>
}
export function ActivityIndicator({testID,color}:Props) { return <Text testID={testID} style={{color}}>…</Text> }
export function KeyboardAvoidingView({style, ...props}:Props) {
  const inset=useKeyboardInset()
  return <View {...props} style={[style,{paddingBottom:inset}]}/>
}
export function Switch({value,onValueChange,testID}:Props) {
  return <Pressable testID={testID} onPress={()=>onValueChange(!value)} style={{width:50,height:30,borderRadius:15,padding:3,alignItems:value?'flex-end':'flex-start',backgroundColor:value?'#34c759':'#bbb'}}>
    <View style={{width:24,height:24,borderRadius:12,backgroundColor:'white'}}/>
  </Pressable>
}
export type TextInput=NativeInput
export interface TextInputProps extends Props {ref?:Ref<NativeInput>}
export function TextInput({style,testID,ref,value='',onChangeText,placeholder,multiline=false}:TextInputProps) {
  const native=useRef<NativeInput|null>(null)
  const bind=useCallback((input:NativeInput|null)=>{
    native.current=input
    if (typeof ref==='function') ref(input)
    else if (ref) ref.current=input
  },[ref])
  useLayoutEffect(()=>{if(native.current && native.current.text!==value)native.current.setText(value)},[value])
  const v=appearance(style)
  return <HostInput ref={bind} multiline={multiline} placeholder={placeholder} defaultValue={value}
    onTextChanged={change=>onChangeText?.(change.text)} layout={{...v.layout,height:v.layout.height??44}} style={v.style}/>
}
