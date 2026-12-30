import React from 'react';
jest.mock('react-native', () => ({Platform: {OS: 'web'}, View: 'View', Pressable: 'Pressable', ScrollView: 'ScrollView', Modal: 'Modal', Keyboard: {dismiss: jest.fn()}}));
jest.mock('@react-native-community/datetimepicker', () => 'DateTimePicker');
jest.mock('./ui', () => ({Button: 'Button', Card: 'Card', Chips: 'Chips', Field: 'Field', Txt: 'Txt', C: {}, s: {}}));
jest.mock('expo-notifications', () => ({setNotificationHandler: jest.fn()}));
jest.mock('expo-print', () => ({}));
jest.mock('expo-sharing', () => ({}));
jest.mock('expo-document-picker', () => ({}));
jest.mock('expo-file-system', () => ({}));
import {HoursForm, TipsForm} from './forms';
import {csv, statement} from './platform';
import {Data, Job, Shift, earnings} from './domain';
import {text} from './copy';
const {act, create} = require('react-test-renderer');
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
const job: Job = {id: 'j', name: 'McDo', role: 'Server', rate: 1875, start: '17:00', end: '23:30', brk: 30, color: '#123456'};
const shift: Shift = {id: 's', job: 'j', date: '2026-10-05', start: '17:00', end: '20:30', brk: 30, rate: 1875, cash: 2000, card: null, tipIn: null, tipOut: null, other: null, sales: null, note: '', createdAt: '2026-10-05T12:00:00Z', updatedAt: '2026-10-05T12:00:00Z'};
const data: Data = {version: 1, onboarded: true, jobs: [job], shifts: [shift], settings: {language: 'en', weekStart: 1, reminder: false, offset: 15, goal: null, name: ''}};
const t = (key: Parameters<typeof text>[0]) => text(key, 'en');
let tree: any;
afterEach(async () => {if (tree) {await act(async () => tree.unmount()); tree = undefined;}});
test('tip preview displays wages and total; saving retains the same inputs', async () => {
  const save = jest.fn(async (_shift: Shift) => {});
  await act(async () => {tree = create(React.createElement(TipsForm, {draft: shift, job, t, money: n => (n/100).toFixed(2), onSave: save}));});
  const rendered = JSON.stringify(tree.toJSON());
  for (const value of ['56.25', '76.25', '25.42', 'Total earnings']) expect(rendered).toContain(value);
  await act(async () => tree.root.findByProps({label: t('reviewNext')}).props.onPress());
  expect(save).toHaveBeenCalledWith(expect.objectContaining({rate:1875, start:'17:00', end:'20:30', brk:30, cash:2000}));
  expect(earnings(save.mock.calls[0][0])).toBe(7625);
});
test('editing shows historical shift rate, not changed employer rate; reselecting same job preserves hours', async () => {
  const draft = jest.fn(); const next = jest.fn();
  await act(async () => {tree = create(React.createElement(HoursForm, {draft:shift, jobs:[{...job, rate:2200}], t, onDraft:draft, onNext:next}));});
  expect(tree.root.findByProps({label:t('rate')}).props.value).toBe('18.75');
  await act(async () => tree.root.findByType('Pressable').props.onPress());
  expect(draft).not.toHaveBeenCalled();
  await act(async () => tree.root.findByProps({label:t('rate')}).props.onChange('19,50'));
  expect(draft).toHaveBeenLastCalledWith(expect.objectContaining({rate:1950, end:'20:30'}));
  await act(async () => tree.root.findByProps({label:t('rate')}).props.onChange('bad'));
  await act(async () => tree.root.findByProps({label:t('next')}).props.onPress());
  expect(next).not.toHaveBeenCalled();
});
test('CSV reconciles paid wages, total and hourly earnings; planned shifts earn nothing', () => {
  const rows = csv({...data, shifts:[shift, {...shift, id:'p', planned:true}]}).split('\r\n').map(row => row.replace(/^\uFEFF/, '').slice(1,-1).split('\",\"'));
  const value = (row:number, name:string) => rows[row][rows[0].indexOf(name)];
  expect(value(1,'Wages CAD')).toBe('56.25');
  expect(value(1,'Total earnings CAD')).toBe('76.25');
  expect(value(1,'Hourly earnings CAD')).toBe('25.42');
  expect(value(2,'Wages CAD')).toBe('0.00');
  expect(value(2,'Total earnings CAD')).toBe('0.00');
});
test('annual PDF includes wages, other income and total; tip statement remains tips only', async () => {
  const write = jest.fn();
  (globalThis as any).window = {open: () => ({document:{write,close:jest.fn()},print:jest.fn()})};
  await statement(data,[shift,{...shift,id:'p',planned:true}],job.name,shift.date,shift.date,true);
  const html = write.mock.calls[0][0];
  expect(html).toContain('Total earnings');
  expect(html).toContain('76.25');
  expect(html).toContain('56.25');
  write.mockClear();
  await statement(data,[shift],job.name,shift.date,shift.date);
  expect(write.mock.calls[0][0]).not.toContain('76.25');
  delete (globalThis as any).window;
});


test('invalid money blocks tip review and planned shifts become worked only in the reviewed draft', async () => {
  const review = jest.fn(async (_: Shift) => {});
  await act(async () => {tree=create(React.createElement(TipsForm,{draft:{...shift,planned:true,status:'planned'},job,t,money:n=>(n/100).toFixed(2),onSave:review}));});
  await act(async () => tree.root.findByProps({label:t('cash')}).props.onChange('-2'));
  await act(async () => tree.root.findByProps({label:t('reviewNext')}).props.onPress());
  expect(review).not.toHaveBeenCalled();
  await act(async () => tree.root.findByProps({label:t('cash')}).props.onChange('20,50'));
  await act(async () => tree.root.findByProps({label:t('reviewNext')}).props.onPress());
  expect(review.mock.calls[0][0]).toMatchObject({cash:2050,planned:false,status:'worked'});
});

test('date picker replaces shortcuts and planned shifts show Save', async () => {
  await act(async () => {tree = create(React.createElement(HoursForm, {draft:shift, jobs:[job], t, onDraft:jest.fn(), onNext:jest.fn(), planned:true}));});
  expect(tree.root.findAllByProps({label:t('confirmShift')})).toHaveLength(1);
  expect(tree.root.findAllByType('Chips').some((x:any) => x.props.items.some((item:any) => ['today','yesterday','other'].includes(item.value)))).toBe(false);
  expect(tree.root.findAllByProps({label:t('date')})).not.toHaveLength(0);
});
