# Kanban-Board
A task board with three columns (To Do, In Progress, Done) built with plain HTML, CSS, JavaScript

## Features
- Add tasks with a title, description and priority
- Drag and drop between columns
- Tasks are saved in localStorage
- toast notification for add, move and delete

## Built with
- HTML
- CSS
- JavaScript

## Run it Locally
clone the repo
``` bash
    https://github.com/akshaysreenivas16-coder/kanban-board.git
```

## Project Structure
```
    kanbanBoard/
        index.html
        index.js
        style.css
```

## What i learned
- drag and drop events
- to avoid XSS used textcontent instead of innerHTML for userinputs
- keeping one source of truth (the tasks array) and redrawing the screen from it with render()