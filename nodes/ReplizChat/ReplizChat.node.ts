import { IExecuteFunctions, INodeExecutionData, INodeType, INodeTypeDescription } from 'n8n-workflow';
import { replizApiRequest, replizApiRequestAllItems, replizButtons, replizCarousel, replizQuickReply } from '../GenericFunctions';

export class ReplizChat implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Repliz Chat',
		name: 'replizChat',
		icon: 'file:repliz.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Manage live chat conversations and messages in Repliz (Gold+)',
		defaults: { name: 'Repliz Chat' },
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
					{ name: 'Get All', value: 'getAll', description: 'Retrieve all chat conversations', action: 'Get all chats' },
					{ name: 'Get', value: 'get', description: 'Retrieve detailed info of a specific chat', action: 'Get a chat' },
					{ name: 'Get Messages', value: 'getMessages', description: 'Retrieve message history of a chat', action: 'Get chat messages' },
					{ name: 'Send Message', value: 'sendMessage', description: 'Send a message to a conversation', action: 'Send a message' },
					{ name: 'Mark as Read', value: 'markRead', description: 'Mark all messages in a chat as read', action: 'Mark chat as read' },
					{ name: 'Send Action', value: 'sendAction', description: 'Show or hide the typing indicator, or show the person their messages as seen', action: 'Send a chat action' },
					{ name: 'Pause Automation', value: 'pause', description: 'Pause Reply DM, Reply Story and Reply Story Mention in a chat so a person can take over', action: 'Pause a chat automation' },
					{ name: 'Resume Automation', value: 'resume', description: 'Resume the DM automation of a paused chat', action: 'Resume a chat automation' },
				],
				default: 'getAll',
			},
			// Get All
			{ displayName: 'Return All', name: 'returnAll', type: 'boolean', displayOptions: { show: { operation: ['getAll'] } }, default: false, description: 'Whether to return all results or only up to a limit' },
			{ displayName: 'Limit', name: 'limit', type: 'number', displayOptions: { show: { operation: ['getAll', 'getMessages'], returnAll: [false] } }, typeOptions: { minValue: 1, maxValue: 100 }, default: 20, description: 'Max number of results to return' },
			{
				displayName: 'Filters',
				name: 'filters',
				type: 'collection',
				placeholder: 'Add Filter',
				default: {},
				displayOptions: { show: { operation: ['getAll'] } },
				options: [
					{ displayName: 'Status', name: 'status', type: 'options', options: [{ name: 'Unread', value: 'unread' }, { name: 'Unreplied', value: 'unreplied' }], default: '', description: 'Filter chats by status' },
					{ displayName: 'Account IDs', name: 'accountIds', type: 'string', default: '', placeholder: 'id1,id2,id3', description: 'Comma-separated list of account IDs to filter by' },
					{ displayName: 'Search', name: 'search', type: 'string', default: '', description: 'Search chats by sender name' },
				],
			},
			// Get / Get Messages / Send Message / Mark Read / Send Action
			{ displayName: 'Chat ID', name: 'chatId', type: 'string', required: true, displayOptions: { show: { operation: ['get', 'getMessages', 'sendMessage', 'markRead', 'sendAction', 'pause', 'resume'] } }, default: '', description: 'The unique identifier of the chat' },
			{
				displayName: 'Pause For',
				name: 'pauseValue',
				type: 'options',
				displayOptions: { show: { operation: ['pause'] } },
				options: [
					{ name: '30 Minutes', value: 1800 },
					{ name: '1 Hour', value: 3600 },
					{ name: '6 Hours', value: 21600 },
					{ name: '24 Hours', value: 86400 },
					{ name: 'Until Resumed', value: 0 },
				],
				default: 3600,
				description: 'How long the DM automation of the chat stays paused. Messages you send still go out. Pausing again replaces the current pause.',
			},
			// Send Action
			{
				displayName: 'Action',
				name: 'senderAction',
				type: 'options',
				required: true,
				displayOptions: { show: { operation: ['sendAction'] } },
				options: [
					{ name: 'Typing On', value: 'typing_on', description: 'Show the typing indicator: about 20 seconds on Facebook and Instagram, 5 seconds on TikTok and Telegram, or until a message is sent' },
					{ name: 'Typing Off', value: 'typing_off', description: 'Hide the typing indicator. Not available on TikTok.' },
					{ name: 'Mark Seen', value: 'mark_seen', description: 'Show the person their messages as seen, and clear the unread count of the chat in Repliz' },
				],
				default: 'typing_on',
				description: 'The sender action to send. Works on Facebook, Instagram, TikTok and Telegram.',
			},
			// Get Messages
			{ displayName: 'Return All', name: 'returnAll', type: 'boolean', displayOptions: { show: { operation: ['getMessages'] } }, default: false, description: 'Whether to return all messages or only up to a limit' },
			// Send Message
			{
				displayName: 'Message Type',
				name: 'messageType',
				type: 'options',
				required: true,
				displayOptions: { show: { operation: ['sendMessage'] } },
				options: [
					{ name: 'Text', value: 'text' },
					{ name: 'Image', value: 'image' },
					{ name: 'Video', value: 'video' },
					{ name: 'Audio', value: 'audio' },
					{ name: 'Document', value: 'document' },
					{ name: 'Button', value: 'button' },
					{ name: 'Carousel', value: 'carousel' },
					{ name: 'Quick Reply', value: 'quick_reply' },
				],
				default: 'text',
				description: 'Type of message to send. Button, Carousel and Quick Reply work on Facebook and Instagram only',
			},
			{ displayName: 'Reply To Message ID', name: 'replyToMessageId', type: 'string', displayOptions: { show: { operation: ['sendMessage'] } }, default: '', description: 'The messageId (not _id) of a message in this chat, from Get Messages, to send this message as a reply that quotes it. TikTok replies are Text only. Leave empty for a normal message.' },
			{ displayName: 'Send as Human Agent (Facebook, Instagram)', name: 'isHumanAgent', type: 'boolean', displayOptions: { show: { operation: ['sendMessage'] } }, default: false, description: 'Whether to send the message as Human Agent when the last message of the person is 24 hours to 7 days old. Meta allows it only for replies sent by a person on your team, not for automatic replies or promotions, and can restrict an account that misuses it. Changes nothing within the first 24 hours or on TikTok and Telegram.' },
			{ displayName: 'Text', name: 'text', type: 'string', typeOptions: { rows: 3 }, displayOptions: { show: { operation: ['sendMessage'], messageType: ['text', 'image', 'video', 'audio', 'document'] } }, default: '', description: 'The text content of the message' },
			{ displayName: 'Media URL', name: 'mediaUrl', type: 'string', displayOptions: { show: { operation: ['sendMessage'], messageType: ['image', 'video', 'audio', 'document'] } }, default: '', description: 'URL of the media file to send' },
			{ displayName: 'MIME Type', name: 'mimeType', type: 'string', displayOptions: { show: { operation: ['sendMessage'], messageType: ['image', 'video', 'audio', 'document'] } }, default: '', placeholder: 'e.g. image/jpeg, video/mp4', description: 'The MIME type of the media file' },
			{ displayName: 'Thumbnail URL', name: 'thumbnailUrl', type: 'string', displayOptions: { show: { operation: ['sendMessage'], messageType: ['image', 'video'] } }, default: '', description: 'Optional thumbnail image URL for the media' },
			{ displayName: 'Duration (seconds)', name: 'duration', type: 'number', displayOptions: { show: { operation: ['sendMessage'], messageType: ['video', 'audio'] } }, default: 0, description: 'Duration of the video or audio in seconds' },
			{ displayName: 'Document Name', name: 'documentName', type: 'string', displayOptions: { show: { operation: ['sendMessage'], messageType: ['document'] } }, default: '', description: 'Display name of the document file' },
			{ displayName: 'Document Size (bytes)', name: 'documentSize', type: 'number', displayOptions: { show: { operation: ['sendMessage'], messageType: ['document'] } }, default: 0, description: 'File size of the document in bytes' },
			{ displayName: 'Button Text', name: 'buttonText', type: 'string', displayOptions: { show: { operation: ['sendMessage'], messageType: ['button'] } }, default: '', description: 'Main text displayed in the button message' },
			{ displayName: 'Button Image URL', name: 'buttonImageUrl', type: 'string', displayOptions: { show: { operation: ['sendMessage'], messageType: ['button'] } }, default: '', description: 'Optional image URL shown above the button text' },
			{
				displayName: 'Buttons',
				name: 'buttons',
				type: 'fixedCollection',
				typeOptions: { multipleValues: true },
				displayOptions: { show: { operation: ['sendMessage'], messageType: ['button'] } },
				default: {},
				options: [{
					displayName: 'Button Item',
					name: 'buttonItems',
					values: [
						{ displayName: 'Type', name: 'type', type: 'options', options: [{ name: 'Web URL', value: 'web_url' }, { name: 'Postback', value: 'postback' }], default: 'web_url' },
						{ displayName: 'Title', name: 'title', type: 'string', default: '', description: 'Label displayed on the button' },
						{ displayName: 'URL', name: 'url', type: 'string', default: '', description: 'The URL to open when the button is clicked (for web_url type)' },
						{ displayName: 'Payload', name: 'payload', type: 'string', default: '', description: 'For postback type: your own value, up to 1000 characters. When the button is tapped, your Repliz webhook gets a postback event with it in message.payload' },
					],
				}],
				description: 'List of 1 to 3 buttons to display in the message',
			},
			{ displayName: 'Quick Reply Text', name: 'quickReplyText', type: 'string', typeOptions: { rows: 3 }, displayOptions: { show: { operation: ['sendMessage'], messageType: ['quick_reply'] } }, default: '', description: 'Message text shown above the quick replies' },
			{
				displayName: 'Quick Replies',
				name: 'quickReplies',
				type: 'fixedCollection',
				typeOptions: { multipleValues: true },
				displayOptions: { show: { operation: ['sendMessage'], messageType: ['quick_reply'] } },
				default: {},
				options: [{
					displayName: 'Quick Reply',
					name: 'quickReplyItems',
					values: [
						{ displayName: 'Title', name: 'title', type: 'string', default: '', description: 'Label of the quick reply, up to 20 characters. It is also the text the person sends when tapping it' },
						{ displayName: 'Payload', name: 'payload', type: 'string', default: '', description: 'Your own value, up to 1000 characters, sent back in message.payload' },
					],
				}],
				description: 'Facebook and Instagram only. 1 to 13 quick replies. A tapped quick reply is sent to your Repliz webhook as a chat event with its payload in message.payload',
			},
			{ displayName: 'Cards (JSON)', name: 'carouselElements', type: 'json', displayOptions: { show: { operation: ['sendMessage'], messageType: ['carousel'] } }, default: '[\n  {\n    "title": "Ebook Content Creator",\n    "subtitle": "Bangun aset digital!",\n    "image": "https://storage.repliz.com/image.png",\n    "url": "https://repliz.com",\n    "buttons": [\n      { "type": "postback", "title": "Order Now", "payload": "ORDER_EBOOK" },\n      { "type": "web_url", "title": "Read More", "url": "https://repliz.com" }\n    ]\n  }\n]', description: 'Facebook and Instagram only. 1 to 10 cards, sent as carousel.elements. Each card: { "title", "subtitle"?, "image"?, "url"?, "buttons"?: up to 3 of { "type": "web_url", "title", "url" } or { "type": "postback", "title", "payload" } }. Title and subtitle are cut to 80 characters, and a card needs at least one of subtitle, image or buttons.' },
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
					if (filters.search) qs.search = filters.search;
					if (filters.accountIds) qs.accountIds = filters.accountIds.split(',').map((s: string) => s.trim()).filter(Boolean);

					if (returnAll) {
						responseData = await replizApiRequestAllItems.call(this, 'GET', '/public/chat', {}, qs);
					} else {
						const limit = this.getNodeParameter('limit', i) as number;
						const res = await replizApiRequest.call(this, 'GET', '/public/chat', {}, { ...qs, page: 1, limit });
						responseData = res
					}
				} else if (operation === 'get') {
					const chatId = this.getNodeParameter('chatId', i) as string;
					responseData = await replizApiRequest.call(this, 'GET', `/public/chat/${chatId}`);
				} else if (operation === 'getMessages') {
					const chatId = this.getNodeParameter('chatId', i) as string;
					const returnAll = this.getNodeParameter('returnAll', i) as boolean;
					if (returnAll) {
						responseData = await replizApiRequestAllItems.call(this, 'GET', `/public/chat/${chatId}/message`);
					} else {
						const limit = this.getNodeParameter('limit', i) as number;
						const res = await replizApiRequest.call(this, 'GET', `/public/chat/${chatId}/message`, {}, { page: 1, limit });
						responseData = res
					}
				} else if (operation === 'sendMessage') {
					const chatId = this.getNodeParameter('chatId', i) as string;
					const messageType = this.getNodeParameter('messageType', i) as string;
					const body: any = { type: messageType };

					if (messageType === 'text') {
						body.text = this.getNodeParameter('text', i) as string;
					} else if (['image', 'video', 'audio', 'document'].includes(messageType)) {
						body.text = this.getNodeParameter('text', i) as string;
						const mediaObj: any = { url: this.getNodeParameter('mediaUrl', i) as string, mimetype: this.getNodeParameter('mimeType', i) as string };
						const thumb = this.getNodeParameter('thumbnailUrl', i) as string;
						if (thumb) mediaObj.thumbnail = thumb;
						const dur = this.getNodeParameter('duration', i) as number;
						if (dur && ['video', 'audio'].includes(messageType)) mediaObj.duration = dur;
						if (messageType === 'document') {
							mediaObj.name = this.getNodeParameter('documentName', i) as string;
							const size = this.getNodeParameter('documentSize', i) as number;
							if (size) mediaObj.size = size;
						}
						body[messageType] = mediaObj;
					} else if (messageType === 'button') {
						const btnObj: any = { text: this.getNodeParameter('buttonText', i) as string };
						const img = this.getNodeParameter('buttonImageUrl', i) as string;
						if (img) btnObj.image = img;
						const buttonsData = this.getNodeParameter('buttons.buttonItems', i, []) as any[];
						btnObj.buttons = replizButtons(buttonsData);
						body.button = btnObj;
					} else if (messageType === 'carousel') {
						body.carousel = replizCarousel(this.getNodeParameter('carouselElements', i));
					} else if (messageType === 'quick_reply') {
						const quickReplies = this.getNodeParameter('quickReplies.quickReplyItems', i, []) as any[];
						body.quickReply = replizQuickReply(this.getNodeParameter('quickReplyText', i) as string, quickReplies);
					}

					const replyToMessageId = this.getNodeParameter('replyToMessageId', i, '') as string;
					if (replyToMessageId) body.replyToMessageId = replyToMessageId;

					if (this.getNodeParameter('isHumanAgent', i, false)) body.isHumanAgent = true;

					responseData = await replizApiRequest.call(this, 'POST', `/public/chat/${chatId}/message`, body);
				} else if (operation === 'markRead') {
					const chatId = this.getNodeParameter('chatId', i) as string;
					responseData = await replizApiRequest.call(this, 'POST', `/public/chat/${chatId}/read`);
				} else if (operation === 'sendAction') {
					const chatId = this.getNodeParameter('chatId', i) as string;
					const action = this.getNodeParameter('senderAction', i) as string;
					await replizApiRequest.call(this, 'POST', `/public/chat/${chatId}/action`, { action });
					responseData = { success: true, chatId, action };
				} else if (operation === 'pause') {
					const chatId = this.getNodeParameter('chatId', i) as string;
					const value = this.getNodeParameter('pauseValue', i) as number;
					const response = await replizApiRequest.call(this, 'POST', `/public/chat/${chatId}/pause`, { value });
					responseData = { success: true, chatId, pausedUntil: response.pausedUntil };
				} else if (operation === 'resume') {
					const chatId = this.getNodeParameter('chatId', i) as string;
					const response = await replizApiRequest.call(this, 'POST', `/public/chat/${chatId}/resume`);
					responseData = { success: true, chatId, pausedUntil: response.pausedUntil };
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
