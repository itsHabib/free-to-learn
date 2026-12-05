// Run one report through all five decisions. All data is generated locally.
import {database, execute, filter, join, scan} from './src/operators.mjs'
import {joinMatches} from './src/statistics.mjs'
import {joinWork} from './src/join-work.mjs'

const target = process.env.OPTIMIZER_WORK || 'reference'
const [rules, keys, pairs, costs, planner] = await Promise.all(
  ['01','02','03','04','05'].map(n => import('./src/' + target + '/rung-' + n + '.mjs'))
)
const customers = Array.from({length: 400}, (_, id) =>
  ({id, country: id < 20 ? 'DE' : 'US', currency: id < 20 ? 'EUR' : 'USD'}))
const receipts = Array.from({length: 4000}, (_, i) => ({buyer: i < 2000 ? 0 : i % 399 + 1, status: i % 4}))
const statuses = Array.from({length: 4}, (_, id) => ({id}))
const db = database({customers, receipts, statuses})
const customer = scan('customers', ['id','country','currency'])
const receipt = scan('receipts', ['buyer','status'])
const status = scan('statuses', ['id'])
const joined = join('HashJoin','inner',customer,receipt,'customers.id','receipts.buyer')
const report = join('HashJoin','inner',joined,status,'receipts.status','statuses.id')
const where = input => filter(filter(input, {column:'customers.country',op:'eq',value:'DE'}),
  {column:'customers.currency',op:'eq',value:'EUR'})

const original = execute(where(report), db)
const optimized = execute(rules.pushdown(where(report)), db)
const buyers = execute(where(customer), db).map(row => row['customers.id'])
const histogram = keys.analyze(receipts.map(r => r.buyer))
const estimatedReceipts = joinMatches(histogram, buyers, keys.equal)
const paired = pairs.samplePairs(customers,'country','currency')
const estimatedBuyers = pairs.estimatePair(paired, 'DE','EUR')
const buyerInput = {name:'customers',rows:estimatedBuyers,rowBytes:24}
const receiptInput = {name:'receipts',rows:receipts.length,rowBytes:32}
const build = costs.planHash(buyerInput, receiptInput, 4096)
const inputs = [buyerInput, receiptInput, {name:'statuses',rows:statuses.length,rowBytes:16}]
const tables = inputs.map(input => {
  const scan = costs.scanCosts(input, input.rows, {clustered:true})
  const key = input.name === 'statuses' ? 'status' : 'buyer'
  return {...input, seqCost:scan.sequential, indexes:{[key]:scan.index}}
})
// Encode the estimated join size as an effective divisor for the search cost model.
const buyerDistinct = estimatedReceipts ? estimatedBuyers * receipts.length / estimatedReceipts : 400
const query = {tables, edges:[{left:'customers',right:'receipts',key:'buyer',distinct:Math.max(1,buyerDistinct)},
  {left:'receipts',right:'statuses',key:'status',distinct:statuses.length}],orderBy:'buyer'}
const {best, considered} = planner.optimize(query)

console.table([
  {decision:'Execute the filters', observation: original.length + ' original rows, ' + optimized.length + ' rewritten rows'},
  {decision:'Estimate matching receipts', observation: estimatedReceipts.toFixed(1) + ' estimated, ' + original.length + ' observed'},
  {decision:'Estimate eligible buyers', observation: estimatedBuyers + ' buyers, favors ' + joinWork(estimatedBuyers, receipts.length).method},
  {decision:'Reserve hash memory', observation: build.build + ' needs ' + build.buildBytes + ' of ' + build.budget + ' bytes'},
  {decision:'Return receipts in buyer order', observation: best.op + ', ' + Math.round(best.cost) + ' work units, ' + considered + ' candidates'}
])
