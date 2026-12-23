# Privacy in the local app

The [development server](server.js) serves static files on your computer. The app passes your draft, relevant answers and interview instructions to the browser’s on-device model. It does not send the conversation to an application server or a cloud model.

| Action | What happens |
| --- | --- |
| Set up the model | Your browser may download model files. The browser manages those files separately from interview data. |
| Write or answer | The app keeps interview state in the current tab’s memory. Reloading or closing clears that state. |
| Start over | The app clears answers and keeps the proposal. After confirmation, **Start a new draft** clears both. |
| Copy a draft or summary | The text goes to your system clipboard. Clipboard history, sync and apps where you paste it can keep copies after the tab closes. |

Browser extensions and device settings can affect what other software sees. Use fictional material for demonstrations and bug reports. [Report unexpected disclosure privately](SECURITY.md).
