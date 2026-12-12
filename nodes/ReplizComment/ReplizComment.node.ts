import { IExecuteFunctions, INodeExecutionData, INodeType, INodeTypeDescription } from 'n8n-workflow';
import { replizApiRequest, replizApiRequestAllItems } from '../GenericFunctions';

export class ReplizComment implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Repliz Comment',
		name: 'replizComment',
		icon: 'file:repliz.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Manage and moderate comments collected in Repliz (Standard+)',
		defaults: { name: 'Repliz Comment' },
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
					{ name: 'Get All', value: 'getAll', description: 'Retrieve all stored comments', action: 'Get all comments' },
					{ name: 'Get', value: 'get', description: 'Retrieve detailed info of a specific comment', action: 'Get a comment' },
					{ name: 'Get Thread', value: 'getThread', description: 'Retrieve what a reply inside another comment answers: the parent comment and earlier replies, read live from the platform', action: 'Get a comment thread' },
					{ name: 'Delete', value: 'delete', description: 'Delete a comment from the platform. A Threads mention or a Google review can\'t be deleted (400).', action: 'Delete a comment' },
					{ name: 'Reply', value: 'reply', description: 'Send a reply to a stored comment on the original platform. A Google review has one reply, so a new reply replaces the one before.', action: 'Reply to comment' },
					{ name: 'Update Status', value: 'updateStatus', description: 'Update comment status (pending, resolved, ignored)', action: 'Update comment status' },
				],
				default: 'getAll',
			},
			// Get All
			{
				displayName: 'Return All',
				name: 'returnAll',
				type: 'boolean',
				displayOptions: { show: { operation: ['getAll'] } },
				default: false,
				description: 'Whether to return all results or only up to a limit',
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				displayOptions: { show: { operation: ['getAll'], returnAll: [false] } },
				typeOptions: { minValue: 1, maxValue: 100 },
				default: 20,
				description: 'Max number of results to return',
			},
			{
				displayName: 'Filters',
				name: 'filters',
				type: 'collection',
				placeholder: 'Add Filter',
				default: {},
				displayOptions: { show: { operation: ['getAll'] } },
				options: [
					{
						displayName: 'Status',
						name: 'status',
						type: 'options',
						options: [
							{ name: 'Pending', value: 'pending' },
							{ name: 'Resolved', value: 'resolved' },
							{ name: 'Ignored', value: 'ignored' },
						],
						default: '',
						description: 'Filter by comment status',
					},
					{
						displayName: 'Type',
						name: 'type',
						type: 'options',
						options: [
							{ name: 'Comment', value: 'comment', description: 'Comments on the posts of the account' },
							{ name: 'Mention', value: 'mention', description: 'Threads posts that mention the account' },
						],
						default: '',
						description: 'Filter by comments or Threads mentions. Both when not set.',
					},
					{
						displayName: 'Account IDs',
						name: 'accountIds',
						type: 'string',
						default: '',
						placeholder: 'id1,id2,id3',
						description: 'Comma-separated list of account IDs to filter by',
					},
					{
						displayName: 'Search',
						name: 'search',
						type: 'string',
						default: '',
						description: 'Search comments by content text',
					},
				],
			},
			// Get / Delete / Reply / Update Status
			{
				displayName: 'Comment ID',
				name: 'commentId',
				type: 'string',
				required: true,
				displayOptions: { show: { operation: ['get', 'getThread', 'delete', 'reply', 'updateStatus'] } },
				default: '',
				description: 'The unique identifier of the comment',
			},
			// Reply
			{
				displayName: 'Reply Text',
				name: 'text',
				type: 'string',
				required: true,
				typeOptions: { rows: 3 },
				displayOptions: { show: { operation: ['reply'] } },
				default: '',
				description: 'The text to send as a reply to the comment',
			},
			{
				displayName: 'Image URL',
				name: 'imageUrl',
				type: 'string',
				displayOptions: { show: { operation: ['reply'] } },
				default: '',
				description:
					'Optional: public URL of an image sent along with the reply text. Supported on Facebook, Threads, TikTok, LinkedIn and X (Twitter), ignored on other platforms.',
			},
			{
				displayName: 'Image MIME Type',
				name: 'imageMimeType',
				type: 'string',
				displayOptions: { show: { operation: ['reply'] } },
				default: '',
				placeholder: 'e.g. image/jpeg, image/png',
				description: 'The MIME type of the image. Required when Image URL is set.',
			},
			{
				displayName: 'Image Thumbnail URL',
				name: 'imageThumbnailUrl',
				type: 'string',
				displayOptions: { show: { operation: ['reply'] } },
				default: '',
				description: 'Optional: smaller preview of the image shown in Repliz',
			},
			{
				displayName: 'Video URL',
				name: 'videoUrl',
				type: 'string',
				displayOptions: { show: { operation: ['reply'] } },
				default: '',
				description:
					'Optional: public URL of a video sent along with the reply text instead of an image. Supported on Threads (MP4 or MOV) and X (Twitter, MP4 only); other platforms return an error. The request waits up to about 40 seconds while the platform processes the video.',
			},
			{
				displayName: 'Video MIME Type',
				name: 'videoMimeType',
				type: 'string',
				displayOptions: { show: { operation: ['reply'] } },
				default: '',
				placeholder: 'e.g. video/mp4, video/quicktime',
				description: 'The MIME type of the video. Required when Video URL is set.',
			},
			{
				displayName: 'Video Duration (seconds)',
				name: 'videoDuration',
				type: 'number',
				displayOptions: { show: { operation: ['reply'] } },
				default: 0,
				description: 'Length of the video in seconds. Required when Video URL is set.',
			},
			{
				displayName: 'Video Thumbnail URL',
				name: 'videoThumbnailUrl',
				type: 'string',
				displayOptions: { show: { operation: ['reply'] } },
				default: '',
				description: 'Optional: cover image of the video shown in Repliz',
			},
			// Update Status
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				required: true,
				displayOptions: { show: { operation: ['updateStatus'] } },
				options: [
					{ name: 'Pending', value: 'pending' },
					{ name: 'Resolved', value: 'resolved' },
					{ name: 'Ignored', value: 'ignored' },
				],
				default: 'resolved',
				description: 'The new status to set for the comment',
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
					if (filters.status) qs.status = filters.status;
					if (filters.type) qs.type = filters.type;
					if (filters.search) qs.search = filters.search;
					if (filters.accountIds) qs.accountIds = filters.accountIds.split(',').map((s: string) => s.trim()).filter(Boolean);

					if (returnAll) {
						responseData = await replizApiRequestAllItems.call(this, 'GET', '/public/comment', {}, qs);
					} else {
						const limit = this.getNodeParameter('limit', i) as number;
						const res = await replizApiRequest.call(this, 'GET', '/public/comment', {}, { ...qs, page: 1, limit });
						responseData = res
					}
				} else if (operation === 'get') {
					const commentId = this.getNodeParameter('commentId', i) as string;
					responseData = await replizApiRequest.call(this, 'GET', `/public/comment/${commentId}`);
				} else if (operation === 'getThread') {
					const commentId = this.getNodeParameter('commentId', i) as string;
					const res = await replizApiRequest.call(this, 'GET', `/public/comment/${commentId}/thread`);
					responseData = res.docs || [];
				} else if (operation === 'delete') {
					const commentId = this.getNodeParameter('commentId', i) as string;
					responseData = await replizApiRequest.call(this, 'DELETE', `/public/comment/${commentId}`);
				} else if (operation === 'reply') {
					const commentId = this.getNodeParameter('commentId', i) as string;
					const text = this.getNodeParameter('text', i) as string;
					const imageUrl = this.getNodeParameter('imageUrl', i) as string;
					const body: any = { text };
					if (imageUrl) {
						body.image = { url: imageUrl, mimetype: this.getNodeParameter('imageMimeType', i) as string };
						const thumbnail = this.getNodeParameter('imageThumbnailUrl', i) as string;
						if (thumbnail) body.image.thumbnail = thumbnail;
					}
					const videoUrl = this.getNodeParameter('videoUrl', i) as string;
					if (videoUrl) {
						body.video = {
							url: videoUrl,
							mimetype: this.getNodeParameter('videoMimeType', i) as string,
							duration: this.getNodeParameter('videoDuration', i) as number,
						};
						const thumbnail = this.getNodeParameter('videoThumbnailUrl', i) as string;
						if (thumbnail) body.video.thumbnail = thumbnail;
					}
					responseData = await replizApiRequest.call(this, 'POST', `/public/comment/${commentId}`, body);
				} else if (operation === 'updateStatus') {
					const commentId = this.getNodeParameter('commentId', i) as string;
					const status = this.getNodeParameter('status', i) as string;
					responseData = await replizApiRequest.call(this, 'PUT', `/public/comment/${commentId}/status`, { status });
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
