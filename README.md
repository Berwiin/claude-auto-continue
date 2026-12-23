# Claude Auto Continue

**A lightweight Tampermonkey helper for Claude.ai.** Detects Claude's usage-limit reset notice and, when enabled, sends the message **continue** 60 seconds after the displayed reset time.

A compact floating panel lets you switch automatic continuation on or off, choose the interface language, and send the command manually.

**Six languages:** English · Čeština · Español · Deutsch · Français · 中文  
Czech is the second option.

> Unofficial community project. Not affiliated with, endorsed by, or supported by Anthropic.

## Install

1. Install [Tampermonkey](https://www.tampermonkey.net/) in your browser.
2. Open the [Claude Auto Continue installer](https://raw.githubusercontent.com/Berwiin/claude-auto-continue/main/claude-auto-continue.user.js).
3. Confirm **Install** in Tampermonkey.
4. Open or refresh [Claude.ai](https://claude.ai/).
5. Use the floating panel in the lower-right corner.

Tampermonkey can check for updates automatically using the update metadata in the script.

## What it does

- Watches the page for a Claude usage-limit notice with a reset time, such as “Usage limit reached · Resets 3:50 AM”.
- Interprets the displayed time in the browser's local timezone.
- If automatic continuation is enabled, schedules the text **continue** for 60 seconds after that time.
- Remembers the scheduled reset in browser local storage.
- Restricts automatic sending to the same chat URL where the reset was detected.
- Does not replace text already present in the message composer.
- Offers a manual send button.

## Important notes

This script interacts with Claude's live website interface. Anthropic may change the page wording, composer markup, or send controls at any time. Compatibility is therefore not guaranteed.

- Keep the same Claude conversation open in the same tab.
- The browser and tab must remain available when the scheduled action runs.
- The reset must be visible to the script before it can schedule a send.
- Always verify that the message was actually delivered.
- This tool does not bypass usage limits or guarantee that Claude will be available immediately after a reset.
- Automatic sending is optional; leave the checkbox off if you prefer manual control.

## Privacy

The userscript runs locally on Claude.ai. It does not send chat content to a third-party service. Its settings and reset schedule are stored in the browser's local storage.

## Troubleshooting

**The panel is missing**
- Check that Tampermonkey is installed and enabled.
- Make sure this userscript is enabled in the Tampermonkey dashboard.
- Refresh Claude.ai.

**No reset is detected**
- The script needs a visible usage-limit notice with a time such as 3:50 AM.
- If Claude changes the wording of that notice, detection may stop working.

**The message was not sent**
- Confirm that the same conversation is open and the composer is empty.
- Try the manual send button.
- If the page layout has changed, open a GitHub issue with relevant non-sensitive details.

## Files

- claude-auto-continue.user.js — the Tampermonkey userscript
- LICENSE — MIT license

## Feedback

Found a bug or have an idea? [Open an issue](https://github.com/Berwiin/claude-auto-continue/issues).

## License

Released under the [MIT License](./LICENSE).