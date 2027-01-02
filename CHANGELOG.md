# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- **Repliz Content**: `Get Collaboration Invites` lists the collaboration invites an Instagram account has not answered yet (`GET /public/content/collaboration`), each with the username of the account that sent it, the caption and the picture or video. `Answer Collaboration Invite` accepts or declines one (`POST /public/content/collaboration/{contentId}`); `Accept Invite` is on by default, and turning it off declines. Both need an Instagram account with Music & Research turned on. Instagram allows 300 reads and 50 answers per account in 24 hours.
- Updated `api.json` with both collaboration endpoints and `BodyAnswerCollaborationDTO`.

- **Repliz Content**: `Quote Post ID (Threads)` on `Create Comment` quotes another Threads post in the comment, sent as `quotePost.id`. Use the ID of a post from Repliz Research, for example `Get Threads Content by URL`. It works together with an image, a video and `Reply To Comment ID`. Other platforms return an error.
- Updated `api.json` with `quotePost` on `POST /public/content/{contentId}/comment` (`ObjectQuotePost`).

- **Repliz Research**: `Search Instagram Content by Hashtag` lists the public posts of an Instagram hashtag (`GET /public/research/instagram/content/hashtag`), `Top` or `Recent (Last 24 Hours)`, up to 30 per page with `Next Token`. Instagram doesn't say who posted them, so `owner` is empty. `Get Searched Instagram Hashtags` lists the hashtags the account searched in the last 7 days, out of the 30 Instagram allows (`GET /public/research/instagram/hashtag`). Both need an Instagram account with Music & Research turned on.
- Field descriptions follow the current API: X credits used by `Get All`, `Get Comments` and `Get Statistics` in **Repliz Content**, the URLs `Redirect URL` takes in the **Repliz Account** platform nodes, and the 60-minute limit of `delay` in the automation configuration.
- Updated `api.json` with both hashtag endpoints, `maximum` on `ConfigDelay`, and the current descriptions of the account, content and schedule endpoints.

- **Repliz Webhook** node (`API Webhook` Standard+): `Get All Events`, `Get Event` and `Retry Event` read and resend the webhook events of the last 7 days, and `Get URLs` and `Update URLs` read and set the URLs that receive them, each with its token. `Update URLs` replaces the whole list and saves only when every URL answers a test event, so the workflow behind an n8n Webhook URL must be active.
- Updated `api.json` with `GET`/`PUT /public/webhook`, `GET /public/webhook/endpoint`, `GET /public/webhook/{webhookId}`, `POST /public/webhook/{webhookId}/retry`, `BodyUpdateWebhookDTO` and `BodyWebhookItemDTO`.

- **Repliz Schedule**: `Location (TikTok, JSON)` shows a place, city or country on a TikTok `image`, `video` or `album`, sent as `additionalInfo.location`: `{ "id": "...", "name": "...", "address": "..." }`. TikTok needs both `id` and `name`, and doesn't take a location on a draft. Leave `{}` for none.
- **Repliz Addon**: `Get TikTok Locations` searches the locations a connected TikTok account can show on its posts (`id`, `name`, `address`, up to 20), for the field above.
- Updated `api.json` with `GET /public/addon/tiktok/location`, `location` in `ScheduleAdditionalInfo` (`ScheduleAdditionalInfoLocation`) and the TikTok location example on `POST /public/schedule`.

- **Repliz Template Automation** and **Repliz Account**: in the automation configuration, `chat` takes a `condition`, which picks the DMs that get an answer. With `type` `ai` and a `prompt`, the AI decides, for example "Answer questions about products, prices and orders. Ignore everything else". With `type` `keyword`, only messages with one of `keywords` are answered. The AI uses the provider or Repliz tokens of the account owner, about 650 tokens per message, and when it is not sure, the message is answered. Without `condition`, every message is answered as before.
- **Repliz Chat**: a message the AI left out comes with `skipReason` in `Get Messages`.
- Updated `api.json` with `ConfigConditionChat`, used by `condition` in `ConfigAutomationChat`.

- **Repliz Schedule**: `Post as Channel or Group Status / Story (WhatsApp, Telegram)` (was `Post as Group Status (WhatsApp)`; workflows keep working) also posts a Story as a Telegram channel or group, and a Status of a WhatsApp channel. Before, it was ignored there, so a workflow that has it on for those now posts a Story or Status. Sent as `additionalInfo.channel.isStatus`.
- **Repliz Addon**: `Get WhatsApp Channels` and `Get Telegram Channels` return `isStatusSupported`, which tells if a channel or group can take a Status or Story.
- Updated `api.json` with `isStatusSupported` on both channel lists and the Channel Status and Story examples on `POST /public/schedule`.

- **Repliz Schedule**: `Automation (JSON)` sets the automation of one post without a template, for example a DM with that post's own link, sent as `automation`. It takes the same object as `Automation Config (JSON)` in Repliz Automation. `Template ID` is used when both are set. On `Update`, leaving both empty keeps the saved automation, as before, and `null` removes it.
- **Repliz Template Automation**: `Sync Schedules` on `Update` also sets the new configuration on the schedules made with the template that are not published yet, failed ones included, sent as `isSyncSchedule`. Schedules whose automation was changed by hand and published posts stay as they are. Off by default.
- Updated `api.json` with `automation` on `BodyCreateSchedulePublicDTO` and `BodyUpdateSchedulePublicDTO`, and `isSyncSchedule` on `PUT /public/template/{templateId}`.

- **Repliz Automation**, **Repliz Template Automation**, **Repliz Account** and **Repliz Schedule**: in the automation configuration, `condition` of `reply` and `message` takes `type` `ai` and a `prompt`, so the AI picks which comments get an answer, for example "Ignore spam and people who only tag a friend". It uses the AI provider or Repliz tokens of the account owner, about 500 tokens per comment. When the AI is not sure, the comment is answered. `type` is `keyword` when left out, so saved configurations keep working as they do.
- **Repliz Comment**: a comment the AI left out stays `pending` and comes with `skipReason` in `Get All` and `Get`.
- Updated `api.json` with `ConfigConditionComment`, used by `condition` in `ConfigAutomationReply` and `ConfigAutomationMessage`.

- **Repliz Automation**, **Repliz Template Automation** and **Repliz Account**: the automation configuration takes `opening.additional.isSkipFollower` (Instagram). People who already follow the account when they tap the first message's button get the message with the links straight away, without the second message. It needs an active first message and is off when left out.
- Updated `api.json` with `isSkipFollower` on `ConfigOpeningAdditional`.

- **Repliz Schedule**: `Privacy (YouTube, TikTok)` (was `Privacy (YouTube)`; workflows keep working) also sets who can see a TikTok `video`, `image` or `album`: `Public`, `Friends (TikTok)` (followers the account follows back), `Followers (TikTok)` (for private TikTok accounts) or `Private`. Before, it was ignored on TikTok, so a workflow that sends `Private` to a TikTok account now posts for the account owner only. A TikTok post that isn't public has `postId` `PRIVATE_TIKTOK` and no `postUrl`, and automation and the first comment don't run on it. `Friends` and `Followers` on YouTube return `400`.
- Updated `api.json` with `friends` and `followers` in `privacy` on `ScheduleAdditionalInfo`.

- **Repliz Account**: `Get Statistics` works for Business Profile accounts: the location's `averageRating` and `totalReviewCount`, the last 28 days in `summary` and per day in `metrics` (views on Google Maps and Search by mobile and desktop, direction requests, call, website and message clicks, bookings and menu clicks), and up to 20 `topKeywords` people searched for in `keywordMonth`. A keyword few people used has `impressions` `null` and a `threshold` its count is below. There are no statistics per post.
- Updated `api.json` with the Business Profile example on `GET /public/account/{accountId}/statistic`.

- **Repliz Chat**: `Send Message` has `Send as Human Agent (Facebook, Instagram)`, which replies up to 7 days after the person's last message instead of 24 hours, sent as `isHumanAgent`. Off by default. Meta allows it only for replies sent by a person on your team, not for automatic replies or promotions, and can restrict an account that misuses it. It changes nothing within the first 24 hours or on TikTok and Telegram.
- Updated `api.json` with `isHumanAgent` on `BodySendMessageDTO` and a `Reply as Human Agent` example.

- **Repliz Schedule**: `Post as Group Status (WhatsApp)` posts a text, image or video to a WhatsApp group as a Group Status, which only the members of the group see and which disappears after 24 hours, instead of a message in the group chat. Sent as `additionalInfo.channel.isStatus`. A poll can't be a Group Status.
- Updated `api.json` with `isStatus` in `ScheduleAdditionalInfoChannel` and the Group Status example on `POST /public/schedule`.

