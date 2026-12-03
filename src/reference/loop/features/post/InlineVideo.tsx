import { Text, View } from '../../../../host/native'
export function InlineVideo({width}:{width:number; video:number}) {
  return <View style={{width,height:width*9/16,backgroundColor:'#111',justifyContent:'center',alignItems:'center'}}>
    <Text style={{color:'#fff'}}>Video playback unavailable in this simulator port</Text>
  </View>
}

// The reference SDK stamp, normally inserted by Metro.
