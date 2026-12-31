jest.mock('./language', () => ({rememberLanguage: jest.fn()}));
import React from 'react';
import {Data, Shift} from './domain';
const mockAccess = {canWrite:true,status:'trial',trialDaysRemaining:7,refresh:()=>{}};
const mockSave = jest.fn(async (_:Data) => {});
let mockData: Data;
jest.mock('react-native', () => ({ActivityIndicator:'Spinner',Alert:{alert:jest.fn()},BackHandler:{addEventListener:()=>({remove(){}})},Keyboard:{dismiss:jest.fn()},KeyboardAvoidingView:'KeyboardAvoidingView',Linking:{openURL:jest.fn()},Platform:{OS:'android'},Pressable:'Pressable',ScrollView:'ScrollView',View:'View',Modal:'Modal'}));
jest.mock('react-native-safe-area-context',()=>({SafeAreaProvider:'Provider',SafeAreaView:'SafeView'}));
jest.mock('expo-font',()=>({useFonts:()=>[true,null]}));
jest.mock('@expo-google-fonts/fraunces/500Medium',()=>({Fraunces_500Medium:1}));
jest.mock('@expo-google-fonts/fraunces/600SemiBold',()=>({Fraunces_600SemiBold:1}));
jest.mock('@expo-google-fonts/work-sans/400Regular',()=>({WorkSans_400Regular:1}));
jest.mock('@expo-google-fonts/work-sans/500Medium',()=>({WorkSans_500Medium:1}));
jest.mock('@expo-google-fonts/work-sans/600SemiBold',()=>({WorkSans_600SemiBold:1}));
jest.mock('expo-crypto',()=>({randomUUID:()=> 'new-shift'}));
jest.mock('lucide-react-native',()=>new Proxy({}, {get:(_,k)=>String(k)}));
jest.mock('expo-status-bar',()=>({StatusBar:'StatusBar'}));
jest.mock('./storage',()=>({fresh:()=>mockData,load:async()=>mockData,save:(d:Data)=>mockSave(d)}));
jest.mock('./platform',()=>({reminders:async()=>{},onReminder:()=>()=>{},csv:jest.fn(),backup:jest.fn(),permission:jest.fn(),readBackup:jest.fn(),shareFile:jest.fn(),statement:jest.fn(),RQ:'https://example.org'}));
const mockCloud={available:true,save:jest.fn(),list:jest.fn(),read:jest.fn()};
jest.mock('./cloud',()=>({cloudAvailable:()=>mockCloud.available,canChooseAccount:true,cloudFailure:(e:any)=>e?.code??'cloud_failed',saveToCloud:(d:any)=>mockCloud.save(d),listCloud:(c:any)=>mockCloud.list(c),readCloud:(id:string)=>mockCloud.read(id)}));
jest.mock('./ui',()=>({Button:'Button',Card:'Card',Chips:'Chips',Field:'Field',Leaf:'Leaf',Logo:'Logo',Toggle:'Toggle',Txt:'Txt',C:{},s:{}}));
jest.mock('./forms',()=>({DateField:'DateField',HoursForm:'HoursForm',JobForm:'JobForm',TipsForm:'TipsForm'}));
jest.mock('./SuggestionButton',()=>({SuggestionButton:'SuggestionButton'}));
jest.mock('./security/LockSettings',()=>({LockSettings:'LockSettings'}));
jest.mock('./security/LockGate',()=>({LockGate:({children}:any)=>children}));
jest.mock('./KeyboardDismissBar',()=>({KeyboardDismissBar:()=>null}));
jest.mock('./billing/access',()=>({BillingHost:()=>null,AccessSheet:'AccessSheet',useAccess:Object.assign(()=>mockAccess,{getState:()=>mockAccess})}));
import App from './App';
import {Alert, Linking, Platform} from 'react-native';
const {act,create}=require('react-test-renderer');
(globalThis as any).IS_REACT_ACT_ENVIRONMENT=true;
let tree:any;
const shift:Shift={id:'old',job:'j',date:'2026-10-05',start:'17:00',end:'20:30',brk:30,rate:1875,cash:2000,card:null,tipIn:null,tipOut:null,other:null,sales:null,note:'original',createdAt:'2026-10-05T12:00:00Z',updatedAt:'2026-10-05T12:00:00Z'};
beforeEach(async()=>{jest.useFakeTimers();jest.setSystemTime(new Date("2026-10-05T12:00:00"));jest.clearAllMocks();mockAccess.canWrite=true;mockData={version:1,onboarded:true,jobs:[{id:'j',name:'McDo',role:'Server',rate:1875,start:'17:00',end:'23:30',brk:30,color:'#123456'}],shifts:[shift],settings:{language:'en',weekStart:1,reminder:false,offset:15,goal:null,name:''}};await act(async()=>{tree=create(React.createElement(App));});});
afterEach(async()=>{await act(async()=>tree.unmount());jest.useRealTimers();});
const press=async(label:string)=>{const match=tree.root.findAll((x:any)=>x.type==='Button'&&x.props.label===label);expect(match).toHaveLength(1);await act(async()=>match[0].props.onPress());};
const tab=async(label:string)=>{await act(async()=>tree.root.findByProps({accessibilityLabel:label}).props.onPress());};
const review=async()=>{await tab('Add my tips');const h=tree.root.findByType('HoursForm');await act(async()=>h.props.onNext());const tips=tree.root.findByType('TipsForm');await act(async()=>tips.props.onSave({...tips.props.draft,cash:2000,planned:false,status:'worked'}));};
test.each(['fr', 'en'] as const)('iOS confirmed deletion persists without an undo button (%s)', async language => {
  const originalPlatform = Platform.OS;
  try {
    (Platform as any).OS = 'ios';
    await act(async () => tree.unmount());
    mockData = {...mockData, settings: {...mockData.settings, language}};
    await act(async () => { tree = create(React.createElement(App)); });
    let row = tree.root.findAll((x:any) => x.type === 'Txt' && x.props.children === 'McDo')[0];
    while (row && row.type !== 'Pressable') row = row.parent;
    await act(async () => row.props.onPress());
    await press(language === 'fr' ? 'Supprimer' : 'Delete');
    expect(mockSave).not.toHaveBeenCalled();
    const alert = (Alert.alert as jest.Mock).mock.calls.at(-1)!;
    await act(async () => alert[2].find((button:any) => button.text === (language === 'fr' ? 'Supprimer' : 'Delete')).onPress());
    expect(mockSave).toHaveBeenCalledTimes(1);
    const persisted = mockSave.mock.calls[0][0];
    expect(persisted.shifts).toHaveLength(0);
    await tab(language === 'fr' ? 'Accueil' : 'Home');
    expect(tree.root.findAll((x:any) => x.type === 'Button' && /Undo save|Annuler l’enregistrement/.test(x.props.label))).toHaveLength(0);
    mockData = persisted;
    await act(async () => tree.unmount());
    await act(async () => { tree = create(React.createElement(App)); });
    expect(tree.root.findAll((x:any) => x.type === 'Txt' && x.props.children === 'McDo')).toHaveLength(0);
    expect(mockSave).toHaveBeenCalledTimes(1);
  } finally {
    (Platform as any).OS = originalPlatform;
  }
});
test('review and cancel never write; final Save writes once and returns home',async()=>{await review();expect(mockSave).not.toHaveBeenCalled();expect(tree.root.findAllByProps({label:'Edit'})).toHaveLength(0);await press('Cancel entry');expect(mockSave).not.toHaveBeenCalled();await review();await press('Save');expect(mockSave).toHaveBeenCalledTimes(1);const result=mockSave.mock.calls[0][0];expect(result.shifts).toHaveLength(2);expect(result.shifts.find(s=>s.id==='new-shift')?.cash).toBe(2000);expect(tree.root.findAllByType('HoursForm')).toHaveLength(0);});
test('failed save keeps review and original records for retry',async()=>{await review();mockSave.mockRejectedValueOnce(new Error('disk full'));await press('Save');expect(tree.root.findAllByProps({label:'Save'})).toHaveLength(1);expect(mockData.shifts).toHaveLength(1);await press('Save');expect(mockSave).toHaveBeenCalledTimes(2);expect(mockSave.mock.calls[1][0].shifts).toHaveLength(2);});
test('editing and cancelling preserves original saved shift',async()=>{let row=tree.root.findAll((x:any)=>x.type==='Txt' && x.props.children==='McDo')[0];while(row && row.type!=='Pressable') row=row.parent;await act(async()=>row.props.onPress());await act(async()=>tree.root.findByType('HoursForm').props.onNext());const tips=tree.root.findByType('TipsForm');await act(async()=>tips.props.onSave({...tips.props.draft,cash:9999}));await press('Cancel entry');expect(mockSave).not.toHaveBeenCalled();expect(mockData.shifts[0].cash).toBe(2000);});
test('settings links use current language and pass it to purchase sheet',async()=>{await tab('Me');await press('Privacy');expect(Linking.openURL).toHaveBeenLastCalledWith('https://www.protip365.com/privacy?lang=en');const languages=tree.root.findAllByType('Chips').find((x:any)=>x.props.value==='en');await act(async()=>languages.props.onChange('fr'));await press('Confidentialité');expect(Linking.openURL).toHaveBeenLastCalledWith('https://www.protip365.com/privacy?lang=fr');expect(tree.root.findByType('AccessSheet').props.language).toBe('fr');});

