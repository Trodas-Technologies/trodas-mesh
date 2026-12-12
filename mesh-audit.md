# Mesh reference audit

Live app: https://mesh-whiteboard.reui.io (pages: /home, /templates, /canvas, /projects, /documents).
Reference sample data: Nimbus Fleet workspace, Route Planner launch, user Sienna Wells.

Legend: **MISSING** = not in Trodas Mesh · **DIFFERS** = there but behaves or looks different · OK = matches.

## Status after the final pass (12 Dec 2026)

Every screen was rechecked in Chrome. Lines below marked **FIXED** were verified working; anything without a mark was not part of this pass.

Fixed in the final pass:
- Projects: dropping a card in the empty space under a column now lands it in that column (cards already moved between columns).
- Projects: a task's linked item opens Canvas **on that frame** or opens **that doc** (was: Canvas on its default frame, Documents on the Product Brief).
- Projects toast moved to bottom-right, matching the other pages.
- Canvas and Documents now pick up a hand-off even when the player has already loaded them, so template and task links work every time.
- Canvas: every board note is selectable and gets the full style panel.
- Documents: menus, Settings, presence, Share, Ask AI and toasts open in view when the doc is scrolled; the editor still takes clicks.
- Home: toast Undo reverts the action; Help and profile menus pinned in view on tall pages (also Templates).

Known differences left (design prototype limits):
- Board templates other than Brainstorm add the Brainstorm frame; Blank Board adds nothing.
- Template and task hand-off relies on browser storage between screens (the real app will use URLs: /canvas?template=, /documents?doc=).
- Ask AI answers about docs always talk about the Product Brief.
- Doc blocks move with Move Up / Move Down, not by dragging.
- Brainstorm template stickies are not selectable.
- Canvas, Documents and Projects are clickable prototypes, not the real Excalidraw / Tiptap / dnd-kit editors; those come with the build.

## Gap summary, biggest first

### 1. Real editors (the core of Mesh; a static design mock can't match them)
1. Canvas is a working **Excalidraw** board: draw, select, move, resize, edit text, real undo/redo, right-click menu, full style panel, 70 keyboard shortcuts.
2. Documents is a working **Tiptap** editor: typing, selection bubble toolbar, slash menu, @ mentions, block handles with drag, Turn Into, Duplicate, Move, Delete.
3. Projects is a working **dnd-kit** board: drag cards between columns, drag columns to reorder, keyboard moves.

### 2. Whole features missing
4. **Settings dialog**: Profile, Workspace, Team, Billing, Preferences. Opened from the profile menu and the Upgrade button.
5. **Profile menu** on the rail avatar: Profile ⇧⌘P, Workspace, Team, Billing, Preferences, Theme (3 buttons), Sign Out.
6. **Per-page Help shortcuts** on Home (`]` `[` Esc D M) and Projects (Enter, Space, arrows, Esc).
7. **Ask AI panel on Home and Projects**: Mesh shares one conversation across every page.
8. Canvas AI actions **create real shapes and arrows**, each followed by an Undo toast. Actions are **enabled only for the right selection**. Some return an empty result ("No new relationships").
9. Canvas **right-click context menu**, a **full Keyboard Shortcuts dialog** (search, 70 keys, 3 groups), and the **full style panel** for a selected note or shape.
10. Canvas **Find on Canvas** results (matching element + frame name, with matches outlined on the board), **presence "Go to <person>"**, History **Save Version name form + Restore on hover**, and a Personal Library of **7 items with Insert / Remove**.
11. Template gallery **opens as work**: a board template adds a new frame to the board, and a doc template creates a new doc with its title selected.
12. Docs **@ People menu**, **block-handle menu**, and **Rename that selects the title**.

