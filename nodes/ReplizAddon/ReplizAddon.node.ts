import { IExecuteFunctions, INodeExecutionData, INodeType, INodeTypeDescription } from 'n8n-workflow';
import { replizApiRequest } from '../GenericFunctions';

const GENRE_OPTIONS = [
	'ALL','ROCK','POP','LATIN','METAL','ELECTRONIC','HIP_HOP/RAP','ALTERNATIVE/INDIE','FOLK',
	'R&B/SOUL','COUNTRY','CLASSICAL','JAZZ','REGGAE','CHILDHOOD','BLUES','EASY_LISTENING',
	'NEW_AGE','WORLD_MUSIC','EXPERIMENTAL','DEVOTIONAL','K-POP','J-POP','EDM','LO-FI',
	'DANCE_POP','INDIE_POP','INDIE_ROCK','HOUSE','TECHNO','TRANCE','TRAP_RAP','FUTURE_BASS',
	'SYNTH_POP','SOUL','FUNK','DISCO','GOSPEL','AMBIENT','OTHERS',
].map(g => ({ name: g.replace(/_/g, ' '), value: g }));

export class ReplizAddon implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Repliz Addon',
		name: 'replizAddon',
		icon: 'file:repliz.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Access premium Repliz addons: TikTok trending music, TikTok Open music and what its account can post, Instagram audio, Shopee products, WhatsApp and Telegram channels, Pinterest boards and YouTube playlists (get, create, update, delete), Instagram profile, and link metadata (Premium+)',
		defaults: { name: 'Repliz Addon' },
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
					{ name: 'Get Addon Allocation', value: 'getAddon', description: 'Retrieve current account addon allocation (accounts, operators, storage, twitter)', action: 'Get addon allocation' },
					{ name: 'Get TikTok Trending Music', value: 'getTrendingMusic', description: 'Retrieve trending music tracks from TikTok by genre and country', action: 'Get TikTok trending music' },
					{ name: 'Get TikTok Open Music', value: 'getTikTokOpenMusic', description: 'Retrieve trending tracks of TikTok\'s Commercial Music Library, for a video on a TikTok Open account', action: 'Get TikTok Open music' },
					{ name: 'Get TikTok Open Creator', value: 'getTikTokOpenCreator', description: 'Retrieve what TikTok allows right now for a post to a TikTok Open account: who can see it, what is turned off, and the longest video', action: 'Get TikTok Open creator' },
					{ name: 'Get Instagram Audio', value: 'getInstagramAudio', description: 'Search Instagram music or original sounds for a scheduled Reel of an account with Music & Research turned on', action: 'Get Instagram audio' },
					{ name: 'Get Shopee Products', value: 'getShopeeProducts', description: 'Fetch product listings from a connected Shopee shop', action: 'Get Shopee products' },
					{ name: 'Get WhatsApp Channels', value: 'getWhatsAppChannels', description: 'Retrieve the channels and groups of a connected WhatsApp account, used as the schedule Channel', action: 'Get WhatsApp channels' },
					{ name: 'Get Telegram Channels', value: 'getTelegramChannels', description: 'Retrieve the channels and groups of a connected Telegram account, used as the schedule Channel', action: 'Get Telegram channels' },
					{ name: 'Get Pinterest Boards', value: 'getPinterestBoards', description: 'Retrieve the boards of a connected Pinterest account, used as the schedule Board', action: 'Get Pinterest boards' },
					{ name: 'Create Pinterest Board', value: 'createPinterestBoard', description: 'Create a public board on a connected Pinterest account, ready to use as the schedule Board', action: 'Create a Pinterest board' },
					{ name: 'Update Pinterest Board', value: 'updatePinterestBoard', description: 'Rename a Pinterest board or change its description', action: 'Update a Pinterest board' },
					{ name: 'Delete Pinterest Board', value: 'deletePinterestBoard', description: 'Delete a Pinterest board together with every pin in it', action: 'Delete a Pinterest board' },
					{ name: 'Get YouTube Playlists', value: 'getYouTubePlaylists', description: 'Retrieve the playlists of a connected YouTube channel, used as the schedule Playlists', action: 'Get YouTube playlists' },
					{ name: 'Create YouTube Playlist', value: 'createYouTubePlaylist', description: 'Create a playlist on a connected YouTube channel, ready to use in the schedule Playlists', action: 'Create a YouTube playlist' },
					{ name: 'Update YouTube Playlist', value: 'updateYouTubePlaylist', description: 'Rename a YouTube playlist or change its description or visibility', action: 'Update a YouTube playlist' },
					{ name: 'Delete YouTube Playlist', value: 'deleteYouTubePlaylist', description: 'Delete a YouTube playlist. Its videos stay on the channel.', action: 'Delete a YouTube playlist' },
					{ name: 'Get Instagram Profile', value: 'getInstagramProfile', description: 'Retrieve the profile of an Instagram user who messaged the account, including whether they follow it', action: 'Get an Instagram profile' },
					{ name: 'Get Link Metadata', value: 'getLinkMetadata', description: 'Extract preview metadata (title, description, image) from a URL', action: 'Get link metadata' },
				],
				default: 'getAddon',
			},
			// TikTok Trending Music
			{
				displayName: 'Genre',
				name: 'genre',
				type: 'options',
				required: true,
				displayOptions: { show: { operation: ['getTrendingMusic', 'getTikTokOpenMusic'] } },
				options: GENRE_OPTIONS,
				default: 'ALL',
				description: 'Music genre to filter trending tracks',
			},
			{
				displayName: 'Country Code',
				name: 'countryCode',
				type: 'string',
				required: true,
				displayOptions: { show: { operation: ['getTrendingMusic', 'getTikTokOpenMusic'] } },
				default: 'ID',
				placeholder: 'e.g. ID, US, GB, JP',
				description: 'ISO 3166-1 alpha-2 country code to filter trending music by region',
			},
			{
				displayName: 'Date Range',
				name: 'dateRange',
				type: 'options',
				required: true,
				displayOptions: { show: { operation: ['getTrendingMusic', 'getTikTokOpenMusic'] } },
				options: [
					{ name: 'Last 1 Day', value: '1DAY' },
					{ name: 'Last 7 Days', value: '7DAY' },
					{ name: 'Last 30 Days', value: '30DAY' },
					{ name: 'Last 90 Days', value: '90DAY' },
				],
				default: '7DAY',
				description: 'Time range for trending music data',
			},
			// TikTok Open Creator
			{
				displayName: 'Account ID',
				name: 'accountId',
				type: 'string',
				required: true,
				displayOptions: { show: { operation: ['getTikTokOpenCreator'] } },
				default: '',
				description: 'The Repliz account ID of the connected TikTok Open account (additional.isOpenAccount is true)',
			},
			// Shopee Products
			{
				displayName: 'Account ID',
				name: 'accountId',
				type: 'string',
				required: true,
				displayOptions: { show: { operation: ['getShopeeProducts'] } },
				default: '',
				description: 'The Repliz account ID of the connected Shopee shop',
			},
			{
				displayName: 'Next Token',
				name: 'nextToken',
				type: 'string',
				displayOptions: { show: { operation: ['getShopeeProducts'] } },
				default: '',
				description: 'Pagination cursor from a previous response to fetch the next page',
			},
			// WhatsApp Channels
			{
				displayName: 'Account ID',
				name: 'accountId',
				type: 'string',
				required: true,
				displayOptions: { show: { operation: ['getWhatsAppChannels'] } },
				default: '',
				description: 'The Repliz account ID of the connected WhatsApp account',
			},
			// Telegram Channels
			{
				displayName: 'Account ID',
				name: 'accountId',
				type: 'string',
				required: true,
				displayOptions: { show: { operation: ['getTelegramChannels'] } },
				default: '',
				description: 'The Repliz account ID of the connected Telegram account',
			},
			// Pinterest Boards
			{
				displayName: 'Account ID',
				name: 'accountId',
				type: 'string',
				required: true,
				displayOptions: { show: { operation: ['getPinterestBoards', 'createPinterestBoard', 'updatePinterestBoard', 'deletePinterestBoard'] } },
				default: '',
				description: 'The Repliz account ID of the connected Pinterest account',
			},
			{
				displayName: 'Board ID',
				name: 'boardId',
				type: 'string',
				required: true,
				displayOptions: { show: { operation: ['updatePinterestBoard', 'deletePinterestBoard'] } },
				default: '',
				placeholder: '1006921296753698211',
				description: 'The `id` of the board from Get Pinterest Boards',
			},
			{
				displayName: 'Board Name',
				name: 'boardName',
				type: 'string',
				required: true,
				displayOptions: { show: { operation: ['createPinterestBoard'] } },
				default: '',
				placeholder: 'Social Media Tips',
				description: 'Name of the board, up to 100 characters. Pinterest rejects a name already used by another board of the account.',
			},
			{
				displayName: 'Board Description',
				name: 'boardDescription',
				type: 'string',
				typeOptions: { rows: 3 },
				displayOptions: { show: { operation: ['createPinterestBoard'] } },
				default: '',
				description: 'Optional description of the board, up to 800 characters',
			},
			{
				displayName: 'Update Fields',
				name: 'boardUpdateFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { operation: ['updatePinterestBoard'] } },
				description: 'Fields left out keep their current value. Pins and schedules of the board stay as they are.',
				options: [
					{
						displayName: 'Name',
						name: 'name',
						type: 'string',
						default: '',
						description: 'The new board name, up to 100 characters',
					},
					{
						displayName: 'Description',
						name: 'description',
						type: 'string',
						typeOptions: { rows: 3 },
						default: '',
						description: 'The new description, up to 800 characters. Leave empty to clear it.',
					},
				],
			},
			// Instagram Profile
			{
				displayName: 'Account ID',
				name: 'accountId',
				type: 'string',
				required: true,
				displayOptions: { show: { operation: ['getInstagramProfile'] } },
				default: '',
				description: 'The Repliz account ID of the connected Instagram account',
			},
			{
				displayName: 'Sender ID',
				name: 'senderId',
				type: 'string',
				required: true,
				displayOptions: { show: { operation: ['getInstagramProfile'] } },
				default: '',
				placeholder: '6793729447315239',
				description: 'Instagram-scoped ID of the user, the `senderId` of a chat from Repliz Chat. Instagram only returns users who have sent a message to the account; anyone else fails with the error from Instagram.',
			},
			// Instagram Audio
			{
				displayName: 'Account ID',
				name: 'accountId',
				type: 'string',
				required: true,
				displayOptions: { show: { operation: ['getInstagramAudio'] } },
				default: '',
				description: 'The Repliz account ID of a connected Instagram account with Music & Research turned on (Repliz Account Instagram → Authorize / Connect Music & Research, or Turn On on the account card in Repliz)',
			},
			{
				displayName: 'Type',
				name: 'audioType',
				type: 'options',
				displayOptions: { show: { operation: ['getInstagramAudio'] } },
				options: [
					{ name: 'Music', value: 'music' },
					{ name: 'Original Sound', value: 'original_sound' },
				],
				default: 'music',
				description: 'Licensed tracks, or sounds made by Instagram accounts',
			},
			{
				displayName: 'Search',
				name: 'search',
				type: 'string',
				displayOptions: { show: { operation: ['getInstagramAudio'] } },
				default: '',
				description: 'Title or artist. Leave empty for trending audio, the only list with more pages.',
			},
			{
				displayName: 'Next Token',
				name: 'nextToken',
				type: 'string',
				displayOptions: { show: { operation: ['getInstagramAudio'] } },
				default: '',
				description: 'Pagination cursor from a previous response (trending only)',
			},
			// YouTube Playlists
			{
				displayName: 'Account ID',
				name: 'accountId',
				type: 'string',
				required: true,
				displayOptions: { show: { operation: ['getYouTubePlaylists', 'createYouTubePlaylist', 'updateYouTubePlaylist', 'deleteYouTubePlaylist'] } },
				default: '',
				description: 'The Repliz account ID of the connected YouTube account',
			},
			{
				displayName: 'Playlist ID',
				name: 'playlistId',
				type: 'string',
				required: true,
				displayOptions: { show: { operation: ['updateYouTubePlaylist', 'deleteYouTubePlaylist'] } },
				default: '',
				placeholder: 'PLJ3a7kQZr5lV0x8m9nqTbHc2wYdE4fGhK',
				description: 'The `id` of the playlist from Get YouTube Playlists',
			},
			{
				displayName: 'Playlist Name',
				name: 'playlistName',
				type: 'string',
				required: true,
				displayOptions: { show: { operation: ['createYouTubePlaylist'] } },
				default: '',
				placeholder: 'Repliz Tutorial',
				description: 'Name of the playlist, up to 150 characters. YouTube rejects HTML tags.',
			},
			{
				displayName: 'Playlist Description',
				name: 'playlistDescription',
				type: 'string',
				typeOptions: { rows: 3 },
				displayOptions: { show: { operation: ['createYouTubePlaylist'] } },
				default: '',
				description: 'Optional description of the playlist, up to 5,000 characters',
			},
			{
				displayName: 'Visibility',
				name: 'playlistPrivacy',
				type: 'options',
				displayOptions: { show: { operation: ['createYouTubePlaylist'] } },
				options: [
					{ name: 'Public', value: 'public' },
					{ name: 'Unlisted', value: 'unlisted' },
					{ name: 'Private', value: 'private' },
				],
				default: 'public',
				description: 'Who can see the playlist. Unlisted playlists can be opened only by link, private playlists only by the channel owner.',
			},
			{
				displayName: 'Update Fields',
				name: 'playlistUpdateFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { operation: ['updateYouTubePlaylist'] } },
				description: 'Fields left out keep their current value. Videos and schedules of the playlist stay as they are.',
				options: [
					{
						displayName: 'Name',
						name: 'name',
						type: 'string',
						default: '',
						description: 'The new playlist name, up to 150 characters',
					},
					{
						displayName: 'Description',
						name: 'description',
						type: 'string',
						typeOptions: { rows: 3 },
						default: '',
						description: 'The new description, up to 5,000 characters. Leave empty to clear it.',
					},
					{
						displayName: 'Visibility',
						name: 'privacy',
						type: 'options',
						options: [
							{ name: 'Public', value: 'public' },
							{ name: 'Unlisted', value: 'unlisted' },
							{ name: 'Private', value: 'private' },
						],
						default: 'public',
						description: 'Who can see the playlist',
					},
				],
			},
			// Link Metadata
			{
				displayName: 'URL',
				name: 'url',
				type: 'string',
				required: true,
				displayOptions: { show: { operation: ['getLinkMetadata'] } },
				default: '',
				placeholder: 'https://repliz.com',
				description: 'The target URL to extract metadata from',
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

				if (operation === 'getAddon') {
					responseData = await replizApiRequest.call(this, 'GET', '/public/me/addon');
				} else if (operation === 'getTrendingMusic') {
					const genre = this.getNodeParameter('genre', i) as string;
					const countryCode = this.getNodeParameter('countryCode', i) as string;
					const dateRange = this.getNodeParameter('dateRange', i) as string;
					responseData = await replizApiRequest.call(this, 'GET', '/public/addon/tiktok/music', {}, { genre, countryCode, dateRange });
				} else if (operation === 'getTikTokOpenMusic') {
					const genre = this.getNodeParameter('genre', i) as string;
					const countryCode = this.getNodeParameter('countryCode', i) as string;
					const dateRange = this.getNodeParameter('dateRange', i) as string;
					responseData = await replizApiRequest.call(this, 'GET', '/public/addon/tiktok-open/music', {}, { genre, countryCode, dateRange });
				} else if (operation === 'getTikTokOpenCreator') {
					const accountId = this.getNodeParameter('accountId', i) as string;
					responseData = await replizApiRequest.call(this, 'GET', '/public/addon/tiktok-open/creator', {}, { accountId });
				} else if (operation === 'getShopeeProducts') {
					const accountId = this.getNodeParameter('accountId', i) as string;
					const nextToken = this.getNodeParameter('nextToken', i) as string;
					const qs: any = { accountId };
					if (nextToken) qs.nextToken = nextToken;
					responseData = await replizApiRequest.call(this, 'GET', '/public/addon/shopee/product', {}, qs);
				} else if (operation === 'getWhatsAppChannels') {
					const accountId = this.getNodeParameter('accountId', i) as string;
					responseData = await replizApiRequest.call(this, 'GET', '/public/addon/whatsapp/channel', {}, { accountId });
				} else if (operation === 'getTelegramChannels') {
					const accountId = this.getNodeParameter('accountId', i) as string;
					responseData = await replizApiRequest.call(this, 'GET', '/public/addon/telegram/channel', {}, { accountId });
				} else if (operation === 'getPinterestBoards') {
					const accountId = this.getNodeParameter('accountId', i) as string;
					responseData = await replizApiRequest.call(this, 'GET', '/public/addon/pinterest/board', {}, { accountId });
				} else if (operation === 'createPinterestBoard') {
					const accountId = this.getNodeParameter('accountId', i) as string;
					const name = this.getNodeParameter('boardName', i) as string;
					const description = this.getNodeParameter('boardDescription', i) as string;
					responseData = await replizApiRequest.call(this, 'POST', '/public/addon/pinterest/board', { accountId, name, description });
				} else if (operation === 'updatePinterestBoard') {
					const accountId = this.getNodeParameter('accountId', i) as string;
					const boardId = this.getNodeParameter('boardId', i) as string;
					const fields = this.getNodeParameter('boardUpdateFields', i) as { name?: string; description?: string };
					const boards = await replizApiRequest.call(this, 'GET', '/public/addon/pinterest/board', {}, { accountId });
					const current = (boards.docs || []).find((item: any) => item.id == boardId);
					if (!current) throw new Error(`Board ${boardId} not found on this Pinterest account`);
					const board = {
						...current,
						name: fields.name || current.name,
						description: fields.description ?? current.description ?? '',
					};
					await replizApiRequest.call(this, 'PUT', `/public/addon/pinterest/board/${boardId}`, { accountId, name: board.name, description: board.description });
					responseData = board;
				} else if (operation === 'deletePinterestBoard') {
					const accountId = this.getNodeParameter('accountId', i) as string;
					const boardId = this.getNodeParameter('boardId', i) as string;
					await replizApiRequest.call(this, 'DELETE', `/public/addon/pinterest/board/${boardId}`, {}, { accountId });
					responseData = { success: true, boardId };
				} else if (operation === 'getYouTubePlaylists') {
					const accountId = this.getNodeParameter('accountId', i) as string;
					responseData = await replizApiRequest.call(this, 'GET', '/public/addon/youtube/playlist', {}, { accountId });
				} else if (operation === 'createYouTubePlaylist') {
					const accountId = this.getNodeParameter('accountId', i) as string;
					const name = this.getNodeParameter('playlistName', i) as string;
					const description = this.getNodeParameter('playlistDescription', i) as string;
					const privacy = this.getNodeParameter('playlistPrivacy', i) as string;
					responseData = await replizApiRequest.call(this, 'POST', '/public/addon/youtube/playlist', { accountId, name, description, privacy });
				} else if (operation === 'updateYouTubePlaylist') {
					const accountId = this.getNodeParameter('accountId', i) as string;
					const playlistId = this.getNodeParameter('playlistId', i) as string;
					const fields = this.getNodeParameter('playlistUpdateFields', i) as { name?: string; description?: string; privacy?: string };
					const playlists = await replizApiRequest.call(this, 'GET', '/public/addon/youtube/playlist', {}, { accountId });
					const current = (playlists.docs || []).find((item: any) => item.id == playlistId);
					if (!current) throw new Error(`Playlist ${playlistId} not found on this YouTube channel`);
					const playlist = {
						...current,
						name: fields.name || current.name,
						description: fields.description ?? current.description ?? '',
						privacy: fields.privacy || current.privacy,
					};
					await replizApiRequest.call(this, 'PUT', `/public/addon/youtube/playlist/${playlistId}`, { accountId, name: playlist.name, description: playlist.description, privacy: playlist.privacy });
					responseData = playlist;
				} else if (operation === 'deleteYouTubePlaylist') {
					const accountId = this.getNodeParameter('accountId', i) as string;
					const playlistId = this.getNodeParameter('playlistId', i) as string;
					await replizApiRequest.call(this, 'DELETE', `/public/addon/youtube/playlist/${playlistId}`, {}, { accountId });
					responseData = { success: true, playlistId };
				} else if (operation === 'getInstagramProfile') {
					const accountId = this.getNodeParameter('accountId', i) as string;
					const senderId = this.getNodeParameter('senderId', i) as string;
					responseData = await replizApiRequest.call(this, 'GET', '/public/addon/instagram/profile', {}, { accountId, senderId });
				} else if (operation === 'getInstagramAudio') {
					const accountId = this.getNodeParameter('accountId', i) as string;
					const type = this.getNodeParameter('audioType', i) as string;
					const search = this.getNodeParameter('search', i, '') as string;
					const nextToken = this.getNodeParameter('nextToken', i, '') as string;
					responseData = await replizApiRequest.call(this, 'GET', '/public/addon/instagram/audio', {}, { accountId, type, search: search || undefined, nextToken: nextToken || undefined });
				} else if (operation === 'getLinkMetadata') {
					const url = this.getNodeParameter('url', i) as string;
					responseData = await replizApiRequest.call(this, 'GET', '/public/addon/link/metadata', {}, { url });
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