test("trial expiry at final confirmation blocks writes and preserves draft",async()=>{await review();mockAccess.canWrite=false;await press("Save");expect(mockSave).not.toHaveBeenCalled();expect(tree.root.findByType("AccessSheet").props.visible).toBe(true);expect(tree.root.findAllByProps({label:"Save"})).toHaveLength(1);});

test("best weekday uses the selected statistics period",async()=>{await act(async()=>tree.unmount());mockData={...mockData,shifts:[shift,{...shift,id:"prior",date:"2026-10-02",cash:99999}]};await act(async()=>{tree=create(React.createElement(App));});await tab("Stats");expect(JSON.stringify(tree.toJSON())).toContain("Monday");expect(JSON.stringify(tree.toJSON())).not.toContain("Friday");const picker=tree.root.findAllByType("Chips").find((x:any)=>x.props.value==="week");await act(async()=>picker.props.onChange("month"));expect(JSON.stringify(tree.toJSON())).toContain("Friday");});

test.each(['button', 'plus'])('calendar %s uses selected date and saves future shifts without tips', async control => {
  await tab('Calendar');
  const day = tree.root.findAll((x:any) => x.type === 'Pressable' && x.props.accessibilityLabel?.startsWith('Tuesday, October 6'))[0];
  await act(async () => day.props.onPress());
  expect(tree.root.findAllByProps({label:'Plan a shift'})).toHaveLength(0);
  if (control === 'button') await press('Add a work shift'); else await tab('Add my tips');
  let form = tree.root.findByType('HoursForm');
  expect(form.props.draft.date).toBe('2026-10-06');
  expect(form.props.planned).toBe(true);
  await act(async () => form.props.onNext());
  expect(tree.root.findAllByType('TipsForm')).toHaveLength(0);
  const saved = mockSave.mock.calls[0][0].shifts.find(s => s.id === 'new-shift')!;
  expect(saved).toMatchObject({date:'2026-10-06', planned:true, status:'planned', cash:null});
  await tab('Home');
  await tab('Add my tips');
  expect(tree.root.findByType('HoursForm').props.draft.date).toBe('2026-10-05');
});

