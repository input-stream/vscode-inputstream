/**
 * Exposes the Visual Studio Code extension API to the Jest testing environment.
 *
 * Tests would otherwise not have access because they are sandboxed.
 *
 * @see https://github.com/Unibeautify/vscode/blob/61897cd6cd0567db2c8688c3c0b835f9b5c5b446/test/jest-vscode-environment.ts
 */

import * as vscode from 'vscode';
import type { EnvironmentContext } from '@jest/environment';
import type { JestEnvironmentConfig } from '@jest/environment';
import { TestEnvironment, } from 'jest-environment-node';

class VsCodeEnvironment extends TestEnvironment {
    constructor(config: JestEnvironmentConfig, _context: EnvironmentContext) {
        super(config, _context);
    }

    public async setup() {
        await super.setup();
        this.global.vscode = vscode;
    }

    public teardown() {
        this.global.vscode = {};
        return super.teardown();
    }

}

module.exports = VsCodeEnvironment;