# Privacy

The app passes your draft, relevant answers and interview instructions to the browser’s on-device model. It does not send the conversation to an application server or a cloud model. The interview page blocks all network connections.

There is one exception, and it needs your action: the contact page can email Quinn text that you have seen and chosen to send.

| Action | What happens |
| --- | --- |
| Set up the model | Your browser may download model files. The browser manages those files separately from interview data. |
| Write or answer | The app keeps interview state in the current tab’s memory. Reloading or closing clears that state. |
| Start over | The app clears answers and keeps the proposal. After confirmation, **Start a new draft** clears both. |
| Copy a build prompt | The prompt goes to your clipboard. The first one contains your summary. Pasting it shares the summary with the tool you paste it into. |
| Choose **Talk to Quinn** | A contact form opens in a new tab with your summary in it. Nothing is sent. |
| Choose **Send to Quinn** | Your email address, your name if you gave one, and the text shown in the form go to Quinn by email. The site does not store or log them. The email service and Quinn’s inbox keep a copy, as with any email. You can edit or remove the summary first. |
| Copy a draft or summary | The text goes to your system clipboard. Clipboard history, sync and apps where you paste it can keep copies after the tab closes. |

perche has no accounts, analytics or tracking. When you run it on your own computer, the [development server](server.js) serves static files and checks contact forms without emailing them.

Browser extensions and device settings can affect what other software sees. Use fictional material for demonstrations and bug reports. [Report unexpected disclosure privately](SECURITY.md).