test('changing date switches between future save and today tip entry', async () => {
  await tab('Add my tips');
  let form = tree.root.findByType('HoursForm');
  expect(form.props.planned).toBe(false);
  await act(async () => form.props.onDraft({...form.props.draft, date:'2026-10-07'}));
  expect(tree.root.findByType('HoursForm').props.planned).toBe(true);
  form = tree.root.findByType('HoursForm');
  await act(async () => form.props.onDraft({...form.props.draft, date:'2026-10-04'}));
  form = tree.root.findByType('HoursForm');
  expect(form.props.planned).toBe(false);
  await act(async () => form.props.onNext());
  expect(tree.root.findAllByType('TipsForm')).toHaveLength(1);
  expect(mockSave).not.toHaveBeenCalled();
});

test('dashboard shows trial days and Spanish language persists', async () => {
  expect(JSON.stringify(tree.toJSON())).toContain('Days left in your free trial:');
  await tab('Me');
  const languages = tree.root.findAllByType('Chips').find((x:any) => x.props.value === 'en');
  expect(languages.props.items).toContainEqual({value:'es',label:'Español'});
  await act(async () => languages.props.onChange('es'));
  expect(mockSave.mock.calls.at(-1)![0].settings.language).toBe('es');
  expect(tree.root.findAllByProps({label:'Borrar mis datos'})).toHaveLength(1);
  await tab('Inicio');
  expect(JSON.stringify(tree.toJSON())).toContain('Días restantes de tu prueba gratuita:');
  await tab('Calendario');
  expect(tree.root.findAllByProps({label:'Añadir un turno de trabajo'})).toHaveLength(1);
});

