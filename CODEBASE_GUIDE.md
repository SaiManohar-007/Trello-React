# Trello Clone — Codebase Guide

A plain-English walkthrough of your project from big picture down to individual lines of code. Written so you can pick it up after months away and explain any part of it confidently.

---

## Level 1 — Bird's Eye View

### What does this app do?

It's a Trello clone. You can:
- See all your Trello boards
- Create new boards (with color/image backgrounds)
- Open a board and see its lists
- Add, rename, or archive lists
- Add cards to lists
- Open a card and manage checklists inside it

All data lives in your real Trello account via the Trello REST API. This app is just the UI layer on top of it.

### Tech Stack

| Tool | What it does here |
|---|---|
| **React 19** | Builds the UI as components |
| **Vite** | Dev server and build tool (faster than CRA) |
| **React Router v7** | Handles page navigation (URL changes without full reload) |
| **Axios** | Makes HTTP requests to Trello API |
| **MUI (Material UI)** | Pre-built UI components (Button, Dialog, Popover, etc.) |
| **Tailwind CSS** | Utility classes for layout and styling |
| **Trello REST API** | The actual backend — stores all data |

### Folder Structure (what's where and why)

```
src/
├── main.jsx          → Entry point. Mounts <App> into index.html
├── App.jsx           → Just hands off control to the router
├── routes/
│   └── router.jsx    → Defines all URL routes
├── pages/
│   ├── Home.jsx      → Shell layout (Navbar + page content)
│   └── Landing.jsx   → The "/" route, just has a "Go to Boards" button
├── components/
│   ├── Navbar.jsx    → Top bar with "Trello" link
│   ├── Boards.jsx    → Lists all boards, handles board creation
│   └── Board/
│       └── SingleBoard/
│           ├── SingleBoard.jsx        → Shows one board's lists
│           └── components/
│               ├── ListColumn/        → One list column (with its cards)
│               ├── CardsBox/          → Renders cards inside a list
│               ├── CardDialog/        → Modal when you click a card
│               ├── AddNewListBox/     → "Add a list" input at the end
│               └── AddChecklistPopover/ → Popover to add a checklist
├── api/
│   └── trello.js     → ALL Trello API calls live here
├── config/
│   ├── index.js      → Reads API key/token from .env
│   ├── colors.js     → Board background color options
│   └── images.js     → Board background image options
└── utils/
    └── documentTitle.js → Sets the browser tab title
```

**Why this structure?** Each folder has one job. `api/` is purely for network calls. `config/` is for constants. `components/` is for UI. If you need to change how an API call works, you go to one file. If you need to change a UI behavior, you go to the relevant component. This is called **separation of concerns**.

---

## Level 2 — Feature-by-Feature Flows

This section traces what happens in the code when a user does something.

---

### Flow 1: App starts up

```
index.html
  → main.jsx (createRoot → renders <App>)
    → App.jsx (renders <RouterProvider router={router}>)
      → router.jsx (decides which component to show based on URL)
```

The router is defined with nested routes:
```
/           → <Home> (always shown — has Navbar)
  /         → <Landing> (just a "Go to Boards" button)
  /boards   → <Boards>
  /boards/:id → <SingleBoard>
```

`<Home>` is a **layout route** — it wraps every page with the Navbar. The `<Outlet>` inside Home is a placeholder that gets replaced by whichever child route matches.

---

### Flow 2: Viewing all boards (`/boards`)

1. `Boards.jsx` renders
2. `useEffect` runs on mount → calls `getBoards()` from `trello.js`
3. `getBoards()` sends: `GET /members/me/boards` with your API key + token
4. Response comes back → `setBoards(res.data)` stores it in state
5. React re-renders → boards appear as clickable tiles

Each board tile is a `<Link to="/boards/:id">` — so clicking navigates to that board's page. The board object is passed along via React Router's `state`:
```js
<Link to={`/boards/${board.id}`} state={{ board: board }}>
```
This means the next page doesn't need to fetch the board again — it already has it.

---

### Flow 3: Creating a board

1. User clicks "Create new board" tile → `handleOpen` sets `anchorEl` state
2. `anchorEl` being non-null makes `<Popover open={true}>` appear
3. User picks a color or image → `setBg(...)` updates `bg` state → preview updates live
4. User types a name → `setBoardName(...)` updates state
5. User clicks Create → `handleCreateBoard()` runs:
   - Calls `createBoard(name, bgValue)` → `POST /boards`
   - On success: closes popover, resets form, toggles `refresh` state
6. Toggling `refresh` triggers the `useEffect` that fetches boards → list updates

