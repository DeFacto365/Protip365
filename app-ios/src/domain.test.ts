import {
  Shift,
  Data,
  amount,
  hours,
  net,
  wage,
  hourly,
  earnings,
  range,
  monthCells,
  inRange,
  salesCheck,
  validData,
  totals,
} from "./domain";
const shift = (overrides: Partial<Shift> = {}): Shift => ({
  id: "s1",
  job: "j1",
  date: "2026-10-02",
  start: "17:00",
  end: "01:30",
  brk: 30,
  cash: null,
  card: 10050,
  tipIn: null,
  tipOut: null,
  sales: null,
  other: null,
  note: "",
  rate: 1330,
  createdAt: "2026-10-02T17:00:00Z",
  updatedAt: "2026-10-02T17:00:00Z",
  ...overrides,
});
test("card-only unknown amounts remain nullable; overnight minutes and cent rounding", () => {
  const s = shift();
  expect(hours(s)).toBe(8);
  expect(net(s)).toBe(10050);
  expect(wage(s)).toBe(10640);
  expect(hourly(s)).toBe(2586);
  expect(s.cash).toBeNull();
  expect(hours(shift({ start: "19:00", end: "02:00" }))).toBe(6.5);
  expect(hours(shift({ start: "17:00", end: "17:00", brk: 0 }))).toBe(24);
});
test("zero tips save and shared tips subtract once, including statement C", () => {
  expect(net(shift({ card: 0 }))).toBe(0);
  expect(
    net(
      shift({ cash: 4050, card: 10000, tipIn: 1000, tipOut: 2050, other: 500 }),
    ),
  ).toBe(13500);
  expect(hourly(shift({ start: "17:00", end: "17:15", brk: 30 }))).toBeNull();
});
test("decimal commas accepted, malformed or negative money rejected", () => {
  expect(amount("100,50")).toBe(10050);
  expect(amount("0")).toBe(0);
  expect(amount("")).toBeNull();
  for (const v of ["-1", "1.234", "1,2,3", "Infinity", "1e8"])
    expect(amount(v)).toBeUndefined();
});
test("pay-period week start reslices ranges across month/year boundaries", () => {
  expect(range("week", "2026-10-02", 1)).toEqual(["2026-09-28", "2026-10-04"]);
  expect(range("week", "2026-10-02", 5)).toEqual(["2026-10-02", "2026-10-08"]);
  expect(range("week", "2026-01-01", 1)).toEqual(["2025-12-29", "2026-01-04"]);
  expect(range("month", "2026-02-18", 1)).toEqual(["2026-02-01", "2026-02-28"]);
  expect(range("year", "2026-10-02", 1)).toEqual(["2026-01-01", "2026-10-02"]);
});
test("two shifts same day/job count separately; planned shifts excluded", () => {
  const rows = [
    shift(),
    shift({ id: "s2", card: 5000 }),
    shift({ id: "s3", planned: true }),
  ];
  const worked = inRange(rows, "2026-10-01", "2026-10-02");
  expect(worked).toHaveLength(2);
  expect(totals(worked)).toMatchObject({
    tips: 15050,
    h: 16,
    pay: 36330,
    rate: 2271,
  });
});
test("sales check pairs numerator with recorded-sales subset, never infers unknown sales", () => {
  expect(salesCheck([shift()])).toBeNull();
  expect(
    salesCheck([
      shift({ card: 7000, sales: 100000 }),
      shift({ id: "s2", card: 99999 }),
    ]),
  ).toBe(7);
  expect(salesCheck([shift({ card: 8000, sales: 100000 })])).toBe(8);
});
test("backup schema rejects broken relationships and malformed financial data", () => {
  const d: Data = {
    version: 1,
    onboarded: true,
    jobs: [
      {
        id: "j1",
        name: "Bar",
        role: "Bartender",
        rate: 1330,
        color: "#A67B65",
        start: "17:00",
        end: "01:30",
        brk: 30,
      },
    ],
    shifts: [shift()],
    settings: {
      language: "fr",
      weekStart: 1,
      reminder: false,
      offset: 15,
      goal: null,
      name: "",
    },
  };
  expect(validData(JSON.parse(JSON.stringify(d)))).toBe(true);
  expect(validData({ ...d, shifts: [shift({ job: "missing" })] })).toBe(false);
  expect(validData({ ...d, shifts: [shift({ card: -1 })] })).toBe(false);
  expect(validData({ ...d, settings: { ...d.settings, weekStart: 7 } })).toBe(
    false,
  );
});

