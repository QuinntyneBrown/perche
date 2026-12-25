"""Rebuild the offline Perché reference from its tokens and example inventory."""

from pathlib import Path
from html import escape
from itertools import count
import json
import re

root = Path(__file__).resolve().parent
mocks = root.parent / "mocks"
references = root.parents[1] / ".agents/skills/extracting-design-systems/references"
pairs = json.loads((root / "tokens/contrast-pairs.json").read_text())["pairs"]
tokens = list(
    dict.fromkeys(re.findall(r"--([\w-]+):", (root / "tokens/tokens.css").read_text()))
)
icons = dict(
    re.findall(
        r"^    (\w+): '([Mm][^']+)'", (mocks / "assets/views.js").read_text(), re.M
    )
)
ids = count()
themes = ["light", "dark"]

# Slug, variants, additional states, anatomy, recommendation, common mistake, source.
inventory = """
button|primary secondary ghost link danger leading trailing icon-only block|loading pressed expanded|Shape,action verb,optional icon|Give the next step a single primary action|Compete with Copy by filling both buttons|draft/default
button-group|segmented toolbar|pressed|Named group,choices,pressed marker|Group mutually exclusive views|Combine Discard and navigation in one selector|interview/default
link|inline standalone external|visited|Destination text,underline,external cue|Name the destination before the arrow|Use a link to change an answer|draft/default
menu|icons shortcuts sections danger checkable|open checked|Trigger,action list,optional shortcut|Keep secondary actions in reading order|Bury the only route to retry inside a menu|
text-field|text email password number search prefix suffix icon counter|invalid readonly required|Label,input,optional unit|Keep units next to short values|Use a single line for a proposal|
textarea|auto-grow counter|invalid readonly required|Label,editable area,character count|Preserve line breaks when editing a proposal|Erase the draft after a failed check|draft/invalid
select|native placeholder|invalid required|Label,current option,option set|Offer a short list of known choices|Submit immediately on selection|
checkbox|single group description|checked mixed invalid|Box,stable label,group legend|Use independent choices for review filters|Treat two exclusive answers as independent|
radio-group|vertical horizontal card|checked invalid|Legend,shared field name,options|Ask for one choice per decision|Preselect a recommendation as accepted|
switch|left right description|checked|Setting name,track,thumb|Name the persistent setting|Rename the control after each change|
form-field|help error counter|invalid readonly required|Visible label,control,associated message|Connect the correction to its field|Rely on a disappearing placeholder|interview/invalid
form-layout|single two-column inline actions summary|submitting invalid|Legend,related fields,submit area|Keep independent questions together for one round|Submit the round when one answer changes|interview/default
top-bar|actions compact search tabs|expanded|Identity,primary navigation,utilities|Keep help in the same place through review|Remove the theme control while busy|draft/default
sidebar|grouped collapsible badges icons|current expanded|Group heading,links,current location|Mark the section being read|Indicate current location with colour alone|interview/map
tabs|underline pill counts scrollable|selected|Tab list,tab,panel|Switch between peer views of one decision|Use tabs for consecutive interview rounds|
breadcrumb|full collapsed|current|Ancestor,separator,current page|Show hierarchy from draft to decision|Turn the current location into a self link|
pagination|numbered simple page-size|current|Previous,page position,next|Keep the current page visible between actions|Reset filters when advancing|
skip-link|skip|focused|Bypass link,main target|Put the skip link before repeated controls|Hide it with display none|draft/focus
card|default interactive header-footer media selected|selected|Surface,heading,body or action|Give an example one activation target|Nest a second button inside a clickable example|draft/idea
accordion|single multiple icons|expanded|Summary,disclosure marker,content|Let the reader reopen their original draft|Hide a required answer in a closed disclosure|interview/original
dialog|default destructive form scrollable sheet|open busy invalid failed|Title,consequence,safe exit and action|Name exactly which answers will be lost|Focus the destructive action on entry|dialogs/discard/default
tooltip|text shortcut|visible|Trigger,description,optional key|Repeat a short hint on focus and hover|Put essential setup requirements only in a tooltip|
divider|horizontal vertical labelled|-|Rule,optional section name|Separate unrelated groups with one rule|Use a decorative line as the only section title|review/default
container|container grid stack cluster|-|Outer measure,tracks,gaps|Align the action bar with the reading column|Stretch proposal prose across the full monitor|draft/default
table|default dense sortable selectable actions sticky expandable scroll cards|loading empty error selected|Caption,column headers,rows and actions|Keep each decision paired with its status|Sort a column without announcing direction|
list|simple two-line icon interactive dividers|selected|List,item,optional detail|Put each setup requirement on its own line|Encode the sequence as a paragraph of dashes|draft/setup
description-list|horizontal vertical|-|Term,value|Pair a decision with the author’s answer|Present keys and values as separate unconnected lists|review/default
avatar|image initials icon group status|-|Portrait or fallback,name,status|Use initials when an image is unavailable|Repeat a nearby name in alternative text|
badge|neutral info success warning danger solid count|-|Tone,marker,short status|Distinguish waiting from resolved with words|Use a green dot as the whole decision status|interview/map
chip|filter removable static|selected|Label,optional remove control|Name the filter being removed|Make a static topic look dismissible|
toast|info success warning danger action stacked|leaving|Outcome,optional recovery,dismiss control|Confirm a completed copy without moving focus|Dismiss a failed copy before recovery|notifications/summary-notice/success
alert|info success warning danger persistent action dismissible|dismissed|Severity,message,next step|Keep setup failures beside the retained draft|Announce the same warning on every keystroke|notifications/draft-notice/danger
inline-message|hint error success|-|Field reference,short instruction|Tell the writer how to fix an empty answer|Say only that input is invalid|draft/invalid
progress-bar|determinate indeterminate labelled success danger|-|Task label,track,value|Show a percentage only when progress is measurable|Guess a completion time for local inference|dialogs/model/progress
spinner|inline standalone|-|Rotating mark,live status|Say which operation is still running|Leave the writer with a silent spinning icon|interview/loading
skeleton|text title circle rectangle card row|-|Busy container,decorative shapes|Reserve the geometry of the next view|Announce every loading line separately|
empty-state|first-run no-results permission error|busy|Illustration,title,explanation and action|Invite the first draft with an editable example|Blame the writer for an empty proposal|draft/empty
error-page|404 403 500 offline maintenance|busy|Failure title,reason,recovery action|Explain what the writer can still copy|Suggest reloading without warning of data loss|draft/unsupported
decision-map|expanded collapsed|expanded current|Tally,decision label,status and reopen action|Show settled and waiting choices together|Treat a blocked question as answerable|interview/map
question|open recommended|invalid readonly|Number,challenge,recommendation and answer|Relate the question to a concrete claim|Treat a suggestion as the writer’s answer|interview/default
recommendation|suggested accepted|pressed|Suggested action,reason,accept control|Offer a concrete test and a way to edit it|Silently commit a suggestion|interview/accepted
action-dock|ready busy error|busy|Round tally,primary action,cancellation|Keep Stop reachable during generation|Cover the last answer with sticky actions|interview/loading
review-summary|pending confirmed|busy|Decision,answer,confirmation and copy|Distinguish review from explicit confirmation|Call an unconfirmed summary final|review/confirmed
identity|signature mark|-|Flower,wordmark,clear space|Use the supplied artwork for each theme|Recolour the wordmark with a filter|manual/default
"""
components = {}
for line in inventory.strip().splitlines():
    key, variants, states, parts, good, bad, source = line.split("|")
    components[key] = (variants.split(), states.split(), parts, good, bad, source)


