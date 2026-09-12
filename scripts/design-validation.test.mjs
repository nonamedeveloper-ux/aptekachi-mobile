import test from 'node:test';
import assert from 'node:assert/strict';
import { validContact, validProfileMetrics, validTime } from '../src/features/validation.ts';
test('accepts emails and formatted Uzbek phone numbers', () => {
 for (const value of ['patient@example.com',' patient@example.com ','+998 90 123 45 67','901234567']) assert.equal(validContact(value),true,value);
});
test('rejects missing digits and invalid contacts', () => {
 for (const value of ['','---------','() () () ()','12345','person@','a b@example.com','+998xx901234567']) assert.equal(validContact(value),false,value);
});
test('validates 24-hour schedule times', () => {
 for (const value of ['00:00','08:30','23:59']) assert.equal(validTime(value),true,value);
 for (const value of ['','24:00','12:60','8:30','08:3','noon']) assert.equal(validTime(value),false,value);
});
test('profile accepts decimal weight with either separator', () => {
 assert.equal(validProfileMetrics('25','75.5','180'),true);
 assert.equal(validProfileMetrics('25','75,5','180'),true);
});
test('profile rejects blanks, invalid numbers and fractional age', () => {
 for (const values of [['','75','180'],['25','0','180'],['25','-5','180'],['121','75','180'],['25.5','75','180'],['25','Infinity','180'],['25','1e2','180']]) assert.equal(validProfileMetrics(...values),false,values.join('/'));
});
