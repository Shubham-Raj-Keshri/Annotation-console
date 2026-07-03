import { normalizeTask, normalizeTasksPage } from "@/app/utils/normalize";
import type { RawTask, RawTasksPage } from "@/app/types/api";

const baseRaw: RawTask = {
  id: "t1",
  title: "Task 1",
  type: "image",
  status: "in_progress",
  assignee: { id: "u1", name: "Asha" },
  annotationCount: 5,
  updatedAt: 1719600037000,
  meta: {},
};

describe("normalizeTask", () => {
  it("passes through clean data unchanged", () => {
    const result = normalizeTask(baseRaw);
    expect(result.id).toBe("t1");
    expect(result.type).toBe("image");
    expect(result.status).toBe("in_progress");
    expect(result.annotationCount).toBe(5);
    expect(result.updatedAt).toBe(1719600037000);
  });

  it("normalizes unknown type to 'unknown'", () => {
    const result = normalizeTask({ ...baseRaw, type: "video" });
    expect(result.type).toBe("unknown");
  });

  it("normalizes 'InProgress' status to 'in_progress'", () => {
    const result = normalizeTask({ ...baseRaw, status: "InProgress" });
    expect(result.status).toBe("in_progress");
  });

  it("normalizes 'QA' status to 'qa'", () => {
    const result = normalizeTask({ ...baseRaw, status: "QA" });
    expect(result.status).toBe("qa");
  });

  it("normalizes 'BLOCKED' status to 'blocked'", () => {
    const result = normalizeTask({ ...baseRaw, status: "BLOCKED" });
    expect(result.status).toBe("blocked");
  });

  it("maps unrecognised status to 'unknown'", () => {
    const result = normalizeTask({ ...baseRaw, status: "garbage_value" });
    expect(result.status).toBe("unknown");
  });

  it("converts string annotationCount to number", () => {
    const result = normalizeTask({ ...baseRaw, annotationCount: "12" });
    expect(result.annotationCount).toBe(12);
  });

  it("converts NaN annotationCount to 0", () => {
    const result = normalizeTask({ ...baseRaw, annotationCount: "not-a-number" });
    expect(result.annotationCount).toBe(0);
  });

  it("converts ISO string updatedAt to epoch ms", () => {
    const iso = "2024-06-28T16:00:37.000Z";
    const result = normalizeTask({ ...baseRaw, updatedAt: iso });
    expect(result.updatedAt).toBe(new Date(iso).getTime());
  });

  it("keeps epoch ms updatedAt as-is", () => {
    const result = normalizeTask({ ...baseRaw, updatedAt: 1719600037000 });
    expect(result.updatedAt).toBe(1719600037000);
  });

  it("handles null assignee", () => {
    const result = normalizeTask({ ...baseRaw, assignee: null });
    expect(result.assignee).toBeNull();
  });

  it("does not crash on empty/missing fields", () => {
    const minimal = { id: "t0", title: "", type: "", status: "", assignee: null, annotationCount: 0, updatedAt: 0, meta: {} };
    expect(() => normalizeTask(minimal)).not.toThrow();
  });
});

describe("normalizeTasksPage", () => {
  it("normalizes all items in the page", () => {
    const raw: RawTasksPage = {
      page: 1,
      pageSize: 2,
      total: 2,
      items: [
        { ...baseRaw, id: "t1", status: "InProgress" },
        { ...baseRaw, id: "t2", type: "video", annotationCount: "3" },
      ],
    };
    const result = normalizeTasksPage(raw);
    expect(result.items).toHaveLength(2);
    expect(result.items[0].status).toBe("in_progress");
    expect(result.items[1].type).toBe("unknown");
    expect(result.items[1].annotationCount).toBe(3);
  });
});
