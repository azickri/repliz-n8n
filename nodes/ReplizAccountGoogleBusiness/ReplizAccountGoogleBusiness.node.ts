import { IExecuteFunctions, INodeExecutionData, INodeType, INodeTypeDescription } from 'n8n-workflow';
import { replizApiRequest } from '../GenericFunctions';

export class ReplizAccountGoogleBusiness implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Repliz Account Business Profile',
		name: 'replizAccountGoogleBusiness',
		icon: 'file:repliz.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Connect Business Profile locations to Repliz (Gold+)',
		defaults: { name: 'Repliz Account Business Profile' },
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
					{ name: 'Authorize', value: 'authorize', description: 'Get the Google sign-in URL for a Business Profile', action: 'Authorize Business Profile' },
					{ name: 'Get Locations', value: 'getLocation', description: 'Retrieve the verified locations the Google login manages', action: 'Get Business Profile locations' },
					{ name: 'Exchange Token', value: 'exchange', description: 'Exchange auth code for a Business Profile access token', action: 'Exchange Business Profile token' },
					{ name: 'Connect', value: 'connect', description: 'Connect a Business Profile location to your workspace', action: 'Connect Business Profile location' },
					{ name: 'Reconnect', value: 'reconnect', description: 'Re-authenticate an existing Business Profile account', action: 'Reconnect Business Profile account' },
				],
				default: 'authorize',
			},
			{ displayName: 'Redirect URL', name: 'redirect', type: 'string', required: true, displayOptions: { show: { operation: ['authorize'] } }, default: '', description: 'The URL to redirect to after Google sign-in. It must start with https:// or http://, or be an app scheme such as com.example.app:/callback. The code added to it works once, within 1 hour.' },
			{ displayName: 'Access Token', name: 'token', type: 'string', typeOptions: { password: true }, required: true, displayOptions: { show: { operation: ['getLocation'] } }, default: '', description: 'Access token from Exchange Token, to list the locations' },
			{ displayName: 'Authorization Code', name: 'code', type: 'string', required: true, displayOptions: { show: { operation: ['exchange'] } }, default: '', description: 'The authorization code from the Google redirect' },
			{ displayName: 'Access Token', name: 'token', type: 'string', typeOptions: { password: true }, required: true, displayOptions: { show: { operation: ['connect'] } }, default: '', description: 'Access token from Exchange Token' },
			{ displayName: 'Location ID', name: 'locationId', type: 'string', required: true, displayOptions: { show: { operation: ['connect'] } }, default: '', description: 'The ID of the location from Get Locations' },
			{ displayName: 'Business Profile Account ID', name: 'businessAccountId', type: 'string', required: true, displayOptions: { show: { operation: ['connect'] } }, default: '', description: 'The accountId of that location in Get Locations, the Business Profile account that holds it' },
			{ displayName: 'Account ID', name: 'accountId', type: 'string', required: true, displayOptions: { show: { operation: ['reconnect'] } }, default: '', description: 'The existing Repliz account ID to reconnect' },
			{ displayName: 'Access Token', name: 'token', type: 'string', typeOptions: { password: true }, required: true, displayOptions: { show: { operation: ['reconnect'] } }, default: '', description: 'New access token from Exchange Token' },
			{ displayName: 'Location ID', name: 'locationId', type: 'string', required: true, displayOptions: { show: { operation: ['reconnect'] } }, default: '', description: 'The ID of the location, the same one the account was connected with' },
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
					responseData = await replizApiRequest.call(this, 'GET', '/public/account/google-business/authorize', {}, { redirect });
				} else if (operation === 'getLocation') {
					const token = this.getNodeParameter('token', i) as string;
					responseData = await replizApiRequest.call(this, 'GET', '/public/account/google-business/location', {}, { token });
				} else if (operation === 'exchange') {
					const code = this.getNodeParameter('code', i) as string;
					responseData = await replizApiRequest.call(this, 'POST', '/public/account/google-business/exchange', { code });
				} else if (operation === 'connect') {
					const token = this.getNodeParameter('token', i) as string;
					const locationId = this.getNodeParameter('locationId', i) as string;
					const accountId = this.getNodeParameter('businessAccountId', i) as string;
					responseData = await replizApiRequest.call(this, 'POST', '/public/account/google-business/connect', { token, locationId, accountId });
				} else if (operation === 'reconnect') {
					const accountId = this.getNodeParameter('accountId', i) as string;
					const token = this.getNodeParameter('token', i) as string;
					const locationId = this.getNodeParameter('locationId', i) as string;
					responseData = await replizApiRequest.call(this, 'POST', `/public/account/google-business/connect/${accountId}`, { token, locationId });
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
