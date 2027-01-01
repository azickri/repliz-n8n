import {
  IExecuteFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
} from 'n8n-workflow';
import {
  replizApiRequest,
  replizApiRequestAllItems,
} from '../GenericFunctions';

export class ReplizSchedule implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Repliz Schedule',
    name: 'replizSchedule',
    icon: 'file:repliz.svg',
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["operation"]}}',
    description:
      'Create and manage scheduled social media posts in Repliz (Premium+)',
    defaults: { name: 'Repliz Schedule' },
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
          {
            name: 'Get All',
            value: 'getAll',
            description: 'Retrieve all scheduled posts',
            action: 'Get all schedules',
          },
          {
            name: 'Get',
            value: 'get',
            description: 'Retrieve detailed info of a specific schedule',
            action: 'Get a schedule',
          },
          {
            name: 'Create',
            value: 'create',
            description: 'Create a new scheduled post',
            action: 'Create a schedule',
          },
          {
            name: 'Update',
            value: 'update',
            description: 'Update an existing scheduled post',
            action: 'Update a schedule',
          },
          {
            name: 'Delete',
            value: 'delete',
            description: 'Delete a single scheduled post',
            action: 'Delete a schedule',
          },
          {
            name: 'Delete Many',
            value: 'deleteMany',
            description: 'Delete multiple scheduled posts at once',
            action: 'Delete many schedules',
          },
          {
            name: 'Retry',
            value: 'retry',
            description:
              'Retry a failed scheduled post, or only the failed reply of a thread whose main post is published',
            action: 'Retry a schedule',
          },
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
              { name: 'Process', value: 'process' },
              { name: 'Error', value: 'error' },
              { name: 'Success', value: 'success' },
            ],
            default: '',
            description: 'Filter by schedule status',
          },
          {
            displayName: 'Account IDs',
            name: 'accountIds',
            type: 'string',
            default: '',
            placeholder: 'id1,id2,id3',
            description: 'Comma-separated list of account IDs',
          },
          {
            displayName: 'From Date',
            name: 'fromDate',
            type: 'dateTime',
            default: '',
            description: 'Start date filter (ISO 8601 format)',
          },
          {
            displayName: 'To Date',
            name: 'toDate',
            type: 'dateTime',
            default: '',
            description: 'End date filter (ISO 8601 format)',
          },
        ],
      },
      // Get / Delete / Retry
      {
        displayName: 'Schedule ID',
        name: 'scheduleId',
        type: 'string',
        required: true,
        displayOptions: {
          show: { operation: ['get', 'update', 'delete', 'retry'] },
        },
        default: '',
        description: 'The unique identifier of the schedule',
      },
      // Delete Many
      {
        displayName: 'Schedule IDs',
        name: 'scheduleIds',
        type: 'string',
        required: true,
        displayOptions: { show: { operation: ['deleteMany'] } },
        default: '',
        placeholder: 'id1,id2,id3',
        description: 'Comma-separated list of schedule IDs to delete',
      },
      // Create
      {
        displayName: 'Account ID',
        name: 'accountId',
        type: 'string',
        required: true,
        displayOptions: { show: { operation: ['create'] } },
        default: '',
        description: 'The connected account ID to publish the post from',
      },
      {
        displayName: 'Schedule At',
        name: 'scheduleAt',
        type: 'dateTime',
        required: true,
        displayOptions: { show: { operation: ['create', 'update'] } },
        default: '',
        description: 'The date and time to publish the post (ISO 8601 format)',
      },
      {
        displayName: 'Title',
        name: 'title',
        type: 'string',
        displayOptions: { show: { operation: ['create', 'update'] } },
        default: '',
        description: 'Optional title for the post (used by YouTube videos, as the Pinterest pin title, as the title of a LinkedIn Document, and as the name of a Business Profile event or offer, where it is required; max 100 characters)',
      },
      {
        displayName: 'Description / Caption',
        name: 'description',
        type: 'string',
        typeOptions: { rows: 4 },
        displayOptions: { show: { operation: ['create', 'update'] } },
        default: '',
        description: 'The main caption or description of the post',
      },
      {
        displayName: 'Topic',
        name: 'topic',
        type: 'string',
        displayOptions: { show: { operation: ['create', 'update'] } },
        default: '',
        description: 'Optional topic or category tag for this post',
      },
      {
        displayName: 'Post Type',
        name: 'postType',
        type: 'options',
        required: true,
        displayOptions: { show: { operation: ['create', 'update'] } },
        options: [
          { name: 'Text', value: 'text' },
          { name: 'Image', value: 'image' },
          { name: 'Video', value: 'video' },
          { name: 'Reel', value: 'reel' },
          { name: 'Album', value: 'album' },
          { name: 'Link', value: 'link' },
          { name: 'Story', value: 'story' },
          { name: 'Document (LinkedIn PDF)', value: 'document' },
        ],
        default: 'text',
        description: 'The type of post to publish',
      },
      {
        displayName: 'First Comment',
        name: 'firstComment',
        type: 'string',
        typeOptions: { rows: 3 },
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['text', 'image', 'video', 'reel', 'album', 'link', 'document'],
          },
        },
        default: '',
        description:
          'A comment the account posts on its own post right after it is published. Facebook, Instagram, LinkedIn, YouTube and TikTok, not on a Story or a draft. TikTok takes up to 150 characters, LinkedIn 1,250, Instagram 2,200. Leave empty for no comment. Sent as additionalInfo.firstComment.',
      },
      {
        displayName: 'Post as Draft (TikTok, Facebook)',
        name: 'isDraft',
        type: 'boolean',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['text', 'image', 'video', 'reel', 'album', 'link'],
          },
        },
        default: false,
        description:
          'Whether to keep the post as a draft instead of publishing it, to publish it yourself. TikTok sends it to the TikTok app inbox; Facebook saves it in the Page drafts of Meta Business Suite (not for a Story). Automation and First Comment do not run on a draft. Sent as additionalInfo.isDraft.',
      },
      {
        displayName: 'Turn Off Comments (TikTok)',
        name: 'isCommentDisabled',
        type: 'boolean',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['image', 'video', 'album'],
          },
        },
        default: false,
        description:
          'Whether to turn off comments on the post. Specifically applies to TikTok schedules, ignored for a draft. Sent as additionalInfo.isCommentDisabled.',
      },
      {
        displayName: 'Turn Off Duet (TikTok)',
        name: 'isDuetDisabled',
        type: 'boolean',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['video'],
          },
        },
        default: false,
        description:
          'Whether to turn off Duet for the video. Specifically applies to TikTok schedules with post type video, ignored for a draft. Sent as additionalInfo.isDuetDisabled.',
      },
      {
        displayName: 'Turn Off Stitch (TikTok)',
        name: 'isStitchDisabled',
        type: 'boolean',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['video'],
          },
        },
        default: false,
        description:
          'Whether to turn off Stitch for the video. Specifically applies to TikTok schedules with post type video, ignored for a draft. Sent as additionalInfo.isStitchDisabled.',
      },
      {
        displayName: 'Promotes Your Own Business (TikTok Open)',
        name: 'isBrandOrganic',
        type: 'boolean',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['image', 'video', 'album'],
          },
        },
        default: false,
        description:
          'Whether the post promotes the creator or their own business. TikTok labels it as Promotional content. Specifically applies to TikTok Open accounts, ignored for a draft. Sent as additionalInfo.isBrandOrganic.',
      },
      {
        displayName: 'Promotes Another Brand (TikTok Open)',
        name: 'isBrandedContent',
        type: 'boolean',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['image', 'video', 'album'],
          },
        },
        default: false,
        description:
          'Whether the post promotes another brand or a third party. TikTok labels it as Paid partnership, and rejects it with Privacy on Private. Specifically applies to TikTok Open accounts, ignored for a draft. Sent as additionalInfo.isBrandedContent.',
      },
      {
        displayName: 'Share to Feed (Instagram)',
        name: 'isShareToFeed',
        type: 'boolean',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['video'],
          },
        },
        default: false,
        description:
          'Whether to share the video to Instagram feed. Specifically applies to Instagram schedules with post type video.',
      },
      {
        displayName: 'Privacy (YouTube, TikTok)',
        name: 'privacy',
        type: 'options',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['video', 'image', 'album'],
          },
        },
        options: [
          { name: 'Public', value: 'public' },
          { name: 'Unlisted (YouTube)', value: 'unlisted' },
          { name: 'Friends (TikTok)', value: 'friends' },
          { name: 'Followers (TikTok)', value: 'followers' },
          { name: 'Private', value: 'private' },
        ],
        default: 'public',
        description:
          'Who can see the post. Applies to YouTube schedules with post type video and TikTok schedules with post type video, image or album. Unlisted (YouTube, public on TikTok) can be watched only by link, Friends (TikTok, rejected on YouTube) only by followers the account follows back, Followers (TikTok, rejected on YouTube) only by the followers of a private TikTok account, Private only by the account owner. Private YouTube videos are not listed in Repliz Content, so their automation and statistics do not run. A TikTok post that is not public has no link, and automation and the first comment do not run on it. Ignored for a TikTok draft. A TikTok Open account only takes the privacies Repliz Addon → Get TikTok Open Creator returns for it, others are rejected.',
      },
      {
        displayName: 'Made for Kids (YouTube)',
        name: 'isMadeForKids',
        type: 'boolean',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['video'],
          },
        },
        default: false,
        description:
          'Whether the video is made for kids (COPPA). Specifically applies to YouTube schedules with post type video. YouTube turns off comments on it, so First Comment is not posted. Off sends no audience, so the video follows the channel setting. Sent as additionalInfo.isMadeForKids.',
      },
      {
        displayName: 'Playlists (YouTube, JSON)',
        name: 'playlistsJson',
        type: 'json',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['video'],
          },
        },
        default: '[]',
        description:
          'Specifically applies to YouTube schedules with post type video. Up to 5 playlists of the channel that the video is added to right after it is published, each one once, as returned by Repliz Addon > Get YouTube Playlists: [{ "id": "...", "name": "..." }]. Each channel has its own playlists, so use the ones of this account. When a playlist cannot take the video, the schedule stays published and its playlistErrorMessage names the playlist and the reason. Leave [] for none. Sent as additionalInfo.playlists.',
      },
      {
        displayName: 'Trial Reel (Instagram)',
        name: 'graduationStrategy',
        type: 'options',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['video'],
          },
        },
        options: [
          { name: 'Off', value: '' },
          { name: 'Manual', value: 'MANUAL' },
          { name: 'Automatic (Performance)', value: 'SS_PERFORMANCE' },
        ],
        default: '',
        description:
          'Post the Reel as a trial reel, shown to non-followers first. Specifically applies to Instagram schedules with post type video. Manual: you share it with your followers from the Instagram app. Automatic (Performance): Instagram shares it with your followers if it performs well. Sent as additionalInfo.trialParams.graduationStrategy.',
      },
      {
        displayName: 'Poll Options',
        name: 'pollOptions',
        type: 'string',
        typeOptions: { rows: 4 },
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['text', 'image', 'video', 'reel', 'album'],
          },
        },
        default: '',
        placeholder: 'Espresso\nCold brew\nMatcha',
        description:
          'A poll on the post, one option per line, at least 2 and all different (an emoji counts as one character). The caption is the question, so Description is required. Post type text: WhatsApp (question up to 255 characters, 12 options of 100) and Telegram (300, 12 options of 100), in a channel or group picked in the channel field below, Threads (4 options of 25, not together with a text attachment), X (4 options of 25) and LinkedIn (140, 4 options of 30). Post type image, video, reel or album: Instagram (4 options of 25), of an account with Music & Research turned on: on any other Instagram account the schedule fails when it is published. An Instagram poll shows in the Instagram app only. Other platforms post without the poll. Leave empty for no poll. Sent as additionalInfo.poll.options.',
      },
      {
        displayName: 'Poll With No End Date (Instagram)',
        name: 'pollIsDurationExtended',
        type: 'boolean',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['image', 'video', 'reel', 'album'],
          },
        },
        default: false,
        description:
          'Whether to keep the poll open with no end date. Off closes voting 3 days after the post is published. Sent as additionalInfo.poll.isDurationExtended.',
      },
      {
        displayName: 'Poll With Multiple Answers (WhatsApp, Telegram)',
        name: 'pollIsMultipleAnswer',
        type: 'boolean',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['text'],
          },
        },
        default: false,
        description:
          'Whether to let people pick more than one option. Specifically applies to WhatsApp and Telegram schedules with Poll Options. Sent as additionalInfo.poll.isMultipleAnswer.',
      },
      {
        displayName: 'Poll Duration (X, LinkedIn)',
        name: 'pollDurationDays',
        type: 'options',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['text'],
          },
        },
        options: [
          { name: '1 Day', value: 1 },
          { name: '3 Days', value: 3 },
          { name: '7 Days', value: 7 },
        ],
        default: 3,
        description:
          'How long voting stays open after the post is published. Specifically applies to X (Twitter) and LinkedIn schedules with Poll Options. Sent as additionalInfo.poll.durationDays.',
      },
      {
        displayName: 'Text Attachment (Threads)',
        name: 'textAttachment',
        type: 'string',
        typeOptions: { rows: 6 },
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['text'],
          },
        },
        default: '',
        description:
          'A long text, up to 10,000 characters, attached under the post and opened like an article. Specifically applies to Threads schedules with post type text, on the main post. A text reply can have its own in Replies (JSON). Posted as plain text. Leave empty for no attachment. Sent as additionalInfo.textAttachment.text.',
      },
      {
        displayName: 'Text Attachment Link (Threads)',
        name: 'textAttachmentLink',
        type: 'string',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['text'],
          },
        },
        default: '',
        description:
          'Optional link shown at the end of the text attachment. A Threads post can have at most 5 links, counting the ones in the caption. Sent as additionalInfo.textAttachment.link.',
      },
      {
        displayName: 'Quote Post ID (Threads)',
        name: 'quotePostId',
        type: 'string',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['text', 'image', 'video', 'album'],
          },
        },
        default: '',
        placeholder: '18012345678901234',
        description:
          'The ID of a Threads post to quote, from Repliz Research (Search Threads Content by Keyword or by User). The post shows under this one, as Threads shows quotes. Threads only, on the main post, not on replies. Repliz reads the post when the schedule is saved and fails with 400 when the account can\'t read it. Leave empty for no quote. Sent as additionalInfo.quotePost.id.',
      },
      {
        displayName: 'WhatsApp / Telegram Channel / Pinterest Board (JSON)',
        name: 'channelJson',
        type: 'json',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['text', 'image', 'video', 'album'],
          },
        },
        default: '{}',
        description:
          'Specifically applies to WhatsApp, Telegram and Pinterest schedules. The channel, group or board to post to, as returned by Repliz Addon > Get WhatsApp Channels / Get Telegram Channels / Get Pinterest Boards: { "id": "...", "name": "...", "picture": "...", "type": "channel"|"group"|"board" }. "type" is required for Telegram and Pinterest. Sent as additionalInfo.channel. Leave {} to post as WhatsApp Status / Telegram Story; Pinterest always needs a board.',
      },
      {
        displayName: 'Post as Channel or Group Status / Story (WhatsApp, Telegram)',
        name: 'isGroupStatus',
        type: 'boolean',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['text', 'image', 'video'],
          },
        },
        default: false,
        description:
          'Whether to post to the WhatsApp or Telegram channel or group in the field above as its Status (WhatsApp) or Story (Telegram), which disappears after 24 hours, instead of a normal post or chat message. Needs an item with "isStatusSupported": true. A poll cannot be a Status or Story. Sent as additionalInfo.channel.isStatus.',
      },
      {
        displayName: 'Business Post Type (Business Profile)',
        name: 'googleBusinessPostType',
        type: 'options',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['text', 'image'],
          },
        },
        options: [
          { name: 'Update', value: 'standard' },
          { name: 'Event', value: 'event' },
          { name: 'Offer', value: 'offer' },
        ],
        default: 'standard',
        description:
          'The kind of Business Profile post: an update, an event or an offer. Specifically applies to Business Profile schedules with post type text or image (one photo). An update needs Description, up to 1,500 characters. An event or offer needs Title as its name, and Event Start and Event End. Sent as additionalInfo.postType.',
      },
      {
        displayName: 'Event Start (Business Profile)',
        name: 'googleBusinessStartAt',
        type: 'string',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['text', 'image'],
            googleBusinessPostType: ['event', 'offer'],
          },
        },
        default: '',
        placeholder: '2026-12-20T08:00',
        description:
          'When the event or offer starts, as YYYY-MM-DDTHH:mm in the local time of the business, with no time zone. Sent as additionalInfo.event.startAt.',
      },
      {
        displayName: 'Event End (Business Profile)',
        name: 'googleBusinessEndAt',
        type: 'string',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['text', 'image'],
            googleBusinessPostType: ['event', 'offer'],
          },
        },
        default: '',
        placeholder: '2026-12-20T16:00',
        description:
          'When the event or offer ends, in the same format, after Event Start. Sent as additionalInfo.event.endAt.',
      },
      {
        displayName: 'Offer Coupon Code (Business Profile)',
        name: 'googleBusinessCouponCode',
        type: 'string',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['text', 'image'],
            googleBusinessPostType: ['offer'],
          },
        },
        default: '',
        placeholder: 'HEMAT20',
        description: 'Optional coupon code shown with the offer. Sent as additionalInfo.offer.couponCode.',
      },
      {
        displayName: 'Offer Redeem URL (Business Profile)',
        name: 'googleBusinessRedeemUrl',
        type: 'string',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['text', 'image'],
            googleBusinessPostType: ['offer'],
          },
        },
        default: '',
        placeholder: 'https://example.com/promo',
        description:
          'Optional link where the offer can be redeemed online. Sent as additionalInfo.offer.redeemUrl.',
      },
      {
        displayName: 'Offer Terms (Business Profile)',
        name: 'googleBusinessTerms',
        type: 'string',
        typeOptions: { rows: 3 },
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['text', 'image'],
            googleBusinessPostType: ['offer'],
          },
        },
        default: '',
        description: 'Optional terms and conditions of the offer. Sent as additionalInfo.offer.terms.',
      },
      {
        displayName: 'Button (Business Profile)',
        name: 'googleBusinessButtonType',
        type: 'options',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['text', 'image'],
            googleBusinessPostType: ['standard', 'event'],
          },
        },
        options: [
          { name: 'None', value: '' },
          { name: 'Book', value: 'book' },
          { name: 'Order Online', value: 'order' },
          { name: 'Buy', value: 'shop' },
          { name: 'Learn More', value: 'learn_more' },
          { name: 'Sign Up', value: 'sign_up' },
          { name: 'Call Now', value: 'call' },
        ],
        default: '',
        description:
          'A button under a Business Profile update or event (an offer has none). Call Now calls the phone number of the Business Profile; the others open Button URL. Sent as additionalInfo.button.type.',
      },
      {
        displayName: 'Button URL (Business Profile)',
        name: 'googleBusinessButtonUrl',
        type: 'string',
        displayOptions: {
          show: {
            operation: ['create', 'update'],
            postType: ['text', 'image'],
            googleBusinessPostType: ['standard', 'event'],
            googleBusinessButtonType: ['book', 'order', 'shop', 'learn_more', 'sign_up'],
          },
        },
        default: '',
        placeholder: 'https://example.com',
        description: 'The page the button opens. Sent as additionalInfo.button.url.',
      },
      {
        displayName: 'Template ID',
        name: 'templateId',
        type: 'string',
        displayOptions: { show: { operation: ['create', 'update'] } },
        default: '',
        description:
          'Optional automation template ID to attach to this post. The schedule gets a copy of the template, and follows it when the template is updated with Sync Schedules on. Used instead of Automation (JSON) when both are set.',
      },
      {
        displayName: 'Automation (JSON)',
        name: 'automationJson',
        type: 'json',
        displayOptions: { show: { operation: ['create', 'update'] } },
        default: '',
        description:
          'Optional automation for this post only, without a template: { "delete": {...}, "reply": {...}, "like": {...}, "message": {...}, "story": {...} }, the same object as Automation Config in Repliz Automation. Send all five, with "isActive": false for the ones you do not use. Leave it empty for none. On update, empty together with Template ID keeps the saved automation, and null removes it. See <a href="https://docs.repliz.com/api/schedule/create-schedule" target="_blank">Create Schedule</a>.',
      },
      {
        displayName: 'Medias (JSON)',
        name: 'mediasJson',
        type: 'json',
        displayOptions: { show: { operation: ['create', 'update'] } },
        default: '[]',
        description:
          'Array of media objects. Each item: { "type": "image"|"video"|"document", "url": "...", "thumbnail": "...", "alt": "..." }. A LinkedIn Document takes one { "type": "document", "url": "<PDF URL>" }.',
      },
      {
        displayName: 'Link Meta (JSON)',
        name: 'metaJson',
        type: 'json',
        displayOptions: { show: { operation: ['create', 'update'] } },
        default: '{"title":"","description":"","url":""}',
        description:
          'Link preview metadata: { "title": "...", "description": "...", "url": "..." }',
      },
      {
        displayName: 'Additional Info (JSON)',
        name: 'additionalInfoJson',
        type: 'json',
        displayOptions: { show: { operation: ['create', 'update'] } },
        default:
          '{"isAiGenerated":false,"isDraft":false,"isAutoAddMusic":false,"link":"","targetCountries":[],"tags":[],"mentions":[],"collaborators":[],"products":[],"music":{}}',
        description:
          'Extra metadata: isAiGenerated (AI label: TikTok and YouTube video, Facebook reel, Pinterest, Threads post and its replies, Instagram post of every type, on an album the whole carousel), isDraft (TikTok, Facebook except Story, set by its own field above), isAutoAddMusic, firstComment, isCommentDisabled, isDuetDisabled and isStitchDisabled (TikTok), isBrandOrganic and isBrandedContent (TikTok Open), set by their own fields above, isShareToFeed (Instagram video), privacy (YouTube video: public, unlisted or private; TikTok: public, friends, followers or private), isMadeForKids and playlists (YouTube video, set by their own fields above), trialParams (Instagram video: { "graduationStrategy": "MANUAL"|"SS_PERFORMANCE" }), poll (text on WhatsApp, Telegram, Threads, X and LinkedIn: { "options": ["...", "..."], "isMultipleAnswer": false, "durationDays": 3 }; Instagram image, video, reel or album with Music & Research: { "options": ["...", "..."], "isDurationExtended": false }; set by its own fields above), link (Pinterest destination URL), textAttachment (Threads text: { "text": "...", "link": "..." }), postType, event, offer and button (Business Profile, set by their own fields above), targetCountries, tags, mentions, collaborators, music (TikTok: a track from Repliz Addon → Get TikTok Trending Music, or Get TikTok Open Music for a video on a TikTok Open account; Instagram video or reel of an account with Music & Research turned on: an item from Get Instagram Audio; with volume: video, music), products',
      },
      {
        displayName: 'Replies (JSON)',
        name: 'repliesJson',
        type: 'json',
        displayOptions: { show: { operation: ['create', 'update'] } },
        default: '[]',
        description:
          'Array of reply posts for a Threads or X thread, in order: [{ "type": "text", "description": "...", "delay": 100, "textAttachment": { "text": "...", "link": "" } }]. delay is the minutes a reply waits after the post before it (0 or left out posts it right away). It can\'t be less than the delay of the reply before it, and all delays together can\'t exceed 1440 (24 hours). textAttachment is optional, for Threads text replies only: a long text, up to 10,000 characters, attached under the reply like an article.',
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
          if (filters.fromDate) qs.fromDate = filters.fromDate;
          if (filters.toDate) qs.toDate = filters.toDate;
          if (filters.accountIds)
            qs.accountIds = filters.accountIds
              .split(',')
              .map((s: string) => s.trim())
              .filter(Boolean);

          if (returnAll) {
            responseData = await replizApiRequestAllItems.call(
              this,
              'GET',
              '/public/schedule',
              {},
              qs,
            );
          } else {
            const limit = this.getNodeParameter('limit', i) as number;
            const res = await replizApiRequest.call(
              this,
              'GET',
              '/public/schedule',
              {},
              { ...qs, page: 1, limit },
            );
            responseData = res;
          }
        } else if (operation === 'get') {
          const scheduleId = this.getNodeParameter('scheduleId', i) as string;
          responseData = await replizApiRequest.call(
            this,
            'GET',
            `/public/schedule/${scheduleId}`,
          );
        } else if (operation === 'create' || operation === 'update') {
          const scheduleAt = this.getNodeParameter('scheduleAt', i) as string;
          const title = this.getNodeParameter('title', i) as string;
          const description = this.getNodeParameter('description', i) as string;
          const topic = this.getNodeParameter('topic', i) as string;
          const type = this.getNodeParameter('postType', i) as string;
          const templateId = this.getNodeParameter('templateId', i) as string;
          const automationRaw = this.getNodeParameter('automationJson', i, '');
          const mediasRaw = this.getNodeParameter('mediasJson', i);
          const metaRaw = this.getNodeParameter('metaJson', i);
          const additionalInfoRaw = this.getNodeParameter(
            'additionalInfoJson',
            i,
          );
          const repliesRaw = this.getNodeParameter('repliesJson', i);

          const medias =
            typeof mediasRaw === 'string' ? JSON.parse(mediasRaw) : mediasRaw;
          const meta =
            typeof metaRaw === 'string' ? JSON.parse(metaRaw) : metaRaw;
          const additionalInfo =
            typeof additionalInfoRaw === 'string'
              ? JSON.parse(additionalInfoRaw)
              : additionalInfoRaw || {};
          const replies =
            typeof repliesRaw === 'string'
              ? JSON.parse(repliesRaw)
              : repliesRaw;

          const firstComment = this.getNodeParameter('firstComment', i, '') as string;
          if (firstComment.trim()) additionalInfo.firstComment = firstComment.trim();

          if (this.getNodeParameter('isDraft', i, false) as boolean) {
            additionalInfo.isDraft = true;
          }

          if (['image', 'video', 'album'].includes(type)) {
            additionalInfo.isCommentDisabled = this.getNodeParameter(
              'isCommentDisabled',
              i,
              false,
            ) as boolean;
            additionalInfo.isBrandOrganic = this.getNodeParameter(
              'isBrandOrganic',
              i,
              false,
            ) as boolean;
            additionalInfo.isBrandedContent = this.getNodeParameter(
              'isBrandedContent',
              i,
              false,
            ) as boolean;
            additionalInfo.privacy = this.getNodeParameter(
              'privacy',
              i,
              'public',
            ) as string;
          }

          if (type === 'video') {
            additionalInfo.isDuetDisabled = this.getNodeParameter(
              'isDuetDisabled',
              i,
              false,
            ) as boolean;
            additionalInfo.isStitchDisabled = this.getNodeParameter(
              'isStitchDisabled',
              i,
              false,
            ) as boolean;

            const isShareToFeed = this.getNodeParameter(
              'isShareToFeed',
              i,
              false,
            ) as boolean;
            additionalInfo.isShareToFeed = isShareToFeed;
            additionalInfo.isMadeForKids = this.getNodeParameter(
              'isMadeForKids',
              i,
              false,
            ) as boolean;

            const playlistsRaw = this.getNodeParameter('playlistsJson', i, '[]');
            const playlists =
              typeof playlistsRaw === 'string'
                ? JSON.parse(playlistsRaw || '[]')
                : playlistsRaw;
            const playlistItems = Array.isArray(playlists)
              ? playlists
              : playlists?.id
                ? [playlists]
                : [];
            if (playlistItems.length) {
              additionalInfo.playlists = playlistItems.map((item: any) => ({
                id: item.id,
                name: item.name || '',
              }));
            }

            const graduationStrategy = this.getNodeParameter(
              'graduationStrategy',
              i,
              '',
            ) as string;
            additionalInfo.trialParams = { graduationStrategy };
          }

          if (['text', 'image', 'video', 'reel', 'album'].includes(type)) {
            const pollOptions = String(
              this.getNodeParameter('pollOptions', i, '') || '',
            )
              .split('\n')
              .map((option) => option.trim())
              .filter(Boolean);
            if (pollOptions.length && type === 'text') {
              additionalInfo.poll = {
                options: pollOptions,
                isMultipleAnswer: this.getNodeParameter(
                  'pollIsMultipleAnswer',
                  i,
                  false,
                ) as boolean,
                durationDays: this.getNodeParameter(
                  'pollDurationDays',
                  i,
                  3,
                ) as number,
              };
            } else if (pollOptions.length) {
              additionalInfo.poll = {
                options: pollOptions,
                isDurationExtended: this.getNodeParameter(
                  'pollIsDurationExtended',
                  i,
                  false,
                ) as boolean,
              };
            }
          }

          if (type === 'text') {
            const textAttachment = this.getNodeParameter(
              'textAttachment',
              i,
              '',
            ) as string;
            if (textAttachment) {
              const textAttachmentLink = this.getNodeParameter(
                'textAttachmentLink',
                i,
                '',
              ) as string;
              additionalInfo.textAttachment = {
                text: textAttachment,
                link: textAttachmentLink,
              };
            }
          }

          if (['text', 'image', 'video', 'album'].includes(type)) {
            const quotePostId = String(
              this.getNodeParameter('quotePostId', i, '') || '',
            ).trim();
            if (quotePostId) additionalInfo.quotePost = { id: quotePostId };
          }

          if (['text', 'image', 'video', 'album'].includes(type)) {
            const channelRaw = this.getNodeParameter('channelJson', i, '{}');
            const channel =
              typeof channelRaw === 'string'
                ? JSON.parse(channelRaw || '{}')
                : channelRaw;
            if (channel?.id) {
              // WhatsApp ids carry their type, Telegram channel and group ids and Pinterest board ids don't
              let channelType = channel.type;
              if (!channelType && channel.id.endsWith('@g.us')) channelType = 'group';
              if (!channelType && channel.id.endsWith('@newsletter')) channelType = 'channel';
              if (!channelType) {
                throw new Error(
                  'Channel "type" ("channel", "group" or "board") is required for Telegram channels and Pinterest boards',
                );
              }

              additionalInfo.channel = {
                id: channel.id,
                name: channel.name || '',
                picture: channel.picture || '',
                type: channelType,
              };

              if (
                channelType !== 'board' &&
                (channel.isStatus === true ||
                  (this.getNodeParameter('isGroupStatus', i, false) as boolean))
              ) {
                additionalInfo.channel.isStatus = true;
              }
            }
          }

          if (['text', 'image'].includes(type)) {
            const googleBusinessPostType = this.getNodeParameter(
              'googleBusinessPostType',
              i,
              'standard',
            ) as string;
            const readText = (name: string) =>
              String(this.getNodeParameter(name, i, '') || '').trim();

            if (googleBusinessPostType !== 'standard') {
              additionalInfo.postType = googleBusinessPostType;
              const startAt = readText('googleBusinessStartAt');
              const endAt = readText('googleBusinessEndAt');
              if (startAt || endAt) additionalInfo.event = { startAt, endAt };
            }

            if (googleBusinessPostType === 'offer') {
              const offer = {
                couponCode: readText('googleBusinessCouponCode'),
                redeemUrl: readText('googleBusinessRedeemUrl'),
                terms: readText('googleBusinessTerms'),
              };
              if (offer.couponCode || offer.redeemUrl || offer.terms) {
                additionalInfo.offer = offer;
              }
            } else {
              const buttonType = this.getNodeParameter(
                'googleBusinessButtonType',
                i,
                '',
              ) as string;
              if (buttonType) {
                additionalInfo.button = {
                  type: buttonType,
                  url: buttonType === 'call' ? '' : readText('googleBusinessButtonUrl'),
                };
              }
            }
          }

          const body: any = {
            scheduleAt,
            title,
            description,
            topic,
            type,
            medias,
            meta,
            additionalInfo,
            replies,
          };
          if (templateId) body.templateId = templateId;
          // null is sent as it is, it removes the saved automation
          if (typeof automationRaw !== 'string') {
            body.automation = automationRaw;
          } else if (automationRaw.trim()) {
            body.automation = JSON.parse(automationRaw);
          }

          if (operation === 'create') {
            body.accountId = this.getNodeParameter('accountId', i) as string;
            responseData = await replizApiRequest.call(
              this,
              'POST',
              '/public/schedule',
              body,
            );
          } else {
            const scheduleId = this.getNodeParameter('scheduleId', i) as string;
            responseData = await replizApiRequest.call(
              this,
              'PUT',
              `/public/schedule/${scheduleId}`,
              body,
            );
          }
        } else if (operation === 'delete') {
          const scheduleId = this.getNodeParameter('scheduleId', i) as string;
          responseData = await replizApiRequest.call(
            this,
            'DELETE',
            `/public/schedule/${scheduleId}`,
          );
        } else if (operation === 'deleteMany') {
          const scheduleIds = (
            this.getNodeParameter('scheduleIds', i) as string
          )
            .split(',')
            .map((s: string) => s.trim())
            .filter(Boolean);
          responseData = await replizApiRequest.call(
            this,
            'DELETE',
            '/public/schedule/mass',
            {},
            { scheduleIds },
          );
        } else if (operation === 'retry') {
          const scheduleId = this.getNodeParameter('scheduleId', i) as string;
          responseData = await replizApiRequest.call(
            this,
            'PUT',
            `/public/schedule/${scheduleId}/retry`,
          );
        }

        returnData.push(...this.helpers.returnJsonArray(responseData));
      } catch (error) {
        if (this.continueOnFail()) {
          returnData.push({ json: { error: (error as Error).message } });
          continue;
        }
        throw error;
      }
    }
    return [returnData];
  }
}