// Regression: total earnings and hourly earnings must use the same wage basis.
test("six-hour shift includes six times the wage plus tips on every summary", () => {
  const s = shift({start: "12:00", end: "18:00", brk: 0, rate: 1500, cash: 2000, card: 4000});
  expect(hours(s)).toBe(6);
  expect(wage(s)).toBe(9000);
  expect(net(s)).toBe(6000);
  expect(earnings(s)).toBe(15000);
  expect(hourly(s)).toBe(2500);
  expect(totals([s])).toMatchObject({h: 6, tips: 6000, pay: 15000, rate: 2500, average:15000});
});
test("unpaid breaks, overnight work, tip sharing and other income reconcile", () => {
  const s = shift({start: "20:00", end: "02:30", brk: 30, rate: 1500, cash: 2000, card: 4000, tipIn: 1500, tipOut: 1000, other: 500, otherIncome: 1200});
  expect(hours(s)).toBe(6);
  expect(net(s)).toBe(7000);
  expect(earnings(s)).toBe(17200);
  expect(hourly(s)).toBe(2867);
  expect(totals([s]).pay).toBe(earnings(s));
});
test("period hourly earnings are weighted by paid hours, with per-shift wage rounding", () => {
  const a = shift({start: "12:00", end: "18:00", brk: 0, rate: 1500, card: 6000});
  const b = shift({id: "b", start: "12:00", end: "14:00", brk: 0, rate: 2000, card: 8000});
  expect(totals([a,b])).toMatchObject({h: 8, pay: 27000, rate: 3375, average:13500});
  const fractional = shift({start: "12:00", end: "12:01", brk: 0, rate: 1330, card: 0});
  expect(wage(fractional)).toBe(22);
  expect(totals([fractional,fractional]).pay).toBe(44);
});

test("reported screenshot: 18.75/hour for 3 paid hours plus 20 tips", () => {
  const s = shift({start: "17:00", end: "20:30", brk: 30, rate: 1875, cash: 2000, card: null});
  expect(hours(s)).toBe(3);
  expect(wage(s)).toBe(5625);
  expect(earnings(s)).toBe(7625);
  expect(hourly(s)).toBe(2542);
  const six = {...s, end: "23:30"};
  expect(hours(six)).toBe(6);
  expect(earnings(six)).toBe(13250);
  expect(hourly(six)).toBe(2208);
});

test("calendar renders only weeks needed by the month", () => {
  expect(monthCells('2026-10-01', 1)).toHaveLength(35);
  expect(monthCells('2026-02-01', 0)).toHaveLength(28);
  expect(monthCells('2026-08-01', 0)).toHaveLength(42);
  expect(monthCells('2028-02-01', 1)).toContain('2028-02-29');
  for (let start = 0; start < 7; start++) {
    const cells = monthCells('2026-12-01', start);
    expect(cells).toContain('2026-12-01'); expect(cells).toContain('2026-12-31');
    expect(new Date(cells[0] + 'T12:00:00').getDay()).toBe(start);
    expect(cells.length % 7).toBe(0);
  }
});


test("calendar coverage across leap years and every week start", () => {
  for (const year of [2024,2026,2028,2100]) for (let month=1;month<=12;month++) for(let start=0;start<7;start++) {
    const first=`${year}-${String(month).padStart(2,'0')}-01`;
    const cells=monthCells(first,start);
    const count=new Date(year,month,0).getDate();
    expect(new Set(cells).size).toBe(cells.length);
    expect([28,35,42]).toContain(cells.length);
    expect(cells.filter(d=>d.startsWith(first.slice(0,7)))).toHaveLength(count);
    expect(new Date(cells[0]+'T12:00:00').getDay()).toBe(start);
  }
});
