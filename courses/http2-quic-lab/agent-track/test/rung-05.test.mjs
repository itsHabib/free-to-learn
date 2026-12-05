import assert from 'node:assert/strict';
import { checkRung } from './check.mjs';

// These are entries in an offline audit log. Responses are already accounted for in arrival totals.
const event = (kind, path, values = {}) => ({ connection: 'download', kind, path, ...values });
const arrive = (path, number, bytes) => event('arrive', path, { number, bytes });
const challenge = (path, tag, bytes) => event('challenge', path, { tag, bytes });
const response = (path, tag) => event('response', path, { tag });
const spend = (path, bytes) => event('spend', path, { bytes });
const review = (model, records) => model.reviewHandover('download', 'wifi', records);

await checkRung('05', {
  'the badge identifies the download before the new path earns trust': model => {
    const log = review(model, [arrive('wifi', 4, 90), arrive('cell', 5, 100),
      challenge('cell', 'blue', 80), response('cell', 'red'), response('cell', 'blue')]);
    assert.equal(log[1].active, 'wifi', 'unverified path displayed as active');
    assert.deepEqual(log.map(e => e.active), ['wifi','wifi','wifi','wifi','cell']);
    assert.deepEqual(log.map(e => e.accepted), [true,true,true,false,true]);
  },
  'unvalidated paths each have their own cumulative byte allowance': model => {
    const log = review(model, [arrive('cell', 8, 40), challenge('cell','a',20),
      spend('cell',100), spend('cell',1), spend('guest',1), arrive('cell',9,1),
      spend('cell',3), response('guest','a'), response('cell','a'), spend('cell',900)]);
    assert.equal(log[3].accepted, false, 'cumulative allowance spent twice');
    assert.deepEqual(log.map(e => e.accepted), [true,true,true,false,false,true,true,false,true,true]);
    assert.equal(log[3].sent,120);
    assert.equal(log[6].sent,123);
  },
  'an older arrival cannot undo a handover': model => {
    const log = review(model, [arrive('wifi', 6, 60), arrive('cell', 9, 50),
      challenge('cell','a',50), response('cell','a'), arrive('wifi',7,40),
      challenge('wifi','b',20), response('wifi','b'), { ...arrive('guest',25,30), connection:'other' }]);
    assert.equal(log.at(-1).active, 'cell');
    assert.equal(log[6].accepted,false);
    assert.equal(log[7].received,0);
  }
}, {
  'the badge identifies the download before the new path earns trust': 'unverified path displayed as active',
  'unvalidated paths each have their own cumulative byte allowance': 'cumulative allowance spent twice'
});
