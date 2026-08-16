import { describe, it, expect, beforeEach, vi } from "vitest";
import { TodoApp } from "../../src/app";
import { attachEventHandlers } from "../../src/ui/eventHandlers";

// ─── Mock localStorage ────────────────────────────────────────────────────────

function createLocalStorageMock() {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
    get length() {
      return Object.keys(store).length;
    },
    key: vi.fn((i: number) => Object.keys(store)[i] ?? null),
  };
}

let container: HTMLDivElement;
let app: TodoApp;

beforeEach(() => {
  const mock = createLocalStorageMock();
  Object.defineProperty(globalThis, "localStorage", {
    value: mock,
    writable: true,
    configurable: true,
  });

  container = document.createElement("div");
  container.id = "app";
  document.body.innerHTML = "";
  document.body.appendChild(container);

  app = new TodoApp(container);
  attachEventHandlers(container, app);
});

// Helpers
function getInput(): HTMLInputElement {
  return container.querySelector<HTMLInputElement>("#todo-input")!;
}
function getAddBtn(): HTMLButtonElement {
  return container.querySelector<HTMLButtonElement>("#btn-add-todo")!;
}
function getTodoItems(): NodeListOf<HTMLElement> {
  return container.querySelectorAll<HTMLElement>(".todo-item");
}
function getEmptyMsg(): HTMLElement | null {
  return container.querySelector(".todo-list__empty");
}
function getStatTotal(): string {
  return (
    container.querySelector("#stat-total .stat-badge__count")?.textContent ?? ""
  );
}
function getStatActive(): string {
  return (
    container.querySelector("#stat-active .stat-badge__count")?.textContent ??
    ""
  );
}
function getStatCompleted(): string {
  return (
    container.querySelector("#stat-completed .stat-badge__count")
      ?.textContent ?? ""
  );
}

// ─── Task 10.1: Alur Tambah Todo ─────────────────────────────────────────────

describe("10.1 – Alur Tambah Todo", () => {
  it("add todo via klik tombol → tampil di DOM dan tidak ada pesan kosong", () => {
    getInput().value = "Beli susu";
    getAddBtn().click();

    expect(getTodoItems()).toHaveLength(1);
    expect(getEmptyMsg()).toBeNull();
    expect(
      getTodoItems()[0].querySelector(".todo-item__text")!.textContent,
    ).toBe("Beli susu");
  });

  it("add todo → tersimpan ke storage", () => {
    getInput().value = "Cuci piring";
    getAddBtn().click();

    const raw = localStorage.getItem("todolist-app-data");
    expect(raw).not.toBeNull();
    const parsed = JSON.parse(raw!);
    expect(
      parsed.todos.some((t: { text: string }) => t.text === "Cuci piring"),
    ).toBe(true);
  });

  it("add todo via Enter key → item muncul dan input dikosongkan", () => {
    getInput().value = "Belajar TypeScript";
    getInput().dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );

    expect(getTodoItems()).toHaveLength(1);
    expect(getInput().value).toBe("");
  });

  it("add todo kosong → tidak menambah item, menampilkan error", () => {
    getInput().value = "";
    getAddBtn().click();

    expect(getTodoItems()).toHaveLength(0);
    expect(container.querySelector("#error-banner")?.hidden).toBe(false);
  });

  it("add beberapa todo → stats total diperbarui", () => {
    getInput().value = "Todo A";
    getAddBtn().click();
    getInput().value = "Todo B";
    getAddBtn().click();

    expect(getStatTotal()).toBe("2");
    expect(getStatActive()).toBe("2");
  });
});

// ─── Task 10.2: Alur Toggle dan Delete ───────────────────────────────────────

