# Object-Oriented Programming

Lab works and the coursework (calculation and graphic work) for the "Object-Oriented Programming" course.

**Igor Sikorsky Kyiv Polytechnic Institute**, Faculty of Informatics and Computer Engineering, Department of Computer Engineering

All works are written in **JavaScript** (ES modules) with HTML and minimal CSS, without third-party libraries.

## Contents

| Folder | Work | Summary |
|---|---|---|
| [`Lab1`](Lab1) | Lab 1. Getting started with the development environment and modular projects | "Work1" / "Work2" menu, dialogs in separate modules: picking a group from a list and entering text |
| [`lab2`](lab2) | Lab 2. Graphic object editor | Shape hierarchy (point, line, rectangle, ellipse), abstract `Shape` class, polymorphism, rubber-band preview |
| [`lab3`](lab3) | Lab 3. User interface | Toolbar with icons and tooltips, menu and toolbar kept in sync, dynamic array of objects |
| [`lab4`](lab4) | Lab 4. Improving the code structure | New shapes "line with circles" and "wireframe cube" built with composition, single registry of shape types |
| [`lab5`](lab5) | Lab 5. Multi-window interface | Meyers' Singleton, modeless object table window, CSV save and load, selecting and deleting objects from the table |
| [`lab6`](lab6) | Lab 6. A system of message-driven objects | Three independent programs (Lab6, Object2, Object3), messaging and clipboard data exchange, vector plot |
| [`cgw`](cgw) | Coursework (variant 11) | 24-bit RGB raster graphics editor |

Reports are stored in the folders of the corresponding works (for the coursework, in [`cgw/docs`](cgw/docs)).

## Running

The works use ES modules, so opening `index.html` by double-clicking will not work; a local server is required. For example, use the **Live Server** extension in VS Code or one of these commands in the work's folder:

```bash
npx serve .
# or
python -m http.server
```

Then open `http://localhost:PORT/index.html` in the browser.


## Technologies

- JavaScript (ES2022, ES modules)
- HTML5 (`canvas`, `dialog`)
- CSS
- Web APIs: `BroadcastChannel`, Clipboard API, File System Access API
