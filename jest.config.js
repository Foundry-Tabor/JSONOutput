const { jestConfig } = require('@salesforce/sfdx-lwc-jest/config');

// The commerce/* and experience/* platform modules only exist in an org, so the
// tests load one stand-in module for each of them.
module.exports = {
    ...jestConfig,
    modulePathIgnorePatterns: ['<rootDir>/.localdevserver'],
    transformIgnorePatterns: [
        '/node_modules/(?!(.*@lwc/)|(.*@salesforce/sfdx-lwc-jest/src/lightning-stubs)/)'
    ],
    moduleNameMapper: {
        '^(commerce|experience)/.+$': '<rootDir>/jest/mocks/platformModule.js'
    }
};