**Why toggle `refresh` instead of pushing to the array?** The new board from the POST response doesn't include all the `prefs` data (like `backgroundColor`) that the board list needs for rendering. Re-fetching ensures you get the complete data.

---

### Flow 4: Opening a board (`/boards/:id`)

1. `SingleBoard.jsx` renders
2. It reads board data from `useLocation().state.board` — no extra API call needed
3. Sets the page background via `document.body.style.background` (and cleans it up on unmount via the `return` in `useEffect`)
4. Fetches all lists: `getAllListsOfABoard(board.id)` → `GET /boards/:id/lists`
5. Lists stored in `lists` state → renders a `<ListColumn>` for each

**Three callback functions** are passed down to children:
- `onListCreated(newList)` → appends new list to state
- `onListUpdated(updatedList)` → replaces the matching list in state
- `onListArchived(listId)` → removes the matching list from state

**Why pass callbacks down instead of re-fetching?** Efficiency. You already know what changed — just update the relevant piece of state instead of making another API call.

---

### Flow 5: Adding a list

`AddNewListBox` receives `boardId` and `onListCreated` as props.

1. User clicks "+ Add List" → `setAddAnotherListClicked(true)` → input appears
2. User types a name, presses Enter or clicks "Add List"
3. `createListHandler()` runs:
   - Guards: `if (!listName.trim()) return` — does nothing if input is empty
   - Calls `createAList(boardId, listName)` → `POST /boards/:id/lists`
   - On success: resets input, hides the form, calls `onListCreated(res.data)`
4. `onListCreated` in `SingleBoard` appends the new list → renders immediately

---

### Flow 6: Listing cards inside a list

`ListColumn` fetches its own cards:
```js
useEffect(() => {
  async function fetchCards() {
    const res = await getCardsOfAList(list.id);
    setCards(res.data);
  }
  fetchCards();
}, [list.id]);
```

The `cancelled` flag prevents a state update if the component unmounts before the fetch completes — this avoids a React warning about updating state on unmounted components.

Cards are passed to `<CardsBox cards={cards}>` for rendering.

---

### Flow 7: Checklist progress badge on cards

`CardsBox` fetches checklists for ALL its cards in one sweep:
```js
await Promise.all(cards.map(async (card) => {
  const res = await getChecklistsOfACard(card.id);
  // calculate total and completed items
  next[card.id] = { total, completed };
}));
```

`Promise.all` fires all requests simultaneously (in parallel) instead of one by one — faster when you have multiple cards.

The result is stored as a map: `{ [cardId]: { total, completed } }`.

Each card then shows a badge like "2/5" only if `total > 0`. The badge turns green when `completed === total`.

---

### Flow 8: Opening a card → CardDialog

1. User clicks a card → `setSelectedCard({ card, listName })` + `setOpenCardDialog(true)`
2. `<CardDialog>` is a MUI `<Dialog>` (full modal overlay)
3. `useEffect` inside CardDialog fires when `openCardDialog` becomes true → fetches checklists for this specific card
4. After fetching, it calls `onProgressUpdate` to sync the badge on the card tile in the background

---

### Flow 9: Adding a checklist

1. User clicks "Checklist" button in CardDialog → `handleClick` stores `anchorEl` → `<AddChecklistPopover>` opens
2. User types a name and clicks Add → `createAChecklistHandler` runs
3. Calls `createChecklist(cardId, name)` → `POST /cards/:id/checklists`
4. On success: calls `onChecklistCreated(res.data)` back in CardDialog
5. `onChecklistCreated` appends new checklist to state + recalculates progress badge

---

### Flow 10: Checking/unchecking a checklist item

1. User clicks checkbox → `checkOrUncheck(checklistId, checkItemId, newState)` runs
2. Calls `checkOrUncheckACheckitem(...)` → `PUT /cards/:cardId/checklist/:checklistId/checkItem/:checkItemId`
3. Response contains the updated checkItem → replace it in state using `.map()`
4. `updateProgress()` recalculates total/completed and calls `onProgressUpdate` — badge on card tile updates too

---

## Level 3 — Code-Level Patterns

These are the specific techniques used and why they work.

---

### Pattern 1: Centralized API layer (`trello.js`)

```js
const trello = axios.create({
  baseURL: url,
  params: { key: API_KEY, token: TOKEN },
});
```

One axios **instance** is created with `baseURL` and `params` baked in. Every function that uses `trello.get/post/put/delete` automatically sends the key and token — you don't repeat it everywhere.

Then each API call is a named function:
```js
export const getBoards = () => trello.get('/members/me/boards');
export const createAList = (id, name) => trello.post(`boards/${id}/lists`, null, { params: { name } });
```

