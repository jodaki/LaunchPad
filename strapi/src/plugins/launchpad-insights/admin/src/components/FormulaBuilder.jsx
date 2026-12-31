import React, { useState } from 'react';
import { Box, Flex, Button, Typography, TextInput } from '@strapi/design-system';
import { evaluateExpression, variables } from '../../../expression.mjs';

const initialValues = {
  sumPrice: 1200000, count: 4, minPrice: 200000,
  maxPrice: 400000, avgPrice: 300000, avagPrice: 300000,
};

export default function FormulaBuilder({ value = '', onChange, name, attribute, disabled, error }) {
  const [values, setValues] = useState(initialValues);
  const [showValues, setShowValues] = useState(false);
  const expression = typeof value === 'string' ? value : '';
  const update = (next) => onChange({ target: { name, type: attribute.type, value: next } });
  const append = (token) => update((expression.trim() + ' ' + token).trim());
  let result;
  let problem;
  try {
    result = evaluateExpression(expression, values);
  } catch (err) {
    problem = err.message;
  }

  return (
    <Box background="neutral0" borderColor="neutral200" hasRadius padding={4}>
      <Flex direction="column" alignItems="stretch" gap={4}>
        <Box>
          <Typography variant="delta" textColor="neutral800">Formula builder</Typography>
          <Typography variant="pi" textColor="neutral600">Select variables and operators to build an expression.</Typography>
        </Box>
        <Box>
          <Typography variant="sigma" textColor="neutral600">Variables</Typography>
          <Box paddingTop={2}>
            <Flex wrap="wrap" gap={2}>
              {variables.map((variable) => (
                <Button type="button" key={variable} disabled={disabled} variant="secondary" size="S"
                  onClick={() => append(variable)}>{variable}</Button>
              ))}
            </Flex>
          </Box>
        </Box>
        <Box>
          <Typography variant="sigma" textColor="neutral600">Operators</Typography>
          <Box paddingTop={2}>
            <Flex wrap="wrap" gap={2}>
              {['+', '-', '*', '/', '(', ')'].map((op) => (
                <Button type="button" key={op} disabled={disabled} variant="tertiary" size="S"
                  onClick={() => append(op)}>{op}</Button>
              ))}
            </Flex>
          </Box>
        </Box>
        <TextInput label="Expression" name={name} value={expression} disabled={disabled} error={error}
          onChange={(event) => update(event.target.value)} />
        <Flex wrap="wrap" gap={2}>
          <Button type="button" disabled={disabled} variant="tertiary" size="S"
            onClick={() => update(expression.trim().replace(/\S+$/, '').trim())}>Undo token</Button>
          <Button type="button" disabled={disabled} variant="tertiary" size="S"
            onClick={() => update('')}>Clear</Button>
        </Flex>
        <Box background="neutral100" hasRadius padding={3}>
          <Flex direction="column" alignItems="stretch" gap={3}>
            <Flex justifyContent="space-between" gap={2}>
              <Typography variant="sigma" textColor="neutral700">Preview</Typography>
              <Button type="button" variant="tertiary" size="S" onClick={() => setShowValues(!showValues)}>
                {showValues ? 'Hide test values' : 'Edit test values'}
              </Button>
            </Flex>
            <Typography variant="omega" textColor={expression && problem ? 'danger600' : 'neutral800'} aria-live="polite">
              {expression.trim() ? (problem ? problem : result.toLocaleString('en-US')) : 'No expression yet'}
            </Typography>
            {showValues && (
              <Flex wrap="wrap" gap={3} alignItems="end">
                {variables.map((variable) => (
                  <Box key={variable}>
                    <TextInput label={variable} type="number" value={values[variable]}
                      onChange={(event) => setValues({ ...values, [variable]: Number(event.target.value) })} />
                  </Box>
                ))}
              </Flex>
            )}
          </Flex>
        </Box>
      </Flex>
    </Box>
  );
}