test('paid users have no trial banner and calendar amounts cannot wrap', async () => {
  mockAccess.status = 'lifetime';
  try {
    await act(async () => tree.unmount());
    await act(async () => {tree = create(React.createElement(App));});
    expect(JSON.stringify(tree.toJSON())).not.toContain('Days left in your free trial:');
    await tab('Calendar');
    const amount = tree.root.findAll((x:any) => x.type === 'Txt' && x.props.children === '$76.25')[0];
    expect(amount.props.numberOfLines).toBe(1);
    expect(amount.props.adjustsFontSizeToFit).toBe(true);
  } finally { mockAccess.status = 'trial'; }
});

test.each(['2026-10-15', '2026-10-16'])('a shift planned for Oct 15 accepts tips on %s and updates the same record', async currentDate => {
  await tab('Add my tips');
  let form = tree.root.findByType('HoursForm');
  await act(async () => form.props.onDraft({...form.props.draft, date:'2026-10-15'}));
  form = tree.root.findByType('HoursForm');
  expect(form.props.planned).toBe(true);
  await act(async () => form.props.onNext());
  const plannedData = mockSave.mock.calls.at(-1)![0];
  const planned = plannedData.shifts.find(s => s.id === 'new-shift')!;
  expect(planned).toMatchObject({date:'2026-10-15',planned:true,status:'planned',cash:null});
  await act(async () => tree.unmount());
  mockData = plannedData;
  jest.setSystemTime(new Date(currentDate + 'T12:00:00'));
  await act(async () => {tree = create(React.createElement(App));});
  await tab('Calendar');
  const day = tree.root.findAll((x:any) => x.type === 'Pressable' && x.props.accessibilityLabel?.startsWith('Thursday, October 15'))[0];
  await act(async () => day.props.onPress());
  let row = tree.root.findAll((x:any) => x.type === 'Txt' && x.props.children === 'McDo').find((x:any) => {
    let parent = x.parent;
    while (parent && parent.type !== 'Pressable') parent = parent.parent;
    return !!parent;
  });
  while (row && row.type !== 'Pressable') row = row.parent;
  await act(async () => row.props.onPress());
  form = tree.root.findByType('HoursForm');
  expect(form.props.draft.id).toBe(planned.id);
  expect(form.props.planned).toBe(false);
  await act(async () => form.props.onNext());
  const tips = tree.root.findByType('TipsForm');
  await act(async () => tips.props.onSave({...tips.props.draft,cash:4550,planned:false,status:'worked'}));
  await press('Save');
  const result = mockSave.mock.calls.at(-1)![0];
  expect(result.shifts).toHaveLength(plannedData.shifts.length);
  expect(result.shifts.filter(s => s.id === planned.id)).toHaveLength(1);
  expect(result.shifts.find(s => s.id === planned.id)).toMatchObject({date:'2026-10-15',cash:4550,planned:false,status:'worked'});
});