### 3. Behaviour and detail differences
13. Home: **day-cell tooltips** on the week strip. Action Queue menu should be **Resolve All / Reopen All / Hide Done**. Action buttons should turn to past tense ("✓ Nudged") and show a **toast with Undo**. Export on Home should show an **"Export queued" toast**.
14. Home runway: an **animated dot travels each curve**. Clicking a task **traces** it (others dim), and the footer gets **× Clear**. Due date / Milestone **animates** between the two layouts.
15. Share is a **popover** on every page (Link access select + View only switch), not a dialog.
16. Export Board dialog: add a **live preview thumbnail**, the Area option list, and helper text under each toggle.
17. Projects: titles of Done cards are **struck through**. The sheet shows the owner's **role**, a relative due date ("in 3 days") and the board name. The edit form needs a **calendar date picker**, a **grouped Linked-to select**, rich select options, and **Save disabled until something changes**.
18. Documents: Open Doc shows **relative times**, New from Template ends with **Browse Templates**, presence rows name a **section**, and the header reads **"View only"** in View mode. The bubble toolbar appears **only on selection** and has Block-type / Alignment dropdowns and a 5-colour highlighter.
19. Canvas: the Outline / Comments / Activity tabs in Mesh are only highlights. Trodas's list views are extra and can stay.

## Global shell (all pages)

- Icon rail: logo (link to /home), Home, Templates, Canvas, Projects, Documents. OK
- Rail bottom: **Help** button opens a page-specific "Shortcuts" popover. Home: Trace next task `]`, Trace previous task `[`, Clear trace `Esc`, Time left to due date `D`, Time left to milestone `M`. **MISSING on Home** → **FIXED**
- Rail bottom: avatar opens **profile menu**: name + email header; Profile (shortcut shown), Workspace, Team, Billing, Preferences; Theme row with 3 icon buttons (light / dark / system); Sign Out. **MISSING** → **FIXED**
- Header Share = popover (not dialog): "Share <page>", "Anyone at <workspace> with the link.", "<page> link" field with copy button. **DIFFERS** (Home) → **FIXED**
- Header Export = triggers toast "Export queued · Project Status CSV, 6 projects." **DIFFERS** (Home) → **FIXED**
- Toasts: bottom-right, title + description, optional Undo. **MISSING on Home** → **FIXED**

## Ask AI panel (Home has one too)

- Header: title "Ask AI", buttons New question, Assistant settings, Hide the assistant. **MISSING on Home** (Canvas has a version)
- Settings menu: section "Answers" → Show reading toggle with subtitle "The boards, docs and tasks it read"; section "Conversation" → Copy transcript, Clear conversation. DIFFERS (Canvas lacks section headings/subtitle)
- "Today" date divider, user bubble, "Read 4 items · Used 3" expander listing items with source type (Launch Map · Canvas, Product Brief · Documents, Launch Plan · Documents, Q4 Launch Board · Projects).
- Answer card with numbered points; actions: This answer helped, This answer missed, Copy answer, Answer again.
- Follow-up suggestion chips; clicking one adds a new Q&A turn with its own "Read N items · Used N".
- Composer placeholder "Ask about <workspace>", 0 / 1000 counter, Send.

## Home

- KPI tiles ×5 with trend badge. OK
- Project Status table, row hover highlight. OK
- "This week" strip: each day cell has a **tooltip** ("Sat 17 Oct · Test offline maps on older driver phones"; empty rows read "Nothing due this week"). **MISSING** → **FIXED**
- Action Queue options menu: **Queue → Resolve All, Reopen All (disabled until something is resolved); View → Hide Done.** DIFFERS (Trodas has Reset queue / Copy as list) → **FIXED**
- Action buttons (Nudge, Check, Answer, Approve, Assign, Review): clicking turns the button into a green "✓ Nudged" (past tense) state and shows a toast with Undo ("Operations nudged · Leo's override rules are back with operations."). DIFFERS (toast + per-action past-tense label) → **FIXED**
- Launch Runway options: Share → Export CSV, Copy Summary. OK
- Runway chart:
  - Each curve has an **animated dot travelling along it**. **MISSING** → **FIXED**
  - Stroke thickness varies per task (work weight). check
  - Right column: day label + small progress bar per task; blocked task shows "Waiting". check
  - Clicking a task label or line **traces** it: the line brightens and thickens, every other line and label dims. **DIFFERS** (Trodas only updates the footer) → **FIXED**
  - Footer: task name · status pill … phase (e.g. Design) · Done 10% · Due in 6d · **× Clear** button. DIFFERS (no Clear) → **FIXED**
  - Due date / Milestone toggle **animates** curves to new end rows; right header switches "Time left, to due date" ↔ "Time left, to milestone". DIFFERS (Trodas swaps static SVGs) → header switch FIXED; curve animation not rechecked
  - Keyboard: trace next / previous, Esc clears, D / M switch mode. **MISSING** → listed in Help; keys not tested in the final pass

