import { GraphQLScalarType, Kind } from 'graphql';

export const GraphQLDecimal = new GraphQLScalarType({
  name: 'Decimal',
  description:
    'Decimal number, transported as a string to avoid float precision loss',
  serialize(value) {
    return String(value);
  },
  parseValue(value) {
    return String(value);
  },
  parseLiteral(ast) {
    if (
      ast.kind === Kind.STRING ||
      ast.kind === Kind.INT ||
      ast.kind === Kind.FLOAT
    ) {
      return ast.value;
    }
    return null;
  },
});
