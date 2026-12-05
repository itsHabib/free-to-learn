// Qualifying columns with their table name makes each filter's input unambiguous.
export const scan = (table, columns) => ({op: 'SeqScan', table, columns})
export const indexScan = (table, columns, column, value) =>
  ({op: 'IndexScan', table, columns, column, value})
export const filter = (input, predicate) => ({op: 'Filter', input, predicate})
export const join = (op, kind, left, right, leftKey, rightKey) =>
  ({op, kind, left, right, leftKey, rightKey})

export function fields(node) {
  if (node.columns) return node.columns.map(name => node.table + '.' + name)
  if (node.op === 'Filter') return fields(node.input)
  return [...fields(node.left), ...fields(node.right)]
}

export function database(tables, indexedColumns = []) {
  const indexes = new Map()
  for (const [table, column] of indexedColumns) {
    indexes.set(table + '.' + column, group(tables[table], column))
  }
  return {tables, indexes}
}

function group(rows, key) {
  const result = new Map()
  for (const row of rows) {
    const value = row[key]
    if (value == null) continue
    if (!result.has(value)) result.set(value, [])
    result.get(value).push(row)
  }
  return result
}

function matches(row, {column, op, value}) {
  if (op === 'isNull') return row[column] === null
  if (op === 'eq') return value != null && row[column] === value
  throw Error('Unknown predicate ' + op)
}

export function execute(node, db) {
  if (node.op === 'Filter') return execute(node.input, db).filter(row => matches(row, node.predicate))
  if (node.op === 'SeqScan' || node.op === 'IndexScan') {
    let rows = db.tables[node.table]
    if (node.op === 'IndexScan') {
      const index = db.indexes.get(node.table + '.' + node.column)
      if (!index) throw Error('Missing index on ' + node.table + '.' + node.column)
      rows = index.get(node.value) ?? []
    }
    return rows.map(row => Object.fromEntries(node.columns.map(name => [node.table + '.' + name, row[name]])))
  }
  if (!['HashJoin', 'NestedLoopJoin'].includes(node.op)) throw Error('Unknown operator ' + node.op)
  const right = execute(node.right, db)
  const buckets = node.op === 'HashJoin' ? group(right, node.rightKey) : null
  const missing = Object.fromEntries(fields(node.right).map(name => [name, null]))
  return execute(node.left, db).flatMap(row => {
    const key = row[node.leftKey]
    let hits = []
    if (key != null) hits = buckets ? buckets.get(key) ?? [] : right.filter(r => r[node.rightKey] === key)
    if (!hits.length && node.kind === 'left') return [{...row, ...missing}]
    return hits.map(match => ({...row, ...match}))
  })
}

// Rewrite the children first. The policy decides whether a right filter may cross this join.
export function rewrite(plan, rightJoinKind) {
  if (plan.columns) return plan
  if (plan.op !== 'Filter') {
    return {...plan, left: rewrite(plan.left, rightJoinKind), right: rewrite(plan.right, rightJoinKind)}
  }
  const input = rewrite(plan.input, rightJoinKind)
  const {predicate} = plan
  if (!input.left) return filter(input, predicate)
  if (fields(input.left).includes(predicate.column)) {
    return {...input, left: rewrite(filter(input.left, predicate), rightJoinKind)}
  }
  const kind = rightJoinKind(input, predicate)
  if (kind && fields(input.right).includes(predicate.column)) {
    return {...input, kind, right: rewrite(filter(input.right, predicate), rightJoinKind)}
  }
  return filter(input, predicate)
}
