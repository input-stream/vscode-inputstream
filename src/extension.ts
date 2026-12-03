// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';
import { AuthGrpcClient } from './authClient';
import { AuthController } from './authController';
import { ConfigName, createInputStreamConfiguration } from './configurations';
import { Context } from './context';
import { ClientContext, loadProtoPackage } from './grpc';
import { ProtoGrpcType as AuthProtoType } from './proto/auth';
import { ProtoGrpcType as ByteStreamProtoType } from './proto/bytestream';
import { ProtoGrpcType as InputStreamProtoType } from './proto/inputstream';
import { createAuthServiceClient, createBytestreamClient, createImagesClient, createInputsClient } from './clients';
import { User } from './proto/build/stack/auth/v1beta1/User';
import { UriHandler } from './uriHandler';
import { ByteStreamGrpcClient } from './byteStreamClient';
import { InputsGrpcClient } from './inputsClient';
import { ImagesGrpcClient } from './imagesClient';
import { StreamFsController } from './streamfs/streamFsController';
import { ProfileExplorer } from './profileExplorer';
import { InputsExplorer } from './inputsExplorer';
import { API } from './api';
import { ImageSearch } from './imagesearch/imagesearch';

const api = new API();

export function activate(extensionCtx: vscode.ExtensionContext) {

	const config = vscode.workspace.getConfiguration(ConfigName);

	const ctx: Context = {
		add<T extends vscode.Disposable>(d: T): T {
			extensionCtx.subscriptions.push(d);
			return d;
		},
		extensionUri: extensionCtx.extensionUri,
	};

	const cfg = createInputStreamConfiguration((rel: string) => extensionCtx.asAbsolutePath(rel), config);

	const authProtos = loadProtoPackage<AuthProtoType>(cfg.auth.protofile);
	const byteStreamProtos = loadProtoPackage<ByteStreamProtoType>(cfg.bytestream.protofile);
	const inputStreamProtos = loadProtoPackage<InputStreamProtoType>(cfg.inputstream.protofile);
	const authServiceClient = createAuthServiceClient(authProtos, cfg.auth.address);

	const authGrpcClient = ctx.add(
		new AuthGrpcClient(vscode.env, authServiceClient));

	const authController = new AuthController(
		ctx,
		vscode.commands,
		vscode.window,
		extensionCtx.globalState,
		authGrpcClient,
	);

	const clientCtx: ClientContext = {
		accessToken: () => authController.getAccessToken(),
		refreshAccessToken: () => authController.refreshAccessToken(),
	};

	const byteStreamClient = createBytestreamClient(byteStreamProtos, cfg.bytestream.address, clientCtx);
	const inputsClient = createInputsClient(inputStreamProtos, cfg.inputstream.address, clientCtx);
	const imagesClient = createImagesClient(inputStreamProtos, cfg.inputstream.address, clientCtx);

	const bytestreamGrpcClient = ctx.add(new ByteStreamGrpcClient(byteStreamClient, clientCtx));
	const inputsGrpcClient = ctx.add(new InputsGrpcClient(inputsClient));
	const imagesGrpcClient = ctx.add(new ImagesGrpcClient(imagesClient));

	new ImageSearch(ctx, vscode.commands, vscode.window, imagesGrpcClient);
	new UriHandler(ctx, vscode.window, vscode.commands);

	const profileExplorer = new ProfileExplorer(ctx, vscode.window, vscode.commands);
	const inputsExplorer = new InputsExplorer(ctx, vscode.window, vscode.commands, inputsGrpcClient);
	const filesystem = new StreamFsController(
		ctx,
		vscode.commands,
		vscode.workspace,
		vscode.window,
		inputsGrpcClient,
		bytestreamGrpcClient,
	);

	ctx.add(authController.onDidAuthUserChange.event((user: User | undefined) => {
		if (user) {
			console.log('user exists!', user);
			profileExplorer.handleUserLogin(user);
			inputsExplorer.handleUserLogin(user);
			filesystem.handleUserLogin(user);
		} else {
			console.log('user not exists!', user);
			profileExplorer.handleUserLogout();
			inputsExplorer.handleUserLogout();
			filesystem.handleUserLogout();
		}
	}));

	authController.restoreLogin().then((isLoggedIn: boolean) => {
		if (isLoggedIn) {
			vscode.window.showInformationMessage(`user login restored.`);
		} else {
			vscode.window.showInformationMessage(`user login not restored.  Choose 'login' to restore.`);
		}
	}).catch(err => {
		vscode.window.showErrorMessage(`failed to login: ${err.message}`);
	});

	return api;
}

export function deactivate() { }