describe('cloud backup', () => {
  const lastAlert = () => (Alert.alert as jest.Mock).mock.calls.at(-1)!;
  const answer = async (label: string) => { await act(async () => lastAlert()[2].find((b:any) => b.text === label).onPress()); };
  const buttons = () => tree.root.findAll((x:any) => x.type === 'Button').map((x:any) => x.props.label);
  const pickFirst = async () => { await press(buttons().find((l:string) => /2026/.test(l))!); };
  const restored = () => ({...mockData, shifts:[{...shift,id:'from-cloud'}], settings:{...mockData.settings,name:'Zoe'}});
  beforeEach(() => {
    mockCloud.available = true;
    mockCloud.save.mockReset().mockResolvedValue('saved');
    mockCloud.list.mockReset().mockResolvedValue([{id:'b1',savedAt:new Date('2026-10-04T12:00:00Z')}]);
    mockCloud.read.mockReset().mockImplementation(async () => restored());
  });
  test('nothing is saved to the cloud until the button is tapped', async () => {
    await tab('Me');
    expect(mockCloud.save).not.toHaveBeenCalled();
    await press('Back up my data');
    expect(mockCloud.save).toHaveBeenCalledTimes(1);
    expect(mockCloud.save).toHaveBeenCalledWith(mockData);
    expect(lastAlert()[1]).toContain('is backed up');
  });
  test('an expired trial can still back up and restore', async () => {
    mockAccess.canWrite = false;
    await tab('Me'); await press('Back up my data');
    expect(mockCloud.save).toHaveBeenCalledTimes(1);
    await press('Restore a backup'); await pickFirst(); await answer('Continue');
    expect(mockSave).toHaveBeenCalledTimes(1);
  });
  test('restore asks first, keeps a copy of current records, then replaces them', async () => {
    await tab('Me'); await press('Restore a backup'); await pickFirst();
    expect(mockSave).not.toHaveBeenCalled();
    await answer('Cancel');
    expect(mockCloud.save).not.toHaveBeenCalled(); expect(mockSave).not.toHaveBeenCalled();
    await pickFirst(); await answer('Continue');
    expect(mockCloud.read).toHaveBeenLastCalledWith('b1');
    expect(mockCloud.save).toHaveBeenCalledWith(mockData);
    expect(mockSave.mock.calls.at(-1)![0].shifts[0].id).toBe('from-cloud');
    expect(mockCloud.save.mock.invocationCallOrder[0]).toBeLessThan(mockSave.mock.invocationCallOrder[0]);
  });
  test('current records stay when the safety copy or the download fails', async () => {
    await tab('Me'); await press('Restore a backup');
    mockCloud.save.mockRejectedValueOnce({code:'cloud_full'});
    await pickFirst(); await answer('Continue');
    expect(lastAlert()[1]).toContain('is full'); expect(mockSave).not.toHaveBeenCalled();
    mockCloud.read.mockRejectedValueOnce({code:'cloud_invalid'});
    await pickFirst();
    expect(lastAlert()[1]).toContain('can’t be read'); expect(mockSave).not.toHaveBeenCalled();
  });
  test('closing the Google screen shows no error', async () => {
    mockCloud.save.mockRejectedValueOnce({code:'cloud_cancelled'});
    await tab('Me'); await press('Back up my data');
    expect(Alert.alert).not.toHaveBeenCalled();
  });
  test('an empty or unreachable list says so, retries, and still offers a file', async () => {
    mockCloud.list.mockResolvedValueOnce([]);
    await tab('Me'); await press('Restore a backup');
    expect(JSON.stringify(tree.toJSON())).toContain('No backups found');
    mockCloud.list.mockRejectedValueOnce({code:'cloud_offline'});
    await press('Look again');
    expect(JSON.stringify(tree.toJSON())).toContain('Check your Internet');
    expect(buttons()).toContain('Restore from a file');
    mockCloud.list.mockRejectedValueOnce({code:'cloud_cancelled'});
    await press('Look again');
    expect(JSON.stringify(tree.toJSON())).toContain('to see your backups');
    await press('Look again');
    expect(buttons().some((l:string) => /2026/.test(l))).toBe(true);
  });
  test('a new phone restores from the welcome screen without saving an empty copy', async () => {
    const full = restored();
    mockCloud.read.mockResolvedValue(full);
    await act(async () => tree.unmount());
    mockData = {...mockData, onboarded:false, jobs:[], shifts:[]};
    await act(async () => { tree = create(React.createElement(App)); });
    await press('Restore a backup'); await pickFirst(); await answer('Continue');
    expect(mockCloud.save).not.toHaveBeenCalled();
    expect(mockSave.mock.calls.at(-1)![0]).toEqual(full);
    expect(tree.root.findAllByProps({accessibilityLabel:'Home'}).length).toBeGreaterThan(0);
  });
  test('files still work, and are the only way when there is no cloud', async () => {
    const platform = jest.requireMock('./platform');
    platform.backup.mockResolvedValue(undefined);
    await tab('Me'); await press('Save a file instead');
    expect(platform.backup).toHaveBeenCalledWith(mockData); expect(mockCloud.save).not.toHaveBeenCalled();
    platform.readBackup.mockResolvedValueOnce(restored());
    await press('Restore a backup'); await press('Restore from a file'); await answer('Continue');
    expect(platform.backup).toHaveBeenCalledTimes(2);
    expect(mockSave.mock.calls.at(-1)![0].shifts[0].id).toBe('from-cloud');
    mockCloud.available = false;
    await tab('Me');
    expect(buttons()).not.toContain('Save a file instead');
    await press('Back up my data');
    expect(platform.backup).toHaveBeenCalledTimes(3); expect(mockCloud.save).not.toHaveBeenCalled();
  });
});
