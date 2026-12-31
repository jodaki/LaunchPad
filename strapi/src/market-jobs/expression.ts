const names = new Set(['sumPrice', 'count', 'minPrice', 'maxPrice', 'avgPrice', 'avagPrice']);

export function evaluate(expression: string, values: Record<string, number>): number {
  const tokens: string[] = [];
  const pattern = /\s*(?:(\d+(?:\.\d+)?|\.\d+)|([a-zA-Z_][a-zA-Z_0-9]*)|([()+\-*/]))/y;
  let offset = 0;
  while (offset < expression.length && expression.slice(offset).trim()) {
    pattern.lastIndex = offset;
    const match = pattern.exec(expression);
    if (!match || tokens.length >= 200) throw new Error('Invalid expression');
    tokens.push(match[1] ?? match[2] ?? match[3]);
    offset = pattern.lastIndex;
  }
  let index = 0;
  function primary(): number {
    const token = tokens[index++];
    if (token === '(') {
      const result = sum();
      if (tokens[index++] !== ')') throw new Error('Missing closing parenthesis');
      return result;
    }
    if (token === '-') return -primary();
    if (token === '+') return primary();
    if (token === undefined) throw new Error('Missing value');
    if (/^(?:\d|\.)/.test(token)) return Number(token);
    if (!names.has(token) || !(token in values)) throw new Error('Unknown variable: ' + token);
    return values[token];
  }
  function product(): number {
    let result = primary();
    while (tokens[index] === '*' || tokens[index] === '/') {
      const op = tokens[index++];
      const right = primary();
      if (op === '/' && right === 0) throw new Error('Division by zero');
      result = op === '*' ? result * right : result / right;
    }
    return result;
  }
  function sum(): number {
    let result = product();
    while (tokens[index] === '+' || tokens[index] === '-') {
      const op = tokens[index++];
      const right = product();
      result = op === '+' ? result + right : result - right;
    }
    return result;
  }
  const result = sum();
  if (index !== tokens.length || !Number.isFinite(result)) throw new Error('Invalid expression');
  return result;
}
