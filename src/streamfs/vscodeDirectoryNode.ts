import * as vscode from 'vscode';

import { childUri } from '../uris';
import { NodeContext } from './node';
import { StaticDirectoryNode } from './staticDirectoryNode';
import { StaticFileNode } from './staticFileNode';


export class VscodeDirectoryNode extends StaticDirectoryNode {
    constructor(
        private ctx: NodeContext,
        uri: vscode.Uri,
    ) {
        super(uri);
        vscode.workspace.onDidChangeWorkspaceFolders(this.handleWorkspaceFoldersChangeEvent, this);

        this.addChild(StaticFileNode.fromJson(childUri(uri, "settings.json"), {
            "window.title": "Foo",
            "workbench.colorCustomizations": {
                "activityBar.background": "#151E82",
                "titleBar.activeBackground": "#1D29B6",
                "titleBar.activeForeground": "#F9FAFE"
            }
        }));
    }

    async handleWorkspaceFoldersChangeEvent(e: vscode.WorkspaceFoldersChangeEvent) {
    }
}