def icon(name):
    return f'<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="{icons[name]}"/></svg>'


def specimen(k, v=None, s="default", size="md"):
    v = v or components[k][0][0]
    uid = "part" + str(next(ids))
    flag = {
        "disabled": "disabled",
        "invalid": 'aria-invalid="true"',
        "readonly": "readonly",
        "required": "required",
        "checked": "checked",
        "mixed": "data-mixed",
        "pressed": 'aria-pressed="true"',
        "expanded": 'aria-expanded="true"',
        "selected": 'aria-pressed="true"',
        "current": 'aria-current="page"',
    }.get(s, "")
    if s in ("loading", "busy", "submitting"):
        flag = 'aria-busy="true"'
    state = f'data-state="{s}"'
    a = f"{state} {flag}"
    if k == "menu" and s == "checked":
        a = state
    if k == "top-bar" and v == "search" and s == "expanded":
        a = state

    def btn(label, cls="secondary", attr=a):
        return f'<button type="button" class="{cls}" {attr}>{label}</button>'

    def link(label, current=True):
        return (
            f"<a {state} "
            + ('aria-disabled="true"' if s == "disabled" else 'href="#content"')
            + (' aria-current="page"' if s == "current" and current else "")
            + ">"
            + label
            + "</a>"
        )

    def field(label="Decision", typ="text"):
        length = "" if typ == "number" else 'maxlength="80"'
        return f'<label>{label}<input type="{typ}" {length} {a}></label>'

    def answer():
        return f'<label>Your answer<textarea rows="2" maxlength="2000" {a}>Test with five readers.</textarea></label>'

    def body():
        if k == "button":
            label = {
                "danger": "Discard answers",
                "icon-only": icon("copy"),
                "leading": icon("copy") + "Copy draft",
                "trailing": "Continue" + icon("arrow"),
                "ghost": "Cancel",
                "link": "Change answer",
            }.get(v, "Start interview")
            return btn(
                label,
                {
                    "danger": "destructive",
                    "leading": "secondary",
                    "trailing": "primary",
                    "block": "primary block",
                }.get(v, v),
                a + (' aria-label="Copy draft"' if v == "icon-only" else ""),
            )
        if k == "button-group":
            return (
                '<div class="row" role="group" aria-label="Review">'
                + btn(
                    "Answers",
                    "secondary",
                    a if s == "pressed" else a + ' aria-pressed="false"',
                )
                + btn("Draft" if v == "segmented" else "Copy", "ghost", "")
                + "</div>"
            )
        if k == "link":
            if v == "external":
                return link("Content guide ↗ (opens in new tab)").replace(
                    "href=", 'target="_blank" rel="noopener" href='
                )
            return link("Content guide") + (icon("arrow") if v == "standalone" else "")
        if k == "menu":
            label = {
                "icons": icon("copy") + "Copy",
                "shortcuts": "Copy  ⌘C",
                "danger": "Discard",
                "checkable": "Show draft",
                "sections": "Review answers",
            }[v]
            role = (
                'menuitemcheckbox" aria-checked="' + str(s == "checked").lower()
                if v == "checkable"
                else "menuitem"
            )
            return (
                btn(
                    "Options ▾",
                    "secondary",
                    a
                    + f' aria-haspopup="menu" aria-controls="{uid}" aria-expanded="{str(s=="open").lower()}"',
                )
                + f'<div role="menu" id="{uid}" aria-label="Options">'
                + btn(
                    label,
                    "destructive" if v == "danger" else "ghost",
                    f'role="{role}" ' + ("disabled" if s == "disabled" else ""),
                )
                + btn("Close", "ghost", 'role="menuitem"')
                + "</div>"
            )
        if k == "text-field":
            typ = v if v in ("email", "number", "search", "password") else "text"
            return (
                {"prefix": "$ ", "icon": icon("help")}.get(v, "")
                + field(
                    {"prefix": "Budget", "suffix": "Duration", "counter": "Title"}.get(
                        v, typ.capitalize()
                    ),
                    typ,
                )
                + {
                    "password": btn("Show password", "ghost", "data-password"),
                    "suffix": " days",
                    "counter": "<small>0 / 80</small>",
                }.get(v, "")
            )
        if k == "textarea":
            return answer() + ("<small>19 / 2000</small>" if v == "counter" else "")
        if k == "select":
            return (
                f"<label>View<select {a}>"
                + (
                    '<option value="">Choose a view</option>'
                    if v == "placeholder"
                    else ""
                )
                + "<option>Draft</option><option>Answers</option></select></label>"
            )
        if k in ("checkbox", "radio-group", "switch"):
            typ = "radio" if k == "radio-group" else "checkbox"
            role = 'role="switch"' if k == "switch" else ""
            box = f'<input name="{uid}" type="{typ}" {role} {a}>'
            label = "Dark theme" if role else "Settled"
            one = "<label>" + (label + box if v == "left" else box + label) + "</label>"
            if typ == "radio" or v == "group":
                return (
                    "<fieldset><legend>Show decisions</legend>"
                    + one
                    + "<label>"
                    + box.replace(" checked", "")
                    + "Waiting</label></fieldset>"
                )
            return one + (
                "<small>Applies to this view.</small>" if v == "description" else ""
            )
        if k == "form-field":
            msg = (
                "Enter a decision."
                if s == "invalid" or v == "error"
                else ("0 / 80" if v == "counter" else "Use a short phrase.")
            )
            return f'<label for="{uid}">Decision</label><input id="{uid}" maxlength="80" aria-describedby="{uid}-hint" {a}><small id="{uid}-hint">{msg}</small>'
        if k == "form-layout":
            return (
                "<form novalidate>"
                + (f'<a href="#{uid}">Enter a decision</a>' if v == "summary" else "")
                + f'<fieldset><legend>Scope</legend><label>Decision<input id="{uid}" {a}></label>'
                + (field("Reason") if v == "two-column" else "")
                + "</fieldset>"
                + btn(
                    "Save answer",
                    "primary",
                    state
                    + (
                        " disabled"
                        if s == "disabled"
                        else ' aria-busy="true"' if s == "submitting" else ""
                    ),
                )
                + "</form>"
            )
        if k == "top-bar":
            return (
                '<header class="row"><b>perché</b><nav aria-label="Interview">'
                + (
                    field("Find", "search")
                    if v == "search"
                    else (
                        link("Draft") + link("Review")
                        if v == "tabs"
                        else btn(
                            "Help" if v == "actions" else "Menu",
                            "secondary",
                            a
                            + f' aria-controls="{uid}"'
                            + ("" if s == "expanded" else ' aria-expanded="false"'),
                        )
                        + f'<div id="{uid}" '
                        + ("" if s == "expanded" else "hidden")
                        + ">"
                        + link("Interview guide")
                        + "</div>"
                    )
                )
                + "</nav></header>"
            )
        if k in ("sidebar", "breadcrumb", "pagination"):
            items = (
                link("Draft" if k != "pagination" else "Previous", False)
                + " / "
                + link("Answers" if k != "pagination" else "Next")
            )
            if v == "numbered":
                items = link("1", False) + " " + link("2")
            if v == "collapsed":
                items = (
                    btn("…", "ghost", a + ' aria-label="More ancestors"')
                    + " / "
                    + link("Review")
                )
            if v == "page-size":
                items += "<label>Rows<select><option>10</option><option>20</option></select></label>"
            if v == "collapsible":
                items = (
                    "<details "
                    + ("open" if s == "expanded" else "")
                    + "><summary>Interview</summary>"
                    + items
                    + "</details>"
                )
            if v == "icons":
                items = link(icon("help") + '<span class="sr">Help</span>')
            return (
                f'<nav aria-label="{k}">'
                + items
                + (" (3)" if v == "badges" else "")
                + "</nav>"
            )
        if k == "tabs":
            return (
                '<div role="tablist" aria-label="Interview">'
                + "".join(
                    btn(
                        name,
                        "secondary" if v == "pill" else "ghost",
                        f'role="tab" id="{uid}-{i}" aria-controls="{uid}-panel{i}" aria-selected="{str(i==int(s=="selected")).lower()}" '
                        + (state if i == 0 else "")
                        + (" disabled" if not i and s == "disabled" else ""),
                    )
                    for i, name in enumerate(
                        ["Draft", "Answers (3)" if v == "counts" else "Answers"]
                    )
                )
                + "</div>"
                + "".join(
                    f'<div role="tabpanel" id="{uid}-panel{i}" aria-labelledby="{uid}-{i}" '
                    + ("hidden" if i != int(s == "selected") else "")
                    + ">"
                    + name
                    + "</div>"
                    for i, name in enumerate(["Test demand", "Five interviews"])
                )
            )
        if k == "skip-link":
            return (
                link("Skip to content")
                .replace("#content", "#main")
                .replace("<a ", '<a class="bypass" ')
            )
        if k == "card":
            return (
                '<article class="paper panel">'
                + (icon("monitor") if v == "media" else "")
                + (
                    btn("Test a launch", "secondary")
                    if v in ("interactive", "selected")
                    else "<b>Test a launch</b><p>Interview five readers.</p>"
                )
                + ("<footer>Example draft</footer>" if v == "header-footer" else "")
                + "</article>"
            )
        if k == "accordion":
            item = (
                f"<details "
                + ("inert " if s == "disabled" else "")
                + ("open" if s == "expanded" else "")
                + f"><summary {state}>"
                + (icon("info") if v == "icons" else "")
                + "Original draft</summary>Launch a newsletter.</details>"
            )
            return item + (
                "<details><summary>Answer</summary>Five readers.</details>"
                if v == "multiple"
                else ""
            )
        if k == "dialog":
            content = (
                "<strong>Discard answers?</strong><p>Your draft will stay in this tab.</p>"
                if v == "destructive"
                else "<strong>Review draft</strong><p>Check your proposal before continuing.</p>"
            )
            return (
                btn(
                    "Open dialog",
                    "secondary",
                    state + (" disabled" if s == "disabled" else "") + " data-dialog",
                )
                + f'<dialog class="paper panel" aria-modal="true" aria-label="Review choices" {state}>'
                + content
                + (answer() if v == "form" else "")
                + ("<p>Review each decision.</p>" * 12 if v == "scrollable" else "")
                + (
                    '<p class="error">Check the answer and retry.</p>'
                    if s in ("invalid", "failed")
                    else ""
                )
                + btn("Cancel", "ghost", "data-close")
                + btn(
                    icon("info") + "Discard" if v == "destructive" else "Continue",
                    "destructive" if v == "destructive" else "primary",
                    a + " data-close",
                )
                + "</dialog>"
            )
        if k == "tooltip":
            return (
                btn("Help", "secondary", a + f' aria-describedby="{uid}"')
                + f'<span role="tooltip" id="{uid}">Interview guide'
                + (" (?)" if v == "shortcut" else "")
                + "</span>"
            )
        if k == "divider":
            return (
                "Draft"
                + (
                    '<span role="separator" aria-orientation="vertical"></span>'
                    if v == "vertical"
                    else "<hr>"
                )
                + ("Answers" if v == "labelled" else "")
            )
        if k == "container":
            return '<div class="layout"><span>Draft</span><span>Decisions</span></div>'
        if k == "table":
            head = btn("Decision", "ghost") if v == "sortable" else "Decision"
            cell = {
                "actions": btn("Edit"),
                "selectable": '<label><input type="checkbox">Scope</label>',
                "expandable": "<details><summary>Scope</summary>Five readers</details>",
            }.get(v, "Scope")
            row = {
                "loading": '<span class="bone" aria-hidden="true"></span>',
                "empty": "No decisions",
                "error": "Couldn’t load decisions.",
            }.get(s, cell)
            return (
                '<div class="scroll">'
                + (btn("Copy selected") if v == "selectable" else "")
                + '<table><caption>Review</caption><thead><tr><th scope="col" '
                + ('aria-sort="ascending"' if v == "sortable" else "")
                + ">"
                + head
                + '</th><th scope="col">Status</th></tr></thead><tbody><tr '
                + state
                + "><td>"
                + row
                + "</td><td>"
                + ("—" if s in ("loading", "empty", "error") else "Settled")
                + "</td></tr>"
                + (
                    "<tr><td>Audience</td><td>Waiting</td></tr>"
                    if v == "sortable" and s == "default"
                    else ""
                )
                + "</tbody></table></div>"
            )
        if k == "list":
            return (
                "<ul><li>"
                + (
                    btn("Scope")
                    if v == "interactive"
                    else (icon("check") if v == "icon" else "") + "Scope"
                )
                + ("<p>Five readers</p>" if v == "two-line" else "")
                + "</li><li>Timing</li></ul>"
            )
        if k == "description-list":
            return "<dl><dt>Audience</dt><dd>Local readers</dd></dl>"
        if k == "avatar":
            return (
                '<span class="portrait" role="img" aria-label="Alex Lee">'
                + (
                    '<img alt="" src="../../assets/mark-light.svg">'
                    if v == "image"
                    else icon("help") if v == "icon" else "AL"
                )
                + "</span>"
                + {"group": " +2", "status": " ● Available"}.get(v, "")
            )
        if k == "chip":
            return (
                "Scope"
                if v == "static"
                else btn(
                    "Scope ×" if v == "removable" else "Settled",
                    "secondary",
                    a
                    + (
                        ' aria-label="Remove Scope"'
                        if v == "removable"
                        else ' aria-pressed="false"' if s != "selected" else ""
                    ),
                )
            )
        if k in ("badge", "alert", "toast", "inline-message"):
            msg = {
                "danger": "Copy failed. Select the text.",
                "warning": "Setup paused",
                "success": "Draft copied",
                "count": "3 decisions",
                "error": "Enter a proposal.",
                "hint": "Write in English.",
                "neutral": "Waiting",
                "solid": "Settled",
            }.get(v, "Draft ready")
            role = "alert" if v in ("danger", "error") else "status"
            return (
                f'<div class="tone" role="{role}">● '
                + msg
                + (btn("Retry", "ghost") if v == "action" else "")
                + (
                    btn("Dismiss", "ghost", a + " data-dismiss")
                    if k == "toast" or v == "dismissible"
                    else ""
                )
                + "</div>"
                + ('<div class="tone">Answers copied</div>' if v == "stacked" else "")
            )
        if k == "progress-bar":
            return (
                '<label>Model download <progress max="100" '
                + (
                    ""
                    if v == "indeterminate"
                    else 'value="100"' if v == "success" else 'value="42"'
                )
                + "></progress></label>"
                + {"labelled": "42%", "danger": "Paused", "success": "Ready"}.get(v, "")
            )
        if k == "spinner":
            return (
                '<span role="status" class="row"><span class="wheel"></span><span class="'
                + ("sr" if v == "standalone" else "")
                + '">Preparing questions…</span></span>'
            )
        if k == "skeleton":
            return (
                '<div role="group" aria-busy="true" aria-label="Preparing review">'
                + '<span class="bone" aria-hidden="true"></span>'
                * (3 if v in ("row", "card") else 1)
                + "</div>"
            )
        if k in ("empty-state", "error-page"):
            title, action = {
                "first-run": ("Start a proposal", "Try an example"),
                "no-results": ("No matches", "Clear filters"),
                "permission": ("Setup needs approval", "Check setup"),
                "error": ("Setup failed", "Retry"),
                "404": ("Page missing", "Return home"),
                "403": ("Access denied", "Check access"),
                "500": ("Request failed · Ref 52", "Retry"),
                "offline": ("No connection", "Check connection"),
                "maintenance": ("Service paused", "Retry later"),
            }[v]
            return (
                icon("monitor")
                + f"<strong>{title}</strong><p>"
                + (
                    "Use a sample to explore the interview."
                    if v == "first-run"
                    else "Your draft stays in this tab."
                )
                + "</p>"
                + btn(action, "primary")
            )
        if k == "decision-map":
            return (
                '<details class="map" '
                + ("open" if v == "expanded" or s == "expanded" else "")
                + "><summary>1 of 2 settled</summary><b>Scope · Settled</b>"
                + btn("Reopen")
                + "<p>Timing · Waiting</p></details>"
            )
        if k == "question":
            return (
                '<article class="paper question"><span class="num">1</span> Who will test it?<p class="challenge">How will you check demand?</p>'
                + (specimen("recommendation") if v == "recommended" else "")
                + answer()
                + "</article>"
            )
        if k == "recommendation":
            return (
                '<div class="recommend"><p>Interview five readers to test demand.</p>'
                + btn("Accepted" if v == "accepted" else "Accept")
                + "</div>"
            )
        if k == "action-dock":
            return (
                '<footer class="row apart">'
                + ("Check your answer" if v == "error" else "1 of 2 answered")
                + btn("Stop" if v == "busy" else "Continue", "primary")
                + "</footer>"
            )
        if k == "review-summary":
            return (
                '<article class="summary paper"><strong>Audience</strong><p>Five local readers</p>'
                + btn("Copy summary" if v == "confirmed" else "Confirm", "primary")
                + "</article>"
            )
        if k == "identity":
            return "".join(
                f'<img class="brand-{mode}" src="../../assets/{"logo" if v=="signature" else "mark"}-{mode}.svg" alt="perché">'
                for mode in themes
            )
        raise ValueError(k)

    content = body()
    if k == "alert" and s == "dismissed":
        content = '<p class="quiet">Notice dismissed</p>'
    if s == "required":
        content = content.replace("<label>", "<label>Required · ").replace(
            ">Decision</label>", ">Decision (required)</label>"
        )
    if k == "form-field" and v == "error" and s != "invalid":
        content = content.replace("<input ", '<input aria-invalid="true" ')
    return f'<div class="pc kit {k} {v} {size}" {state}>' + content + "</div>"


