# Send an enquiry

## Overview

Someone with a build plan can ask Quinn for help. A separate contact page shows exactly what will be sent and sends it only after they press **Send to Quinn**. The API turns it into one plain text email and keeps nothing.

## Description

**Offer.** [offer.js](../../../../web/offer.js) holds the offer’s status and a public fallback address. The repository contains `off` and no address, so a fork never sends anyone to Quinn. [tools/offer.mjs](../../../../tools/offer.mjs) checks the two settings and writes the file during deployment. The build plan reads it without a request.

**Handover.** [app.js](../../../../web/app.js) opens `contact.html` in a new tab. The contact page posts `ready` to the window that opened it. The interview page answers with the summary only when the message comes from that exact window and from its own origin. The contact page accepts a summary only from its opener and its own origin. The summary never enters an address, storage or a request. If the browser blocks the tab, a link takes its place and the form starts empty.

**Contact page.** [contact.js](../../../../web/contact.js) is a second page because the interview page blocks all connections, and that block stays. This page allows connections to its own site only. It makes one request, when the form is sent. Each form has a random ID. The ID changes when the person edits the form after a failure, so a corrected message is not mistaken for a repeat.

**API.** [contact.js](../../../../api/contact.js) receives `POST /api/contact` as an Azure Static Web Apps managed function. [enquiry.js](../../../../api/enquiry.js) checks and composes the message. It has no dependencies, so the [local server](../../../../server.js) and the unit tests run the same code. The local server never sends email.

| Check | Reason |
| --- | --- |
| JSON only | A form on another site cannot post JSON without the browser asking first. |
| 256 KB body, 60,000 character summary | The longest interview fits. Bulk text does not. |
| One plain address, no control characters | The address becomes Reply-To. A line break or a comma could add headers or recipients. |
| Empty hidden field, at least two seconds | Simple bots fill in every field and send at once. |
| 30 emails per UTC day | A flood cannot fill the inbox or use up the email allowance. |
| Form ID | A double press or a retry sends one email. |

A refused enquiry always shows as a failure with the person’s text kept. A real person caught by a bot check can try again or use the address shown.

The daily cap and the repeat check live in memory. Azure can run several instances or restart one, so both can be exceeded. A shared store would fix that, but it would also keep a record of enquiries. Each email carries its form ID in the text and in Message-ID, so a repeat is easy to spot.

**Email.** Messages go out over SMTP, so any provider works and changing it means changing one setting. The original plan named Azure Communication Services. Microsoft has announced that its Email service is retiring and has closed it to new customers, so the code does not depend on it.

## Settings

Keep every value below out of the repository.

| Setting | Where | Value |
| --- | --- | --- |
| `SMTP_URL` | Static Web App, **Environment variables** | `smtps://USER:PASSWORD@HOST:465`, or `smtp://USER:PASSWORD@HOST:587?requireTLS=true`. Percent-encode special characters in the user name and password. |
| `CONTACT_FROM` | Static Web App, **Environment variables** | A sender the provider has verified, on perche.dev |
| `CONTACT_TO` | Static Web App, **Environment variables** | The inbox that receives enquiries |
| `PERCHE_OFFER` | GitHub repository variable | `open`, or `paused` to show “Not taking new projects right now”. Leave it out to hide the offer. |
| `CONTACT_EMAIL` | GitHub repository variable | Optional. An address shown when sending fails. It is public. |

The Static Web App settings take effect when saved. The GitHub variables take effect on the next deployment. Set the first three before opening the offer. Managed functions cannot use Key Vault references, so `SMTP_URL` belongs in the app’s own settings. Give it a key that can only send.

Set up SPF, DKIM and DMARC for perche.dev with the provider. Without them enquiries can land in junk. Then complete [issue 033](../../../issues/033-live-enquiry.md).

To see the offer locally, set `PERCHE_OFFER=open` before `npm start`. The local server accepts enquiries but does not email them.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-031` | `L1-012` | The build plan must offer help quietly, and only when someone can answer. |
| `L2-032` | `L1-012` | The summary must pass directly between two perche tabs. |
| `L2-033` | `L1-012` | The contact page must send only what the person can see, and only after Send. |
| `L2-034` | `L1-012` | The API must turn a valid enquiry into one plain text email. |
| `L2-035` | `L1-012` | The endpoint must resist bots and repeats without storing messages. |

## Diagrams

perche passes the message on. Quinn replies from an ordinary inbox.

![System context — Send an enquiry](diagrams/c4-context.png)

The interview tab has no connection to the API. Only the contact tab does.

![Containers — Send an enquiry](diagrams/c4-container.png)

The entry point handles HTTP and SMTP. The rules sit in a module without either.

![Components — Send an enquiry](diagrams/c4-component.png)

An enquiry holds only what the form shows, plus its ID and the bot checks.

![Class structure — Send an enquiry](diagrams/class-structure.png)

The two tabs check each other before the summary moves.

![Sequence for handover — Send an enquiry](diagrams/sequence-handover.png)

A failure at any step leaves the form as it was.

![Sequence for send — Send an enquiry](diagrams/sequence-send.png)
