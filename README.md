<p align="center">
  <img src="screenshots/cover.jpg" alt="To-Do List app on desktop and phone" width="100%">
</p>

# To-Do List

A to-do app with a frosted-glass design and a new background photo every time you open it. Built with plain HTML, CSS and JavaScript, with no build step.

<p align="center">
  <img src="screenshots/my-day.jpg" alt="The My day list with overdue, finished and upcoming tasks" width="100%">
</p>

## Features

- Add, edit and delete tasks, each with a due date
- Four views: My day, This week, This month and All tasks, with a count of open tasks
- Unfinished tasks from earlier days stay in My day, marked as overdue
- Search by keyword
- A new background photo on every visit, or any time from the `···` menu
- Works on phones, tablets and desktops
- Tasks are saved in your browser, so there is no account or server to set up

## Screenshots

<table>
  <tr><th>Edit a task</th><th>Search</th></tr>
  <tr>
    <td width="50%"><img src="screenshots/edit-task.jpg" alt="Editing the text of a task" width="100%"></td>
    <td width="50%"><img src="screenshots/search.jpg" alt="Search results for &quot;car&quot;" width="100%"></td>
  </tr>
</table>

<table>
  <tr><th>More options</th><th>Delete a task</th></tr>
  <tr>
    <td width="50%"><img src="screenshots/menu.jpg" alt="Menu with New pictures and Delete all tasks" width="100%"></td>
    <td width="50%"><img src="screenshots/delete-task.jpg" alt="Confirmation before deleting a task" width="100%"></td>
  </tr>
</table>

<p align="center">
  <img src="screenshots/phone.jpg" alt="Task list on a phone" width="280">
  &nbsp;&nbsp;
  <img src="screenshots/phone-menu.jpg" alt="Side menu on a phone" width="280">
</p>

The screenshots show the two built-in pictures. In use, the app loads a random photo instead.

## Run it locally

Download or clone this repository, then open `index.html` in your browser.

To serve it from a local web server instead, run this in the project folder and open <http://localhost:8000>:

```bash
python3 -m http.server 8000
```

You need an internet connection for the icons, fonts, pop-ups and random photos.

## How to use

| To | Do this |
|---|---|
| Add a task | Type it, pick a date, then press **Add** or Enter |
| Finish a task | Tick its circle |
| Edit a task | Click its text. Enter saves, Escape cancels |
| Change a due date | Click the date under the task |
| Delete a task | Click the bin icon and confirm |
| Delete everything | Open `···` and choose **Delete all tasks** |
| Search | Type in the search box and press Enter. Results come from the current view |
| Change your name or email | **Log out**, then enter the new details |

## Project structure

```
index.html          page layout
css/style.css       design and responsive rules
js/script.js        tasks, views, search and profile
js/backgrounds.js   loads the background photos
img/                icon, avatar and backup pictures
screenshots/        images used in this README
```

## Good to know

- Tasks and your profile are stored in the browser's `localStorage`. Clearing site data removes them, and they don't sync between devices.
- If the photo service can't be reached, the pictures in `img/` are used.

## Built with

- [Lorem Picsum](https://picsum.photos) for background photos (from Unsplash)
- [Boxicons](https://boxicons.com) for icons
- [SweetAlert](https://sweetalert.js.org) for pop-ups
- Bricolage Grotesque and Figtree from [Google Fonts](https://fonts.google.com)

## Author

Mohamed Ali Bouzazi

Feedback and suggestions are welcome.