foundations = {
    "color": (
        "Use forest green for decisions, warm paper for reading and blue for focus.",
        "Reserve sun for selection on dark ink. Pair every warning with an explanation. Add a theme by overriding roles and testing every declared pair.",
    ),
    "typography": (
        "Newsreader carries the question. DM Sans carries instructions and controls.",
        "Set the opening question at 40–64 px with 1.06 leading. Keep body text at 16 px with 1.5 leading and prose below 66 characters per line. Allow text spacing overrides and 200% zoom.",
    ),
    "spacing": (
        "Build rhythm in multiples of four.",
        "Use 8 px between label and input, 16 inside a group, 24 between groups and 40 between sections. Compact, regular and large controls use 36, 44 and 54 px minimum heights.",
    ),
    "layout": (
        "Align the reading column, decision map and action dock.",
        "Centre the shell at 1112 px. Use a single 720 px column for details or settings. Pair a 2.15fr editor with a 1fr map at desktop. Keep the reading order intact when stacking.",
    ),
    "elevation": (
        "Distinguish a raised choice from the page behind it.",
        "Use paper for cards, the upward shadow for the sticky dock and a scrim only for modal work. In dark mode raise luminance from canvas to paper to dialog. Reserve higher layers for temporary feedback.",
    ),
    "shape": (
        "Use soft corners to group content and pills for actions.",
        "Use small corners for indicators, 8 px for tags, 12 px for fields, 20 px for panels and a full radius for buttons. Give meaningful controls a solid 1 px edge.",
    ),
    "motion": (
        "Show a change of state without delaying the next answer.",
        "Use 150 ms for hover, ease out on entry and ease in on exit. Keep the 4 second spin linear. With reduced motion remove rotation and transitions and retain the live label.",
    ),
    "iconography": (
        "The interview uses round ends and joins on a 24 unit grid.",
        "Draw with a 2 unit currentColor stroke at 18 px inside a 44 px control. Hide decorative paths from assistive technology and give icon buttons an action name.",
    ),
    "theming": (
        "Switch the reading surface without changing content or position.",
        "Set data-theme to light or dark on the root or a specimen. With no preference, prefers-color-scheme chooses a palette. Set color-scheme for native controls too. Map primitive values to roles, then component aliases. Override both roles and dependent aliases in nested themes. Import tokens.json using light defaults and the theme extensions for overrides.",
    ),
    "responsive": (
        "Keep the next action and the current question reachable at every width.",
        "Test 320, 360, 575, 576, 800, 801, 1023, 1024 and 1280 px in both orientations. At 370 and below wrap utilities. Below 576 stack actions and allow safe area padding. Above 800 widen forms. From 1024 keep the decision map beside the question. Make hover actions available to touch.",
    ),
    "accessibility": (
        "WCAG 2.2 AA is the target for the entire interview.",
        "Check both themes with keyboard alone, 400% zoom, reduced motion and forced colours. In a screen reader verify field errors, dialog entry and return, and a single copy announcement. Run the contrast and structure checks after every revision.",
    ),
    "content": (
        "Address the writer directly and use sentence case.",
        "Lead buttons with a verb. Use numerals for counts, local dates such as 22 Dec 2026 and explicit time zones. For errors give the cause and a recovery action. For empty views say what belongs here and how to begin.",
    ),
}
patterns = {
    "forms": (
        "Collect related answers in a single round.",
        "form-field textarea button",
        "Validate on blur and recheck on input. Link an error summary to invalid fields. Keep drafts in this tab only. Disable repeat submission while busy and confirm before discarding.",
        "Keep related inputs together",
        "Save on every keypress",
    ),
    "feedback": (
        "Explain how much work remains during model setup.",
        "spinner progress-bar button",
        "Use a skeleton for known layout, a spinner for unknown duration and a bar for measured progress. Offer Stop while pending. Announce completion once. Offer Undo for optimistic edits.",
        "Show measured progress",
        "Invent a percentage",
    ),
    "empty-states": (
        "Guide a writer with no draft or no matching answers.",
        "empty-state inline-message",
        "Distinguish a first visit from a failed request. Show one small illustration, a specific title and a next step. Retry with the retained input.",
        "Offer an editable example",
        "Treat an empty draft as a system failure",
    ),
    "navigation": (
        "Move from the draft to the interview and back to a decision.",
        "top-bar decision-map",
        "Start with a skip link, header and one main heading. Use tabs for peers and breadcrumbs for hierarchy. Return focus to the reopened question and preserve sibling answers.",
        "Keep the map beside the question",
        "Clear replies on Back",
    ),
    "dialogs": (
        "Pause for a decision that could remove work.",
        "dialog:destructive inline-message",
        "Use a popover for a hint, a drawer for supporting details and a page for long tasks. Open one modal at a time. Focus Cancel, contain Tab, close on Escape and restore the trigger.",
        "Explain exactly what remains",
        "Stack confirmation dialogs",
    ),
    "data-tables": (
        "Compare decisions and inspect their state.",
        "table:sortable pagination",
        "Use a list for short answers and a table for comparisons. Filter before sorting and announce the sort order. Select only visible rows for bulk actions. Page long results so the end stays reachable.",
        "Keep row labels visible",
        "Hide status in a hover action",
    ),
    "notifications": (
        "Report a copy outcome while the writer keeps reading.",
        "toast:success alert:action",
        "Use inline text for field errors, a toast for completion and a banner for persistent recovery. Group repeats in one status region. Pause dismissal on hover or focus and allow at least eight seconds. Keep failures visible.",
        "Preserve the failed text",
        "Move focus to a success toast",
    ),
    "content": (
        "Write recovery messages that protect a private draft.",
        "alert:danger button:leading",
        "State the outcome, what remains and the action. Use sentence case, verb-first labels and local dates. Say “Copy draft”, “Stop” and “Try again”.",
        "Name the recoverable draft",
        "Say only “Something went wrong”",
    ),
}
groups = {"foundations": foundations, "components": components, "patterns": patterns}


