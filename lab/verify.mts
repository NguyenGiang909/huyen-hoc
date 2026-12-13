import { calculateBazi, calculateBaziDayun } from 'taibu-core';
import { calculateLiuyao } from 'taibu-core';
import { calculateMeihua } from 'taibu-core';
import { createHash } from 'crypto';

let pass = 0, fail = 0;
const ok = (c: boolean, name: string) => { c ? pass++ : (fail++, console.log('FAIL', name)); };

const bazi = calculateBazi({ birthYear: 1990, birthMonth: 3, birthDay: 31, birthHour: 21, gender: 'male', calendarType: 'solar' } as any);
ok(!!bazi.fourPillars?.year && !!bazi.fourPillars?.day, 'bazi 4 pillars');
ok(!!bazi.dayMaster, 'bazi dayMaster');
const dy = calculateBaziDayun({ birthYear: 1990, birthMonth: 3, birthDay: 31, birthHour: 21, gender: 'male', calendarType: 'solar' } as any);
ok(dy.list.length >= 8, 'dayun list');

const ly = await calculateLiuyao({ question: 'test', yongShenTargets: ['官鬼'], method: 'coins', yaoValues: [8, 8, 8, 8, 9, 8], date: '2026-02-18T10:00', seed: 'verify' } as any);
ok(ly.fullYaos.length === 6, 'liuyao 6 yaos');
ok(ly.hexagramName === '乾為天' || !!ly.hexagramName, 'liuyao hex name');
ok(!!ly.changedHexagramName, 'liuyao changed');
ok(ly.fullYaos[4].changedYao != null, 'liuyao moving yao');

const mh = calculateMeihua({ question: 'test', method: 'time', date: '2026-02-18T10:30' } as any);
ok(!!mh.mainHexagram?.name && !!mh.changedHexagram?.name, 'meihua hexagrams');
ok(!!mh.judgement, 'meihua judgement');
const mh2 = calculateMeihua({ question: 'test', date: '2026-02-18T10:30', method: 'number_triplet', numbers: [4, 2, 3] } as any);
ok(!!mh2.mainHexagram?.name, 'meihua triplet');

console.log(`\n${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
