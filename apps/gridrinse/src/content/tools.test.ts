import { describe, expect, it } from "vitest";
import { TOOLS, mergeToolExample, toolExample } from "./tools";

describe("tool landing pages", () => {
  it("have unique slugs and search-sized titles and descriptions", () => {
    expect(new Set(TOOLS.map((t) => t.slug)).size).toBe(TOOLS.length);
    for (const t of TOOLS) {
      expect(t.slug).toMatch(/^[a-z0-9-]+$/);
      expect(t.title.length).toBeLessThanOrEqual(75);
      expect(t.description.length).toBeGreaterThan(80);
      expect(t.description.length).toBeLessThanOrEqual(170);
    }
  });

  // The examples are computed by the engine; these pin what each page promises.
  const ex = (slug: string) => toolExample(TOOLS.find((t) => t.slug === slug)!);

  it("day-first dates are read as day/month and come out as YYYY-MM-DD", () => {
    expect(ex("convert-dd-mm-yyyy-to-yyyy-mm-dd-csv").after.rows).toEqual([
      ["INV-1", "2024-01-17"],
      ["INV-2", "2024-04-03"],
      ["INV-3", "2024-12-31"],
    ]);
  });

  it("month-first dates are read as month/day and come out as DD/MM/YYYY", () => {
    expect(ex("convert-mm-dd-yyyy-to-dd-mm-yyyy-csv").after.rows).toEqual([
      ["INV-1", "17/01/2024"],
      ["INV-2", "04/03/2024"],
      ["INV-3", "31/12/2024"],
    ]);
  });

  it("remove duplicates drops the repeated row", () => {
    expect(ex("remove-duplicates-csv").after.rows).toEqual([
      ["ann@example.com", "Ann Lee", "Pro"],
      ["sam@example.com", "Sam Park", "Free"],
    ]);
  });

  it("remove blank rows drops empty and whitespace-only rows", () => {
    expect(ex("remove-blank-rows-csv").after.rows).toEqual([
      ["Maria Lopez", "1234.50"],
      ["Ethan Clark", "-45.00"],
    ]);
  });

  it("trim cleans doubled, edge and invisible spaces", () => {
    expect(ex("trim-spaces-csv").after.rows).toEqual([
      ["Maria Lopez", "New York"],
      ["Ethan Clark", "Austin"],
    ]);
  });

  it("dates come out as YYYY-MM-DD", () => {
    expect(ex("fix-dates-csv").after.rows.map((r) => r[1])).toEqual(["2024-01-17", "2024-02-03", "2024-03-09"]);
  });

  it("split turns 'Lee, Ann' into Last and First", () => {
    const r = ex("split-column-csv").after;
    expect(r.columns).toEqual(expect.arrayContaining(["Last", "First", "Email"]));
    expect(r.columns).not.toContain("Name");
    const at = (row: string[], col: string) => row[r.columns.indexOf(col)];
    expect(r.rows.map((row) => [at(row, "Last"), at(row, "First")])).toEqual([
      ["Lee", "Ann"],
      ["Park", "Sam"],
    ]);
  });

  it("combine joins First + Last and skips the empty part", () => {
    const r = ex("combine-columns-csv").after;
    const i = r.columns.indexOf("Full name");
    expect(r.rows.map((row) => row[i])).toEqual(["Ann Lee", "Sam"]);
    expect(r.columns).not.toContain("First");
  });

  it("find & replace blanks whole-cell N/A in any case only", () => {
    expect(ex("find-replace-csv").after.rows.map((r) => r[1])).toEqual(["", "shipped", ""]);
  });

  it("drop columns leaves only Name and Email", () => {
    expect(ex("remove-columns-csv").after.columns).toEqual(["Name", "Email"]);
  });

  it("numbers lose symbols and separators, parentheses become negatives", () => {
    expect(ex("clean-numbers-csv").after.rows.map((r) => r[1])).toEqual(["1234.50", "-45.00", "7.00"]);
  });

  it("headers become snake_case and the blank one is named", () => {
    expect(ex("clean-csv-headers").after.columns).toEqual(["first_name", "order_id", "order_date", "column_4"]);
  });

  it("rename and reorder put Name and Email first, then Phone", () => {
    const r = ex("rename-columns-csv").after;
    expect(r.columns).toEqual(["Name", "Email", "Phone"]);
    expect(r.rows[0]).toEqual(["Ann Lee", "ann@example.com", "555-0101"]);
  });

  it("snake_case headers become database-style names", () => {
    const r = ex("csv-headers-to-snake-case").after;
    expect(r.columns).toEqual(["order_id", "customer_e_mail", "ship_to_city", "total", "order_date"]);
    expect(r.rows[0]).toEqual(["1001", "ann@example.com", "Austin", "40.00", "2024-01-17"]);
  });

  it("reorder puts Name and Email first and keeps the rest in order", () => {
    const r = ex("reorder-columns-csv").after;
    expect(r.columns).toEqual(["Name", "Email", "Notes", "Amount"]);
    expect(r.rows[0]).toEqual(["Ann Lee", "ann@example.com", "vip", "40.00"]);
  });

  it("duplicate emails match ignoring case and keep the last row", () => {
    expect(ex("remove-duplicate-emails-csv").after.rows).toEqual([
      ["sam@example.com", "Sam Park", "2024-01-09"],
      ["ann@example.com", "Ann Lee-Smith", "2024-03-12"],
    ]);
  });

  it("dedupe by Order ID keeps the last row for each order", () => {
    expect(ex("remove-duplicates-by-column-csv").after.rows).toEqual([
      ["1002", "paid", "40.00"],
      ["1001", "paid", "25.00"],
    ]);
  });

  it("excel dedupe removes the repeated A-100 row and keeps the first", () => {
    expect(ex("remove-duplicates-excel-xlsx").after.rows).toEqual([
      ["A-100", "Desk lamp", "4"],
      ["B-200", "Notebook", "12"],
    ]);
  });

  it("ignore-case dedupe keeps the first Acme row", () => {
    expect(ex("remove-duplicates-ignore-case-csv").after.rows).toEqual([
      ["Acme Corp", "London"],
      ["Beta Ltd", "Leeds"],
    ]);
  });

  it("multi-column dedupe keeps Ann's other date", () => {
    expect(ex("remove-duplicates-multiple-columns-csv").after.rows).toEqual([
      ["Ann Lee", "2026-03-01", "6"],
      ["Ann Lee", "2026-03-02", "5"],
    ]);
  });

  it("keep-latest dedupe keeps the later row for the key", () => {
    expect(ex("remove-duplicates-keep-latest-csv").after.rows).toEqual([
      ["sam@example.com", "Pro", "2026-02-10"],
      ["ann@example.com", "Pro", "2026-03-01"],
    ]);
  });
});

