import {useSafeAreaInsets} from 'nitro-ui-renderer'
import {useEffect,useState,type ReactNode} from 'react'
import {environmentManager, QueryClientProvider} from '@tanstack/react-query'
import {NavigationContainer,createStackNavigator,createBottomTabNavigator} from 'nitro-ui-navigation'
import {FeedScreen} from './reference/loop/features/feed/FeedScreen'
import {PostScreen} from './reference/loop/features/post/PostScreen'
import {ProfileScreen} from './reference/loop/features/profile/ProfileScreen'
import {SearchScreen} from './reference/loop/features/search/SearchScreen'
import {ChatListScreen} from './reference/loop/features/chat/ChatListScreen'
import {ChatThreadScreen} from './reference/loop/features/chat/ChatThreadScreen'
import {SettingsScreen} from './reference/loop/features/settings/SettingsScreen'
import {createQueryClient} from './reference/loop/query/client'
import {prepareLoop} from './reference/loop/prepare'
import {ME} from './reference/loop/api/db'
import {View,Text,Pressable} from './host/native'
import {useRouter} from './host/router'
import {colors,spacing,font} from './reference/loop/ui/theme'
environmentManager.setIsServer(()=>false)
type Routes={tabs:undefined;post:{id:string};user:{id:string};chat:{id:string};settings:undefined}
type Tabs={Feed:undefined;Search:undefined;Chats:undefined;Profile:undefined}
const Stack=createStackNavigator<Routes>(), Tab=createBottomTabNavigator<Tabs>()
function TabPage({title,children}:{title:string;children:ReactNode}){
  const router=useRouter()
  const insets=useSafeAreaInsets()
  return <View style={{flex:1,paddingTop:insets.top,backgroundColor:colors.background}}>
    <View style={{flexDirection:'row',justifyContent:'space-between',paddingHorizontal:spacing.lg,paddingVertical:spacing.sm}}>
      <Text style={{fontWeight:'700',fontSize:font.title}}>{title}</Text>
      {(title==='Loop'||title==='Profile') && <Pressable testID={title==='Loop'?'feed.settings':'profile.settings'} onPress={()=>router.push('/settings')}><Text style={{color:colors.accent}}>Settings</Text></Pressable>}
    </View>{children}</View>
}
function FeedTab(){return <TabPage title="Loop"><FeedScreen/></TabPage>}
function MyProfile(){return <TabPage title="Profile"><ProfileScreen userId={ME}/></TabPage>}
function TabsRoute(){return <Tab.Navigator>
  <Tab.Screen name="Feed" component={FeedTab} options={{title:'Feed',tabBarIcon:{sfSymbol:'house'}}}/>
  <Tab.Screen name="Search" component={ScopedSearchScreen} options={{title:'Search',tabBarIcon:{sfSymbol:'magnifyingglass'}}}/>
  <Tab.Screen name="Chats" component={ScopedChatListScreen} options={{title:'Chats',tabBarIcon:{sfSymbol:'envelope'}}}/>
  <Tab.Screen name="Profile" component={MyProfile} options={{title:'Profile',tabBarIcon:{sfSymbol:'person.crop.circle'}}}/>
</Tab.Navigator>}
function StackPage({children}:{children:ReactNode}) {
  const {top} = useSafeAreaInsets()
  return <View style={{flex:1,paddingTop:top,backgroundColor:colors.background}}>{children}</View>
}
type IdRoute={route:{params:{id:string}}}
function PostRoute({route}:IdRoute){return <StackPage><PostScreen id={route.params.id}/></StackPage>}
function UserRoute({route}:IdRoute){return <StackPage><ProfileScreen userId={route.params.id}/></StackPage>}
function ChatRoute({route}:IdRoute){return <StackPage><ChatThreadScreen id={route.params.id}/></StackPage>}
export function App(){
  const [query]=useState(createQueryClient),[ready,setReady]=useState(false),[error,setError]=useState('')
  useEffect(()=>{prepareLoop().then(()=>setReady(true),e=>setError(String(e)))},[])
  if(!ready)return <View style={{padding:60}}><Text>{error || 'Preparing Loop…'}</Text></View>
  return <QueryClientProvider client={query}><NavigationContainer><Stack.Navigator>
    <Stack.Screen name="tabs" component={TabsRoute} options={{headerShown:false}}/>
    <Stack.Screen name="post" component={PostRoute} options={{title:'Post'}}/>
    <Stack.Screen name="user" component={UserRoute} options={{title:'Profile'}}/>
    <Stack.Screen name="chat" component={ChatRoute} options={{title:'Chat'}}/>
    <Stack.Screen name="settings" component={ScopedSettingsScreen} options={{title:'Settings',presentation:'modal'}}/>
  </Stack.Navigator></NavigationContainer></QueryClientProvider>
}

function ScopedSearchScreen(){return <TabPage title="Search"><SearchScreen/></TabPage>}

function ScopedChatListScreen(){return <TabPage title="Chats"><ChatListScreen/></TabPage>}

function ScopedSettingsScreen(){return <StackPage><SettingsScreen /></StackPage>}
