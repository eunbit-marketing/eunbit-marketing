# Bloom

Bloom is a Korean small-business marketing assistant for owners who want to start marketing without agency calls, high retainers, or complicated tooling.

The current product began as an Instagram marketing dashboard for the pilot store `eunbit calligraphy`, and is now being repositioned as a monthly 9,900 KRW AI marketing assistant for Instagram and Naver Place.

## Current Status

- Production baseline: v0.6.25 deployed. **Pilot outreach on hold:** provider authentication failed on 2026-12-31 KST. [Recovery steps](docs/revival-v0.6.25.md#ai-복구-우선).
- Latest feature commit: `faafa39` (v0.6.25 pilot recovery)
- [Revival audit and pilot workflow (Korean)](docs/revival-v0.6.25.md)
- Working branch: `codex/bloom-business-roadmap`; production follows `main`
- Preview URL: https://eunbit-marketing-git-codex-bl-8111c1-eunbit-marketings-projects.vercel.app
- [Pilot](https://eunbit-marketing.vercel.app/?pilot=eunbit&scenario=classIntro#ai) · [Operator workflow](https://eunbit-marketing.vercel.app/#proposal) · [Design reviews](https://www.figma.com/design/V0XuOyjWELnyYOvDtpGMZw)

## Deployment Audit

| Version | Commit | Production check | Notes |
| --- | --- | --- | --- |
| v0.6.0 | `5ef65d7` | Confirmed on live site, 2026-06-02 KST | Four-tab pilot IA is present in the production HTML. |
| v0.6.1 | `d68d2cc` | Confirmed on live site, 2026-06-02 KST | One-click studio hooks are present in the production JS/HTML. |
| v0.6.2 | `620ca32` | Confirmed on live site, 2026-06-02 KST | Banner preview card rendering is present in the production JS. |
| v0.6.3 | `36c84ab` | Confirmed on live site, 2026-06-02 KST | Production HTML/JS include `ai-naver-period`, `naver-detail-grid`, and `getNaverPlaceDetails`. |
| v0.6.4 | `192d2c9` | Confirmed on live site, 2026-06-02 KST | Production JS/CSS include `copyCurrentMarketingKitBannerPart`, `copyMarketingKitBannerPart`, and `banner-preview-actions`. |
| v0.6.5 | `ba2908d` | Confirmed on live site, 2026-06-02 KST | Production HTML/JS include `studio-detail-grid`, `studio-period`, `getStudioDetails`, and `getMarketingKitDetails`. |
| v0.6.6 | `7a5e2bc` | Confirmed on live site, 2026-06-03 KST | Production HTML/CSS include `선택 입력이에요`, `전용 도구예요`, and `studio-detail-note`. |
| v0.6.7 | `4db2613` | Confirmed on live site, 2026-06-03 KST | Production HTML/CSS include `네이버 소식 유형은 Bloom이 자동으로 맞춥니다`, `아래 네이버 전용 도구`, and `studio-path-note`. |
| v0.6.8 | `f57db9b` | Confirmed on live site, 2026-06-03 KST | Production HTML/JS/CSS include `studio-auto-type`, `Bloom 자동 판단`, and `inferStudioNaverType`. |
| v0.6.9 | `5d98f54` | Confirmed on live site, 2026-06-03 KST | Production HTML/CSS/JS include `studio-naver-type`, `studio-type-select`, `preferredNaverType`, and `getStudioNaverTypeMeta`. |
| v0.6.10 | `0e54524` | Confirmed on live site, 2026-06-03 KST | Production HTML/CSS/JS include `studio-mood-hint`, `studio-type-help`, `studio-auto-type em`, and `getStudioMoodMeta`. |
| v0.6.11 | `328b266` | Confirmed on live site, 2026-06-03 KST | Production HTML/CSS/JS include `studio-scenario-panel`, `data-studio-scenario`, `studio-scenarios`, `STUDIO_PILOT_SCENARIOS`, and `applyStudioScenario`. |
| v0.6.12 | `e9194c7` | Confirmed on live site, 2026-06-03 KST | Production HTML/CSS/JS include `studio-scenario-mode`, `studio-scenario-status`, `buildGenericStudioScenario`, and `getStudioScenarioMode`. |
| v0.6.13 | `d1df431` | Confirmed on live site, 2026-06-03 KST | Production HTML/JS include `기본은 은빛캘리 샘플`, `우리 매장/대표 서비스/우리 동네`, `getGenericScenarioBasics`, and `fallbackNote`. |
| v0.6.14 | `00fe4df` | Confirmed on live site, 2026-06-03 KST | Production HTML/CSS/JS include `pilot-send-card`, `은빛캘리 첫 안내문`, `pilot-send-grid`, `copyEunbitPilotMessage`, and `window.copyEunbitPilotMessage`. |
| v0.6.15 | `df0e50e` | Confirmed on live site, 2026-06-05 KST | Production HTML/CSS/JS include `pilot-feedback-actions`, `btn-danger-soft`, `copyPilotFeedbackReport`, `downloadPilotFeedbackJson`, `clearPilotFeedback`, and `v0.6.15`. |
| v0.6.16 | `23245d2` | Confirmed on live site, 2026-06-06 KST | Production HTML/CSS/JS include `pilot-launch-card`, `꼭 확인할 질문 3개`, `pilot-launch-status-badge`, `renderPilotLaunchTracker`, `markEunbitPilotSent`, and Markdown feedback report headings. |
| v0.6.17 | `5fd8ff2` | Confirmed on live site, 2026-06-06 KST | Production HTML/CSS/JS include `휴대폰 공유창 열기`, the explicit send-status note, `pilot-share-note`, `shareEunbitPilotMessage`, `navigator.share`, and cancellation handling. |
| v0.6.18 | `f47b713` | Confirmed on live site, 2026-06-06 KST | Direct pilot URL opens the AI tab and prefills the Eunbit `classIntro` scenario without automatically spending an AI generation request. |
| v0.6.19 | `78fabdc` | Confirmed on live site, 2026-06-07 KST | Direct pilot demos skip onboarding; each generated Instagram, Naver, coupon, and review result can be rated as ready, edit, or retry and included in the pilot report. |
| v0.6.20 | `8e4122a` | Confirmed on live site, 2026-06-07 KST | Edit and retry ratings collect a quick reason so prompt improvements can target tone, missing information, length, factual corrections, or direction. |
| v0.6.21 | `4a1bc19` | Confirmed on live site, 2026-06-07 KST | Proposal dashboard summarizes rating totals, channel risk, repeated reasons, and the next recommended improvement. |
| v0.6.22 | `b8ca06f` | Confirmed on live site, 2026-06-07 KST | Recommendation cards disclose rule-based, zero-cost calculation and wait for at least three ratings before proposing an improvement priority. |
| v0.6.23 | `861e097` | Confirmed on live site, 2026-06-07 KST | Separate direct-link pilot ratings from internal test ratings so only real pilot evidence can influence improvement recommendations. |
| v0.6.24 | `6d7c7c6` | Confirmed on live site, 2026-06-08 KST | Add a pilot action checklist that turns the remaining work into send, confirm, and collect-three-ratings steps. |
| v0.6.25 | `faafa39`, `dbd8e64`, `af5a098` | Production success, 2026-12-31 KST. HTML, CSS and both JS assets matched; browser flows passed with simulated AI. | Real marketing-kit request failed provider authentication. Examples only until credentials are restored. |

## Product Direction

Bloom should help one-person shops and local small businesses answer a simple question:

> What should I do for marketing today?

Initial MVP focus:

- Instagram caption and hashtag generation
- Naver Place news, coupon, and review-reply draft generation
- Weekly marketing plan generation
- Calendar-style planning and copy-ready content
- Clear demo/real-data labeling until live integrations are added

Live auto-publishing, account integrations, billing, and multi-tenant data storage belong to the SaaS phase after the copy-ready MVP proves demand.

## Tech

- Frontend: static HTML app with separated CSS/JS assets
- UI shell: `index.html`
- Styles: `assets/css/styles.css`
- Client behavior: `assets/js/app.js`
- APIs: Vercel Serverless functions in `api/`
- AI chat proxy: `api/chat.js`
- AI prompt backdata: `api/_prompt-data.js`
- One-click marketing kit: `api/marketing-kit.js`
- Naver Place writer: `api/naver-place.js`
- Naver Place API output: copy-ready `text` plus structured `package` data for title/body/CTA/checklist UI.
- AI provider: Anthropic API through `ANTHROPIC_API_KEY`
- Optional model override: `ANTHROPIC_MODEL`
- If a configured Anthropic model is unavailable in the current workspace, the API retries compatible fallback models so pilot users do not hit a dead end.
- Data today: browser `localStorage`
- Deployment target: Vercel

## Local Preview

```bash
npx serve .
```

or open `index.html` directly for static UI checks. API-backed features need a Vercel-compatible local server and `ANTHROPIC_API_KEY`.

## Checks

After restoring Anthropic credentials and redeploying, `npm run check:live-ai` makes **one billable production request** with a fictional store and checks the four key drafts. It is deliberately excluded from the default tests.

Run `npm test` with Node 22.12+ for the storage, rating and API tests. Run `npm run test:browser` with Playwright and Chromium installed (or set `PLAYWRIGHT_PATH` to an existing Playwright module). Browser checks use a fresh context, local files and mocked API calls. Set `BLOOM_LIVE=1` to test production assets with the same simulated requests, without spending provider credits or writing to real browser profiles.

## Roadmap

- v0.1: Reposition Bloom from an Eunbit-specific dashboard into a general small-business assistant
- v0.2: Build copy-ready Instagram and Naver Place tools
- v0.3: Add guided onboarding and "today's marketing plan"
- v0.4: Improve calendar planning, draft saving, and pilot-store workflows (ready candidate: weekly draft queue, today's tasks, draft filters, category sync, chat proxy, shared fallback constants, and data-setting based settings forms added)
- v0.5: Prepare paid MVP packaging around 9,900 KRW/month (started: Free usage counters, Pro comparison, pilot pricing modal, 3-minute onboarding result flow, pilot proposal page, AI-backed Naver Place writing, one-click Instagram+Naver kit, clearer pilot copy-ready language, saved kit bundles, pilot feedback capture, and banner text templates)
- v0.6: Simplify the pilot-facing product surface into four core destinations: Home, One-click creation, Vault, and My Store. Keep specialist tools available as support paths while reducing first-time-user confusion.
- v0.6.1: Promote One-click creation into a large studio surface and expand kits beyond Instagram/Naver into coupons, review replies, banner copy, BGM/mood, posting time, and storage tabs.
- v0.6.2: Turn saved banner copy into visual preview cards so pilot users can understand how the first image/card-news slide could look before copying text.
- v0.6.3: Add Naver Place detail inputs for period, benefit, contact method, and tone so local-store drafts become more concrete before pilot outreach.
- v0.6.4: Clarify banner copy behavior with separate full, headline, and CTA copy buttons in generated kits and saved kit cards.
- v0.6.5: Extend period, benefit, and contact detail inputs into the One-click Studio so the main creation flow produces more concrete Naver/coupon kit output.
- v0.6.6: Add guidance that One-click Studio details are optional and position the Naver Place writer as the advanced refinement path after one-click generation.
- v0.6.7: Clarify One-click Studio field scope: mood buttons handle tone, Bloom auto-selects Naver content type, and the Naver writer remains the advanced refinement path.
- v0.6.8: Show Bloom's inferred Naver content type in One-click Studio so owners can see what the automatic path is doing before generation.
- v0.6.9: Let owners override Bloom's inferred Naver content type from One-click Studio and sync the choice into Naver refinement/API prompts.
- v0.6.10: Clarify what the four One-click Studio mood buttons do and make the Naver auto/direct selection behavior explicit.
- v0.6.11: Add Eunbit Calligraphy pilot scenario presets so mood/type combinations can be tested before the first real small-business demo.
- v0.6.12: Show when scenario fields have been auto-filled and add a generic store mode so non-Eunbit pilots can test the same flow.
- v0.6.13: Clarify that Eunbit sample is the default scenario mode and show safe fallback values when generic store settings are missing.
- v0.6.14: Add an Eunbit pilot handoff card so the first customer link can be sent with a copy-ready guide and demo checklist.
- v0.6.15: Add copy/export/clear controls for saved pilot feedback so first-customer reactions can become operating evidence for the next build.
- v0.6.16: Track the first pilot launch, follow-up date, and three validation questions while exporting feedback as Notion-ready Markdown.
- v0.6.17: Open the phone's native share sheet for the Eunbit pilot invitation while keeping the actual sent status as an explicit manual confirmation.
- v0.6.18: Give the first pilot customer a direct demo URL that opens the one-click studio with the Eunbit class-introduction scenario already prepared.
- v0.6.19: Keep direct pilot demos free of onboarding interruptions, capture channel-level usefulness ratings, and include the evidence in pilot feedback exports.
- v0.6.20: Ask why a generated result needs editing or retrying and carry that reason into the pilot evidence report.
- v0.6.21: Turn saved pilot ratings into an operator-facing evidence dashboard and make ratings visible even before interview feedback exists.
- v0.6.22: Make recommendation logic and cost explicit, and avoid treating one early rating as a confident product direction.
- v0.6.23: Protect pilot evidence integrity by separating internal test ratings from direct-link pilot ratings and using only pilot ratings for recommendations.
- v0.6.24: Turn the remaining pilot work into a visible execution checklist: send the direct link, confirm the owner tested it, and collect three real ratings.
- v1.0: Launch with 3-5 pilot stores before deep platform integrations
