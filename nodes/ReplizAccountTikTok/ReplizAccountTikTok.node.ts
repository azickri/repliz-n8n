import { IExecuteFunctions, INodeExecutionData, INodeType, INodeTypeDescription } from 'n8n-workflow';
import { replizApiRequest } from '../GenericFunctions';

export class ReplizAccountTikTok implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Repliz Account TikTok',
		name: 'replizAccountTikTok',
		icon: 'file:repliz.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Connect and manage TikTok accounts in Repliz (Gold+)',
		defaults: { name: 'Repliz Account TikTok' },
		inputs: ['main'],
		outputs: ['main'],
		credentials: [{ name: 'replizApi', required: true }],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Authorize', value: 'authorize', description: 'Get TikTok OAuth authorization URL', action: 'Authorize TikTok' },
					{ name: 'Connect', value: 'connect', description: 'Connect TikTok account using auth code', action: 'Connect TikTok' },
					{ name: 'Reconnect', value: 'reconnect', description: 'Re-authenticate an existing TikTok account', action: 'Reconnect TikTok' },
					{ name: 'Authorize TikTok Open', value: 'authorizeOpen', description: 'Get the OAuth authorization URL of TikTok Open, a second way to connect TikTok, for posting only', action: 'Authorize TikTok Open' },
					{ name: 'Create TikTok Open Session', value: 'createSessionOpen', description: 'Create a new TikTok Open session to log in with a QR code from the TikTok app', action: 'Create TikTok Open session' },
					{ name: 'Get TikTok Open Session', value: 'getSessionOpen', description: 'Get session status and the QR code (loop until isConnected is true, which returns the code for Connect TikTok Open)', action: 'Get TikTok Open session' },
					{ name: 'Connect TikTok Open', value: 'connectOpen', description: 'Connect a TikTok Open account using the auth code, from the redirect or from Get TikTok Open Session', action: 'Connect TikTok Open' },
					{ name: 'Reconnect TikTok Open', value: 'reconnectOpen', description: 'Re-authenticate an existing TikTok Open account', action: 'Reconnect TikTok Open' },
				],
				default: 'authorize',
			},
			{ displayName: 'Redirect URL', name: 'redirect', type: 'string', required: true, displayOptions: { show: { operation: ['authorize', 'authorizeOpen'] } }, default: '', description: 'The URL to redirect to after OAuth authorization' },
			{ displayName: 'Authorization Code', name: 'code', type: 'string', required: true, displayOptions: { show: { operation: ['connect'] } }, default: '', description: 'The authorization code from TikTok OAuth callback' },
			{ displayName: 'Account ID', name: 'accountId', type: 'string', required: true, displayOptions: { show: { operation: ['reconnect'] } }, default: '', description: 'The existing Repliz account ID to reconnect' },
			{ displayName: 'Authorization Code', name: 'code', type: 'string', required: true, displayOptions: { show: { operation: ['reconnect'] } }, default: '', description: 'New authorization code from TikTok OAuth' },
			{ displayName: 'Session Token', name: 'token', type: 'string', typeOptions: { password: true }, required: true, displayOptions: { show: { operation: ['getSessionOpen'] } }, default: '', description: 'The TikTok Open session token returned by Create TikTok Open Session. The QR code expires after about 3 minutes: when status is expired or utilised, create a new session.' },
			{ displayName: 'Account ID', name: 'accountId', type: 'string', required: true, displayOptions: { show: { operation: ['reconnectOpen'] } }, default: '', description: 'The existing Repliz account ID to reconnect. The login must be with the same TikTok account.' },
			{ displayName: 'Authorization Code', name: 'code', type: 'string', required: true, displayOptions: { show: { operation: ['connectOpen', 'reconnectOpen'] } }, default: '', description: 'The authorization code from the TikTok OAuth callback, or the code returned once by Get TikTok Open Session when isConnected is true' },
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const operation = this.getNodeParameter('operation', i) as string;
				let responseData: any;

				if (operation === 'authorize') {
					const redirect = this.getNodeParameter('redirect', i) as string;
					responseData = await replizApiRequest.call(this, 'GET', '/public/account/tiktok/authorize', {}, { redirect });
				} else if (operation === 'connect') {
					const code = this.getNodeParameter('code', i) as string;
					responseData = await replizApiRequest.call(this, 'POST', '/public/account/tiktok/connect', { code });
				} else if (operation === 'reconnect') {
					const accountId = this.getNodeParameter('accountId', i) as string;
					const code = this.getNodeParameter('code', i) as string;
					responseData = await replizApiRequest.call(this, 'POST', `/public/account/tiktok/connect/${accountId}`, { code });
				} else if (operation === 'authorizeOpen') {
					const redirect = this.getNodeParameter('redirect', i) as string;
					responseData = await replizApiRequest.call(this, 'GET', '/public/account/tiktok/open/authorize', {}, { redirect });
				} else if (operation === 'createSessionOpen') {
					responseData = await replizApiRequest.call(this, 'POST', '/public/account/tiktok/open/session');
				} else if (operation === 'getSessionOpen') {
					const token = this.getNodeParameter('token', i) as string;
					responseData = await replizApiRequest.call(this, 'GET', '/public/account/tiktok/open/session', {}, { token });
				} else if (operation === 'connectOpen') {
					const code = this.getNodeParameter('code', i) as string;
					responseData = await replizApiRequest.call(this, 'POST', '/public/account/tiktok/open/connect', { code });
				} else if (operation === 'reconnectOpen') {
					const accountId = this.getNodeParameter('accountId', i) as string;
					const code = this.getNodeParameter('code', i) as string;
					responseData = await replizApiRequest.call(this, 'POST', `/public/account/tiktok/open/connect/${accountId}`, { code });
				}

				returnData.push(...this.helpers.returnJsonArray(responseData));
			} catch (error) {
				if (this.continueOnFail()) { returnData.push({ json: { error: (error as Error).message } }); continue; }
				throw error;
			}
		}
		return [returnData];
	}
}
