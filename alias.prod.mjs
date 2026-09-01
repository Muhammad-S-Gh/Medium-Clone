import generateAliasesResolver from 'esm-module-alias';

const aliases = {
    '@app': './dist',
};

export const resolve = generateAliasesResolver(aliases);
