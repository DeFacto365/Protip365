import {Data} from './domain';
const data:Data={version:1,onboarded:true,jobs:[{id:'j',name:'Café Ñandú',role:'Server',rate:1875,start:'17:00',end:'23:30',brk:30,color:'#123456'}],shifts:[],settings:{language:'fr',weekStart:1,reminder:false,offset:15,goal:null,name:'Zoé'}};
const mockNative={save:jest.fn(),list:jest.fn(),read:jest.fn()};
jest.mock('expo',()=>({requireOptionalNativeModule:()=>mockNative}));
import {cloudAvailable,cloudFailure,listCloud,readCloud,saveToCloud} from './cloud';
beforeEach(()=>jest.resetAllMocks());
test('a tap writes one dated file that reads back unchanged',async()=>{
  mockNative.save.mockResolvedValue(true);
  expect(cloudAvailable()).toBe(true);
  expect(await saveToCloud(data)).toBe('saved');
  expect(mockNative.save).toHaveBeenCalledTimes(1);
  const [name,contents]=mockNative.save.mock.calls[0];
  expect(name).toMatch(/^protip365-backup-\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d-\d{3}Z\.json$/);
  mockNative.list.mockResolvedValue([name]);mockNative.read.mockResolvedValue(contents);
  const [entry]=await listCloud();
  expect(Math.abs(entry.savedAt.getTime()-Date.now())).toBeLessThan(5000);
  expect(await readCloud(entry.id)).toEqual(data);
});
test('a file iCloud has not uploaded yet is reported as waiting',async()=>{mockNative.save.mockResolvedValue(false);expect(await saveToCloud(data)).toBe('waiting');});
test('the list is newest first and ignores other files',async()=>{
  mockNative.list.mockResolvedValue(['protip365-backup-2026-01-02T03-04-05-006Z.json','notes.txt','protip365-backup-2026-13-99T99-04-05-006Z.json','protip365-backup-2026-12-30T17-00-00-000Z.json']);
  expect((await listCloud()).map(b=>b.savedAt.toISOString())).toEqual(['2026-12-30T17:00:00.000Z','2026-01-02T03:04:05.006Z']);
});
test.each(['{',JSON.stringify({...data,version:9})])('a damaged backup is refused',async raw=>{mockNative.read.mockResolvedValue(raw);await expect(readCloud('x')).rejects.toMatchObject({code:'cloud_invalid'});});
test('native reasons are kept and unknown ones become a general failure',()=>{expect(cloudFailure({code:'cloud_off'})).toBe('cloud_off');expect(cloudFailure(new Error('x'))).toBe('cloud_failed');expect(cloudFailure(null)).toBe('cloud_failed');});
