export const variables = ['sumPrice', 'count', 'minPrice', 'maxPrice', 'avgPrice', 'avagPrice'];

// Parse arithmetic without executing user-provided code.
export function evaluateExpression(expression, values) {
  const tokens = [];
  const pattern = /\s*(?:(\d+(?:\.\d+)?|\.\d+)|([a-zA-Z_][a-zA-Z_0-9]*)|([()+\-*/]))/y;
  let offset = 0;
  while (offset < expression.length) {
    if (!expression.slice(offset).trim()) break;
    pattern.lastIndex = offset;
    const match = pattern.exec(expression);
    if (!match) throw new Error('Invalid character in expression');
    tokens.push(match[1] ?? match[2] ?? match[3]);
    offset = pattern.lastIndex;
    if (tokens.length > 200) throw new Error('Expression is too long');
  }
  let index = 0;
  function primary() {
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
    if (!variables.includes(token) || !Object.hasOwn(values, token)) throw new Error('Unknown variable: ' + token);
    return Number(values[token]);
  }
  function product() {
    let result = primary();
    while (tokens[index] === '*' || tokens[index] === '/') {
      const op = tokens[index++];
      const right = primary();
      if (op === '/' && right === 0) throw new Error('Division by zero');
      result = op === '*' ? result * right : result / right;
    }
    return result;
  }
  function sum() {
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
