# n8n-nodes-repliz

An n8n community node package for the [Repliz](https://repliz.com) API.

Repliz is a social media management platform that centralizes comment moderation, live chat, post scheduling, and analytics across multiple platforms in one dashboard.

---

## Nodes

This package provides 27 nodes, each mapped to a specific Repliz API group:

### Account Management

**Repliz Account** `Standard+`
Manage connected workspace accounts. Operations: Get All, Count, Get, Get Statistics, Update Automation, Delete. Connect links: Get Links, Get Link, Create Link (a link your client opens to connect their own account), Create Reconnect Link, Expire Link. Update Automation takes `pause` to pause the DM automation of a chat when the account replies to it by hand, `mention` (Threads) to reply under Threads posts that mention the account, and every AI reply can read knowledge from Repliz Knowledge (`knowledgeIds`) and answer each person only once in a while (`limit`).

**Repliz Account Facebook** `Gold+`
Connect and authenticate Facebook pages. Operations: Authorize, Get Pages, Exchange Token, Connect, Reconnect.

**Repliz Account Instagram** `Gold+`
Connect and authenticate Instagram accounts. Operations: Authorize, Connect, Reconnect, Authorize Music & Research, Connect Music & Research. Music & Research adds music for scheduled Reels and Instagram research to a connected account through a Meta Business login, without adding an account or using an account slot.

**Repliz Account Threads** `Gold+`
Connect and authenticate Threads accounts. Operations: Authorize, Connect, Reconnect.

**Repliz Account YouTube** `Gold+`
Connect and authenticate YouTube channels. Operations: Authorize, Get Channels, Exchange Token, Connect, Reconnect.

**Repliz Account LinkedIn** `Gold+`
Connect and authenticate LinkedIn organizations. Operations: Authorize, Get Organization, Exchange Token, Connect, Reconnect.

**Repliz Account TikTok** `Gold+`
Connect and authenticate TikTok accounts. Operations: Authorize, Connect, Reconnect.

**Repliz Account Shopee** `Gold+`
Connect and authenticate Shopee shops. Operations: Authorize, Connect, Reconnect.

**Repliz Account Twitter** `Gold+`
Connect and authenticate Twitter/X accounts. Operations: Authorize, Connect, Reconnect.

**Repliz Account WhatsApp** `Gold+`
Connect and authenticate WhatsApp accounts via QR code. Operations: Create Session, Get Session, Connect, Reconnect.

**Repliz Account Telegram** `Gold+`
Connect and authenticate Telegram accounts via QR code, including two-step verification. Operations: Create Session, Get Session, Send Password, Connect, Reconnect.

**Repliz Account Pinterest** `Gold+`
Connect and authenticate Pinterest accounts. Operations: Authorize, Connect, Reconnect. Boards are not separate accounts: pick one per schedule.

**Repliz Account Business Profile** `Gold+`
Connect Business Profile locations. Operations: Authorize, Get Locations, Exchange Token, Connect, Reconnect. Get Locations lists the verified locations the Google login manages, each with `id` and `accountId`; Connect takes both (`Location ID` and `Business Profile Account ID`), and each location becomes its own account.

---

### Comment & Chat

**Repliz Comment** `Standard+`
Manage and moderate comments collected by Repliz. Operations: Get All, Get, Get Thread, Delete, Reply, Update Status. A reply inside another comment has `comment.parentId`; Get Thread returns the comment it answers and the replies before it (Threads: the chain of replies above it), each with `isOwner`, and `commentId` and `status` when it's also in Repliz. Reply on such a comment posts under the parent comment on Facebook, Instagram, TikTok, and LinkedIn, and under the comment itself on Threads. Reply can send an image along with the text (`Image URL` and `Image MIME Type`) on Facebook, Threads, TikTok, LinkedIn, and X (Twitter). Threads posts that mention an account are listed too, with `type: mention`, and Get All filters them with `Type`; Reply answers under the post, and Delete fails with `400` because the post belongs to someone else.

**Repliz Contact** `Standard+`
Manage the contacts Repliz creates from everyone who comments on or messages your accounts: a light CRM with a funnel stage (`new`, `contacted`, `interested`, `won`, `lost`), tags, a note and a follow-up reminder. Operations: Get All, Count, Get Tags, Get, Get by Comment, Get by Chat, Update, Set Follow-up, Remove Follow-up, Delete. Update only changes the fields you add; Update and the follow-up operations return the contact afterwards.

**Repliz Chat** `Gold+`
Manage live chat conversations and messages. Operations: Get All, Get, Get Messages, Send Message, Mark as Read, Send Action. Send Action shows or hides the typing indicator, or shows the person their messages as seen (Facebook, Instagram, TikTok, Telegram; TikTok has no Typing Off). Messages of the account get `status` `read` once the person has seen them (on Facebook `delivered` first), and your Repliz webhook gets `read` and `delivered` events. Messages the person edits come back with `isEdited: true` and reach your webhook as an `edit` event. On Facebook and Instagram, Send Message can also send buttons (`web_url` or `postback`), a carousel of cards, or quick replies. A tapped postback button reaches your Repliz webhook as a `postback` event and a tapped quick reply as a `chat` event, both with the value in `message.payload`. Set `Reply To Message ID` to a `messageId` from Get Messages to send the message as a reply that quotes it (TikTok: text only); messages that reply to another have `quoted`. Facebook and Instagram take a message within 24 hours of the person's last one; `Send as Human Agent` extends it to 7 days, but Meta allows it only for replies a person on your team sends, not for automatic replies or promotions, so don't turn it on in a workflow that answers by itself. Pause Automation stops Reply DM, Reply Story and Reply Story Mention in one chat for 30 minutes to 24 hours or until Resume Automation, so a person can take over; Get and Get All return `pausedUntil`.

**Repliz Broadcast** `Premium+`
Send one message to many chats of a Facebook, Instagram, TikTok, or Telegram account, for example to follow up the chats nobody answered yet. Operations: Get All, Get Audience, Get, Get Recipients, Create, Cancel, Delete. Get Audience lists the Unreplied chats or All Chats; on Facebook and Instagram only chats whose last message from the person is under 24 hours old, and on TikTok under 48 hours, as the platforms require (Telegram has no window). Create sends to the Whole Audience (its 1,000 newest chats) minus Excluded Chat IDs, or to the picked Chat IDs, one chat at a time with a Delay of 5 seconds to 1 hour. The text supports `{name}` and `{Hi|Hello}`, and Facebook, Instagram, and Telegram can add one image or video. Each chat is checked again just before its turn: a closed messaging window, or an answer before its turn with Unreplied, skips it. Get and Get Recipients show what happened to each chat (sent, skipped with a reason, failed with the error).

---

### Content, Scheduling & Automation

**Repliz Content** `Gold+`
Retrieve and interact with published social media content. Operations: Get All, Get, Delete, Get Comments, Create Comment, Delete Comment, Like Comment, Get Statistics, Message Comment Author, Get Collaboration Invites, Answer Collaboration Invite. For WhatsApp and Telegram accounts, Get All needs a `Channel ID` from `Repliz Addon`. On X (Twitter), every request is read live and uses X credits of the account owner: 1 for Get All, 2 for Get Comments and 0.2 for Get Statistics. Create Comment can send an image along with the text on Facebook, Threads, TikTok, LinkedIn, and X (Twitter). On Threads, `Quote Post ID (Threads)` quotes another Threads post in the comment. Message Comment Author can send the same Button, Carousel and Quick Reply messages as Repliz Chat. The collaboration operations list the posts other Instagram accounts invited yours to, and accept or decline them; they run with Music & Research, so turn it on for the Instagram account first.

**Repliz Schedule** `Premium+`
Create and manage scheduled posts across platforms.
Operations: Get All, Get, Create, Update, Delete, Delete Many, Retry.

Supported post types: Text, Image, Video, Reel, Album, Link, Story, Document (a PDF, LinkedIn only, with a required Title). `First Comment` posts a comment on the post right after it goes out (Facebook, Instagram, LinkedIn, YouTube, TikTok), `Post as Draft` keeps it as a draft to publish yourself (TikTok inbox, or the Page drafts of Meta Business Suite on Facebook, not for a Story), and `Turn Off Comments` / `Turn Off Duet` / `Turn Off Stitch` switch those off on TikTok. `Quote Post ID (Threads)` makes a Threads post quote another one, by the ID of a post from Repliz Research.

**Repliz Knowledge** `Standard+`
What the AI replies know about your business: products, prices, shipping, FAQs. Set it up once and put its `_id` in `knowledgeIds` of any AI reply in Repliz Account, Repliz Automation or Repliz Template Automation. Operations: Get All, Get, Create, Update, Delete, Add Source, Get Source, Update Source, Refresh Source, Delete Source. A source is a text, FAQs, one website page, or a PDF, DOCX, TXT or MD file uploaded with Repliz Storage. Sources are read in the background: `status` goes from `process` to `ready` or `error`.

**Repliz Automation** `Gold+`
Create and manage content automation rules. Operations: Get All, Create, Get, Update, Delete.

**Repliz Comment Sync** `Gold+`
Run the automation on a post's old and missed comments. Operations: Get All, Create, Update Status (pause or resume), Delete.

**Repliz Keyword Watch** `Gold+`
Find new Threads posts by other people that contain a keyword, and optionally fit a description in plain words read by your Repliz AI setting, and reply to them. Excluded Words skip posts without AI. Operations: Get All, Get, Create, Update, Update Status (pause or resume), Delete, Get Posts, Update Draft, Send Reply, Skip Post. Every account searches with its own login and replies its own way: No Reply, Text, or AI, sent Automatically or kept as a draft to Review First. Replies are paced per account: at most 10 an hour and 50 a day, 3 to 10 minutes apart. Each post found reaches your Repliz webhook as a `keyword_match` event.

**Repliz Template Automation** `Gold+`
Create and manage reusable automation templates. Operations: Get All, Create, Get, Update, Delete.

---

### Research & Reports

**Repliz Research** `Gold+`
Discover and analyze social media content and profiles from external accounts. Useful for competitor research, trend monitoring, and audience insights.
Operations: Get Threads Content by ID (one post from its ID, for example the post a reply answers), Get Threads Content by URL (turns a post link into the post and its ID, for example to reply with Repliz Content), Search Threads Content by Keyword (with sort, mode, media type, date range, and author filters), Search Threads Content by Mention (the public posts and replies that mention your account, with a date range filter), Search Threads Content by User, Search Threads User. Threads posts have `additionalInfo` with `isReply`, `parentId` (the post it answers), and `rootId` (the first post of the thread).
Instagram operations (they run with Music & Research, so turn it on for the Instagram account first with Repliz Account Instagram → Authorize Music & Research and Connect Music & Research; only Business and Creator accounts can be looked up): Search Instagram Content by Hashtag (top posts or the ones of the last 24 hours, up to 30 per page, without their author; each account can search 30 different hashtags in 7 days), Get Searched Instagram Hashtags (the ones used in the last 7 days), Search Instagram Content by User (up to 30 posts per page, newest first), Search Instagram User (profile with biography, website, and follower, following, and post counts).
TikTok operations (they run through TikWM, so save your TikWM API key in Repliz under Setting → TikWM key first): Search TikTok Hashtags, Search TikTok Videos (with publish time and sort filters), Search TikTok Photo Posts, Search TikTok Content by User, List TikTok Comments, List TikTok Comment Replies.

**Repliz Report** `Gold+`
View and retry background job execution reports. Operations: Get All, Get, Retry. Retry runs the automation again with its current settings, or sends your own `Reply Text` instead.

**Repliz Webhook** `Standard+`
Manage the URLs that receive Repliz webhook events, and the events sent to them. Operations: Get All Events, Get Event, Retry Event, Get URLs, Update URLs. Update URLs replaces the whole list, and saves only when every URL answers a test event. To start a workflow from an event, use the n8n Webhook node.

---

### Storage

**Repliz Storage** `Storage+`
Manage files in Repliz cloud storage. Upload media assets for use in scheduled posts, retrieve file info, organize files in folders, and free up space by deleting unused files.
Operations: Get Statistics, Get All Files, Get File, Delete File, Delete Many Files, Initialize Upload, Complete Upload, Move Files, Get All Folders, Create Folder, Rename Folder, Delete Folder. Folders only live in Repliz: moving a file never changes its URL or its place in the storage bucket, and deleting a folder keeps its files outside any folder.

---

### Addons

**Repliz Addon** `Premium+`
Access premium platform features. Operations: Get Addon Allocation, Get TikTok Trending Music, Get TikTok Locations, Get Instagram Audio, Get Shopee Products, Get WhatsApp Channels, Get Telegram Channels, Get Pinterest Boards, Create Pinterest Board, Update Pinterest Board, Delete Pinterest Board, Get YouTube Playlists, Create YouTube Playlist, Update YouTube Playlist, Delete YouTube Playlist, Get Instagram Profile, Get Link Metadata. A new board is public, and Create Pinterest Board returns it ready to use as the schedule board. Deleting a board deletes every pin in it on Pinterest. A new playlist is public unless Visibility says otherwise, and deleting a playlist keeps its videos on the channel. Get Instagram Profile takes the `senderId` of an Instagram chat and returns `isFollower` (the user follows the account) and `isFollowing` (the account follows the user), only for users who have messaged the account.

---

## Installation

### Via n8n UI (Self-Hosted)

1. Go to **Settings > Community Nodes**.
2. Click **Install a new node**.
3. Enter `n8n-nodes-repliz` and click **Install**.
4. Restart n8n if prompted.

### Manual

```bash
npm install n8n-nodes-repliz
```

---

## Credentials

All nodes require a **Repliz API** credential with the following fields:

| Field        | Required | Description                          |
| ------------ | -------- | ------------------------------------ |
| Access Key   | Yes      | Your Repliz API access key           |
| Secret Key   | Yes      | Your Repliz API secret key           |
| API Base URL | No       | Defaults to `https://api.repliz.com` |

To obtain your API keys, log in to your Repliz dashboard and navigate to **Settings > API**.

---

## Usage Notes

### Schedule — Payload Fields

The **Create** and **Update** operations on `Repliz Schedule` accept several JSON fields:

**Medias** — Array of media objects to attach:

```json
[
  {
    "type": "image",
    "url": "https://storage.repliz.com/image.png",
    "thumbnail": "https://storage.repliz.com/thumb.png",
    "alt": ""
  }
]
```

**Replies** — Array of auto-comments to post after publishing, for Threads and X. `delay` is the minutes a reply waits after the post before it, `0` or left out posts it right away. A `delay` can't be less than the one of the reply before it, and all of them together can't exceed `1440` (24 hours):

```json
[
  {
    "type": "text",
    "description": "Thanks for watching!",
    "delay": 0
  },
  {
    "type": "text",
    "description": "Missed the post? Here it is again.",
    "delay": 100,
    "textAttachment": {
      "text": "The full story, up to 10,000 characters, attached under this reply on Threads.",
      "link": "https://repliz.com"
    }
  }
]
```

A Threads `text` reply can carry its own `textAttachment`, like `additionalInfo.textAttachment` of the main post. X ignores it.

**Automation** — The automation of this post when it isn't from a template: an object with `delete`, `reply`, `like`, `message` and `story`, each one with `isActive`. The modules are described in [Automation Config](https://docs.repliz.com/api/guides/automation-config). `Template ID` is used when both are set. On **Update**, leaving both empty keeps the saved automation, and `null` removes it.

**Additional Info** — Tags, mentions, music, products, collaborators, Instagram share-to-feed and trial reel options, and YouTube privacy. `music` takes a TikTok track (Get TikTok Trending Music) for TikTok, or an Instagram audio (Get Instagram Audio) for an Instagram video or reel of an account with Music & Research turned on:

```json
{
  "isAiGenerated": false,
  "isDraft": false,
  "isShareToFeed": false,
  "privacy": "public",
  "trialParams": { "graduationStrategy": "" },
  "tags": ["marketing"],
  "mentions": ["replizofficial"],
  "collaborators": [],
  "products": [],
  "music": {
    "id": "",
    "artist": "",
    "name": "",
    "thumbnail": "",
    "volume": { "video": 50, "music": 100 }
  },
  "link": ""
}
```

**WhatsApp / Telegram Channel / Pinterest Board** — For WhatsApp and Telegram (Text, Image, Video), pass an item from `Repliz Addon` → **Get WhatsApp Channels** or **Get Telegram Channels** to post to that channel or group; it is sent as `additionalInfo.channel`. Leave it `{}` to post as a WhatsApp Status or Telegram Story. A channel gets a normal post and a group a message in its chat; turn on **Post as Channel or Group Status / Story (WhatsApp, Telegram)** to post it as their Status (WhatsApp) or Story (Telegram) instead, which disappears after 24 hours. That needs an item with `isStatusSupported: true`: every WhatsApp group, the WhatsApp channels WhatsApp has turned it on for, and the Telegram channels and groups with boosts where the account can post stories. To post to several channels or groups, create one schedule per item (e.g. `Split Out` the `docs` field first). Keep `type` for Telegram: its channel and group IDs (`-100...`) look the same.

```json
{
  "id": "120363413774168194@newsletter",
  "name": "Boom",
  "picture": "https://pps.whatsapp.net/...",
  "type": "channel"
}
```

**Pinterest Board** — Pinterest schedules (Image, Video, Album) always need a board. Pass an item from `Repliz Addon` → **Get Pinterest Boards** (or the result of **Create Pinterest Board**) in the same **WhatsApp / Telegram Channel / Pinterest Board** field, with `"type": "board"`; create one schedule per board. The **Title** is the pin title (max 100 characters), the caption max 800 characters, `medias[0].alt` the alt text, and `link` in **Additional Info** the destination URL the pin opens. An album is a carousel of 2 to 5 images.

```json
{
  "id": "1006921296753698211",
  "name": "Social Media Tips",
  "picture": "https://i.pinimg.com/400x300/...",
  "type": "board"
}
```

**YouTube Privacy** — For YouTube videos, the **Privacy (YouTube)** field sets who can watch the video: `Public` (default), `Unlisted` (only people with the link), or `Private` (only the channel owner). It is sent as `additionalInfo.privacy`. Private videos are not listed in Repliz Content, so their automation and statistics do not run.

**TikTok Location** — For TikTok images, videos and albums, the **Location (TikTok, JSON)** field shows a place, city or country on the post. Pass an item from `Repliz Addon` → **Get TikTok Locations** of the same account, for example `{{ $json.docs[0] }}`. It is sent as `additionalInfo.location`. Leave it `{}` for none. TikTok doesn't take a location on a draft.

**YouTube Playlists** — For YouTube videos, the **Playlists (YouTube, JSON)** field adds the video to up to 5 playlists of its channel right after it is published. Pass the items from `Repliz Addon` → **Get YouTube Playlists** (or the result of **Create YouTube Playlist**) of the same account (each channel has its own playlists), for example `{{ $json.docs.slice(0, 2) }}`. It is sent as `additionalInfo.playlists`. When a playlist can't take the video, the schedule stays published and its `playlistErrorMessage` names the playlist and the reason.

**Instagram Trial Reel** — For Instagram videos (Reels), the **Trial Reel (Instagram)** field posts the Reel as a trial reel, shown to non-followers first: `Manual` (`MANUAL`, you share it with your followers from the Instagram app) or `Automatic (Performance)` (`SS_PERFORMANCE`, Instagram shares it with your followers if it performs well). It is sent as `additionalInfo.trialParams.graduationStrategy`. `Off` (default) posts a regular Reel.

**Threads Text Attachment** — For Threads text posts, the **Text Attachment (Threads)** field attaches a long text, up to 10,000 characters, under the post. It opens like an article, so the post can say more than the 500-character caption. **Text Attachment Link (Threads)** adds an optional link at its end. They are sent as `additionalInfo.textAttachment.text` and `additionalInfo.textAttachment.link`, on the main post only, and the text is posted without styles. Leave the text empty for no attachment.

### WhatsApp — QR Code Connection Flow

WhatsApp uses a QR code session instead of an OAuth redirect. Build the flow with `Repliz Account WhatsApp`:

1. **Create Session** — creates a new session and returns `{ "token": "..." }`. This session token is used by every following step.
2. **Get Session** (loop) — call it with the session token, then `IF` `isConnected` is `true` go to step 3, otherwise `Wait` a few seconds and run Get Session again. Each run returns the latest `qrcode` (base64 PNG) to scan from WhatsApp > Linked Devices; use n8n's `Convert to File` node to turn it into an image. Cap the number of loops and start a new session if it never connects.
3. **Connect** / **Reconnect** — pass the session token. Connect returns `{ "accountId": "..." }`. Reconnect re-authenticates an existing Repliz `Account ID`; the scanned WhatsApp number must be the same one.

Channels and groups are not connected as separate accounts. To post to one, use the **WhatsApp / Telegram Channel / Pinterest Board** field of `Repliz Schedule` (see above).

### Telegram — QR Code Connection Flow

Telegram follows the same session flow with `Repliz Account Telegram`, plus a password step for accounts with two-step verification:

1. **Create Session** — returns `{ "token": "..." }`, the session token for every following step.
2. **Get Session** (loop) — same loop as WhatsApp until `isConnected` is `true`. Scan the `qrcode` from Telegram > Settings > Devices > Link Desktop Device; it changes every 30 seconds.
3. **Send Password** — only when Get Session returns `isPasswordRequired: true`. Send the account's two-step verification password (`passwordHint` is its hint), then keep looping Get Session. A wrong password returns `400`.
4. **Connect** / **Reconnect** — pass the session token. Connect returns `{ "accountId": "..." }`; Reconnect needs the same Telegram account as the existing Repliz `Account ID`.

Like WhatsApp, Telegram channels and groups are chosen per schedule with the **WhatsApp / Telegram Channel / Pinterest Board** field.

---

## Local Development

```bash
git clone https://github.com/azickri/repliz-n8n.git
cd n8n-nodes-repliz
npm install
npm run build
```

To test locally with an n8n instance:

```bash
npm link
# In your n8n directory:
npm link n8n-nodes-repliz
```

---

## Publishing

Untuk panduan cara mempublikasikan versi baru package ke NPM secara manual, silakan baca [PUBLISHING.md](PUBLISHING.md).

---

## License

[MIT](LICENSE)