def name(key):
    return {
        "do-dont": "Do and don’t",
        "feedback": "Feedback and loading",
        "empty-states": "Empty and error states",
        "navigation": "Navigation and page structure",
        "dialogs": "Dialogs and overlays",
        "data-tables": "Data tables and lists",
        "content": "Content and tone",
        "color": "Colour",
    }.get(key, key.replace("-", " ").capitalize())


def lead(g, k):
    return components[k][3] + "." if g == "components" else groups[g][k][0]


def table(head, rows):
    return (
        '<div class="ds-table-wrap"><table class="ds-table"><thead><tr>'
        + "".join(f'<th scope="col">{h}</th>' for h in head)
        + "</tr></thead><tbody>\n"
        + "".join(
            "<tr><td>"
            + r[0]
            + "</td>"
            + "".join("<td>" + c + "</td>" for c in r[1:])
            + "</tr>\n"
            for r in rows
        )
        + "</tbody></table></div>"
    )


def values(keys):
    return table(
        ["Token", "Light", "Dark"],
        [
            [f"<code>--{t}</code>"]
            + [
                f'<span data-theme="{mode}" data-token="--{t}"></span>'
                for mode in themes
            ]
            for t in keys
        ],
    )


def ratios(rows):
    return table(
        ["Foreground / surface", "Minimum", "Light", "Dark"],
        [
            [p["fg"] + " / " + p["bg"], str(p["min"])]
            + [
                f'<span data-theme="{mode}" data-min="{p["min"]}" data-contrast="{p["fg"]}|{p["bg"]}"></span>'
                for mode in themes
            ]
            for p in rows
        ],
    )