- **Repliz Research**: `Search Threads Content by Mention` lists the public Threads posts and replies that mention a connected account, newest first (`GET /public/research/threads/content/mention`), with `Since` and `Until` filters and `Next Token` for the next page. Posts from private profiles are not included, and a Threads account connected before November 11, 2026 has to be reconnected once.
- Updated `api.json` with `GET /public/research/threads/content/mention`.

- **Repliz Schedule**: `Playlists (YouTube, JSON)` adds a YouTube `video` to up to 5 playlists of its channel right after it is published, sent as `additionalInfo.playlists`: `[{ "id": "...", "name": "..." }]`, each playlist once. Each channel has its own playlists. When a playlist can't take the video, the schedule stays published and `playlistErrorMessage` names the playlist and the reason. More than 5 returns `400`.
- **Repliz Addon**: `Get YouTube Playlists` lists the playlists of a connected YouTube channel (`id`, `name`, `description`, `picture`, `privacy`, `videoCount`), for the field above.
- **Repliz Addon**: `Create YouTube Playlist`, `Update YouTube Playlist` and `Delete YouTube Playlist` add, edit and delete the playlists of a connected YouTube channel, like the Pinterest board operations. Create takes a name (up to 150 characters), an optional description and `Visibility` (public by default) and returns the playlist, ready for the field above. Update only changes the fields you add and keeps the rest; delete keeps the videos on the channel.
- Updated `api.json` with `GET` and `POST /public/addon/youtube/playlist`, `PUT` and `DELETE /public/addon/youtube/playlist/{playlistId}` (`BodyCreateUpdateYouTubePlaylistDTO`), `playlists` in `ScheduleAdditionalInfo` (`ScheduleAdditionalInfoPlaylist`), `playlistErrorMessage` in the description of `GET /public/schedule/{scheduleId}` and the YouTube playlist example on `POST /public/schedule`.

- **Repliz Schedule**: polls on WhatsApp, Telegram, Threads, X (Twitter) and LinkedIn. `Poll Options` (was `Poll Options (Instagram)`; workflows keep working) also shows for post type `text`, sent as `additionalInfo.poll`, with `Description` as the question. New fields: `Poll With Multiple Answers (WhatsApp, Telegram)` lets people pick more than one option, and `Poll Duration (X, LinkedIn)` keeps voting open for 1, 3 or 7 days (default 3). WhatsApp and Telegram take 2 to 12 options of up to 100 characters, in a channel or a group only, so set the channel field. Threads and X take 2 to 4 options of up to 25 characters, LinkedIn 2 to 4 of up to 30. The question is at most 255 characters on WhatsApp, 300 on Telegram and 140 on LinkedIn. On Threads, a post takes a poll or a text attachment, not both. A poll outside these limits returns `400`.
- Updated `api.json` with `isMultipleAnswer` and `durationDays` in `ScheduleAdditionalInfoPoll` and the text poll example on `POST /public/schedule`.

- **Repliz Comment** and **Repliz Content**: `Reply` and `Create Comment` can send a video instead of an image on Threads (MP4 or MOV) and X (Twitter, MP4 only): `Video URL`, `Video MIME Type`, `Video Duration (seconds)` and an optional `Video Thumbnail URL`, sent as `video`. The request waits up to about 40 seconds while the platform processes the video; when it isn't ready by then it fails and nothing is posted. Other platforms return `400`.
- Updated `api.json` with `video` on `POST /public/comment/{commentId}` and `POST /public/content/{contentId}/comment` (`BodyReplyCommentDTO`, `BodyCreateCommentDTO`).

