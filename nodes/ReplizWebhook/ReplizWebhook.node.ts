import { IExecuteFunctions, INodeExecutionData, INodeType, INodeTypeDescription } from 'n8n-workflow';
import { replizApiRequest, replizApiRequestAllItems } from '../GenericFunctions';

export class ReplizWebhook implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Repliz Webhook',
		name: 'replizWebhook',
		icon: 'file:repliz.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Manage the URLs that receive Repliz webhook events, and the events sent to them (Standard+). To start a workflow from an event, use the n8n Webhook node',
		defaults: { name: 'Repliz Webhook' },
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
					{ name: 'Get All Events', value: 'getAll', description: 'Retrieve the events sent in the last 7 days, newest first', action: 'Get all webhook events' },
					{ name: 'Get Event', value: 'get', description: 'Retrieve a single event and its delivery status', action: 'Get a webhook event' },
					{ name: 'Retry Event', value: 'retry', description: 'Send an event again to the same URL, with the token saved for that URL now', action: 'Retry a webhook event' },
					{ name: 'Get URLs', value: 'getEndpoint', description: 'Retrieve the URLs that receive the events, with the token of each URL', action: 'Get the webhook URL list' },
					{ name: 'Update URLs', value: 'update', description: 'Set every URL that receives the events, replacing the current list', action: 'Update the webhook URL list' },
				],
				default: 'getAll',
			},
			// Get All Events
			{ displayName: 'Return All', name: 'returnAll', type: 'boolean', displayOptions: { show: { operation: ['getAll'] } }, default: false, description: 'Whether to return all results or only up to a limit' },
			{ displayName: 'Limit', name: 'limit', type: 'number', displayOptions: { show: { operation: ['getAll'], returnAll: [false] } }, typeOptions: { minValue: 1, maxValue: 100 }, default: 20, description: 'Max number of results to return' },
			{
				displayName: 'Filters',
				name: 'filters',
				type: 'collection',
				placeholder: 'Add Filter',
				default: {},
				displayOptions: { show: { operation: ['getAll'] } },
				options: [
					{ displayName: 'URL', name: 'url', type: 'string', default: '', placeholder: 'https://example.com/repliz', description: 'Only events sent to this URL, exactly as in Get URLs' },
				],
			},
			// Get Event / Retry Event
			{ displayName: 'Webhook ID', name: 'webhookId', type: 'string', required: true, displayOptions: { show: { operation: ['get', 'retry'] } }, default: '', description: 'The unique identifier of the event, the _id from Get All Events' },
			// Update URLs
			{
				displayName: 'URLs',
				name: 'webhooks',
				type: 'fixedCollection',
				typeOptions: { multipleValues: true },
				placeholder: 'Add URL',
				default: {},
				displayOptions: { show: { operation: ['update'] } },
				description: 'Every URL that receives the events, up to 10. The list replaces the current one: a URL you leave out is removed, and an empty list turns webhooks off. Repliz sends a test event to each URL first and saves nothing if one of them fails, so the n8n workflow behind a URL must be active.',
				options: [
					{
						displayName: 'URL',
						name: 'items',
						values: [
							{ displayName: 'URL', name: 'url', type: 'string', default: '', placeholder: 'https://example.com/repliz', description: 'URL that accepts a POST with a JSON body, for example the production URL of an n8n Webhook node' },
							{ displayName: 'Token', name: 'token', type: 'string', typeOptions: { password: true }, default: '', description: 'Secret of your choice, sent in the x-token header of every event to this URL. Leave empty for no token.' },
						],
					},
				],
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const operation = this.getNodeParameter('operation', i) as string;
				let responseData: any;

				if (operation === 'getAll') {
					const returnAll = this.getNodeParameter('returnAll', i) as boolean;
					const filters = this.getNodeParameter('filters', i) as any;
					const qs: any = {};
					if (filters.url) qs.url = filters.url;

					if (returnAll) {
						responseData = await replizApiRequestAllItems.call(this, 'GET', '/public/webhook', {}, qs);
					} else {
						const limit = this.getNodeParameter('limit', i) as number;
						const res = await replizApiRequest.call(this, 'GET', '/public/webhook', {}, { ...qs, page: 1, limit });
						responseData = res;
					}
				} else if (operation === 'get') {
					const webhookId = this.getNodeParameter('webhookId', i) as string;
					responseData = await replizApiRequest.call(this, 'GET', `/public/webhook/${webhookId}`);
				} else if (operation === 'retry') {
					const webhookId = this.getNodeParameter('webhookId', i) as string;
					responseData = await replizApiRequest.call(this, 'POST', `/public/webhook/${webhookId}/retry`);
				} else if (operation === 'getEndpoint') {
					responseData = await replizApiRequest.call(this, 'GET', '/public/webhook/endpoint');
				} else if (operation === 'update') {
					const webhooks = this.getNodeParameter('webhooks', i) as any;
					responseData = await replizApiRequest.call(this, 'PUT', '/public/webhook', {
						webhooks: (webhooks.items || []).map((item: any) => ({ url: item.url, token: item.token || '' })),
					});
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