describe("duplicate SKUs page", () => {
  it("keeps the later row for a SKU repeated in different case", () => {
    expect(toolExample(TOOLS.find((t) => t.slug === "remove-duplicate-skus-csv")!).after.rows).toEqual([
      ["B-200", "Notebook", "6.50"],
      ["a-100", "Desk lamp", "26.00"],
    ]);
  });
});

describe("duplicate order IDs page", () => {
  it("keeps the first row for an order ID that appears twice", () => {
    expect(toolExample(TOOLS.find((t) => t.slug === "remove-duplicate-order-ids-csv")!).after.rows).toEqual([
      ["1001", "Ann Lee", "40.00"],
      ["1002", "Sam Park", "15.50"],
    ]);
  });
});

describe("Excel serial dates page", () => {
  it("converts serial numbers in the ticked column only", () => {
    expect(toolExample(TOOLS.find((t) => t.slug === "excel-serial-numbers-to-dates-csv")!).after.rows).toEqual([
      ["1001", "2024-01-05"],
      ["1002", "2024-02-15"],
      ["1003", "2024-06-30"],
    ]);
  });
});

describe("DD.MM.YYYY dates page", () => {
  it("rewrites ISO and English dates in the dotted day-first format", () => {
    expect(toolExample(TOOLS.find((t) => t.slug === "convert-dates-to-dd-mm-yyyy-dot-csv")!).after.rows).toEqual([
      ["1001", "05.01.2024"],
      ["1002", "15.02.2024"],
      ["1003", "30.06.2024"],
    ]);
  });
});

describe("merge example", () => {
  it("matches columns by name across files and records the source file", () => {
    const m = mergeToolExample();
    expect(m.after.columns).toEqual(["Month", "Customer", "Amount", "source_file"]);
    expect(m.after.rows).toEqual([
      ["Jan", "Maria Lopez", "1234.50", "january.csv"],
      ["Jan", "Ethan Clark", "45.00", "january.csv"],
      ["Feb", "Ava Chen", "310.00", "february.csv"],
    ]);
  });
});

describe("merge Excel files page", () => {
  it("is registered and its sample files match the merge example's columns by name", async () => {
    const { mergeTables } = await import("@/lib/engine/merge");
    const { toolSample } = await import("./tool-samples");
    const t = TOOLS.find((x) => x.slug === "merge-excel-files")!;
    expect(toolSample(t).files).toHaveLength(2);
    const m = mergeTables(
      [
        { name: "a", table: { columns: ["Month", "Customer", "Amount"], rows: [["Jan", "A", "1"]] } },
        { name: "b", table: { columns: ["customer", "AMOUNT", "month"], rows: [["B", "2", "Feb"]] } },
      ],
      { looseMatch: true, sourceColumn: null },
    );
    expect(m.table.columns).toEqual(["Month", "Customer", "Amount"]);
    expect(m.table.rows).toEqual([["Jan", "A", "1"], ["Feb", "B", "2"]]);
  });
});

describe("MM/DD/YYYY dates page", () => {
  it("rewrites ISO and English dates in the US month-first format", () => {
    expect(toolExample(TOOLS.find((t) => t.slug === "convert-dates-to-mm-dd-yyyy-csv")!).after.rows).toEqual([
      ["1001", "01/05/2024"],
      ["1002", "02/15/2024"],
      ["1003", "06/30/2024"],
    ]);
  });
});