- **Repliz Account**: connect links. `Create Link` makes a link (`url`) a client opens to connect their own account to your workspace, without a Repliz login or sharing a password: pick the `Platforms` (WhatsApp and Telegram aren't supported), `Max Accounts` (1 to 20, each uses an account slot), `Valid For` (1, 3, 7 or 30 days) and `Tags` for every account that joins. `Create Reconnect Link` makes one for an `Account ID` that has to be reconnected. `Get Links` (filter by `Link Status`) and `Get Link` show each link's `status` and the `accounts` connected through it, and `Expire Link` ends a link early. Every account that joins sends the `account_connected` webhook.
- Updated `api.json` with `GET /public/account/link`, `GET /public/account/link/{linkId}`, `POST /public/account/link`, `POST /public/account/link/reconnect` and `PUT /public/account/link/{linkId}/expire` (`BodyCreateLinkAccountDTO`, `BodyCreateReconnectLinkAccountDTO`).

- **Repliz Account Business Profile** (new node, Gold+): connect Business Profile locations through the Repliz OAuth API. Operations: `Authorize` (the Google sign-in URL), `Exchange Token` (the code from the redirect for a token), `Get Locations` (the verified locations the login manages, each with `id` and `accountId`), `Connect` (`Location ID`, `Business Profile Account ID` and the token; each location becomes its own `google_business` account) and `Reconnect` (the same location with a new token). Connect and Reconnect turn on review notifications and bring in the recent reviews that still wait for a reply.
- Updated `api.json` with `GET /public/account/google-business/authorize`, `POST /public/account/google-business/exchange`, `GET /public/account/google-business/location`, `POST /public/account/google-business/connect` and `POST /public/account/google-business/connect/{accountId}` (`BodyExchangeAccountGoogleBusinessDTO`, `BodyConnectAccountGoogleBusinessDTO`, `BodyReconnectAccountGoogleBusinessDTO`).

- **Repliz Schedule**: new fields for Business Profile posts, `text` or `image` with one photo. `Business Post Type (Business Profile)` picks an Update, an Event or an Offer, sent as `additionalInfo.postType`. `Event Start` and `Event End` take the local time of the business as `YYYY-MM-DDTHH:mm`, sent as `additionalInfo.event`. `Offer Coupon Code`, `Offer Redeem URL` and `Offer Terms` are sent as `additionalInfo.offer`. `Button` (Book, Order Online, Buy, Learn More, Sign Up or Call Now) with `Button URL` is sent as `additionalInfo.button`, on an update or event only. An event or offer needs `Title` as its name; an update needs `Description`, up to 1,500 characters.
- **Repliz Account**: `Platform Types` on `Get All` has `Business Profile` (`google_business`), one location per account.
- **Repliz Content**: `Get All`, `Get` and `Delete` work on Business Profile accounts: the posts of the location, 25 per page, each with `googleBusiness` { `postType` (standard, event or offer), `state` (live, processing, rejected, scheduled or recurring) } and the event or offer name in `title`. A video has a still from Google as its `thumbnail` and a playable MP4 as its `url`. These posts have no comments and no statistics.
- **Repliz Content**: `Get All` takes `Content Type` `review` on Business Profile accounts, to list the customer reviews of the location, 50 per page, most recently updated first. Each review has `review` { `rating` (1 to 5), `reply` (your reply, with `text` and `updatedAt`, or `null`), `updatedAt` }, `owner` is the customer and `description` the text of the review; the response adds `summary` { `averageRating`, `totalReviewCount` }. `Create Comment` with the review ID as `Content ID` replies to it, replacing the reply before, and `Delete Comment` with the review ID as both `Content ID` and `Comment ID` deletes your reply. A review itself can't be deleted.
- **Repliz Comment**: `Reply` on a Business Profile review in the inbox now posts the reply (it returned `404` before) and replaces the one before. `Delete` on a review returns `400` `Google reviews can't be deleted, they belong to the reviewer` (before, it removed only the copy in Repliz).
- Updated `api.json` with `additionalInfo.postType`, `event`, `offer` and `button` (`ScheduleAdditionalInfoEvent`, `ScheduleAdditionalInfoOffer`, `ScheduleAdditionalInfoButton`), `google_business` in the `types` filter of `GET /public/account` and the examples of `GET /public/account/count` and `GET /public/account/tag`, the Business Profile note on `GET /public/content`, `review` in its `type` enum, and the Business Profile notes on `POST /public/content/{contentId}/comment`, `DELETE /public/content/{contentId}/comment/{commentId}`, `POST /public/comment/{commentId}` and `DELETE /public/comment/{commentId}`.

- **Repliz Schedule**: new fields `Poll Options (Instagram)` and `Poll With No End Date (Instagram)` put a poll in the caption of an Instagram `image`, `video`, `reel` or `album`, sent as `additionalInfo.poll`. One option per line, 2 to 4 options of 1 to 25 characters; the caption is the question, so `Description` is required. Instagram only takes a poll from an account with Music & Research turned on; on any other Instagram account the schedule fails when it is published. If Instagram publishes the post without the poll, the schedule has `pollErrorMessage`.
- **Repliz Schedule**: a published schedule has `postUrl`, the link to the post on the platform, in `Get All` and `Get`. A story, a draft, and posts on WhatsApp and Telegram have none; on Instagram and Threads it is set a moment after the post is published.
- **Repliz Content**: `Get Statistic` of an Instagram post has `poll` with the results of a poll in its caption: each option's `text` and `percentage` (0-1), `totalVotes` and `expiresAt`. It's `null` for a post without a poll, for a story, and on an account without Music & Research.
- Updated `api.json` with `additionalInfo.poll` (`ScheduleAdditionalInfoPoll`), the poll example on `POST /public/schedule`, `postUrl` on `GET /public/schedule`, and `poll` on `GET /public/content/{contentId}/statistic`.

- **Repliz Content**: `Get All` takes `Content Type` `reply` on Threads accounts, to list the replies the account wrote, on its own posts and on other people's. Every Threads item in `Get All` and `Get` has `additionalInfo` { `isReply`, `parentId`, `rootId` }; pass `parentId` to Repliz Research `Get Threads Content by ID` to read the post a reply answers. `Content Type` `story` on an account that isn't Instagram, or `reply` on one that isn't Threads, now returns `400` (before, it was ignored).
- Updated `api.json` with the new `type` description on `GET /public/content`.

- **Repliz Comment**: new operation `Get Thread`, which returns what a reply inside another comment answers, read live from the platform, one item per comment, oldest first. On Facebook, Instagram, TikTok and LinkedIn: the parent comment, then the replies under it posted before this comment (up to 50). On Threads: the chain of replies above it, up to 10 levels. Each item has `isOwner` (written by the connected account), and `commentId` and `status` when that comment is also stored in Repliz. A comment on the post itself returns nothing.
- **Repliz Comment**: a reply inside another comment has `comment.parentId` in `Get All`, `Get` and the `comment` webhook event. Comments stored before this change don't have it.
- **Repliz Comment**: `Reply` on a comment with `parentId` now posts under the parent comment on Facebook, Instagram, TikTok and LinkedIn, where replies are one level deep; on Threads it still answers the comment itself.
- Updated `api.json` with `GET /public/comment/{commentId}/thread` and the `parentId` notes on `GET /public/comment` and `POST /public/comment/{commentId}`.

- **Repliz Schedule**: `isAiGenerated` in `Additional Info` now also labels Instagram posts of every type (`image`, `video`, `reel`, `album`, `story`) with Instagram's AI info label. On an `album` it labels the carousel, not each item.
- Updated `api.json` with the new `isAiGenerated` description.

- **Repliz Report**: `Retry` has an optional `Reply Text`, sent instead of the reply of the automation, exactly as written (no AI, no spintax), for example a shorter reply after the platform turned one down for being too long. It works on `reply`, `mention`, `message`, `chat` and `story` reports, also when their automation is gone; a `delete` or `like` report returns `400` `this report has no reply text to edit`. The automation itself isn't changed.
- **Repliz Report**: `Retry` without `Reply Text` now follows the automation as it is set up now for `text` and `keyword` replies too: the text as it is now is sent and a keyword is matched again (the text of the failed attempt when nothing matches anymore). Before, the failed text was sent again, so a reply that was too long kept failing after the automation was changed. A `chat` report still sends the failed text again. When the post and the account no longer have that automation, it returns `400` `automation not found` (before: nothing happened).
- Updated `api.json` with `text` on `PUT /public/report/{reportId}/retry` (`BodyRetryReportDTO`).

- **Repliz Research**: new operation `Get Threads Content by ID` (Gold+), which returns one Threads post from its `Content ID`, for example the post a reply answers. The ID is numbers only; for a post link, use `Get Threads Content by URL`. A post Threads doesn't let the account read, such as a deleted one, returns the error from Threads.
- **Repliz Research**: Threads posts have `additionalInfo` { `isReply`, `parentId`, `rootId` } in `Search Threads Content by Keyword`, `Search Threads Content by User`, `Get Threads Content by URL` and `Get Threads Content by ID`. `parentId` is the post it answers and `rootId` the first post of the thread; on a post that isn't a reply, `isReply` is `false` and both IDs are empty.
- Updated `api.json` with `GET /public/research/threads/content/{contentId}` and `additionalInfo` in the Threads research examples.

- **Repliz Research**: new operations `Search Instagram Content by User` and `Search Instagram User` (Gold+). `Search Instagram Content by User` lists the posts of another Instagram account by `Username` (with or without `@`), up to 30 per page, newest first, with caption, type (`image`, `video` or `album`), media, owner, link, like and comment count and publish time; pass the `nextToken` of the response to `Next Token` for the next page, empty on the last page. `Search Instagram User` returns the profile: `name`, `username`, `picture`, `biography`, `website` and `statistic` { `follower`, `following`, `media` }. `Account ID` is a connected Instagram account with Music & Research turned on (`Authorize Music & Research` and `Connect Music & Research` in Repliz Account Instagram), otherwise it fails with `400` `turn on music and research for this instagram account first`. They use Instagram Business Discovery, so only Business and Creator accounts can be looked up; personal and private accounts return the error from Instagram.
- Updated `api.json` with `GET /public/research/instagram/content/user` and `GET /public/research/instagram/user`.

- **Repliz Comment**: Threads posts that mention an account now come into the comment inbox too, with `type: mention`. `Get All` has a new `Type` filter (`Comment` or `Mention`, both when not set). `Reply` answers under the mentioning post like a comment. `Delete` fails with `400` `mentions can't be deleted, the post belongs to another threads user`, since only its author can delete it.
- **Repliz Account** and **Repliz Template Automation**: the config takes `mention` (Threads, optional) to reply under Threads posts that mention the account, with the same fields as `reply`: `text`, `keyword` or `ai`, `image`, `condition`, `exception`, `delay`, `limit` and `knowledgeIds`. `isIncludeContentContext` gives the AI the first post of the thread when the mention is a reply, and `limit` counts per person for the whole account. Replies stop while the account is over the Threads limit of 30 actions per hour or 200 per day, and are logged as `mention` reports. Left out, the saved setting is kept. Threads accounts connected before November 11, 2026 must reconnect to receive mentions.
- A new mention reaches your Repliz webhook as a `mention` event, with the same `data` as a `comment` event.
- Updated `api.json` with `type` on `GET /public/comment`, the mention note on `DELETE /public/comment/{commentId}`, and `mention` on `BodyUpdateAutomationAccountDTO` and `ConfigAutomationTemplate`.

- **Repliz Broadcast** (new node, `Premium+`): send one message to many chats of a Facebook, Instagram, TikTok, or Telegram account, for example to follow up the chats nobody answered yet. Operations: `Get All` (filter by `Account IDs` and `Status`: sending, done, canceled), `Get Audience` (`Unreplied` or `All Chats` of an account, with `Search`; on Facebook, Instagram, and TikTok only chats whose last message from the person is under 24 hours old), `Get`, `Get Recipients` (filter by `Status`: waiting, sent, skipped, failed), `Create`, `Cancel`, and `Delete`. `Create` sends to the `Whole Audience` (its 1,000 newest chats) except `Excluded Chat IDs`, or to the picked `Chat IDs`, one chat at a time with a `Delay` of 5 seconds to 1 hour. `Text` supports `{name}` and `{Hi|Hello}` (up to 1,000 characters), and `Media` adds one image or video on Facebook, Instagram, and Telegram. Each chat is checked again just before its turn, and is skipped when its 24-hour window closed or, with `Unreplied`, when it was answered first. One broadcast runs per account at a time (`409`).
- Updated `api.json` with `/public/broadcast` (`GET`, `POST`), `/public/broadcast/audience`, `/public/broadcast/{broadcastId}` (`GET`, `DELETE`), `/public/broadcast/{broadcastId}/recipient`, and `PUT /public/broadcast/{broadcastId}/cancel` (`BodyCreateBroadcastDTO`, `BodyBroadcastMediaDTO`).

- **Repliz Schedule**: `Post as Draft (TikTok, Facebook)` switch, sent as `additionalInfo.isDraft`. On Facebook the post is saved in the Page drafts of Meta Business Suite instead of being published, for text, image, video, reel, album and link (a Story is published as usual); on TikTok it goes to the TikTok app inbox as before. Automation and First Comment do not run on a draft. The switch only turns the draft on, so an `isDraft` already set in **Additional Info** keeps working.
- Updated `api.json` with the Facebook text of `additionalInfo.isDraft` and `firstComment` and the `Post as Draft (TikTok and Facebook)` example on `POST /public/schedule`.

- **Repliz Content**: `Get Statistics` on Facebook returns `insight.video` for a reel or video the Page uploaded itself: `type` (`reel` or `video`), `length`, `averageWatchTime` and `watchTime` in seconds, and `retention` ({ `second`, `percentage` 0-1 }, like TikTok). A reel adds `plays`, `replays` and `follows`, a video adds `views` (3 seconds) and `completeViews` (97%). It is `null` for other posts and for a video shared from another Page.
- Updated `api.json` with the Facebook Reels and Facebook Video examples and the `insight.video` description on `GET /public/content/{contentId}/statistic`.

- **Repliz Content**: `Get Comments` returns `likeCount` on each comment, its likes on Facebook, Instagram, TikTok, YouTube and X, or `null` on Threads and LinkedIn.
- Updated `api.json` with `likeCount` in the `GET /public/content/{contentId}/comment` example and description.

- **Repliz Storage**: folders, like a drive, for example one per brand or social media account. New operations `Get All Folders` (each folder with `file` { `total`, `used` }), `Create Folder` (`Name` up to 50 characters and unique, case-insensitive; up to 100 folders), `Rename Folder`, `Delete Folder` (its files are kept, outside any folder) and `Move Files` (up to 100 `File IDs`, empty `Target Folder ID` takes them out of their folder). Folders only live in Repliz, so moving a file never changes its URL or its place in the storage bucket. `Get All Files` filters by `Folder ID` (`none` for files outside any folder) and `Initialize Upload` takes an optional `Folder ID`. Files have `folderId`.
- Updated `api.json` with `/public/storage/folder` (`GET`, `POST`), `/public/storage/folder/{folderId}` (`PUT`, `DELETE`) and `PUT /public/storage/file/folder` (`BodyCreateFolderDTO`, `BodyUpdateFolderDTO`, `BodyMoveFilesDTO`), `folderId` on `GET /public/storage/file` and `BodyInitFileDTO`, and `folderId` in the file examples.

- **Repliz Account Instagram**: `Authorize Music & Research` and `Connect Music & Research` turn on Music & Research for a connected Instagram account through a Meta Business login: music for scheduled Reels and Instagram research. The user logs in with Facebook or Instagram and picks the account; no account is added and no account slot is used. Comments, messages, automation and webhooks stay on the Instagram connection. Connect fails with `400` when the user did not pick this account. Run both again to reconnect.
- **Repliz Addon**: `Get Instagram Audio` searches Instagram music or original sounds for an account with Music & Research turned on (empty search for trending audio, the only list with more pages).
- **Repliz Schedule**: `music` in **Additional Info** also works on an Instagram video or reel of an account with Music & Research turned on, with an `id` from Get Instagram Audio; the Reel is published with that audio. On other Instagram accounts it is ignored. Accounts with it on have `additional.isUnified: true`.
- Updated `api.json` with `GET /public/addon/instagram/audio`, `GET /public/account/instagram/unified/authorize`, `POST /public/account/instagram/unified/connect/{accountId}` (`BodyConnectInstagramUnifiedDTO`), and the Instagram note on `ScheduleAdditionalInfoMusic`.

- **Repliz Account**, **Repliz Automation** and **Repliz Template Automation**: `story` and `storyMention` take `react` { `isActive`, `emoji` } (Instagram) to react to the story reply or story mention with ❤️, 🔥, 😍, 😂, 👍 or 🙏, together with the answer (after `delay`), also when `limit` skips the answer. Left out, the saved setting is kept.
- Updated `api.json` with `react` on `ConfigAutomationStory` and `ConfigAutomationStoryMention` (`ConfigReact`), and the Facebook-only note on `ConfigOpeningInput.type`.

- **Repliz Account**, **Repliz Automation** and **Repliz Template Automation**: `opening` takes `input` { `isActive`, `type`, `text`, `retryText`, `tag` } (Instagram and Facebook) to ask for an email or phone number after a button tap, before `webUrl`. `type` is `email` or `phone`, `text` is the question and `retryText` goes out after an invalid answer (both up to 640 characters, `{name}` and `{Hi|Hello}` supported), and `tag` (up to 30 characters) is added to the contact. A valid answer is saved to the contact, then `webUrl` is sent; after 3 invalid answers `webUrl` is sent anyway. It needs `postback` or `additional` active. The steps are `chat` reports with `isInput: true`, which `Retry` turns down with `400`.
- **Repliz Contact**: contacts have `email` and `phone`. `Update` takes `Email` and `Phone` (empty removes one), and `Get All` and `Count` filter by `Source` (`comment` or `chat`) and `Has` (`email` or `phone`). `Search` also matches the email and phone number.
- A valid answer to the email or phone question reaches your Repliz webhook as a `contact_input` event with `input`, `contact` and `chat`.
- Updated `api.json` with `input` on `ConfigOpening` (`ConfigOpeningInput`), `email` and `phone` on `BodyUpdateContactDTO`, and `source` and `has` on `GET /public/contact` and `GET /public/contact/count`.

- **Repliz Account**, **Repliz Automation** and **Repliz Template Automation**: `opening.webUrl` takes `followUp` { `isActive`, `delay`, `text` } (Instagram and Facebook) to send one reminder with the same links when none of them was tapped after `delay` seconds (600, 1800, 3600, 10800, 21600, 43200 or 82800). `text` is up to 640 characters, `{name}` and `{Hi|Hello}` supported, and goes out with the same link buttons or before the same cards. It needs `isTrackLink`, and on a DM to a commenter it only goes out when the opening starts with a message with a button. Skipped when a link was tapped, the chat is paused, or the last message of the person is over 24 hours old. A sent reminder is a `chat` report with `isFollowUp: true`, which `Retry` turns down with `400`.
- Updated `api.json` with `followUp` on `ConfigOpeningWebUrl` (`ConfigOpeningFollowUp`).

- **Repliz Account**: `Update Automation` takes `starter` (Instagram and Facebook) for DM Starters. `questions` holds up to 4 questions shown in an empty chat in the mobile app (ice breakers), each with its own answer, as `text` (`{name}` and `{Hi|Hello}` supported) or an `opening` with buttons; they replace the FAQ set in the Instagram or Facebook app, and a question without an answer is not shown. `links` holds up to 20 chat links with a `ref` (letters, numbers, `-`, `_` and `=`, unique per account), answered when someone opens `https://ig.me/m/<username>?ref=<ref>` or `https://m.me/<page id>?ref=<ref>`; on Instagram the link opens the chat only when tapped inside the Instagram app, and a new chat through a link needs at least one question. Send the `id` values back unchanged. Left out, the saved setting is kept. A repeated `ref` fails with `400`.
- Updated `api.json` with `starter` in `BodyUpdateAutomationAccountDTO` (`ConfigAutomationStarter`, `ConfigStarterQuestion`, `ConfigStarterLink`).

- **Repliz Keyword Watch** (new node, Gold+): find new Threads posts by other people that contain every word of a keyword (in `Keyword` mode), and optionally fit a description in plain words, and reply to them. `Criteria` is read by the AI of Setting AI in Repliz (own key or Repliz tokens, set up first), up to 2,000 posts per account a day; left empty, every post with the keyword is kept and `Sending` can only be `Review First`. `Excluded Words` skips posts with any of up to 20 words, without AI. `Include Replies` in `Filter` also keeps replies inside other threads; off keeps only main posts. Operations: `Get All`, `Get`, `Create`, `Update` (replaces every setting), `Update Status` (pause or resume), `Delete`, `Get Posts` (filter by `Status`), `Update Draft`, `Send Reply` and `Skip Post`. `Account ID` is the one Threads account that searches, for posts published after it was set, and replies the way `Reply Type` says: `No Reply` (only collect the post), `Text` (`{name}` and `{Hi|Hello}` supported) or `AI` (`AI Prompt` and `Knowledge IDs`, with the AI setting of the Repliz account). `Sending` is `Review First` (drafts to send with `Send Reply`) or `Automatic`, with no default. Replies are paced per account: at most 10 an hour and 50 a day, 3 to 10 minutes apart, and the same person isn't replied to again for 7 days; `Send Reply` over the limit fails with `429` and `retryAt`. `Create` returns `watcherId`, limited per plan (`403`).
- Each post a keyword watch keeps reaches your Repliz webhook as a `keyword_match` event with `watcherId`, the post in `content` and the raw Threads post in `raw`.
- Updated `api.json` with `/public/watcher` (`GET`, `POST`), `/public/watcher/{watcherId}` (`GET`, `PUT`, `DELETE`), `PUT /public/watcher/{watcherId}/status`, `GET /public/watcher/{watcherId}/match`, `PUT /public/watcher/{watcherId}/match/{matchId}`, and `POST .../send` and `.../skip` (`BodySaveWatcherDTO`, `WatcherReplyDTO`, `WatcherFilterDTO`, `BodyUpdateStatusWatcherDTO`, `BodyUpdateWatcherMatchDTO`, `BodySendWatcherMatchDTO`).

- **Repliz Account**, **Repliz Automation** and **Repliz Template Automation**: `limit` in `reply`, `message`, `chat`, `story` and `storyMention` takes `count`, from `1` to `100`, to answer the same person at most `count` times per `value` seconds, counted from their first answer. Optional, `1` by default, so a saved limit keeps answering once per period. An answer that fails to send gives its place back.

- **Repliz Research**: new operation `Get Threads Content by URL`. Put the link of a Threads post (`https://www.threads.com/@username/post/{shortcode}`) and it returns the post with its `id`, ready for `Comment` in Repliz Content to reply to it, or for `Quote Post ID (Threads)` in Repliz Schedule. Repliz looks through the recent posts of the username in the link, so it works for main posts of public profiles with at least 100 followers. Replies, posts of private or smaller profiles, and posts older than the latest 1,000 fail with `404` `post not found in the posts of @username`. A short `/t/{shortcode}` link fails with `400`. Gold+.
- Updated `api.json` with `GET /public/research/threads/content`.

- **Repliz Schedule**: new switch `Made for Kids (YouTube)` (`additionalInfo.isMadeForKids`, Video) that tells YouTube the video is made for kids (COPPA). YouTube turns off comments on such a video, so `First Comment` is not posted on it. Off sends no audience, as before, and other platforms ignore it.
- Updated `api.json` with `isMadeForKids` on `ScheduleAdditionalInfo` and in the YouTube Privacy example.
- **Repliz Schedule**: new field `Quote Post ID (Threads)` (`additionalInfo.quotePost.id`) for post types Text, Image, Video and Album. Put the ID of a Threads post from Repliz Research (Search Threads Content by Keyword or by User) and the scheduled Threads post quotes it, shown under it as Threads shows quotes. Only the main post quotes, not the replies of a thread. Repliz reads the post when the schedule is saved, fills its link, username, text, picture and thumbnail, and fails with `400` when the account can't read it. Other platforms ignore it.
- Updated `api.json` with `quotePost` on `ScheduleAdditionalInfo` (`ScheduleAdditionalInfoQuotePost`).
- **Repliz Knowledge** (new node, Standard+): what the AI replies know about your business, set up once and picked in any AI reply with `knowledgeIds`. Operations: `Get All`, `Get` (with its sources and how many accounts, post automations and templates use it), `Create`, `Update` (fields left out keep their value), `Delete` (also takes it out of every automation), `Add Source`, `Get Source`, `Update Source`, `Refresh Source` and `Delete Source`. A source is a `Text` (up to 200,000 characters), `FAQ` (1 to 300 questions and answers in `FAQs (JSON)`), `Website Page` (one public page, read without its links) or `File` (the `File ID` of a PDF, DOCX, TXT or MD of up to 10 MB uploaded with Repliz Storage; the file stays in storage). Sources are read in the background: `status` starts as `process` and turns `ready` or `error` with `errorMessage`; check it with `Get Source`. Up to 100 knowledge, 100 sources per knowledge and 5,000,000 characters in all.
- **Repliz Chat**: new operations `Pause Automation` (`Pause For` 30 minutes, 1, 6 or 24 hours, or until resumed) and `Resume Automation`, which stop and restart Reply DM, Reply Story and Reply Story Mention in one chat so a person can take over. Both return `pausedUntil`. `Get` and `Get All` return `pausedUntil` once a chat has been paused; it is paused while `pausedUntil` is in the future.
- **Repliz Account**: the automation config takes `pause` { `isActive`, `value` }, which pauses the DM automation of a chat by itself when the account replies to it by hand, from Repliz or from the platform's app, for `value` seconds (1800, 3600, 21600, 86400, or 0 until resumed). Left out, the saved setting is kept.
- **Repliz Account**, **Repliz Automation** and **Repliz Template Automation**: `reply`, `message`, `chat`, `story` and `storyMention` take `limit` { `isActive`, `value` } to answer the same person only once per `value` seconds (3600, 21600, 86400, 604800 or 2592000; per post for comments, per account for DMs), and `knowledgeIds`, up to 5 IDs from Repliz Knowledge that the AI reads when `type` is `ai`. Both are optional, and an update that leaves them out keeps the saved values.
- **Repliz Report**: `Retry` of an AI reply reads the action's knowledge, and a retried DM reply uses the account's `chat` setting and the recent conversation. A retried comment reply is saved in the comment inbox with its new text instead of an empty one, and retrying a TikTok or Telegram DM reply fails with `retry chat is not supported` instead of reporting success without sending.
- Updated `api.json` with the Knowledge API (`/public/knowledge`), `POST /public/chat/{chatId}/pause` and `/resume` (`BodyPauseChatDTO`), `pausedUntil` in the `GET /public/chat/{chatId}` example, `pause` on `BodyUpdateAutomationAccountDTO` (`ConfigAutomationPause`), and `limit` (`ConfigLimit`) and `knowledgeIds` on `ConfigAutomationReply`, `ConfigAutomationMessage`, `ConfigAutomationChat`, `ConfigAutomationStory` and `ConfigAutomationStoryMention`.

- **Repliz Account**: `Get Statistics` works for Facebook Pages: the Page's followers (`followersCount`) and likes (`fanCount`), Meta's totals of the last 28 days (`summary`: views, reach, engagement, profileViews, newFollows, unfollows, videoViews) and the same metrics per day (`metrics`). `summary` is null and `metrics` empty when the Page hasn't granted `read_insights`; a Page connected before November 13, 2026 has to be reconnected once.
- **Repliz Content**: `Get Statistics` on a Facebook post adds `insight` with the views, reach, clicks and reactions in total (`reaction`) and per type (`reactions`), or null when the Page hasn't granted `read_insights`.
- Updated `api.json` for `GET /public/account/{accountId}/statistic` (Facebook example) and `GET /public/content/{contentId}/statistic` (Facebook `insight`), and synced their LinkedIn and Pinterest examples.

- **Repliz Research**: new TikTok operations `Search TikTok Hashtags`, `Search TikTok Videos` (filters `Publish Time` and `Sort`), `Search TikTok Photo Posts`, `Search TikTok Content by User`, `List TikTok Comments` and `List TikTok Comment Replies`, with `Next Token` for the next page. They run through TikWM with the TikWM API key saved in Repliz (Setting → TikWM key): without one they fail with `invalid tikwm key`, and when TikWM refuses the request (for example the key is out of quota) they fail with `403` and TikWM's message. Gold+.
- Updated `api.json` with `GET /public/research/tiktok/hashtag/search`, `/content/video`, `/content/photo`, `/content/user`, `/comment` and `/comment/reply`.

- **Repliz Chat**: a message the person edited on Facebook, Instagram or Telegram comes back from `Get Messages` with the new `text` and `isEdited: true`, and your Repliz webhook gets an `edit` event with the chat and the edited message. A Telegram edit used to come as a `chat` event.
- **Repliz Chat**: on Facebook, messages of the account (`isFromMe: true`) from `Get Messages` get `status` `delivered` once they reach the person's device, before `read`, and so does `lastMessage.status` from `Get All` and `Get`. Your Repliz webhook gets a `delivered` event with the chat and the `messageIds` that just turned `delivered`.

- **Repliz Comment Sync**: new node with `Get All`, `Create`, `Update Status` (pause or resume) and `Delete`. It runs the automation on a post's old comments, including the ones from before the account was connected, on comments the platform never sent, and on pending inbox comments the automation never ran on. Top-level comments only, at least 5 minutes old, paced per platform. Instagram, Facebook, Threads, TikTok, YouTube and LinkedIn. `Create` returns `listenerId`; one sync per post (`409`), limited per plan (`403`).
- **Repliz Comment**: a comment delivered twice, for example when Meta retries a webhook, is no longer saved or answered twice.
- Updated `api.json` with `GET` and `POST /public/listener`, `PUT /public/listener/{listenerId}/status` and `DELETE /public/listener/{listenerId}` (`BodyCreateListenerDTO`, `BodyUpdateStatusListenerDTO`).

- **Repliz Schedule**: new field `First Comment` (`additionalInfo.firstComment`), a comment the account posts on its own post right after it is published, on Facebook, Instagram, LinkedIn, YouTube and TikTok, not on a Story or a TikTok draft. TikTok takes up to 150 characters, LinkedIn 1,250 and Instagram 2,200. Repliz posts it about 15 seconds after the post and tries once more a minute later; `Get` returns `firstCommentId`, or `firstCommentErrorMessage` if it failed.
- **Repliz Schedule**: new switches `Turn Off Comments (TikTok)` (`additionalInfo.isCommentDisabled`, Image, Video and Album), `Turn Off Duet (TikTok)` (`additionalInfo.isDuetDisabled`, Video) and `Turn Off Stitch (TikTok)` (`additionalInfo.isStitchDisabled`, Video). All are ignored for a draft.
- Updated `api.json` with `firstComment`, `isCommentDisabled`, `isDuetDisabled` and `isStitchDisabled` on `ScheduleAdditionalInfo`, and two examples.

- **Repliz Schedule**: new Post Type `Document (LinkedIn PDF)` (`document`). Put one `{ "type": "document", "url": "<PDF URL>" }` in `Medias (JSON)`, a PDF of up to 100 MB and 300 pages, and fill in `Title`, which LinkedIn shows on the document and a Document needs (`title should not be empty`). LinkedIn only: other platforms fail with `document is only supported on LinkedIn` when saving. LinkedIn processes the file first, so the post can go out up to about two minutes after its time.
- Updated `api.json` with `document` in the `type` of `BodyCreateSchedulePublicDTO` and `BodyUpdateSchedulePublicDTO`, `document` in `ScheduleMedia.type`, and a `Post Document (LinkedIn)` example.

- **Repliz Chat**: new operation `Send Action` with `Action` `Typing On` or `Typing Off` to show or hide the typing indicator, or `Mark Seen` to show the person their messages as seen, which also clears the unread count of the chat in Repliz. Works on Facebook, Instagram, TikTok and Telegram. The indicator shows for about 20 seconds on Facebook and Instagram and 5 seconds on TikTok and Telegram, or until a message is sent. TikTok has no `Typing Off` and fails with `typing_off is not supported on tiktok`. Returns `success`, `chatId` and `action`.
- **Repliz Chat**: messages of the account (`isFromMe: true`) from `Get Messages` get `status` `read` once the person has seen them, on Facebook, Instagram, TikTok and Telegram, and so does `lastMessage.status` from `Get All` and `Get`. Your Repliz webhook gets a `read` event with the chat and the `messageIds` that just turned `read`.
- Updated `api.json` with `POST /public/chat/{chatId}/action` (`BodySenderActionDTO`).

- **Repliz Account**: tags group the accounts of one brand or client. New operations `Get Tags` (every tag with how many accounts have it in total and per platform), `Update Tags` (replace the tags of one account, at most 10 of up to 30 characters; empty removes them all), `Rename Tag` (rename a tag on every account, merging it into an existing tag of that name) and `Remove Tag` (remove a tag from every account; the accounts stay). `Get All` has a `Tags` filter (comma-separated) and returns each account's `tags`.
- Updated `api.json` with `GET`, `PUT` and `DELETE /public/account/tag`, `PUT /public/account/{accountId}/tag` (`BodyUpdateTagAccountDTO`, `BodyRenameTagAccountDTO`) and the `tags` filter on `GET /public/account`.
- **Repliz Account** and **Repliz Template Automation**: the automation config takes `storyMention`, a DM to people who mention the Instagram account in their own story, with `type` `text`, `ai` or `opening` and the usual `delay`. A mention has no text, so there are no keyword replies. It is optional, and an update that leaves it out keeps the saved setting.
- **Repliz Report**: `Report Type` accepts `mention` for the story mention DMs, which `Retry` sends again with the account's current `storyMention`.
- Updated `api.json` with `ConfigAutomationStoryMention`, `storyMention` on `BodyUpdateAutomationAccountDTO` and `ConfigAutomationTemplate`, and `mention` in the `type` filter of `GET /public/report`.
- **Repliz Chat**: `Send Message` has a `Reply To Message ID` field (`replyToMessageId`). Put the `messageId` of a message in the chat, from `Get Messages`, to send the message as a reply that shows it quoted. Works with every message type on Facebook, Instagram and Telegram; TikTok replies are `Text` only. A `messageId` that isn't in the chat fails with `message to reply not found`. Messages from `Get Messages` and the `chat` webhook event that reply to another one have `quoted`, a copy of the message they answer.
- Updated `api.json` with `replyToMessageId` on `BodySendMessageDTO`, a `Reply to a Message` example, the `message to reply not found` response, and `quoted` in the `GET /public/chat/{chatId}/message` example.
- **Repliz Addon**: `Get Instagram Profile` returns the profile of an Instagram user who has messaged a connected Instagram account: `name`, `username`, `picture`, `followerCount`, `isFollower` (the user follows the account) and `isFollowing` (the account follows the user). Pass the `Sender ID`, the `senderId` of a chat from Repliz Chat, for example to only send a link to followers. Instagram only returns users who have sent a message to the account; anyone else fails with the error from Instagram.
- Updated `api.json` with `GET /public/addon/instagram/profile`.
- **Repliz Chat**: `Send Message` has two new message types, `Carousel` (`Cards (JSON)`, 1 to 10 cards sent as `carousel.elements`, each with up to 3 buttons) and `Quick Reply` (`Quick Reply Text` and 1 to 13 `Quick Replies` with a title and payload). Facebook and Instagram only.
- **Repliz Chat** and **Repliz Content**: a `Postback` button now has a `Payload` field, sent as `payload`. Before, Repliz only accepted `web_url` buttons, so a postback button was rejected. When the person taps it, your Repliz webhook gets a `postback` event with the value in `message.payload`. A tapped quick reply arrives as a `chat` event with its value in `message.payload`.
- **Repliz Content**: `Message Comment Author` has the same `Carousel` and `Quick Reply` message types as Repliz Chat. `Message Text` is not shown for `Carousel`.
- Updated `api.json` with `postback` and `payload` on `Button`, the `carousel` and `quick_reply` types and `carousel` / `quickReply` fields on `BodySendMessageDTO`, `carousel` / `quickReply` on `BodyMessageCommentDTO` (`ObjectCarousel`, `CarouselElement`, `ObjectQuickReply`, `QuickReplyButton`), and their examples.
- **Repliz Addon**: `Create Pinterest Board`, `Update Pinterest Board` and `Delete Pinterest Board` manage the boards of a connected Pinterest account without opening Pinterest. A new board is public, and `Create Pinterest Board` returns it ready to pass as the schedule board. `Update Pinterest Board` keeps the fields you leave out; an empty `Description` clears it. `Delete Pinterest Board` also deletes every pin in the board, and schedules that still post to it fail.
- **Repliz Addon**: `Get Pinterest Boards` also returns each board's `description` and `pinCount`.
- Updated `api.json` with `POST /public/addon/pinterest/board`, `PUT` and `DELETE /public/addon/pinterest/board/{boardId}` (`BodyCreateUpdatePinterestBoardDTO`), and `description` and `pinCount` on `GET /public/addon/pinterest/board`.
- **Repliz Automation**, **Repliz Account** and **Repliz Template Automation**: an opening's Follow-up Message takes `isTrackLink` (`opening.webUrl.isTrackLink`). With `true`, the links of its buttons and cards are sent as `rplz.link` short links, so their clicks, and who clicked, show up in Repliz under Report → Link Clicks. Instagram and Facebook only.
- Updated `api.json` with `isTrackLink` on `ConfigOpeningWebUrl`.
- **Repliz Account Facebook**: `Get Pages` has a `Next Token` field (`nextToken`). Facebook returns Pages in batches; when the response has a non-empty `nextToken`, run it again with that value to get the next Pages.
- Updated `api.json` with `nextToken` on `GET /public/account/facebook/page`.
- **Repliz Contact** (new node, Standard+): the contacts Repliz creates from everyone who comments on or messages your accounts, as a light CRM. Operations: `Get All` (filter by stage, tag, follow-up, accounts and search), `Count` (per stage, plus due follow-ups), `Get Tags`, `Get`, `Get by Comment`, `Get by Chat`, `Update` (stage, tags and note; fields left out keep their value), `Set Follow-up` (with an optional drafted `Follow-up Message`), `Remove Follow-up` and `Delete`. Follow-ups are reminders in Repliz and send nothing to the contact.
- Updated `api.json` with the Contact API (`/public/contact`).
- **Repliz Schedule**: Added `Privacy (YouTube)` (`additionalInfo.privacy`) field with `Public`, `Unlisted` and `Private`, shown for post type `video` and applied to YouTube schedules. Defaults to `Public`.
- Updated `api.json` with `privacy` on `ScheduleAdditionalInfo` and a `Post with Additional Info Privacy (YouTube)` example, and `README.md` with the new field.
- **Repliz Schedule**: Added `Trial Reel (Instagram)` (`additionalInfo.trialParams.graduationStrategy`) field with `Off`, `Manual` (`MANUAL`) and `Automatic (Performance)` (`SS_PERFORMANCE`), shown for post type `video` and applied to Instagram schedules. A trial reel is shown to non-followers first. Defaults to `Off`.
- Updated `api.json` with `trialParams` on `ScheduleAdditionalInfo` (`ScheduleAdditionalInfoTrialParams`) and a `Post with Additional Info Trial Params (Instagram)` example, and `README.md` with the new field.
- **Repliz Schedule**: Added `Text Attachment (Threads)` (`additionalInfo.textAttachment.text`) and `Text Attachment Link (Threads)` (`additionalInfo.textAttachment.link`) fields, shown for post type `text` and applied to Threads schedules. The text, up to 10,000 characters, is attached under the post and opens like an article. Left empty, no attachment is sent.
- Updated `api.json` from the Public API: `textAttachment` on `ScheduleAdditionalInfo` (`ScheduleAdditionalInfoTextAttachment`), a `Post with Additional Info Text Attachment (Threads)` example, and the field descriptions now shown on every request. Updated `README.md` with the new fields.
- **Repliz Schedule**: each item of `Replies (JSON)` takes `delay`, the minutes it waits after the post before it, so the replies of a Threads or X thread can go out spread over time. `0` or left out posts it right away, as before. A `delay` can't be less than the one of the reply before it, and all of them together can't exceed `1440` (24 hours).
- **Repliz Schedule**: `Retry` on a thread whose main post is published but a reply failed posts only that reply and the ones after it. `Update` and `Retry` fail while a reply is still waiting for its `delay`.
- Updated `api.json` with `delay` on `ScheduleReply`, and `README.md` with a `Replies` example that uses it.
- **Repliz Schedule**: each Threads `text` reply in `Replies (JSON)` can take its own `textAttachment` (`{ "text": "...", "link": "..." }`), like `Text Attachment (Threads)` of the main post. X ignores it.
- Updated `api.json` with `textAttachment` on `ScheduleReply`, and `README.md` with a reply that has one.
- **Repliz Schedule**: `isAiGenerated` in `Additional Info (JSON)` also applies to Threads, for every post type, adding Threads' AI info label to the post and every reply of the thread. The field's description lists the platforms that read it.
- Updated `api.json` with the new `isAiGenerated` description.
- **Repliz Account**: `Get All` has a `Status` filter with `All`, `Connected` and `Disconnected` (`status`), to list only the accounts Repliz can use or only the ones that have to be reconnected.
- **Repliz Account**: `Get Statistics` supports YouTube channels: lifetime subscribers, views, videos and likes (`likesCount`), plus the last 28 days of YouTube Analytics (views, watch time, average view duration, subscribers gained and lost, likes, dislikes, comments, shares) as `summary` and per day in `metrics`. If YouTube Analytics fails, the node fails with YouTube's error.
- Updated `api.json` with `status` on `GET /public/account` and a `YouTube` example on `GET /public/account/{accountId}/statistic`.
- **Repliz Content**: `Get Statistics` of a YouTube video returns `insight` from YouTube Analytics: watch time, average view duration, average percentage viewed, subscribers gained and lost, and shares since upload, daily views and watch time of the last 28 days (`metrics`), and views per traffic source (`trafficSources`). If YouTube Analytics fails, the node fails with YouTube's error.
- Updated `api.json` with a YouTube `insight` example and description on `GET /public/content/{contentId}/statistic`.
- **Repliz Account**: `Get Statistics` of an Instagram account covers the last 30 days instead of the last 24 hours, which were mostly `0`. It also returns `followersCount`, `followingCount`, `mediaCount`, `newFollows`, `unfollows`, the daily reach in `metrics`, and the followers' age, gender, country and city (`audienceAges`, `audienceGenders`, `audienceCountries`, `audienceCities`, as 0-1 shares). Instagram only gives follows and demographics for accounts with at least 100 followers.
- **Repliz Content**: `Get Statistics` of an Instagram post returns `mediaProductType` (`FEED`, `REELS` or `STORY`) and the metrics of that type: `follows`, `profileVisits` and `profileActivity` for posts, `averageWatchTime`, `watchTime` (seconds) and `skipRate` for reels, and `replies` and `navigation` for stories. Stories no longer fail.
- Updated `api.json` with the new Instagram examples and descriptions on `GET /public/account/{accountId}/statistic` and `GET /public/content/{contentId}/statistic`.
- **Repliz Account**: `Get Statistics` of a Threads profile with at least 100 followers returns the followers' age, gender, country and city (`audienceAges`, `audienceGenders`, `audienceCountries`, `audienceCities`, as 0-1 shares). Below 100 followers they are empty.
- **Repliz Account**: `Get Statistics` of a TikTok account covers the last 30 days up to yesterday instead of TikTok's default range.
- **Repliz Account** and **Repliz Content**: the YouTube Analytics numbers of `Get Statistics` are cached for 6 hours, so they can be up to 6 hours old. The channel's and video's own counts stay live.
- Updated `api.json` with a Threads audience example and the Threads, TikTok and YouTube cache descriptions.

### Changed

- **Repliz Broadcast**: on TikTok the messaging window is 48 hours instead of 24. `Get Audience` lists the TikTok chats whose last message from the person is under 48 hours old, and a TikTok chat is skipped as `window_closed` only once those 48 hours are over. Facebook and Instagram keep 24 hours. The descriptions of `Audience` and `Delay` say so.
- Updated `api.json` with the 48-hour TikTok window in the descriptions of `GET /public/broadcast/audience` and `POST /public/broadcast`.

- **Repliz Automation**, **Repliz Account** and **Repliz Template Automation**: in `Automation Config (JSON)` and `Template Config (JSON)`, each item in `message.keyword.values`, `story.keyword.values` and `chat.keyword.values` can take `"type": "opening"` with its own `opening` flow, to answer that keyword with buttons. `chat` buttons work on Facebook and Instagram. Repliz sets the keyword's `id` and button payloads on save; send `id` back unchanged on update.
- The description of `Automation Config (JSON)` and `Template Config (JSON)` explains keywords with buttons and links to [Keyword with Buttons](https://docs.repliz.com/api/guides/automation-config#keyword-with-buttons).
- Updated `api.json` with `ConfigMessageKeyword` and `ConfigMessageKeywordValue` on `ConfigAutomationMessage`, `ConfigAutomationStory` and `ConfigAutomationChat`, and the `payload` note on `ConfigOpeningButton`.

### Fixed

- **Repliz Addon**: `Get Shopee Products` returns the cursor for the next page as `nextToken`, the value the `Next Token` field takes. The API sent it as `nexToken`, which still comes with the same value for now.
- Updated `api.json` with `nextToken` in the Get Shopee Product response example.

## [1.0.22] - 2026-10-16

### Added

- **Repliz Account Pinterest** node (`API Account Pinterest` Gold+), connecting Pinterest via OAuth:
  - `Authorize`: Get the Pinterest OAuth authorization URL (`GET /public/account/pinterest/authorize`).
  - `Connect`: Connect a Pinterest account (`POST /public/account/pinterest/connect`).
  - `Reconnect`: Re-authenticate an existing Pinterest account (`POST /public/account/pinterest/connect/{accountId}`).
- **Repliz Addon**: `Get Pinterest Boards` operation (`GET /public/addon/pinterest/board`) to list the boards of a connected Pinterest account.
- **Repliz Content**: `Channel ID` on `Get All` also takes a Pinterest board ID, to read only that board's pins.

### Changed

- **Repliz Schedule**: `WhatsApp / Telegram Channel (JSON)` is now `WhatsApp / Telegram Channel / Pinterest Board (JSON)` (`additionalInfo.channel`) and is also shown for `Album`. A Pinterest schedule needs a board with `"type": "board"`. `link` in `Additional Info (JSON)` is the pin's destination URL, and `Title` the pin title.
- **Repliz Account**: `Platform Types` filter on `Get All` now also lists Shopee, X (Twitter), WhatsApp, Telegram, and Pinterest.
- Updated `api.json` with the Pinterest endpoints, the `board` channel type and `link` in `ScheduleAdditionalInfo`, and Pinterest statistics on `GET /public/account/{accountId}/statistic` and `GET /public/content/{contentId}/statistic`.

## [1.0.21] - 2026-10-13

### Added

- **Repliz Comment**: `Image URL`, `Image MIME Type`, and `Image Thumbnail URL` on `Reply` to send an image along with the reply text (`image` on `POST /public/comment/{commentId}`).
- **Repliz Content**: The same image fields on `Create Comment` (`image` on `POST /public/content/{contentId}/comment`).
- Images are sent on Facebook, Threads, TikTok, LinkedIn, and X (Twitter), and ignored on other platforms.

### Changed

- Automation configs (`Repliz Automation`, `Repliz Template Automation`, and `Update Automation` on `Repliz Account`) accept `reply.image` (`{ url, mimetype, thumbnail? }`) to send an image with every automated reply on Facebook, Threads, TikTok, and LinkedIn.
- Automation configs accept `reply.isIncludeLiveComment` and `message.isIncludeLiveComment` to also reply to, or DM, comments on an Instagram Live. Off when left out, so Live comments are skipped by default. A DM is only sent while the Live is on air.
- Updated `api.json` with `image` on `BodyCreateCommentDTO`, `BodyReplyCommentDTO`, and `ConfigAutomationReply`, and `isIncludeLiveComment` on `ConfigAutomationReply` and `ConfigAutomationMessage`.

## [1.0.20] - 2026-10-12

### Added

- **Repliz Account Telegram** node (`API Account Telegram` Gold+), connecting Telegram via QR code session:
  - `Create Session`: Create a new Telegram session (`POST /public/account/telegram/session`).
  - `Get Session`: Get session status and the latest QR code (`GET /public/account/telegram/session`).
  - `Send Password`: Send the two-step verification password when `isPasswordRequired` is true (`POST /public/account/telegram/session/password`).
  - `Connect`: Connect a Telegram account (`POST /public/account/telegram/connect`).
  - `Reconnect`: Re-authenticate an existing Telegram account (`POST /public/account/telegram/connect/{accountId}`).
- **Repliz Addon**: `Get Telegram Channels` operation (`GET /public/addon/telegram/channel`) to list the channels and groups of a connected Telegram account.
- **Repliz Content**: `Channel ID` filter on `Get All` (`channelId`), required to read posts of a WhatsApp or Telegram channel.

### Changed

- **Repliz Schedule**: `WhatsApp Channel (JSON)` is now `WhatsApp / Telegram Channel (JSON)` (`additionalInfo.channel`). Leave it empty to post as a WhatsApp Status or Telegram Story. `type` is required for Telegram channels.
- Updated `api.json` with the Telegram endpoints, `channelId` on `GET /public/content`, and automation carousel cards (`ConfigOpeningElement`).

## [1.0.19] - 2026-10-05

### Added

- **Repliz Addon**: `Get WhatsApp Channels` operation (`GET /public/addon/whatsapp/channel`) to list the channels and groups of a connected WhatsApp account.
- **Repliz Schedule**: `WhatsApp Channel (JSON)` field (`additionalInfo.channel`) to post to a WhatsApp channel or group. Leave it empty to post as a WhatsApp Status.

### Changed

- **Repliz Account WhatsApp**: Connection flow is now `Create Session` → loop `Get Session` until `isConnected` → `Connect` / `Reconnect`. The connected account is the WhatsApp number; channels and groups are chosen per schedule.
  - `Connect` (`POST /public/account/whatsapp/connect`) and `Reconnect` (`POST /public/account/whatsapp/connect/{accountId}`) only take the session token. `Connect` returns `{ accountId }`.
- **Repliz Addon**: Endpoints moved under `/public/addon`: `/public/addon/tiktok/music`, `/public/addon/shopee/product`, `/public/addon/link/metadata`.
- Regenerated `api.json` from the Repliz public API.

### Removed

- **Repliz Account WhatsApp**: `Get Channels` operation (`GET /public/account/whatsapp/channel`) and the `Channel ID` parameter of `Connect` / `Reconnect`.

## [1.0.18] - 2026-09-29

### Added

- **Repliz Account WhatsApp** node (`API Account WhatsApp` Gold+), connecting WhatsApp via QR code session:
  - `Create Session`: Create a new WhatsApp session (`POST /public/account/whatsapp/session`).
  - `Get Session`: Get session status and the latest QR code (`GET /public/account/whatsapp/session`).
  - `Get Channels`: Retrieve available WhatsApp accounts, channels, and groups for a session (`GET /public/account/whatsapp/channel`).
  - `Connect`: Connect a WhatsApp account, channel, or group (`POST /public/account/whatsapp/connect`).
  - `Reconnect`: Re-authenticate an existing WhatsApp account (`POST /public/account/whatsapp/connect/{accountId}`).
- Added WhatsApp endpoints and `BodyConnectWhatsAppDTO` schema to `api.json`.
- Documented the WhatsApp QR code connection flow in `README.md`.

## [1.0.17] - 2026-09-14

### Added

- **Repliz Schedule**: Added `Share to Feed (Instagram)` (`additionalInfo.isShareToFeed`) field, specifically enabled and applicable for Instagram schedules with post type `video`.
- Updated OpenAPI specification (`api.json`) schema and `README.md` documentation to include `additionalInfo.isShareToFeed`.

## [1.0.15] - 2026-09-11

### Added

- **Repliz Research**: Added filter and sort query parameters (`sort`, `mode`, `type`, `since`, `until`, `username`) to `Search Threads Content by Keyword` (`GET /public/research/threads/content/search`).
- Updated OpenAPI specification (`api.json`) for `API Search Content Threads` to document the new query parameters.
- Added `PUBLISHING.md` containing manual publishing instructions and disabled CI/CD automatic publishing.

## [1.0.14] - 2026-09-10

### Added

- **Repliz Schedule**: Added `volume` (`video`, `music`) object field to `additionalInfo.music`.
- Updated OpenAPI specification (`api.json`) schemas, request examples, and response examples to include `additionalInfo.music.volume`.

## [1.0.13] - 2026-08-28

### Added

- **Repliz Template Automation** node (`API Template Automation` Gold+):
  - `Get All`: Retrieve all automation templates with optional search filter and pagination.
  - `Create`: Create a new automation template with name and configuration rules.
  - `Get`: Retrieve detailed information of a specific automation template.
  - `Update`: Update an existing automation template configuration.
  - `Delete`: Delete an automation template by ID.
- Added `/public/template` and `/public/template/{templateId}` endpoints to `api.json`.

## [1.0.12] - 2026-08-14

### Added

- **Repliz Content**: Added `Like Comment` operation (`POST /public/content/{contentId}/like/{commentId}`).

## [1.0.11] - 2026-07-28

### Added

- **Repliz Automation** node (`API Automation` Gold+): Get All, Create, Get, Update, Delete.
- **Repliz Report** node (`API Report` Gold+): Get All, Get, Retry background job reports.
- **Repliz Account Twitter** node (`API Account Twitter` Gold+): Authorize, Connect, Reconnect.

## [1.0.10] - 2026-07-21

### Added

- **Repliz Account**: Added `Get Statistics` operation (`GET /public/account/{accountId}/statistic`).

## [1.0.9] - 2026-07-08

### Added

- **Repliz Storage**: Added `Delete Many Files` operation (`DELETE /public/storage/many`).

## [1.0.8] - 2026-07-07

### Added

- **Repliz Storage** node (`API Storage` Storage+): Get Statistics, Get All Files, Get File, Delete File, Initialize Upload, Complete Upload.

## [1.0.7] - 2026-06-13

### Added

- **Repliz Research** node (`API Research` Gold+): Search Threads Content by Keyword, Search Threads Content by User, Search Threads User.

## [1.0.6] - 2026-06-12

### Changed

- Added repository, bugs, and documentation links in `package.json`.

## [1.0.5] - 2026-06-12

### Changed

- Improved CI workflow triggers on push to main branch.

## [1.0.4] - 2026-06-12

### Fixed

- Fixed CI workflow configuration for npm publishing.

## [1.0.3] - 2026-06-12

### Changed

- Restored CI publishing workflow.

## [1.0.2] - 2026-06-12

### Changed

- Refactored monolithic Repliz node into modular individual nodes per API category (Account, Facebook, Instagram, Threads, YouTube, LinkedIn, TikTok, Shopee, Comment, Chat, Content, Schedule, Addon).

## [1.0.0] - 2026-06-06

### Added

- Initial release of Repliz community nodes for n8n.
