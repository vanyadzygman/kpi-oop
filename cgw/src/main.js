import { Editor } from "./editor.js";
import { Options, Palette, StatusBar } from "./panels.js";
import { Menu } from "./menu.js";
import { Toolbar } from "./toolbar.js";
import { SizeDialog, ConfirmDialog } from "./dialog.js";
import { FileManager } from "./files.js";
import { Clipboard } from "./clipboard.js";
import { FILTERS } from "./filters.js";
import { SelectTool } from "./tools/select.js";
import {
  PencilTool,
  BrushTool,
  SprayTool,
  EraserTool,
  PointTool,
} from "./tools/paint.js";
import { FillTool, PickerTool } from "./tools/fill.js";
import { TextTool } from "./tools/text.js";
import {
  LineTool,
  RectTool,
  RoundRectTool,
  EllipseTool,
  PolygonTool,
  TRIANGLE,
  RHOMBUS,
  HEXAGON,
  ARROW,
  STAR,
} from "./tools/shapes.js";

const $ = (id) => document.getElementById(id);

const editor = new Editor({
  canvas: $("image-canvas"),
  overlay: $("overlay-canvas"),
  sheet: $("sheet"),
  viewport: $("viewport"),
  options: new Options(),
  palette: new Palette(),
  status: new StatusBar(),
});
const sizeDialog = new SizeDialog();
const files = new FileManager(editor, sizeDialog, new ConfirmDialog());
const clipboard = new Clipboard();
const select = new SelectTool(editor);
const pencil = new PencilTool(editor);

const tools = [
  select,
  pencil,
  new BrushTool(editor),
  new SprayTool(editor),
  new EraserTool(editor),
  new FillTool(editor),
  new PickerTool(editor),
  new TextTool(editor),
  new PointTool(editor),
  new LineTool(editor),
  new RectTool(editor),
  new RoundRectTool(editor),
  new EllipseTool(editor),
  new PolygonTool(editor, "Трикутник", TRIANGLE),
  new PolygonTool(editor, "Ромб", RHOMBUS),
  new PolygonTool(editor, "Шестикутник", HEXAGON),
  new PolygonTool(editor, "Стрілка", ARROW),
  new PolygonTool(editor, "Зірка", STAR),
];

const hasSelection = () => select.rect !== null;

async function copy(cut) {
  await clipboard.copy(select.copy());
  if (cut) select.erase();
}

function paste(img) {
  if (!img) return;
  editor.setTool(select);
  if (img.width > editor.width || img.height > editor.height) {
    editor.transform(
      Math.max(img.width, editor.width),
      Math.max(img.height, editor.height),
    );
  }
  select.paste(img);
}

async function resize(scale) {
  const { width: w, height: h } = editor;
  const size = await sizeDialog.ask(
    scale ? "Масштабування зображення" : "Розміри полотна",
    w,
    h,
  );
  if (!size) return;
  editor.transform(
    size.width,
    size.height,
    scale ? (ctx) => ctx.scale(size.width / w, size.height / h) : null,
  );
}

async function exit() {
  if (!(await files.confirmDiscard())) return;
  window.close();
  $("exit-screen").hidden = false;
}

new Menu($("menubar"), [
  {
    title: "Файл",
    items: [
      { label: "Створити…", action: () => files.create() },
      { label: "Відкрити…", key: "Ctrl+O", action: () => files.open() },
      { label: "Записати", key: "Ctrl+S", action: () => files.save() },
      { label: "Записати як…", key: "Ctrl+Shift+S", action: () => files.saveAs() },
      null,
      { label: "Вихід", action: exit },
    ],
  },
  {
    title: "Правка",
    items: [
      {
        label: "Скасувати",
        key: "Ctrl+Z",
        action: () => editor.undo(),
        enabled: () => editor.history.canUndo,
      },
      {
        label: "Повторити",
        key: "Ctrl+Y",
        action: () => editor.redo(),
        enabled: () => editor.history.canRedo,
      },
      null,
      {
        label: "Вирізати",
        key: "Ctrl+X",
        action: () => copy(true),
        enabled: hasSelection,
      },
      {
        label: "Копіювати",
        key: "Ctrl+C",
        action: () => copy(false),
        enabled: hasSelection,
      },
      {
        label: "Вставити",
        key: "Ctrl+V",
        native: true,
        action: async () => paste(await clipboard.read()),
      },
      {
        label: "Видалити",
        key: "Del",
        action: () => select.erase(),
        enabled: hasSelection,
      },
      null,
      {
        label: "Виділити все",
        key: "Ctrl+A",
        action: () => {
          editor.setTool(select);
          select.selectAll();
        },
      },
      { label: "Зняти виділення", key: "Esc", action: () => editor.tool.finish() },
    ],
  },
  {
    title: "Вигляд",
    items: [
      {
        label: "Збільшити",
        key: "Ctrl+=",
        action: () => editor.setZoom(editor.zoom * 2),
      },
      { label: "Зменшити", key: "Ctrl+-", action: () => editor.setZoom(editor.zoom / 2) },
      { label: "Реальний розмір", key: "Ctrl+0", action: () => editor.setZoom(1) },
    ],
  },
  {
    title: "Зображення",
    items: [
      { label: "Розміри полотна…", action: () => resize(false) },
      { label: "Масштабувати…", action: () => resize(true) },
      null,
      { label: "Відобразити по горизонталі", action: () => editor.flip(true) },
      { label: "Відобразити по вертикалі", action: () => editor.flip(false) },
      { label: "Повернути на 90°", action: () => editor.rotate() },
    ],
  },
  {
    title: "Фільтри",
    items: FILTERS.map(
      (f) => f && { label: f.name, action: () => editor.applyFilter(f) },
    ),
  },
  {
    title: "Довідка",
    items: [
      {
        label: "Про програму",
        action: () =>
          alert(
            "Растровий графічний редактор\nРГР з ООП, варіант 11\nІМ-51, Дзигман Іван",
          ),
      },
    ],
  },
]);

new Toolbar($("toolbar"), editor, tools);

document.addEventListener("paste", async (e) => {
  if (e.target.closest?.("textarea, input")) return;
  e.preventDefault();
  paste(await clipboard.fromEvent(e));
});
window.addEventListener("beforeunload", (e) => editor.modified && e.preventDefault());
$("exit-back").addEventListener("click", () => ($("exit-screen").hidden = true));

editor.create(800, 600);
editor.setTool(pencil);
if (!window.showOpenFilePicker)
  alert("Для роботи з файлами потрібен Google Chrome або Microsoft Edge");