def frame(text, label=""):
    return (
        '<figure class="ds-example"><div class="ds-example__canvas">'
        + text
        + "</div>"
        + (
            '<figcaption class="ds-example__caption">' + label + "</figcaption>"
            if label
            else ""
        )
        + "</figure>"
    )


def both(fn):
    return (
        '<div class="ds-themes">'
        + "".join(f'<div data-theme="{mode}">' + fn() + "</div>" for mode in themes)
        + "</div>"
    )


def advice(good, bad, good2, bad2):
    return (
        '<div class="ds-dodont">'
        + "".join(
            f'<figure class="ds-{style}"><figcaption>{msg}.</figcaption></figure>'
            for style, msg in zip(["do", "dont"] * 2, [good, bad, good2, bad2])
        )
        + "</div>"
    )


def page(g, k, sections):
    prefix = "../" if g else ""
    title = name(k) if g else "Perché design system"
    summary = (
        lead(g, k)
        if g
        else "Start with the foundations, inspect a control in both themes or follow an interview pattern. Copy the markup together with the token and component stylesheets."
    )
    nav = ""
    for category, items in groups.items():
        nav += (
            f"<details open><summary>{name(category)} · {len(items)}</summary><ul>\n"
            + "".join(
                f'<li><a href="{prefix}{category}/{key}.html">{name(key)}</a></li>\n'
                for key in items
            )
            + "</ul></details>"
        )
    toc = content = ""
    for id, html in sections.items():
        toc += f'<li><a href="#{id}">{name(id)}</a></li>'
        na = (
            ' data-na="One intrinsic size"'
            if id == "sizes" and html.startswith("Intrinsic")
            else ""
        )
        content += (
            f'<section id="{id}" class="ds-section"{na}><h2><a href="#{id}">{name(id)}</a></h2>\n'
            + (
                html
                if html.startswith("<")
                else f'<p class="ds-na">{html}</p>' if na else f"<p>{html}</p>"
            )
            + "</section>\n"
        )
    (root / g / (k + ".html")).write_text(
        f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} · {name(g) or 'Reference'} · Perché</title>