**Why this pattern?** If the API base URL or auth method ever changes, you change it in one place. Components just import and call named functions — they don't know or care about HTTP.

---

### Pattern 2: Environment variables via `config/index.js`

```js
// .env
VITE_TRELLO_API_KEY=abc123
VITE_TRELLO_TOKEN=xyz789
VITE_TRELLO_API=https://api.trello.com/1

// config/index.js
export const ENV = {
  apiKey: import.meta.env.VITE_TRELLO_API_KEY,
  token: import.meta.env.VITE_TRELLO_TOKEN,
  url: import.meta.env.VITE_TRELLO_API,
};
```

`import.meta.env` is Vite's way of reading `.env` files. Variables must be prefixed with `VITE_` or Vite won't expose them. The `config/index.js` centralizes access so you're not scattering `import.meta.env` calls everywhere.

---

### Pattern 3: Optimistic vs. callback state updates

You use **callback-based updates** — wait for the API response, then update state with the real data. Example:

```js
const res = await createAList(boardId, listName);
onListCreated(res.data); // use the real data from server
```

This is safer than optimistic updates (where you'd update UI before the API responds) because you're guaranteed the data matches what Trello actually saved.

---

### Pattern 4: Lifting state up

Cards are fetched and owned by `ListColumn`, but the progress badge is shown in `CardsBox`. Checklists are fetched and owned by `CardDialog`, but the badge updates need to reach `CardsBox`.

The solution is to **lift state up** and pass callbacks:

```
SingleBoard → owns lists state
  → ListColumn → owns cards state
      → CardsBox → owns dialog open state
          → CardDialog → owns checklists state
              → calls onProgressUpdate (passed from CardsBox)
```

Each level owns the data it directly manages and exposes a callback for when something changes below.

---

### Pattern 5: Conditional rendering with state flags

Instead of showing/hiding via CSS, you toggle a boolean in state and render different JSX:

```js
{addAnotherListClicked
  ? <div> ... input form ... </div>
  : <div> ... "+ Add List" button ... </div>
}
```

Clean, readable, and React handles the DOM updates efficiently via its virtual DOM diffing.

---

### Pattern 6: useEffect cleanup (preventing memory leaks)

```js
useEffect(() => {
  let cancelled = false;

  async function fetchCards() {
    const res = await getCardsOfAList(list.id);
    if (cancelled) { return; } // component unmounted before fetch finished
    setCards(res.data);
  }

  fetchCards();

  return () => { cancelled = true; }; // cleanup function
}, [list.id]);
```

If the user navigates away before the fetch completes, the cleanup function sets `cancelled = true`. The `if (cancelled) return` check prevents calling `setCards` on an unmounted component, which would cause a React warning.

---

## Known Gaps (Be Ready to Discuss)

These are real limitations in the current code. Knowing them shows maturity.

| Gap | Where | What you'd do differently |
|---|---|---|
| No error handling on async calls | `createListHandler`, `createCardHandler`, etc. | Wrap in `try/catch`, show an error message to the user |
| No loading states | All API calls | Set `loading = true` before fetch, `false` after → show a spinner |
| `key` + `token` duplicated in `createAList` and `deleteABoard` | `trello.js` | Remove them — they're already on the axios instance default params |
| No empty state UI | `Boards.jsx`, `ListColumn` | Show "No boards yet" or "No cards" instead of a blank space |
| Board background images are not actually sent to Trello API | `Boards.jsx` → `handleCreateBoard` | The `bgValue` only sends color name; image backgrounds aren't supported in the free Trello API |

---

## One-Line Summary of Each File

| File | What it does |
|---|---|
| `main.jsx` | Mounts the app into the HTML page |
| `App.jsx` | Plugs in the router |
| `router.jsx` | Maps URLs to components |
| `pages/Home.jsx` | Layout wrapper — Navbar + current page |
| `pages/Landing.jsx` | Landing page with a "Go to Boards" link |
| `components/Navbar.jsx` | Top bar with app name |
| `components/Boards.jsx` | Board list + board creation |
| `SingleBoard.jsx` | Board page — owns list state, renders columns |
| `ListColumn.jsx` | One list — owns card state, handles rename/archive |
| `CardsBox.jsx` | Renders cards with progress badges |
| `CardDialog.jsx` | Card modal — owns checklist state |
| `AddNewListBox.jsx` | "Add a list" UI |
| `AddChecklistPopover.jsx` | Popover to name and create a checklist |
| `api/trello.js` | All HTTP calls to Trello API |
| `config/index.js` | Reads API credentials from `.env` |
| `config/colors.js` | Color options for board backgrounds |
| `config/images.js` | Image options for board backgrounds |
| `utils/documentTitle.js` | Sets browser tab title |
