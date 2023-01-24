"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.run = void 0;
/**
 * Wires in Jest as the test runner in place of the default Mocha.
 */
// import { ResultsObject, runCLI } from 'jest';
const jest_1 = require("jest");
const path = require("path");
const sourceMapSupport = require("source-map-support");
const rootDir = path.resolve(__dirname, '../../');
const fromRoot = (...subPaths) => path.resolve(rootDir, ...subPaths);
const srcRoot = fromRoot('src');
const jestConfig = {
    rootDir: rootDir,
    roots: ['<rootDir>/src'],
    verbose: true,
    colors: true,
    transform: JSON.stringify({ '^.+\\.ts$': 'ts-jest' }),
    runInBand: true,
    testRegex: '\\.(test|spec)\\.ts$',
    testEnvironment: fromRoot('out/test/jest-vscode-environment.js'),
    setupTestFrameworkScriptFile: fromRoot('out/test/jest-vscode-framework-setup.js'),
    moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
    globals: JSON.stringify({
        'ts-jest': {
            skipBabel: true,
            tsConfigFile: fromRoot('tsconfig.json')
        }
    })
};
function run(_testRoot, callback) {
    return __awaiter(this, void 0, void 0, function* () {
        // Enable source map support. This is done in the original Mocha test runner,
        // so do it here. It is not clear if this is having any effect.
        sourceMapSupport.install();
        // Forward logging from Jest to the Debug Console.
        forwardStdoutStderrStreams();
        try {
            const { globalConfig, results } = yield jest_1.runCLI(jestConfig, [rootDir]);
            const failures = collectTestFailureMessages(results);
            if (failures.length > 0) {
                callback(null, failures);
                return;
            }
            callback(null);
        }
        catch (e) {
            callback(e);
        }
    });
}
exports.run = run;
/**
 * Collect failure messages from Jest test results.
 *
 * @param results Jest test results.
 */
function collectTestFailureMessages(results) {
    const failures = results.testResults.reduce((acc, testResult) => {
        if (testResult.failureMessage) {
            acc.push(testResult.failureMessage);
        }
        return acc;
    }, []);
    return failures;
}
/**
 * Forward writes to process.stdout and process.stderr to console.log.
 *
 * For some reason this seems to be required for the Jest output to be streamed
 * to the Debug Console.
 */
function forwardStdoutStderrStreams() {
    const logger = (line) => {
        console.log(line); // tslint:disable-line:no-console
        return true;
    };
    process.stdout.write = logger;
    process.stderr.write = logger;
}
//# sourceMappingURL=jest-test-runner.js.map