<link rel="stylesheet" href="{prefix}tokens/tokens.css">
<link rel="stylesheet" href="{prefix}assets/components.css">
<link rel="stylesheet" href="{prefix}assets/ds.css">
<script defer src="{prefix}assets/ds.js"></script>
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
<div class="ds-shell">
<nav class="ds-nav" aria-label="Design system"><div class="ds-nav__brand"><a href="{prefix}index.html">perché</a><button class="ds-theme-toggle">Theme</button></div>
{nav}</nav>
<main class="ds-main" id="main">
<header class="ds-header"><p class="ds-kicker">{name(g) or 'Interface reference'}</p><h1>{title}</h1><p class="ds-lead">{summary}</p>
<ul class="ds-toc">{toc}</ul></header>
{content}</main></div></body></html>
"""
    )


def source(path):
    if not path:
        return '<p>Core extension. Uses the <a href="../../mocks/pages/manual/default.html">brand guide</a> for type and controls. No direct interview instance.</p>'
    path = path if path.startswith(("dialogs", "notifications")) else "pages/" + path
    return f'<p><a href="../../mocks/{path}.html">{path}</a> · <a href="../README.md">Spacing and radius exceptions</a>. The gallery retains production geometry.</p>'


def responsive(k):
    rule = "Wrap text before controls. Keep the label with its value."
    if k in "sidebar decision-map top-bar navigation".split():
        rule = "Collapse secondary navigation into a disclosure under 1024 px. Keep Help visible."
    if k in "form-layout form-field textarea forms question text-field".split():
        rule = "Stack labels above full-width inputs. Pair short related fields only above 800 px."
    if k in "dialog dialogs".split():
        rule = "Use a bottom sheet below 576 px and a centred, scrollable panel above. Keep Cancel visible."
    if k in "table tabs data-tables".split():
        rule = "Scroll inside the component. Keep tabs on one line. Stack labelled records if comparison is optional."
    if k in "toast notifications action-dock".split():
        rule = "Use the full bottom edge on phones with safe-area padding. On desktop align feedback with the reading column."
    return (
        rule
        + " Below 576 px use 16 px margins. At 801 px use eight tracks and at 1024 px use twelve. Cap the shell at 1112 px."
    )


contract = [
    r.split("|")[1:-1]
    for r in (references / "component-catalog.md").read_text().splitlines()
    if r.startswith("| ") and r.count("|") == 7
]


def aria(k):
    special = {
        "decision-map": "Disclosure. Enter or Space toggles the tally. Reopen moves focus to its answer.",
        "question": "Group by heading and label each textarea. Tab moves from Accept to the answer.",
        "recommendation": "Button. Enter or Space fills the editable answer. Keep the question label.",
        "action-dock": "Footer landmark. Keep Stop in the tab order and return to the interrupted field.",
        "review-summary": "Article with heading. Focus the changed decision after correction. Announce copy via status.",
        "identity": "Image. Use perché as the accessible name once per signature.",
    }
    if k in special:
        return special[k]
    aliases = {
        "form-layout": "form layout",
        "sidebar": "sidebar",
        "container": "container",
        "progress-bar": "progress bar",
        "alert": "alert",
    }
    return next(
        escape(
            r[-1]
            .strip()
            .replace("`", "")
            .replace("Loading loans", "Preparing questions")
        )
        for r in contract
        if r[0].strip().lower().startswith(aliases.get(k, k.replace("-", " ")))
    )


def copy_rule(k):
    if (
        k
        in "text-field form-layout textarea form-field select radio-group checkbox question".split()
    ):
        return "Use the question as context and name the field. For an empty answer say “Enter an answer or skip this question.”"
    if k in "button menu dialog action-dock button-group link chip".split():
        return "Begin with a verb. Distinguish “Discard answers” from “Start a new draft” and use “Cancel” for the safe exit."
    if (
        k
        in "toast alert inline-message error-page empty-state spinner skeleton progress-bar".split()
    ):
        return "Use “Preparing questions…” while waiting and “Draft copied” after success. If copying fails, explain how to select the text."
    if k in "tabs sidebar top-bar breadcrumb pagination skip-link decision-map".split():
        return "Repeat the destination heading. Use “Decision map” throughout and update the count separately."
    return "Keep the author’s wording when quoting a decision. Use “Settled” and “Waiting” consistently for status."


def second_pair(k):
    if k in "button button-group menu top-bar action-dock".split():
        return (
            "Keep Stop available during a pending turn",
            "Offer a second submit action while one is pending",
        )
    if k in "dialog tooltip accordion".split():
        return (
            "Return focus to the trigger when the content closes",
            "Move focus to the page header after dismissal",
        )
    if k in "text-field textarea form-field question form-layout".split():
        return (
            "Keep answers editable after a validation failure",
            "Remove sibling answers when one field needs correction",
        )
    if k in "checkbox radio-group switch select chip".split():
        return (
            "Use a stable name for each choice",
            "Change the label to describe the opposite state",
        )
    if (
        k
        in "decision-map review-summary recommendation list table description-list".split()
    ):
        return (
            "Distinguish the original draft from the writer’s latest answer",
            "Label a suggested choice as a settled decision",
        )
    if k in "progress-bar spinner skeleton".split():
        return (
            "Announce the task once when it starts",
            "Repeat the loading message for every progress tick",
        )
    if k in "link sidebar tabs breadcrumb pagination skip-link".split():
        return (
            "Reveal the focused destination above the sticky dock",
            "Move keyboard focus behind a collapsed panel",
        )
    if k in "toast alert inline-message empty-state error-page".split():
        return (
            "Keep a manual copy path when clipboard access fails",
            "Tell the author to reload and lose their work",
        )
    if k in "identity avatar badge".split():
        return (
            "Check the artwork against both reading surfaces",
            "Bake a light canvas into a dark image",
        )
    return (
        "Keep the reading order intact when columns collapse",
        "Put secondary content before the draft on mobile",
    )


def render_component(k):
    variants, extra, parts, good, bad, path = components[k]
    sizes = (
        ["sm", "md", "lg"]
        if k in "button text-field select avatar dialog spinner".split()
        else (
            ["sm", "md"]
            if k in "button-group tabs table chip".split()
            else ["compact", "full"] if k == "empty-state" else []
        )
    )
    states = (
        ["default"]
        if extra == ["-"]
        else ["default", "hover", "focus", "active", "disabled"] + extra
    )
    sample = specimen(k)
    matrix = "".join(
        "<details"
        + (" open" if i == 0 else "")
        + "><summary>"
        + name(v)
        + '</summary><div class="ds-cards">'
        + "".join(frame(specimen(k, v, s), name(s)) for s in states)
        + "</div></details>\n"
        for i, v in enumerate(variants)
    )
    keymap = "Tab and Shift+Tab follow document order. Enter activates links. Enter or Space activates buttons."
    if k == "menu":
        keymap = "Enter opens. Up and Down move. Type a letter to find an item. Escape closes and restores the trigger."
    if k == "tabs":
        keymap = "Left and Right move and select automatically. Home and End jump to the first and last tab."
    if k == "dialog":
        keymap = "Tab and Shift+Tab stay inside. Start on Cancel. Escape closes and returns focus to the opener."
    if extra == ["-"]:
        keymap = "Static content stays out of the tab order. Name it in reading order."
    if k in ["radio-group", "select"]:
        keymap += " Use arrow keys to change the option."
    used = "ink paper leaf wash focus control".split()
    if k in "button chip recommendation action-dock question dialog".split():
        used += "btn-bg on hover danger pill speed".split()
    elif (
        k
        in "form-field form-layout textarea text-field checkbox select radio-group switch".split()
    ):
        used += "field-border danger quiet radius-lg".split()
    else:
        used += "quiet panel-bg radius-lg space-4".split()
    if k in ["toast", "alert", "badge", "inline-message"]:
        used += [
            t
            for t in tokens
            if re.fullmatch("color-(info|success|warning|danger)-(fg|bg)", t)
        ]
    rows = [p for p in pairs if p["fg"][2:] in used and p["bg"][2:] in used]
    sections = {
        "overview": frame(sample, "Interview reference" if path else "Core extension"),
        "anatomy": "<ol>"
        + "".join("<li>" + part.capitalize() + "</li>" for part in parts.split(","))
        + "</ol>",
        "variants": '<div class="ds-cards">'
        + "".join(frame(specimen(k, v), name(v)) for v in variants)
        + "</div>",
        "sizes": (
            '<div class="ds-cards">'
            + "".join(frame(specimen(k, size=z), name(z)) for z in sizes)
            + "</div>"
            if sizes
            else "Intrinsic size follows content and available space."
        ),
        "states": matrix,
        "responsive": responsive(k),
        "theming": both(lambda: specimen(k)),
        "accessibility": f"<p>{aria(k)}</p><p>{keymap} Keep a visible 3 px focus ring clear of sticky actions. Use visible labels or name icon actions. Allow 24 px targets and 44 px primary touch actions. Suppress transitions for reduced motion.</p>"
        + ratios(rows),
        "content": good + ". Use sentence case. " + copy_rule(k),
        "do-dont": advice(
            good,
            bad,
            *second_pair(k),
        ),
        "tokens": values(used),
        "code": '<p>Load tokens.css before components.css. Connect application events separately. For interactive examples see <a href="../assets/ds.js">the reference script</a>.</p><pre><code>'
        + escape(sample)
        + '</code></pre><button class="ds-copy">Copy markup</button>',
        "sources": source(path),
    }
    if k in (
        "button",
        "textarea",
        "question",
        "decision-map",
        "review-summary",
        "action-dock",
        "recommendation",
        "card",
    ):
        sections[
            "sources"
        ] += "<p>The reference isolates the control. See the linked mock for full contextual layout and working interview actions.</p>"
    if k == "dialog":
        sections["theming"] = both(lambda: specimen(k, "destructive", "open"))
    if k == "tooltip":
        sections["theming"] = both(lambda: specimen(k, s="visible"))
    if k in ("form-field", "text-field", "textarea", "select"):
        sections[
            "anatomy"
        ] += "<p>Stack the label, control and supporting text with an 8 px gap. Replace the hint with a corrective message when validation fails.</p>"
    if k == "container":
        sections["responsive"] = "<p>" + responsive(k) + "</p>" + gallery_grid()
    page("components", k, sections)


def gallery_grid():
    return (
        '<div class="ds-grid-demo">'
        + "".join(f"<span>{n}</span>" for n in range(1, 13))
        + "</div>"
    )


for k in components:
    render_component(k)
for k, (intro, items, rules, good, bad) in patterns.items():
    parts = [i.split(":") for i in items.split()]
    names = [p[0] for p in parts]
    page(
        "patterns",
        k,
        {
            "overview": frame("".join(specimen(*p) for p in parts)),
            "when": intro,
            "structure": "<ol>"
            + "".join(
                f'<li><a href="../components/{t}.html">{name(t)}</a> · {lead("components",t)}</li>'
                for t in names
            )
            + "</ol>",
            "states": rules,
            "responsive": responsive(k),
            "accessibility": " ".join(aria(t) for t in names),
            "content": good + ". " + components[names[-1]][3] + ".",
            "do-dont": advice(good, bad, *components[names[0]][3:5]),
            "sources": source(
                next((components[t][-1] for t in names if components[t][-1]), "")
            ),
        },
    )


def category(t):
    for topic, prefix in [
        ("typography", "font text letter line serif body"),
        ("spacing", "space size small inset section"),
        ("elevation", "shadow z- elev dock-shadow"),
        ("layout", "layout"),
        ("shape", "radius pill border-width"),
        ("motion", "duration ease speed spin tooltip-delay"),
        ("iconography", "icon"),
        ("accessibility", "target focus-ring control"),
        ("theming", "btn- field- panel-"),
    ]:
        if t.startswith(tuple(prefix.split())):
            return topic
    return "color"


def gallery(k, keys):
    if k == "color":
        ramps = (
            '<h3>Perché · light to forest</h3><div class="ds-ramp">'
            + "".join(
                f'<span title="--{t}" style="--swatch:var(--{t})"></span>'
                for t in ["cream", "wash", "quiet", "leaf", "flag", "sample"]
            )
            + "</div>"
        )
        ramps += "".join(
            "<h3>"
            + name(c)
            + '</h3><div class="ds-ramp">'
            + "".join(
                f'<span title="--{t}" style="--swatch:var(--{t})"></span>'
                for t in keys
                if t.startswith("palette-" + c + "-")
            )
            + "</div>"
            for c in ["gray", "blue", "green", "amber", "red"]
        )
        return (
            both(
                lambda: '<div class="ds-swatches">'
                + "".join(
                    f'<div class="ds-swatch"><div class="ds-swatch__chip" style="--swatch:var(--{t})"></div><div class="ds-swatch__body">{t}</div></div>'
                    for t in [
                        "canvas",
                        "paper",
                        "ink",
                        "leaf",
                        "danger",
                        "focus",
                        "sun",
                        "wash",
                    ]
                )
                + "</div>"
            )
            + ramps
        )
    if k == "typography":
        return "".join(
            f'<div class="ds-specimen"><code>{t}</code><p style="font:var(--{t})">Who will test the idea?</p></div>'
            for t in keys
            if t.startswith("text-")
        )
    if k == "spacing":
        return (
            '<div class="ds-scale">'
            + "".join(
                f'<div class="ds-scale__row"><code>{t}</code><span class="ds-scale__bar" style="width:var(--{t})"></span></div>'
                for t in keys
                if t.startswith("space-")
            )
            + "</div>"
        )
    if k in ("layout", "responsive", "container"):
        return (
            '<div class="ds-grid-demo">'
            + "".join(f"<span>{n}</span>" for n in range(1, 13))
            + "</div>"
            + table(
                ["Width", "Tracks", "Gutter", "Margin"],
                [
                    ["320–800", "4", "16", "16"],
                    ["801–1023", "8", "24", "32"],
                    ["1024+", "12", "32", "32"],
                ],
            )
        )
    if k == "elevation":
        return (
            '<div class="ds-shadow-grid">'
            + "".join(
                f'<div style="box-shadow:var(--shadow-{n})">Level {n}</div>'
                for n in range(1, 5)
            )
            + "</div>"
        )
    if k == "shape":
        return frame(
            "".join(
                f'<span class="ds-scale__box" style="border-radius:var(--radius-{n})">{n}</span>'
                for n in ["sm", "md", "lg", "xl", "full"]
            )
        )
    if k == "motion":
        return "".join(
            f'<div class="ds-motion-demo" style="--demo-duration:var(--{t})"><button data-motion-run>Replay {t[9:]}</button><span class="dot"></span></div>'
            for t in keys
            if t.startswith("duration-")
        )
    if k == "iconography":
        return (
            '<div class="ds-cards">'
            + "".join(
                frame('<div class="pc kit">' + icon(i) + "</div>", i) for i in icons
            )
            + "</div>"
        )
    if k == "theming":
        return (
            both(lambda: specimen("card") + specimen("button"))
            + '<a href="../tokens/tokens.json">Download DTCG tokens</a>'
        )
    if k == "accessibility":
        rows = [
            row.split("|")[1:-1]
            for row in (references / "accessibility.md").read_text().splitlines()
            if row.startswith("| ") and "Requirement" not in row
        ]
        return table(
            ["Check", "SC", "Commitment"],
            [
                [
                    escape(
                        x.strip()
                        .replace("2px", "3px")
                        .replace("All sizes in `rem`", "Prefer relative sizes")
                        .replace("2.4.11 focus appearance", "focus visibility")
                    )
                    for x in r
                ]
                for r in rows
            ],
        )
    return table(
        ["Moment", "Copy"],
        [
            ["First visit", "Write a proposal to start."],
            ["Waiting", "Preparing questions…"],
            ["Validation", "Enter a proposal in English."],
            ["Recovery", "Copy failed. Select the text and copy it manually."],
            ["Success", "Summary copied."],
        ],
    )


for k, (intro, rules) in foundations.items():
    keys = [t for t in tokens if category(t) == k]
    sections = {"overview": intro, "specimens": gallery(k, keys), "usage": rules}
    if k == "color":
        sections["accessibility"] = ratios(pairs)
    if keys:
        sections["tokens"] = values(keys)
    page("foundations", k, sections)
previews = {
    "color": "<i></i>",
    "typography": "Aa",
    "layout": '<span class="bars"></span>',
    "button": '<span class="sample-button">Continue →</span>',
    "form-field": '<span class="sample-field">Your answer</span>',
    "dialog": '<span class="sample-dialog">Keep draft?</span>',
}
index = {
    "start-here": '<div class="ds-cards">'
    + "".join(
        f'<a class="ds-card" href="{"foundations" if key in foundations else "components"}/{key}.html"><div class="ds-card__preview" aria-hidden="true">{preview}</div><b>{name(key)}</b></a>'
        for key, preview in previews.items()
    )
    + "</div>"
}
readme = "# Perché design system\n\nExtracted on 22 December 2026 from [the gallery](../mocks/README.md). Open [the offline reference](index.html) in a browser. Run `python3 docs/design-system/render.py` from the repository to refresh the HTML. The catalog uses the checked-in skill references.\n"
for g, items in groups.items():
    index[g] = (
        '<div class="ds-cards">'
        + "".join(
            f'<a class="ds-card" href="{g}/{key}.html"><b>{name(key)}</b><span>{lead(g,key)}</span></a>\n'
            for key in items
        )
        + "</div>"
    )
    if g == "components":
        readme += "\n## Components\n\n| Component | Variants | Additional states | Source |\n|---|---|---|---|\n"
        for key, (vs, ss, _, _, _, path) in components.items():
            if path and not path.startswith(("dialogs", "notifications")):
                path = "pages/" + path
            ref = f"[Mock](../mocks/{path}.html)" if path else "Core extension"
            readme += f'| [{name(key)}](components/{key}.html) | {", ".join(vs)} | {", ".join(ss)} | {ref} |\n'
        continue
    readme += f"\n## {name(g)}\n\n| Page | Purpose |\n|---|---|\n" + "".join(
        f"| [{name(key)}]({g}/{key}.html) | {lead(g,key)} |\n" for key in items
    )
index["usage"] = (
    '<p>Load <a href="tokens/tokens.css">tokens.css</a> and <a href="assets/components.css">components.css</a> in that order. Copy a component example and connect its events. Use <a href="tokens/tokens.json">tokens.json</a> for design tools. Toggle the theme with T outside a field.</p>'
)
index["provenance"] = (
    '<p>Extracted on 22 December 2026 from <a href="../mocks/index.html">the interview mocks</a>. See the <a href="README.md">verification record</a> for corrections and extensions.</p>'
)
page("", "index", index)
(root / "README.md").write_text(readme + (root / "notes.md").read_text())