describe("European numbers page", () => {
  it("rewrites decimal-comma amounts as plain numbers", () => {
    expect(toolExample(TOOLS.find((t) => t.slug === "convert-european-numbers-csv")!).after.rows).toEqual([
      ["A-1", "1234.50"],
      ["A-2", "2450.75"],
      ["A-3", "-45.00"],
    ]);
  });
});

describe("round numbers page", () => {
  it("rounds to a fixed number of decimals and strips symbols", () => {
    expect(toolExample(TOOLS.find((t) => t.slug === "round-numbers-csv")!).after.rows).toEqual([
      ["A", "20.00"],
      ["B", "4.50"],
      ["C", "1234.57"],
      ["D", "7.00"],
    ]);
  });
});

describe("remove time from dates page", () => {
  it("keeps only the date part of date-time values", () => {
    expect(toolExample(TOOLS.find((t) => t.slug === "remove-time-from-dates-csv")!).after.rows).toEqual([
      ["1001", "2024-01-05"],
      ["1002", "2024-02-15"],
      ["1003", "2024-06-30"],
    ]);
  });
});

describe("convert percentages page", () => {
  it("rewrites percentages as fractions", () => {
    expect(toolExample(TOOLS.find((t) => t.slug === "convert-percentages-to-numbers-csv")!).after.rows).toEqual([
      ["Spring", "0.125"],
      ["Summer", "0.5"],
      ["Autumn", "0.03"],
    ]);
  });
});

describe("accounting negatives page", () => {
  it("rewrites parentheses and trailing minus as negative numbers", () => {
    expect(toolExample(TOOLS.find((t) => t.slug === "convert-parentheses-negative-numbers-csv")!).after.rows).toEqual([
      ["Cash", "1200.00"],
      ["Refund", "-45.00"],
      ["Overdraft", "-120.00"],
      ["Fee", "7.00"],
    ]);
  });
});

describe("remove line breaks page", () => {
  it("replaces line breaks inside cells with spaces", () => {
    expect(toolExample(TOOLS.find((t) => t.slug === "remove-line-breaks-csv")!).after.rows).toEqual([
      ["Maria Lopez", "12 Main St Apt 4 Austin"],
      ["Ethan Clark", "9 Oak Ave Denver"],
      ["Ava Chen", "5 Pine Rd"],
    ]);
  });
});

describe("two-digit year dates page", () => {
  it("expands two-digit years around the 50 pivot", () => {
    expect(toolExample(TOOLS.find((t) => t.slug === "convert-two-digit-year-dates-csv")!).after.rows).toEqual([
      ["1001", "2024-03-15"],
      ["1002", "1999-12-31"],
      ["1003", "2005-07-02"],
    ]);
  });
});

describe("replace N/A and NULL with blank page", () => {
  it("blanks whole-cell placeholders and keeps real values", () => {
    expect(toolExample(TOOLS.find((t) => t.slug === "replace-na-null-with-blank-csv")!).after.rows).toEqual([
      ["Maria Lopez", "", "West"],
      ["Ethan Clark", "555-0142", ""],
      ["Ava Chen", "", "North"],
      ["Noah Park", "", "N/A Coast"],
    ]);
  });
});

describe("worked walkthroughs", () => {
  it("clean-numbers and rename-columns explain their pinned example and link to real pages", () => {
    for (const slug of ["clean-numbers-csv", "rename-columns-csv"]) {
      const t = TOOLS.find((x) => x.slug === slug)!;
      expect(t.walkthrough!.length).toBeGreaterThanOrEqual(3);
      for (const w of t.walkthrough!) for (const m of w.matchAll(/\/tools\/([a-z0-9-]+)/g)) expect(TOOLS.some((x) => x.slug === m[1])).toBe(true);
    }
    expect(TOOLS.find((x) => x.slug === "clean-numbers-csv")!.walkthrough![0]).toContain("1234.50");
  });
});

describe("currency symbol and import template pages", () => {
  it("removes currency symbols and separators and leaves other columns alone", () => {
    expect(toolExample(TOOLS.find((t) => t.slug === "remove-currency-symbols-csv")!).after.rows).toEqual([
      ["Desk lamp", "1299.00"],
      ["Cable", "8.50"],
      ["Chair", "240"],
      ["Stand", "40.00"],
    ]);
  });

  it("renames, drops and reorders columns for an import template", () => {
    const after = toolExample(TOOLS.find((t) => t.slug === "prepare-csv-for-import-template")!).after;
    expect(after.columns).toEqual(["Email", "Name"]);
    expect(after.rows).toEqual([["ann@example.com", "Ann Lee"], ["sam@example.com", "Sam Park"]]);
  });

  it("remove leading zeros strips padding but keeps a lone 0", () => {
    expect(toolExample(TOOLS.find((t) => t.slug === "remove-leading-zeros-csv")!).after.rows).toEqual([
      ["123", "7"],
      ["45", "10"],
      ["900", "0"],
    ]);
  });
});