## Canvas (whiteboard)

**The big gap: Mesh's canvas is a real, working Excalidraw editor.** Every tool draws, shapes can be selected, moved, resized and edited, and undo/redo is real. Trodas Mesh shows a static picture of a board, with a fake toolbar and one fixed "selected" panel.

- Header: "Canvas · Saved"; view tabs Board / Outline / Comments / Activity. In Mesh the last three only move the tab highlight; the board stays. DIFFERS (Trodas builds list views; that's extra, not missing)
- Presence button "On This Board, 3 here, 1 away" opens a menu with sections **On This Board** (Mira Stone · Driver Screen, Leo Grant · Goals, Nora Vale · Idle · User Flow) and **Away** (Theo Park). Each row is "Go to <name>": zooms the board to that person's frame and selects the frame in the Frames list. DIFFERS (check Trodas has Go to + the jump) → **FIXED**
- No live cursors shown in Mesh. (Trodas adds cursors; extra)
- Ask AI is the **same shared panel** as Home (same conversation); it opens to the right of the Board panel and both stay open. OK-ish
- Share = popover: Share Board, link field + copy, **Link access** select (Can edit / View only), **View only** switch "See the board as viewers do." DIFFERS (Trodas uses a dialog) → **FIXED**
- Export Board dialog: subtitle "PNG for docs, SVG for sharp scaling.", **live preview thumbnail of the chosen area**, Area select (Whole Board, Selection, Goals, User Flow, Driver Screen, Open Questions, Decisions), Format PNG/SVG, Scale 1x/2x/3x, Background "Off keeps it transparent.", Dark "Inverts the drawing for dark slides.", Editable "Opens back as a board.", footer Copy / Download, × close. DIFFERS (preview thumbnail, Area option list, helper text) → **FIXED**
- Board menu: Board → Open File, Save to File, Clear Board · AI → 8 actions · Find on Canvas (Ctrl+F) · Keyboard Shortcuts (?). OK
- AI actions are **enabled by selection**: with nothing selected only Suggest Connections and Research Summary are active; with one note selected Generate/Expand/Follow-up/Convert unlock; Summarize Selection / Find Relationships need a selection. **MISSING** (Trodas has all enabled)
- Each AI action **adds real elements to the board**, selects them, zooms to them, and shows a toast "<result> · Drafted by Demo assistant · Undo":
  - Suggest Connections → 3 dashed, labelled arrows between existing notes ("sums up", "informs" …), toast "3 connections suggested".
  - Research Summary → a new blue note "Research summary / One tap beats hand plans / Goal… / 4 open Qs, 2 decisions / Next: settle overrides", toast "Research summary added".
  - Follow-up Questions → 3 purple question stickies above the note, joined by dashed arrows, toast "3 questions added".
  - Find Relationships with nothing related → toast "No new relationships · Nothing here relates closely enough to link."
  - DIFFERS (Trodas shows one dashed "AI draft" group with Keep / Discard)
- Find on Canvas: focuses the Frames tab search; typing lists every matching element with its frame name ("Drivers replan stops by hand · Goals") and outlines the matches on the board. **check / likely MISSING** → **FIXED**
- Keyboard Shortcuts dialog: "Work the board from the keyboard.", search field, "70 shortcuts", groups **Tools** (Hand H, Selection V/1, Rectangle R/2, Diamond D/3, Ellipse O/4, Arrow A/5, Line L/6, Draw P/7, Text T/8, Image 9, Eraser E/0, Frame F, Laser Pointer K, Eyedropper I, Keep Tool Active Q), **Editing** (Edit Text, Finish Text, Edit Line Points, Add Link, Delete, Cut, Copy, Paste, Paste as Plain Text, Select All, Add to Selection, Select in Group, Duplicate, Group, Ungroup, Lock Element, Flip H/V, Copy/Paste Styles, Copy as PNG, Send Backward, Bring Forward, Send to Back, Bring to Front, Align Top/Bottom/Left/Right, Stroke Color, Background Color, Font Family, Font Size Down/Up, Create Flowchart, Navigate Flowchart, Undo, Redo …), **View** (zoom etc.). **MISSING** (Trodas has a short popover only) → FIXED (Help links to all 70 shortcuts)
- Help (rail) popover on Canvas: Selection V, Hand H, Zoom in Ctrl +, Zoom out Ctrl −, Zoom to fit Shift 1, Previous frame [, Next frame ], Undo Ctrl Z, All shortcuts ?. check
- Toolbar: Hand, Selection, Rectangle, Diamond, Ellipse, Arrow, Line, Draw, Text, Image, Eraser, More tools (Frame F, Laser Pointer K). OK
- Separate **Library** button at top-right of the board (left of the panel toggle) opens the panel on the Library tab. check
- **Selected-element properties panel** (left) for a note/shape: Stroke (5 swatches + custom), Background (5 + custom), Fill (hachure / cross-hatch / solid), Stroke width (3), Stroke style (solid / dashed / dotted), Sloppiness (3), Edges (sharp / round), Font family (hand-drawn / normal / code / more), Font size S M L XL, Text align (left / centre / right), vertical align (top / middle / bottom), Opacity slider 0–100, Layers (4), with multi-select an **Align** group, Actions (duplicate, delete, group, link). For a frame: Opacity, Layers, Actions only. **DIFFERS** (Trodas only has the frame version) → FIXED for every board note except the Brainstorm template stickies
- Right-click context menu (Excalidraw): Cut, Copy, Paste · Select all elements in frame, Remove all elements from frame · Copy to clipboard as PNG, Copy to clipboard as SVG · Copy styles, Paste styles · Add to library · Send backward, Bring forward, Send to back, Bring to front · Flip horizontal, Flip vertical · Add link, Copy link to object · Duplicate, Lock all · Delete. **MISSING** → **FIXED**
- Zoom menu: Zoom In (Ctrl++), Zoom Out (Ctrl+−), Zoom to Fit (Shift+1), Zoom to Selection (Shift+2), 50%, 100% (Ctrl+0), 200%. check against Trodas list → **FIXED**
- Bottom bar: zoom −, %, +, Zoom to Fit, Grid, Snap to Objects, View Only, Undo, Redo; frame navigator ‹ "5 Frames" › with a "Frames" chooser menu. OK
- Right panel → Frames: search, Whole Board "5 frames · 29 items", frames with item counts; clicking zooms to the frame and highlights the row. OK
- Right panel → Library: Templates (Brainstorm, Mind Map, Workshop Agenda, Retrospective, Kanban Board, User Journey Map, Flowchart, Product Roadmap, Blank Board) + **Personal Library** with "+ Add Selection" (disabled with nothing selected) and 7 saved items, each with a preview and shape count (Idea 1, Note 1, Finding 1, Question 1, Task 1, Decision 2, Phone Screen 2); hovering a row shows **Insert** and **Remove** buttons. DIFFERS (check Trodas personal library items + hover actions) → **FIXED**
- Right panel → History: **Save Version** opens an inline form (Version name, placeholder "After design crit", Save Version button); versions list Working Copy (Current, Sienna, Just now), Beta Review Ready (Sienna, Today 11:40), Before Beta Review (Mira, Today 11:20), Flow Agreed (Leo, Mon 16:40), Kickoff Draft (Nora, Fri 09:30), each with a type icon and avatar; hovering shows **Restore <version>**. DIFFERS (inline name form, Restore on hover) → **FIXED**
- Board content: frames Goals, User Flow (flowchart Start day → See stops → Signal ok? → Optimise → Drive, No → Saved map, red "Drivers undo silent reroutes" sticky, caption), Driver Screen (phone mock + 3 stickies + "+3" chip), Open Questions (4 stickies with names), Decisions (3 green stickies). Trodas mirrors this with its own story. OK

## Projects (kanban, "Q4 Launch Board")

- Header: Ask AI, Share, **+ New task** (no Export). OK
- Share popover title "Share Q4 Launch Board", Board link, Link access (Can edit / View only), View only switch. DIFFERS (popover) → **FIXED**
- 5 tinted columns "1. Backlog 5", "2. To Do 3", "3. In Progress 5", "4. In Review 2", "5. Done 2"; each header has a **drag handle "Move <column> column"**. OK visually
- **Drag and drop is real**: dragging a card to another column moves it and updates both counts; dragging a column handle reorders columns. **MISSING** → FIXED for cards (verified by dragging, incl. drop below a column); column reorder not rechecked
- Keyboard moves (Help popover on Projects): Open card Enter · Pick up card or column Space · Move right → · Move left ← · Move card down ↓ · Move card up ↑ · Drop Space · Cancel move Esc. **MISSING** → listed in Help; keys not tested in the final pass
- Card: tag chip, linked item (frame icon # for board frames, doc icon for documents) with its name, health pill, title, owner avatar + name, due chip with calendar icon ("Today", "Waiting" when blocked), completion ring + %. Done cards have **struck-through titles**. check Trodas strike-through
- Task sheet (right side, board blurred behind): title, "In Progress · Q4 Launch Board", pills (status, priority with flag icon, health), Description, Details: Tag, Owner **with role** ("Ada Brooks · Product marketing manager"), Due "Sun, Oct 18, 2026 · in 3 days", Completion bar + %, Linked (doc name + "Documents"). Footer Close / Edit. DIFFERS (owner role, relative due text, board name line) → **FIXED**
- Edit task: "Change the task and save it to the board.", Title 44/80, Description "137/280 characters", Status / Tag / Priority / Health / Owner as **custom selects** (status dots, coloured tag chips, priority flag, owner avatar + role in options), Due date opens a **calendar popover** (month nav, week rows), Completion number with % and −/+, Linked to = **grouped select**: No link · Launch Map (Goals, User Flow, Driver Screen, Open Questions, Decisions) · Documents (5 docs) with a check on the current one. **Save changes disabled until something changes.** DIFFERS (calendar popover, grouped Linked-to, rich options, disabled Save)
- Option lists: Status Backlog / To Do / In Progress / In Review / Done · Tag Backend, Content, Design, Frontend, Launch, Mobile, QA, Research · Priority Urgent, High, Medium, Low · Health Not started, On track, At risk, Blocked · Owner 9 people with roles.
- New task: "Add a task to the Route Planner launch.", title placeholder "Draft the beta welcome email for dispatchers", description placeholder "What done looks like, and anything blocking it.", defaults Backlog / Research / Medium / Not started / first owner / "Pick a date" / 0% / No link; footer Cancel / **Create task**. check defaults + placeholders → checked: form and Create task work

## Documents (Tiptap)

**Big gap: Mesh's doc is a real, editable Tiptap editor** (typing, selection, undo/redo, slash and @ menus all live). Trodas shows a fixed rendering with a permanently open bubble toolbar and slash menu.

- URL carries the doc: /documents?doc=DOC-1 … DOC-5. Header "Documents · Saved" (switches to "View only" in View mode).
- Header: presence "On This Doc, 4 here", Ask AI, Share, Edit / View toggle, Undo, Redo (disabled until there's history), Doc options. OK
- Presence menu: "On This Doc · 4 here" → Nora Vale Active · Rollout, Leo Grant Idle · Success Metrics, Mira Stone Idle · Open Questions, Owen Hale Idle · Risks (each person tied to a **section** of the doc). DIFFERS (check Trodas list shows section + Active/Idle) → **FIXED**
- Share popover: "Share Doc", Doc link, Link access (Can edit / View only), View only switch "See the doc as viewers do." DIFFERS (popover) → **FIXED**
- Doc options: Doc → Open Doc ▸ (5 docs with **relative times**: 25 min ago, 3 h ago, Yesterday, 6 days ago, 8 Oct), New Doc, New from Template ▸ (Meeting Notes, Product Brief, Research Synthesis, Retrospective Summary, **Browse Templates**), Rename, Duplicate, Copy Link · Display → Full Width, Small Text · Copy → Copy HTML, Copy Text · Clear Doc, Delete Doc (red). check (times + Browse Templates) → menu checked; relative times / Browse Templates not rechecked
- **Rename selects the title text in the editor** (and shows the bubble toolbar) so you type over it. DIFFERS (Trodas shows a toast)
- Bubble toolbar (appears only when text is selected): **Block type** dropdown "Turn Into" (Text Ctrl+Alt+0, Heading 1–3 Ctrl+Alt+1–3) · Bold, Italic, Underline, Strikethrough, Inline code · **Alignment** dropdown (Align left Ctrl+Shift+L, center E, right R, Justify J) · **Highlight** (5 colours yellow / green / blue / pink / purple + clear) · Link. DIFFERS (check Trodas has the dropdowns + highlight palette) → appears only on selection: FIXED; dropdowns not rechecked
- Hovering any block shows a left gutter with **+** and a **drag handle**. The handle opens a block menu: block-type header, Turn Into ▸, Duplicate Ctrl+D, Move Up Ctrl+Shift+↑ (disabled at the top), Move Down Ctrl+Shift+↓, Delete (red). Blocks can be dragged. **MISSING** (Trodas only has +)
- Slash menu "/": **Basic Blocks** Text (Plain paragraph), Heading 1 (Large section heading, #), Heading 2 (Medium, ##), Heading 3 (Small, ###), Bullet List (Unordered points, -), Numbered List (Ordered steps, 1.), To-do List (Track tasks with checkboxes, [ ]), Quote (Set a passage apart, >), Code Block (Monospaced snippet or command, ```), Divider (A line between sections, ---) · **Advanced** Table (Rows and columns with a header), Contents (Jump links to every heading). check descriptions + markdown hints + group headings
- "@" opens **People** mention menu with roles (Leo Grant Product manager, Mira Stone Product designer, Theo Park UX research lead, Iris Fox Program manager, Ada Brooks Product marketing manager, Sienna Wells Head of product design). **MISSING**
- Help popover on Documents: Insert block /, Mention a teammate @, Bold Ctrl B, Italic Ctrl I, Link Ctrl K, Block actions Ctrl /, Move block up Ctrl Shift ↑, Move block down Ctrl Shift ↓, Duplicate block Ctrl D. check
- Outline rail (right): dashes; hover expands to the heading list with the current section highlighted. OK
- View mode: no gutter handles, no editing, header shows "View only". check
- No remote caret is drawn in Mesh (Trodas adds a Yuki caret; extra).
- Other docs are full rich documents too, e.g. Design Crit Meeting Notes: date line with several @mentions, Agenda (numbered), Notes with H3 subsections, a **link to the Launch Map** board, **yellow highlighted** sentence, Decisions, Action Items as to-dos with mentions and a #channel tag. Presence differs per doc. check Trodas's 4 data-driven docs carry this richness

## Templates

- Categories (radio list) with icon + subtitle: All templates (Every board and doc), Brainstorming (Ideas and clustering), Meetings and workshops (Agendas and notes), Agile (Sprints and retros), Research and design (Interviews and journeys), Strategy and planning (Briefs and roadmaps), Diagramming (Flows and processes). OK
- Search "Search boards, docs or categories...". OK
- 14 templates (blank-board, blank-doc, brainstorm, mind-map, workshop-agenda, retrospective, kanban, user-journey, flowchart, product-roadmap, meeting-notes, product-brief, research-synthesis, retro-summary), each row: thumbnail, title, description, Board/Doc chip, author chip (Mesh / Iris / Theo / Leo). OK
- **Opening a board template** goes to /canvas?template=<id>: the template is **added to the current board as a new frame** (e.g. Brainstorm frame with 6 stickies "How might we solve this?", "Quick win", "Bold bet", "Wild idea", "Borrow from another team", "Fix one pain"), selected and zoomed to, added to the Frames list, toast "Template added · Brainstorm · Undo". DIFFERS (Trodas links to Canvas without adding anything) → FIXED for Brainstorm; other board templates also add the Brainstorm frame
- **Opening a doc template** goes to /documents?template=<id>: creates a **new doc** (DOC-6 "Untitled Meeting Notes") from a skeleton with placeholder lines ("Type @ to mention someone", Agenda / Notes / Decisions / Action Items with hint text), title pre-selected for renaming. DIFFERS → **FIXED**
- Header: Ask AI, Share, **Upgrade (Now badge) opens Settings on the Billing section**. DIFFERS → **FIXED**

## Settings dialog (new, reached from Upgrade and from the profile menu items)

**MISSING entirely.** Modal with a left nav (Profile, Workspace, Team, Billing, Preferences), a title + subtitle per section, label/helper-text rows on the left and controls on the right, footer Cancel / Save changes, × close. → **FIXED**

- **Profile** "How you appear to teammates.": Profile Photo (avatar, Change, Remove), Full Name ("What teammates see in @mentions."), Email Address with **Verified** badge ("Used for sign-in and your summary."), Username with @ prefix, Public Details (info icon) → Role select (Head of product design), Time zone select (UTC), Website (https:// prefix), Bio textarea ("Short profile summary.").
- **Workspace** "Brand, links, channel and sharing.": Workspace Logo (Change, Remove), Workspace Name, Workspace URL (input + ".nimbusfleet.example" suffix), Chat Channel (#product-launch), Default Landing View select (Home), Link Sharing switch ("Open to anyone at Nimbus Fleet.").
- **Team** "Joining, invites and member roles.": Approved Domain (@ prefix), Default Role select (Member), Join Requests switch, Member Invites switch, Default Team select (Design).
- **Billing** "Plan, invoices and AI credits.": Plan select with **Current** badge (Business), Billing Email, Legal Name, Tax ID, Purchase Order, AI Credits select (500 credits a month, "For Ask AI and board AI actions."), Billing Cycle select (Annual), Seat Approval switch.
- **Preferences** "Display, boards, language and summary.": Theme select (System), Template Picker switch ("Shown on an empty board."), Language (English (US)), Time Zone (UTC), Board Background select (Line grid), Activity Summary select (Weekday mornings).

## From the landing page (reui.io/template/mesh-whiteboard)

- Stack: TanStack Start, React 19, **Excalidraw**, **Tiptap**, **dnd-kit**, Recharts, Motion, shadcn/ui on Base UI ("Nova" style, "Card" surface), Lucide icons. 6 pages.
- "A task links to its frame or doc; the link opens the board **on that frame**, or the doc." check Trodas jumps to the frame → **FIXED**
- "Shortcuts per page. Help lists only the keys the open page handles." (Trodas: Home and Projects have no page-specific Help.) → **FIXED**
- Note: Mesh is a paid ReUI template (Ultimate plan). Trodas uses its own content and code, so that's fine.
