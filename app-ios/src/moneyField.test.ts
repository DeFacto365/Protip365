import React from 'react';
jest.mock('react-native', () => ({Text:'Text', View:'View', Pressable:'Pressable', TextInput:'TextInput', Switch:'Switch', Platform:{OS:'ios',select:(s:any)=>s.ios}, Keyboard:{dismiss:jest.fn()}, StyleSheet:{create:(s:unknown)=>s}}));
jest.mock('react-native-svg', () => ({__esModule:true, default:'Svg', Path:'Path', Rect:'Rect'}));
import {Field} from './ui';
const {act,create}=require('react-test-renderer');
(globalThis as any).IS_REACT_ACT_ENVIRONMENT=true;
test.each([['13.3','13.30'],['20','20.00'],['0','0.00'],['13,3','13,30'],['',''],['invalid','invalid']])('money field formats %s without interfering with typing', async (value,display)=>{
 let tree:any;
 await act(async()=>{tree=create(React.createElement(Field,{label:'Wage',money:true,value,onChange:jest.fn()}));});
 const input=()=>tree.root.findByType('TextInput');
 expect(input().props.value).toBe(display);
 await act(async()=>input().props.onFocus());
 expect(input().props.value).toBe(value);
 await act(async()=>input().props.onBlur());
 expect(input().props.value).toBe(display);
 await act(async()=>tree.unmount());
});
