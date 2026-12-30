import React, {useEffect, useState} from 'react';
import {Keyboard, Platform, Pressable, Text, View} from 'react-native';

/** Outside the scrolling content so every keyboard, including number pads, has an exit. */
export function KeyboardDismissBar({label = 'Terminé / Done'}: {label?: string}) {
  const [visible, setVisible] = useState(() => Platform.OS !== 'web' && Keyboard.isVisible());
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setVisible(true));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setVisible(false));
    return () => {show.remove(); hide.remove();};
  }, []);
  if (!visible || Platform.OS === 'web') return null;
  return <View style={{backgroundColor:'#F1EEE8', borderTopWidth:1, borderColor:'#E7E2D8', alignItems:'flex-end', flexShrink:0}}>
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={Keyboard.dismiss} style={{minHeight:44, minWidth:88, paddingHorizontal:20, paddingVertical:10, justifyContent:'center'}}>
      <Text style={{color:'#3F2A22', fontSize:16, fontWeight:'600'}}>{label}</Text>
    </Pressable>
  </View>;
}
