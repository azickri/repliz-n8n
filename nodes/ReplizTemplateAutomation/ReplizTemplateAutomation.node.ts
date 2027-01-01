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

export class ReplizTemplateAutomation implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Repliz Template Automation',
    name: 'replizTemplateAutomation',
    icon: 'file:repliz.svg',
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["operation"]}}',
    description: 'Create and manage automation templates in Repliz (Gold+)',
    defaults: { name: 'Repliz Template Automation' },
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
            description: 'Retrieve all automation templates',
            action: 'Get all templates',
          },
          {
            name: 'Create',
            value: 'create',
            description: 'Create a new automation template',
            action: 'Create a template',
          },
          {
            name: 'Get',
            value: 'get',
            description:
              'Retrieve detailed info of a specific automation template',
            action: 'Get a template',
          },
          {
            name: 'Update',
            value: 'update',
            description: 'Update an existing automation template',
            action: 'Update a template',
          },
          {
            name: 'Delete',
            value: 'delete',
            description: 'Delete an automation template',
            action: 'Delete a template',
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
            displayName: 'Search',
            name: 'search',
            type: 'string',
            default: '',
            description: 'Search templates by name',
          },
        ],
      },
      // Get / Update / Delete
      {
        displayName: 'Template ID',
        name: 'templateId',
        type: 'string',
        required: true,
        displayOptions: { show: { operation: ['get', 'update', 'delete'] } },
        default: '',
        description: 'The unique identifier of the automation template',
      },
      // Create / Update
      {
        displayName: 'Name',
        name: 'name',
        type: 'string',
        required: true,
        displayOptions: { show: { operation: ['create', 'update'] } },
        default: '',
        description: 'The name of the automation template',
      },
      // Create / Update Config
      {
        displayName: 'Template Config (JSON)',
        name: 'configJson',
        type: 'json',
        required: true,
        displayOptions: { show: { operation: ['create', 'update'] } },
        default:
          '{"delete":{},"reply":{},"like":{},"message":{},"story":{},"chat":{}}',
        description:
          'Configuration rules object (delete, reply, like, message, story, chat, storyMention, mention). Keywords in message, story and chat (Instagram and Facebook) can answer with buttons: give a keyword.values item "type": "opening" and its own "opening" object, and send the "id" Repliz returns on it back unchanged when updating. On Instagram, set opening.additional.isPreventBeforeFollow to true to send webUrl only to people who follow the account, and opening.additional.isSkipFollower to true to send people who already follow straight to webUrl after they tap the postback button (needs postback active). Set opening.webUrl.isTrackLink to true to send the links of an opening as rplz.link short links and count their clicks. Set opening.webUrl.followUp { isActive, delay, text } to send one reminder with the same links when none was tapped after delay seconds (600, 1800, 3600, 10800, 21600, 43200 or 82800; needs isTrackLink; a DM to a commenter needs a first message with a button). Set opening.input { isActive, type: "email" or "phone", text, retryText, tag } to ask for an email or phone number after a button tap and before webUrl (needs postback or additional active): a valid answer is saved to the contact (plus tag), then webUrl is sent; after 3 invalid answers webUrl is sent anyway. story and storyMention (Instagram) take react { isActive, emoji } to react to the story reply or mention with one of ❤️ 🔥 😍 😂 👍 🙏, together with the answer. See <a href="https://docs.repliz.com/api/guides/automation-config#link-reminder" target="_blank">Link Reminder</a>. See <a href="https://docs.repliz.com/api/guides/automation-config#keyword-with-buttons" target="_blank">Keyword with Buttons</a>. Add "storyMention" (Instagram only, optional) to DM people who mention the account in their own story: { isActive, type: "text" | "ai" | "opening", text, prompt, opening, delay }, without keyword or condition. Left out, the saved setting is kept. See <a href="https://docs.repliz.com/api/guides/automation-config#_7-story-mention-module" target="_blank">Story Mention Module</a>. Add "mention" (Threads only, optional) to reply under Threads posts that mention the account, with the same fields as reply: { isActive, type: "text" | "ai" | "keyword", text, image, prompt, isIncludeContentContext, keyword, condition, exception, delay, limit, knowledgeIds }. isIncludeContentContext gives the AI the first post of the thread when the mention is a reply, and limit counts per person for the whole account. Replies stop while the account is over the Threads limit of 30 actions per hour or 200 per day. Left out, the saved setting is kept. See <a href="https://docs.repliz.com/api/guides/automation-config#_8-mention-module" target="_blank">Mention Module</a>. Every reply, message, chat, story, storyMention and mention can also take "limit" { isActive, value, count } to answer the same person at most count times (1-100, default 1) per value seconds, counted from their first answer (value: 3600, 21600, 86400, 604800 or 2592000; per post for comments, per account for DMs and Threads mentions), and "knowledgeIds", up to 5 IDs from Repliz Knowledge that the AI reads when type is "ai". "delay" { isActive, value, type } waits value seconds before the answer, at most 3600 (60 minutes). Left out, the saved limit and knowledgeIds are kept. In reply and message, "condition" { "isActive": true, "type": "ai", "prompt": "Ignore spam and people who only tag a friend", "isExactMatch": false, "keywords": [] } lets the AI pick which comments get an answer from the prompt, about 500 AI tokens per comment. chat takes the same "condition" for DMs, for example with "prompt": "Answer questions about products, prices and orders. Ignore everything else", about 650 AI tokens per message. See <a href="https://docs.repliz.com/api/guides/automation-config#limit-and-knowledge" target="_blank">Limit and Knowledge</a>.',
      },
      {
        displayName: 'Sync Schedules',
        name: 'isSyncSchedule',
        type: 'boolean',
        displayOptions: { show: { operation: ['update'] } },
        default: false,
        description:
          'Whether to also set the new configuration on the schedules made with this template that are not published yet, failed ones included. Schedules whose automation was changed by hand and published posts stay as they are.',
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
          if (filters.search) qs.search = filters.search;

          if (returnAll) {
            responseData = await replizApiRequestAllItems.call(
              this,
              'GET',
              '/public/template',
              {},
              qs,
            );
          } else {
            const limit = this.getNodeParameter('limit', i) as number;
            const res = await replizApiRequest.call(
              this,
              'GET',
              '/public/template',
              {},
              { ...qs, page: 1, limit },
            );
            responseData = res;
          }
        } else if (operation === 'create') {
          const name = this.getNodeParameter('name', i) as string;
          const configRaw = this.getNodeParameter('configJson', i);
          const config =
            typeof configRaw === 'string' ? JSON.parse(configRaw) : configRaw;
          responseData = await replizApiRequest.call(
            this,
            'POST',
            '/public/template',
            { name, config },
          );
        } else if (operation === 'get') {
          const templateId = this.getNodeParameter('templateId', i) as string;
          responseData = await replizApiRequest.call(
            this,
            'GET',
            `/public/template/${templateId}`,
          );
        } else if (operation === 'update') {
          const templateId = this.getNodeParameter('templateId', i) as string;
          const name = this.getNodeParameter('name', i) as string;
          const configRaw = this.getNodeParameter('configJson', i);
          const config =
            typeof configRaw === 'string' ? JSON.parse(configRaw) : configRaw;
          const isSyncSchedule = this.getNodeParameter(
            'isSyncSchedule',
            i,
            false,
          ) as boolean;
          responseData = await replizApiRequest.call(
            this,
            'PUT',
            `/public/template/${templateId}`,
            { name, config, ...(isSyncSchedule ? { isSyncSchedule } : {}) },
          );
        } else if (operation === 'delete') {
          const templateId = this.getNodeParameter('templateId', i) as string;
          responseData = await replizApiRequest.call(
            this,
            'DELETE',
            `/public/template/${templateId}`,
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
