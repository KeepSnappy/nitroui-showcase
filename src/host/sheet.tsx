import {createContext,useImperativeHandle,useState,type Ref,type ReactNode} from 'react'
import {View,TextInput} from './native'
export interface BottomSheetModal {present():void;dismiss():void}
export function BottomSheetModal({ref,children}:{ref?:Ref<BottomSheetModal>;children?:ReactNode;[key:string]:unknown}){
  const [shown,setShown]=useState(false)
  useImperativeHandle(ref,()=>({present:()=>setShown(true),dismiss:()=>setShown(false)}),[])
  return shown?<View style={{position:'absolute',left:0,bottom:0,right:0,backgroundColor:'white'}}>{children}</View>:null
}
export const BottomSheetView=View, BottomSheetTextInput=TextInput, BottomSheetBackdrop=View
export type BottomSheetBackdropProps=Record<string,unknown>