describe("10.2 – Alur Toggle dan Delete", () => {
  beforeEach(() => {
    getInput().value = "Todo 1";
    getAddBtn().click();
    getInput().value = "Todo 2";
    getAddBtn().click();
  });

  it("toggle item → tampilan berubah (class completed)", async () => {
    const item = getTodoItems()[0];
    const checkbox = item.querySelector<HTMLInputElement>(
      'input[type="checkbox"]',
    )!;
    checkbox.dispatchEvent(new Event("change", { bubbles: true }));

    // Tunggu 50ms re-render
    await new Promise((r) => setTimeout(r, 60));
    const updatedItem = getTodoItems()[0];
    expect(updatedItem.classList.contains("completed")).toBe(true);
  });

  it("toggle item → stats diperbarui", async () => {
    const checkbox = getTodoItems()[0].querySelector<HTMLInputElement>(
      'input[type="checkbox"]',
    )!;
    checkbox.dispatchEvent(new Event("change", { bubbles: true }));
    await new Promise((r) => setTimeout(r, 60));

    expect(getStatCompleted()).toBe("1");
    expect(getStatActive()).toBe("1");
  });

  it("toggle item → tersimpan ke storage", async () => {
    const id = getTodoItems()[0].getAttribute("data-id")!;
    const checkbox = getTodoItems()[0].querySelector<HTMLInputElement>(
      'input[type="checkbox"]',
    )!;
    checkbox.dispatchEvent(new Event("change", { bubbles: true }));
    await new Promise((r) => setTimeout(r, 60));

    const raw = localStorage.getItem("todolist-app-data");
    const parsed = JSON.parse(raw!);
    const saved = parsed.todos.find((t: { id: string }) => t.id === id);
    expect(saved.completed).toBe(true);
  });

  it("delete item → hilang dari DOM", () => {
    const before = getTodoItems().length;
    const deleteBtn =
      getTodoItems()[0].querySelector<HTMLButtonElement>(".todo-item__delete")!;
    deleteBtn.click();

    expect(getTodoItems()).toHaveLength(before - 1);
  });

  it("delete item → stats diperbarui", () => {
    getTodoItems()[0]
      .querySelector<HTMLButtonElement>(".todo-item__delete")!
      .click();
    expect(getStatTotal()).toBe("1");
  });

  it("delete item → tersimpan ke storage", () => {
    const id = getTodoItems()[0].getAttribute("data-id")!;
    getTodoItems()[0]
      .querySelector<HTMLButtonElement>(".todo-item__delete")!
      .click();

    const raw = localStorage.getItem("todolist-app-data");
    const parsed = JSON.parse(raw!);
    expect(parsed.todos.some((t: { id: string }) => t.id === id)).toBe(false);
  });

  it('delete item terakhir → pesan "tidak ada todo" muncul', () => {
    getTodoItems()[0]
      .querySelector<HTMLButtonElement>(".todo-item__delete")!
      .click();
    getTodoItems()[0]
      .querySelector<HTMLButtonElement>(".todo-item__delete")!
      .click();
    expect(getEmptyMsg()).not.toBeNull();
  });
});

// ─── Task 10.3: Filter dan Persistensi ───────────────────────────────────────

describe("10.3 – Filter dan Persistensi", () => {
  beforeEach(async () => {
    getInput().value = "Aktif 1";
    getAddBtn().click();
    getInput().value = "Aktif 2";
    getAddBtn().click();

    // Toggle satu item menjadi selesai
    const checkbox = getTodoItems()[0].querySelector<HTMLInputElement>(
      'input[type="checkbox"]',
    )!;
    checkbox.dispatchEvent(new Event("change", { bubbles: true }));
    await new Promise((r) => setTimeout(r, 60));
  });

  it('filter "active" → hanya tampilkan item belum selesai', () => {
    container.querySelector<HTMLButtonElement>("#filter-active")!.click();
    const visible = getTodoItems();
    expect(visible.length).toBe(1);
    expect(visible[0].classList.contains("completed")).toBe(false);
  });

  it('filter "completed" → hanya tampilkan item selesai', () => {
    container.querySelector<HTMLButtonElement>("#filter-completed")!.click();
    const visible = getTodoItems();
    expect(visible.length).toBe(1);
    expect(visible[0].classList.contains("completed")).toBe(true);
  });

  it("ganti filter → stats total tidak berubah", () => {
    const totalBefore = getStatTotal();
    container.querySelector<HTMLButtonElement>("#filter-active")!.click();
    expect(getStatTotal()).toBe(totalBefore);
  });

  it("reload simulasi (re-inisialisasi app) → todos dimuat dari storage dengan benar", () => {
    // Buat app baru dengan container baru (simulasi reload)
    const newContainer = document.createElement("div");
    document.body.appendChild(newContainer);
    const newApp = new TodoApp(newContainer);

    const state = newApp.getState();
    expect(state.todos.length).toBe(2);
    // Periksa urutan createdAt ascending
    const times = state.todos.map((t) => t.createdAt);
    expect(times).toEqual([...times].sort((a, b) => a - b));
  });
});
