// The lesson accepts arithmetic only. No program or remote text runs as JavaScript.
// Tiny grammar: decimal, named measurement, parentheses, unary sign, + - * /.
export function expressionText(source) {
  if (typeof source !== 'string' || source.length > 160) throw Error('Use at most 160 characters.');
  return source
    .trim()
    .replace(/;$/, '')
    .trim()
    .replaceAll('−', '-')
    .replaceAll('×', '*')
    .replaceAll('÷', '/');
}
export function calculate(source, values) {
  source = expressionText(source);
  if (source.includes('**') || source.includes('^'))
    throw Error('To square a value here, multiply it by itself. For example, x * x.');
  const parts = source.match(/(?:\d*\.\d+|\d+\.?\d*)|[a-zA-Z_]\w*|[^\s]/g) ?? [];
  let i = 0;
  function number() {
    const token = parts[i++];
    if (token === '(') {
      const result = sum();
      if (parts[i++] !== ')') throw Error('Close the parentheses with ).');
      return result;
    }
    if (token === '-' || token === '+') return (token === '-' ? -1 : 1) * number();
    if (Object.hasOwn(values, token)) return values[token];
    if (/^0\d/.test(token)) throw Error('Write ordinary decimal numbers without leading zeros.');
    if (/^[\d.]/.test(token) && Number.isFinite(Number(token))) return Number(token);
    if (!token) throw Error('Add a number or one of the measurements.');
    throw Error('Unknown term “' + token + '”. Use ' + Object.keys(values).join(', ') + ' or numbers.');
  }
  function product() {
    let a = number();
    while (parts[i] === '*' || parts[i] === '/') {
      const op = parts[i++];
      const b = number();
      if (op === '/' && b === 0)
        throw Error('The divisor is zero. Check which value belongs underneath.');
      a = op === '*' ? a * b : a / b;
    }
    return a;
  }
  function sum() {
    let a = product();
    while (parts[i] === '+' || parts[i] === '-') a += parts[i++] === '+' ? product() : -product();
    return a;
  }
  if (/\+\+|--|\/\/|\/\*/.test(source))
    throw Error('Separate each sign with a space. Use a single arithmetic operator.');
  const result = sum();
  if (i < parts.length) throw Error('Check the operator near “' + parts[i] + '”.');
  if (!Number.isFinite(result)) throw Error('Use smaller values.');
  return result;
}
