import { runPipeline } from "@/lib/engine/pipeline";
import { mergeTables } from "@/lib/engine/merge";
import { makeStep } from "@/lib/engine/schema";

/**
 * One landing page per common cleanup task (the "one page per job" pattern of tools like ilovepdf): someone
 * searching "remove duplicates from csv" lands on a page that does exactly that, with the real cleaner on it.
 * Every "after" example is computed by the engine at render time, so a page can only show what the tool does.
 */
type Table = { columns: string[]; rows: string[][] };

export interface ToolPage {
  slug: string;
  /** <title> and search snippet: the phrase people type. */
  title: string;
  h1: string;
  description: string;
  intro: string;
  /** Which cleaning step does the job, as named in the app. */
  stepName: string;
  howTo: string[];
  example: { input: Table; steps: Parameters<typeof runPipeline>[1]; note: string };
  faq: { q: string; a: string }[];
  /** Optional row-by-row reading of the example; "(/tools/slug)" turns into a link. */
  walkthrough?: string[];
  guide?: { href: string; label: string };
}

export const TOOLS: ToolPage[] = [
  {
    slug: "remove-duplicates-csv",
    title: "Remove duplicate rows from a CSV or Excel file (free, no sign-up)",
    h1: "Remove duplicate rows from a CSV or Excel file",
    description:
      "Delete repeated rows from a CSV or Excel file in your browser. Compare whole rows or only key columns like Email. Free, no account, your file is never uploaded.",
    intro:
      "Exports from shops, CRMs and sign-up forms often list the same person or order twice. GridRinse finds rows that repeat and removes them, keeping the first one, and shows you exactly which rows go before you download.",
    stepName: "Remove duplicate rows",
    howTo: [
      "Choose your CSV or Excel file above (or try the sample).",
      "Leave \"Remove duplicate rows\" on. To match on one column only, such as Email, open the step and pick it as the key.",
      "Check the highlighted rows in the review table, then download the cleaned file.",
    ],
    example: {
      input: {
        columns: ["Email", "Name", "Plan"],
        rows: [
          ["ann@example.com", "Ann Lee", "Pro"],
          ["sam@example.com", "Sam Park", "Free"],
          ["ann@example.com", "Ann Lee", "Pro"],
        ],
      },
      steps: [makeStep({ type: "dedupe" })],
      note: "The repeated row for ann@example.com is removed.",
    },
    faq: [
      { q: "Which copy is kept?", a: "The first occurrence is kept and later repeats are removed. Sort the file first if you want to keep, for example, the newest row." },
      { q: "Can it match on one column, like Email?", a: "Yes. Open the step and choose key columns; rows count as duplicates when those columns match, even if other columns differ." },
      { q: "Do \"Ann Lee\" and \"Ann  Lee \" count as the same?", a: "They do once the Trim whitespace step runs first, which it does by default." },
    ],
    guide: { href: "/guides/dedupe-strategies", label: "Guide: ways to deduplicate a spreadsheet" },
  },
  {
    slug: "remove-blank-rows-csv",
    title: "Remove blank rows from a CSV or Excel file (free, no upload)",
    h1: "Remove blank rows from a CSV or Excel file",
    description:
      "Delete empty rows from a CSV or Excel file in seconds. Rows that contain only spaces count as blank too. Free, in your browser, nothing uploaded.",
    intro:
      "Blank rows break imports, sorting and pivot tables. GridRinse removes every row where all cells are empty or only spaces, and leaves rows with any real value alone.",
    stepName: "Remove blank rows",
    howTo: [
      "Choose your CSV or Excel file above.",
      "\"Remove blank rows\" is on by default.",
      "Review the removed rows, then download.",
    ],
    example: {
      input: {
        columns: ["Customer", "Amount"],
        rows: [
          ["Maria Lopez", "1234.50"],
          ["", ""],
          ["Ethan Clark", "-45.00"],
          ["  ", ""],
        ],
      },
      steps: [makeStep({ type: "removeBlankRows" })],
      note: "Both empty rows are removed, including the one that only contains spaces.",
    },
    faq: [
      { q: "Will it delete rows that are only partly empty?", a: "No. A row is removed only when every cell is empty or only whitespace." },
      { q: "Can I undo it?", a: "Your original file is never changed. Turn the step off or download again without it." },
    ],
    guide: { href: "/guides/csv-cleanup-checklist", label: "Guide: a practical CSV cleanup checklist" },
  },
  {
    slug: "trim-spaces-csv",
    title: "Remove extra spaces from CSV and Excel cells (free, no upload)",
    h1: "Remove extra spaces from CSV and Excel cells",
    description:
      "Trim leading and trailing spaces, squeeze double spaces and remove invisible characters (non-breaking and zero-width spaces) from every cell. Free, in your browser.",
    intro:
      "Stray spaces are why \"Ann Lee\" and \"Ann Lee \" don't match in a lookup. GridRinse trims every cell, squeezes repeated spaces and turns invisible characters copied from web pages into normal ones.",
    stepName: "Trim whitespace",
    howTo: ["Choose your file above.", "\"Trim whitespace\" is on by default.", "Changed cells are highlighted in the review; download when it looks right."],
    example: {
      input: { columns: ["Name", "City"], rows: [["  Maria  Lopez ", "New York"], ["Ethan Clark​", " Austin"]] },
      steps: [makeStep({ type: "trim" })],
      note: "Leading, trailing, doubled and invisible spaces are all cleaned up.",
    },
    faq: [
      { q: "What are invisible characters?", a: "Non-breaking spaces and zero-width spaces often come along when you copy from websites or PDFs. They look like normal spaces (or nothing) but break matching." },
      { q: "What about line breaks inside a cell?", a: "Trim does not touch them. Replace them with a space using Find & replace; see the page on removing line breaks (/tools/remove-line-breaks-csv)." },
      { q: "Does it change spaces inside a value?", a: "Only repeated ones: two or more spaces in a row become one. Single spaces between words stay." },
    ],
    guide: { href: "/guides/csv-cleanup-checklist", label: "Guide: a practical CSV cleanup checklist" },
  },
  {
    slug: "fix-dates-csv",
    title: "Convert dates in a CSV to one format, like YYYY-MM-DD (free)",
    h1: "Convert every date in a CSV to one format",
    description:
      "Turn mixed dates like \"Jan 17, 2024\", \"17/01/2024\" and \"2024-01-17\" into one format. Unclear day/month columns are flagged, never guessed. Free, no upload.",
    intro:
      "Exports mix date styles, and Excel quietly misreads 03/04 as March or April depending on your settings. GridRinse finds date columns, rewrites them in one format, and when a column could be either day-first or month-first it asks you instead of guessing.",
    stepName: "Standardize dates",
    howTo: [
      "Choose your file above.",
      "\"Standardize dates\" is on by default. If a yellow banner asks \"Day first or month first?\", pick the order your source uses.",
      "Check the review, then download.",
    ],
    example: {
      input: { columns: ["Order", "Date"], rows: [["1001", "Jan 17, 2024"], ["1002", "2024-02-03"], ["1003", "March 9, 2024"]] },
      steps: [makeStep({ type: "formatDates" })],
      note: "Every date comes out as YYYY-MM-DD.",
    },
    faq: [
      { q: "What about 03/04/2024?", a: "If the column has no value that settles it (a day above 12), GridRinse flags the column and asks whether it is day-first or month-first. It never guesses." },
      { q: "Can I choose the output format?", a: "Yes, open the step to pick the format you need." },
  { q: "My dates show as numbers like 45296. Can it fix those?", a: "Yes. Tick the column in the Standardize dates step and turn on the Excel date serials option; 45296 becomes 2024-01-05. See the page on Excel serial numbers to dates." },
      { q: "Can I get dotted dates like 05.01.2024?", a: "Yes, set the output format to DD.MM.YYYY. See the page on converting dates to DD.MM.YYYY." },
      { q: "Can I drop the time and keep only the date?", a: "Yes. Turn off the keep-time option in the Standardize dates step. See the page on removing the time from dates (/tools/remove-time-from-dates-csv)." },
      { q: "My dates have two-digit years like 15/03/24.", a: "They are read as 20xx for 00 to 49 and 19xx for 50 to 99. See the page on two-digit year dates (/tools/convert-two-digit-year-dates-csv)." },
      { q: "Can I get US-style dates like 01/05/2024?", a: "Yes, set the output format to MM/DD/YYYY. See the page on converting dates to MM/DD/YYYY." },
    ],
    guide: { href: "/guides/fix-excel-dates", label: "Guide: fix dates Excel got wrong" },
  },
  {
    slug: "convert-dd-mm-yyyy-to-yyyy-mm-dd-csv",
    title: "Convert DD/MM/YYYY dates to YYYY-MM-DD in a CSV (free, no upload)",
    h1: "Convert DD/MM/YYYY dates to YYYY-MM-DD",
    description:
      "Turn day-first dates like 17/01/2024 into 2024-01-17 across a whole CSV or Excel column, without Excel swapping day and month. Free, in your browser.",
    intro:
      "Day-first dates (31/12/2024) from UK, European or Australian exports get misread when a US-set Excel opens them: 03/04/2024 becomes March 4 instead of 3 April. Tell GridRinse the order is day-first and every date in the file is rewritten as YYYY-MM-DD, the format that sorts correctly and imports cleanly.",
    stepName: "Standardize dates",
    howTo: [
      "Choose your CSV or Excel file above.",
      "Open the step \"Standardize dates\" and set the order to day first (DD/MM). Leave the output format as YYYY-MM-DD, or type another one.",
      "Check the review of changed cells, then download the cleaned file.",
    ],
    example: {
      input: { columns: ["Invoice", "Due date"], rows: [["INV-1", "17/01/2024"], ["INV-2", "03/04/2024"], ["INV-3", "31/12/2024"]] },
      steps: [makeStep({ type: "formatDates", order: "DMY" })],
      note: "With the order set to day first, 03/04/2024 is 3 April 2024 (2024-04-03), not March 4.",
    },
    faq: [
      { q: "How do I make sure 03/04/2024 is read as 3 April?", a: "Set the order in the Standardize dates step to day first. With the order on auto, a column where no value settles it (no day above 12) is flagged and GridRinse asks instead of guessing." },
      { q: "Can I get a different output format, like DD.MM.YYYY?", a: "Yes, the step lets you type the output format using Y, M and D with - / . , : or spaces." },
      { q: "Does it work on Excel files too?", a: "Yes, drop in a .xlsx file and it cleans the same way. The file stays in your browser." },
    ],
    guide: { href: "/guides/fix-excel-dates", label: "Guide: fix dates Excel got wrong" },
  },
  {
    slug: "convert-mm-dd-yyyy-to-dd-mm-yyyy-csv",
    title: "Convert MM/DD/YYYY dates to DD/MM/YYYY in a CSV (free, no upload)",
    h1: "Convert MM/DD/YYYY dates to DD/MM/YYYY",
    description:
      "Turn US month-first dates like 01/17/2024 into day-first 17/01/2024 across a whole CSV or Excel column, with no day and month mix-ups. Free, in your browser.",
    intro:
      "US exports write dates month first (01/17/2024), while UK, European and Australian systems expect day first (17/01/2024). Swapping them by hand is how 03/04 turns into the wrong month. Tell GridRinse the source order is month-first, set the output format to DD/MM/YYYY, and every date in the file is rewritten for you to check.",
    stepName: "Standardize dates",
    howTo: [
      "Choose your CSV or Excel file above.",
      "Open the step \"Standardize dates\", set the order to month first (MM/DD) and type DD/MM/YYYY as the output format.",
      "Check the review of changed cells, then download the cleaned file.",
    ],
    example: {
      input: { columns: ["Invoice", "Due date"], rows: [["INV-1", "01/17/2024"], ["INV-2", "03/04/2024"], ["INV-3", "12/31/2024"]] },
      steps: [makeStep({ type: "formatDates", order: "MDY", outputFormat: "DD/MM/YYYY" })],
      note: "With the order set to month first, 03/04/2024 is March 4, written as 04/03/2024 in day-first style.",
    },
    faq: [
      { q: "Why do I have to set the source order?", a: "A date like 03/04/2024 is valid both ways. If no value in the column settles it (a day above 12), GridRinse flags the column instead of guessing, and you tell it the order your source uses." },
      { q: "Can I get YYYY-MM-DD instead?", a: "Yes, type YYYY-MM-DD as the output format. The step accepts Y, M and D with - / . , : or spaces." },
      { q: "Does it work on Excel files too?", a: "Yes, drop in a .xlsx file and it cleans the same way. The file stays in your browser." },
    ],
    guide: { href: "/guides/fix-excel-dates", label: "Guide: fix dates Excel got wrong" },
  },
  {
    slug: "clean-numbers-csv",
    title: "Remove $ signs and commas from CSV numbers (free, no sign-up)",
    h1: "Turn \"$1,234.50\" into a real number",
    description:
      "Strip currency symbols and thousands separators, and turn accounting negatives like (45.00) into -45.00, so numbers add up. Runs in your browser, no sign-up.",
    intro:
      "Money columns from banks and accounting tools come out as text: \"$1,234.50\", \"(45.00)\". Spreadsheets and import tools can't add those up. GridRinse cleans the columns you choose into plain numbers.",
    stepName: "Clean numbers",
    howTo: [
      "Choose your file above.",
      "Open \"Clean numbers\" and pick the money or number columns (likely ones are suggested).",
      "Check the review, then download.",
    ],
    example: {
      input: { columns: ["Description", "Amount"], rows: [["Invoice 1042", "$1,234.50"], ["Refund", "(45.00)"], ["Fee", "$7"]] },
      steps: [makeStep({ type: "formatNumbers", columns: ["Amount"], decimals: 2 })],
      note: "Symbols and separators are removed and negatives in parentheses get a minus sign.",
    },
    walkthrough: [
      "\"$1,234.50\" becomes 1234.50: the dollar sign and the comma are dropped, so a spreadsheet can add it.",
      "\"(45.00)\" becomes -45.00: accounting brackets turn into a minus sign (details: /tools/convert-parentheses-negative-numbers-csv).",
      "\"$7\" becomes 7.00 because the example asks for two decimals (details: /tools/round-numbers-csv). Description stays untouched.",
    ],
    faq: [
      { q: "Does it handle European formats like 1.234,50?", a: "Yes. Open the step and turn on the decimal comma option; it is not guessed silently. See the page on converting European numbers (/tools/convert-european-numbers-csv)." },
      { q: "Can I fix the number of decimals?", a: "Yes, the step can round to a fixed number of decimal places. See the page on rounding numbers (/tools/round-numbers-csv)." },
      { q: "How are negatives like (45.00) or 120.00- handled?", a: "Both become a normal negative number. See the page on converting negative numbers (/tools/convert-parentheses-negative-numbers-csv)." },
      { q: "Do I only need to remove the $, € or £ sign?", a: "Then see the page on removing currency symbols (/tools/remove-currency-symbols-csv)." },
      { q: "What about percentages like 12.5%?", a: "The same step can drop the % sign or turn 12.5% into 0.125. See the page on converting percentages (/tools/convert-percentages-to-numbers-csv)." },
    ],
    guide: { href: "/guides/currency-and-number-formats", label: "Guide: currency and number formats" },
  },
  {
    slug: "merge-csv-files",
    title: "Combine multiple CSV or Excel files into one (free, no upload)",
    h1: "Combine several CSV or Excel files into one",
    description:
      "Merge monthly exports into one file. Columns are matched by name even when the order differs, and a column can record each row's source file. Free, in your browser.",
    intro:
      "Twelve monthly exports, one report. Choose several files at once and GridRinse stacks them into one table, matching columns by name, then runs the same cleanup on the result.",
    stepName: "Merge (choose more than one file)",
    howTo: [
      "Choose two or more files above (up to 3 on the free plan, or 20 with the $5 day pass or Pro).",
      "Keep \"Merge into one table\" selected and check how the columns were matched.",
      "Review and download one combined file.",
    ],
    example: {
      input: { columns: ["Month", "Customer", "Amount"], rows: [["Jan", "Maria Lopez", "1234.50"], ["Feb", "Ethan Clark", "45.00"]] },
      steps: [],
      note: "Two monthly files become one table with a shared header.",
    },
    faq: [
      { q: "What if the columns are in a different order?", a: "Columns are matched by name, so order doesn't matter. You can map differently named columns by hand." },
      { q: "How many files can I combine?", a: "3 files at once are free. The $5 day pass covers 20 files for 24 hours. Pro covers 20 files and Business covers 100." },
    ],
    guide: { href: "/guides/merge-csv-files", label: "Guide: merging CSV files" },
  },
  {
    slug: "merge-excel-files",
    title: "Merge multiple Excel files into one sheet (free, no upload)",
    h1: "Merge several Excel files into one",
    description:
      "Combine monthly .xlsx or .xls workbooks into one table. Columns are matched by name even when the order differs; save as .xlsx or CSV. Free, in your browser.",
    intro:
      "Twelve monthly Excel workbooks, one report. Choose several .xlsx, .xls or .csv files at once and GridRinse stacks the rows into one table, matching columns by name instead of position, with no copy and paste between workbooks.",
    stepName: "Merge (choose more than one file)",
    howTo: [
      "Choose two or more Excel files above (for a workbook with several sheets, pick the sheet to use for each file).",
      "Keep \"Merge into one table\" selected and check how the columns were matched.",
      "Review the result, then in \"Download your file\" choose Excel (.xlsx) or CSV.",
    ],
    example: {
      input: { columns: ["Month", "Customer", "Amount"], rows: [["Jan", "Maria Lopez", "1234.50"], ["Feb", "Ethan Clark", "45.00"]] },
      steps: [],
      note: "Two monthly files become one table with a shared header.",
    },
    faq: [
      { q: "Can I merge .xlsx and .csv files together?", a: "Yes. GridRinse opens .xlsx, .xlsm, .xls, .ods, .csv, .tsv and .txt files, and files of different types can be merged in one go." },
      { q: "What if a workbook has several sheets?", a: "Each file uses one sheet. Pick the sheet in the file's settings after you add it; to combine several sheets of one workbook, add the file once per sheet." },
      { q: "How many files can I combine?", a: "3 files at once are free. The $5 day pass covers 20 files for 24 hours. Pro covers 20 files and Business covers 100." },
    ],
    guide: { href: "/guides/merge-csv-files", label: "Guide: merging CSV files" },
  },
  {
    slug: "csv-to-excel",
    title: "Convert CSV to Excel (XLSX) online, free and private",
    h1: "Convert a CSV file to Excel (XLSX)",
    description:
      "Turn a CSV or TSV file into an Excel .xlsx workbook in your browser, and clean it on the way if you like. Free, no account, your file is never uploaded.",
    intro:
      "Opening a CSV straight in Excel can mangle leading zeros, long numbers and dates. GridRinse reads the CSV as text, lets you clean it, and saves a proper .xlsx file.",
    stepName: "Download as Excel (.xlsx)",
    howTo: [
      "Choose your CSV or TSV file above.",
      "Turn off any cleaning steps you don't want (or keep them to tidy the data first).",
      "In \"Download your file\", choose Excel (.xlsx).",
    ],
    example: { input: { columns: [], rows: [] }, steps: [], note: "" },
    faq: [
      { q: "Is my file uploaded to convert it?", a: "No. The conversion happens in your browser; the file never reaches our servers." },
      { q: "Can I convert several CSV files at once?", a: "Yes: choose several files and either merge them into one workbook or clean each separately and download them together (3 files on the free plan, 20 with the $5 day pass or Pro)." },
      { q: "What about semicolon-separated files?", a: "The separator is detected when the file is read, so semicolon and tab files work too." },
    ],
    guide: { href: "/guides/csv-encoding-excel", label: "Guide: CSV files and Excel encoding problems" },
  },
  {
    slug: "excel-to-csv",
    title: "Convert Excel (XLSX, XLS, ODS) to CSV online, free",
    h1: "Convert an Excel file to CSV",
    description:
      "Save an .xlsx, .xls or .ods spreadsheet as a clean CSV or TSV file, ready to import anywhere. Runs in your browser; the file is never uploaded. Free, no account.",
    intro:
      "Most import tools want CSV. GridRinse opens your Excel or OpenDocument file, tidies it if you want, and saves a CSV with the delimiter you choose.",
    stepName: "Download as CSV",
    howTo: [
      "Choose your .xlsx, .xlsm, .xls or .ods file above.",
      "Keep or turn off the cleaning steps.",
      "In \"Download your file\", choose CSV (or tab-separated) and download.",
    ],
    example: { input: { columns: [], rows: [] }, steps: [], note: "" },
    faq: [
      { q: "Which Excel formats can I open?", a: ".xlsx, .xlsm, .xls and OpenDocument .ods, plus .csv, .tsv and .txt." },
      { q: "Can I protect against formula injection?", a: "Yes. The CSV download can neutralize cells that start with =, +, @ so they can't run as formulas when someone opens the file." },
    ],
    guide: { href: "/guides/csv-encoding-excel", label: "Guide: CSV files and Excel encoding problems" },
  },
  {
    slug: "split-column-csv",
    title: "Split a column in a CSV, like full name into first and last",
    h1: "Split one column into several",
    description:
      "Split a CSV or Excel column at a separator, for example \"Lee, Ann\" into Last and First, or \"City, State\" into two columns. Free, in your browser, no upload.",
    intro:
      "Names, addresses and codes often arrive squashed into one column. GridRinse splits the column at the separator you choose into as many new columns as you name.",
    stepName: "Split a column",
    howTo: [
      "Choose your file above.",
      "Add the step \"Split a column\", pick the column, type the separator (such as a comma) and name the new columns.",
      "Check the review, then download.",
    ],
    example: {
      input: { columns: ["Name", "Email"], rows: [["Lee, Ann", "ann@example.com"], ["Park, Sam", "sam@example.com"]] },
      steps: [makeStep({ type: "splitColumn", column: "Name", separator: ", ", into: ["Last", "First"] })],
      note: "\"Lee, Ann\" becomes Last = Lee and First = Ann.",
    },
    faq: [
      { q: "Can I keep the original column?", a: "Yes, there's an option to keep it next to the new ones." },
      { q: "What if a value has more parts than columns?", a: "Name as many columns as the most parts you expect; check the review table before downloading." },
    ],
  },
  {
    slug: "combine-columns-csv",
    title: "Combine two CSV columns, like first + last name (free, no sign-up)",
    h1: "Combine columns into one",
    description:
      "Join two or more CSV or Excel columns into one, such as First + Last into Full name, with any separator. Empty parts are skipped. Runs in your browser, no sign-up.",
    intro:
      "Many imports want a single \"Full name\" or \"Address\" field. GridRinse joins the columns you pick, in order, with a space, comma or any separator.",
    stepName: "Merge columns",
    howTo: [
      "Choose your file above.",
      "Add the step \"Merge columns\", pick the columns in order, choose the separator and name the new column.",
      "Check the review, then download.",
    ],
    example: {
      input: { columns: ["First", "Last", "Email"], rows: [["Ann", "Lee", "ann@example.com"], ["Sam", "", "sam@example.com"]] },
      steps: [makeStep({ type: "mergeColumns", columns: ["First", "Last"], separator: " ", into: "Full name" })],
      note: "First and Last become one Full name column; the empty last name is skipped, so there's no trailing space.",
    },
    faq: [
      { q: "Are the original columns removed?", a: "By default yes; turn on \"keep originals\" to keep them too." },
      { q: "Can I use a comma as the separator?", a: "Yes, any separator up to 20 characters." },
    ],
  },
  {
    slug: "find-replace-csv",
    title: "Find and replace in a CSV or Excel file (free, no upload)",
    h1: "Find and replace across a CSV or Excel file",
    description:
      "Replace text in every cell or only some columns, match whole cells only, ignore case, or use a regular expression. Preview every change. Free, in your browser.",
    intro:
      "Rename a product everywhere, fix a misspelled city, or standardize \"N/A\", \"n/a\" and \"-\" to blank. GridRinse shows every changed cell before you download.",
    stepName: "Find & replace",
    howTo: [
      "Choose your file above.",
      "Add the step \"Find & replace\", type what to find and what to replace it with, and optionally limit it to some columns or whole cells.",
      "Check the highlighted cells, then download.",
    ],
    example: {
      input: { columns: ["Product", "Status"], rows: [["Widget", "N/A"], ["Gadget", "shipped"], ["Gizmo", "n/a"]] },
      steps: [makeStep({ type: "findReplace", find: "n/a", replace: "", wholeCell: true })],
      note: "Cells that are exactly \"N/A\" in any capitalization become blank; other cells are untouched.",
    },
    faq: [
      { q: "Does it support regular expressions?", a: "Yes, switch on regex in the step." },
      { q: "Can I remove line breaks inside cells?", a: "Yes. Turn on regex and find \\r?\\n+ to replace it with a space. See the page on removing line breaks (/tools/remove-line-breaks-csv)." },
      { q: "Can I limit it to one column?", a: "Yes, pick the columns it should apply to; by default it applies to all." },
      { q: "Can I turn N/A, #N/A and NULL into blank cells?", a: "Yes, free and with no account. See the page on replacing N/A and NULL with blanks (/tools/replace-na-null-with-blank-csv)." },
    ],
  },
  {
    slug: "remove-columns-csv",
    title: "Delete columns from a CSV or Excel file online (free)",
    h1: "Remove columns you don't need",
    description:
      "Drop unwanted columns from a CSV or Excel export before you import or share it, such as internal IDs or personal data. Free, in your browser, no upload.",
    intro:
      "Exports come with dozens of columns you don't need, and some you shouldn't share. GridRinse removes the columns you pick and can reorder and rename the rest.",
    stepName: "Drop columns",
    howTo: [
      "Choose your file above.",
      "Add the step \"Drop columns\" and tick the columns to remove. Add \"Reorder columns\" or \"Rename columns\" if you need them too.",
      "Check the review, then download.",
    ],
    example: {
      input: { columns: ["id", "Name", "Email", "internal_note"], rows: [["17", "Ann Lee", "ann@example.com", "VIP"], ["18", "Sam Park", "sam@example.com", ""]] },
      steps: [makeStep({ type: "dropColumns", columns: ["id", "internal_note"] })],
      note: "Only Name and Email are left.",
    },
    faq: [
      { q: "Is the original file changed?", a: "No. Your original file stays as it is; you download a new, cleaned copy." },
      { q: "Can I save these steps for next month's export?", a: "Yes. Save the steps in your browser for free, or to your account on Pro to use them anywhere." },
    ],
  },
  {
    slug: "clean-csv-headers",
    title: "Clean CSV column headers: snake_case, Title Case (free, no sign-up)",
    h1: "Clean up CSV and Excel column headers",
    description:
      "Trim messy column names, convert them to snake_case, Title Case or lower case, and fix blank or duplicate headers before an import. Runs in your browser, no sign-up.",
    intro:
      "Importers often reject headers with stray spaces, mixed capitalization, blank names or duplicates. GridRinse tidies the header row in one step and shows which columns were renamed before you download.",
    stepName: "Tidy column headers",
    howTo: [
      "Choose your file above.",
      "Open the step \"Tidy column headers\" and pick a style: trim only, snake_case, Title Case or lower case.",
      "Check the renamed columns in the review, then download.",
    ],
    example: {
      input: { columns: ["  First Name ", "Order ID", "orderDate", ""], rows: [["Ann", "1001", "2024-01-17", "x"], ["Sam", "1002", "2024-02-03", "y"]] },
      steps: [makeStep({ type: "normalizeHeaders", style: "snake" })],
      note: "Headers become first_name, order_id and order_date; the blank header gets the name column_4.",
    },
    faq: [
      { q: "What happens to blank or duplicate headers?", a: "Blank headers get a name like column_4, and duplicate names get a _2 suffix, so every column has a unique name." },
      { q: "Can I only trim spaces and keep my capitalization?", a: "Yes, the \"trim only\" style keeps your wording and just removes stray and invisible spaces." },
      { q: "Is the data below the header changed?", a: "No. Only the header row is renamed by this step." },
    ],
    guide: { href: "/guides/csv-cleanup-checklist", label: "Guide: a CSV cleanup checklist" },
  },
  {
    slug: "rename-columns-csv",
    title: "Rename and reorder CSV or Excel columns (free, no sign-up)",
    h1: "Rename and reorder columns in a CSV or Excel file",
    description:
      "Give CSV or Excel columns the exact names an import template expects and move them into the right order. Runs in your browser, no sign-up.",
    intro:
      "Import templates want specific column names in a specific order, and exports rarely match. GridRinse renames the columns you choose, moves the ones you list to the front, and shows the result before you download.",
    stepName: "Rename columns",
    howTo: [
      "Choose your file above.",
      "Add the step \"Rename columns\" and type the new name next to each column. Add \"Reorder columns\" and list the columns that should come first.",
      "Check the new header row in the review, then download.",
    ],
    example: {
      input: { columns: ["Phone", "E-mail", "Full Name"], rows: [["555-0101", "ann@example.com", "Ann Lee"], ["555-0102", "sam@example.com", "Sam Park"]] },
      steps: [makeStep({ type: "renameColumns", map: { "E-mail": "Email", "Full Name": "Name" } }), makeStep({ type: "reorderColumns", order: ["Name", "Email"] })],
      note: "E-mail becomes Email, Full Name becomes Name, and both move in front of Phone.",
    },
    walkthrough: [
      "Rename: E-mail becomes Email and Full Name becomes Name. Phone is not listed, so it keeps its name.",
      "Reorder: Name and Email are listed, so they move to the front and Phone follows. Only the header row and the column order change; every cell stays as it was.",
      "Need only the order, or tidier header text? See /tools/reorder-columns-csv and /tools/clean-csv-headers.",
    ],
    faq: [
      { q: "What if the new name already exists?", a: "The renamed column gets a _2 suffix so every column name stays unique, and you see a warning in the review." },
      { q: "What happens to columns I don't list when reordering?", a: "They follow the listed columns in their current order. Nothing is removed; use \"Drop columns\" for that." },
      { q: "Is my data changed?", a: "No. Only the header names and the column order change; the cells stay as they are." },
      { q: "Do I need snake_case names for a database?", a: "Then see the page on converting column names to snake_case (/tools/csv-headers-to-snake-case)." },
      { q: "Do I also need to drop columns to match an import template?", a: "Then see the page on matching a CSV to an import template (/tools/prepare-csv-for-import-template)." },
      { q: "Do I only need to change the order?", a: "Then see the page on moving columns to the front (/tools/reorder-columns-csv). To tidy header text, see the page on cleaning headers (/tools/clean-csv-headers)." },
    ],
  },
  {
    slug: "reorder-columns-csv",
    title: "Move a column to the front or change column order in a CSV (free)",
    h1: "Move columns to the front or change the column order of a CSV",
    description:
      "Put the columns an import asks for first and keep the rest after them, in a CSV or Excel file. Free, in your browser, and your file is never uploaded.",
    intro:
      "Many importers read columns by position, so the order of your export matters. GridRinse moves the columns you list to the front in the order you give, keeps every other column after them, and shows the new header row before you download.",
    stepName: "Reorder columns",
    howTo: [
      "Choose your file above (or try the sample).",
      "Add the step \"Reorder columns\" and list the columns that should come first, in the order you want.",
      "Check the new header row in the review, then download.",
    ],
    example: {
      input: { columns: ["Notes", "Amount", "Email", "Name"], rows: [["vip", "40.00", "ann@example.com", "Ann Lee"], ["", "15.50", "sam@example.com", "Sam Park"]] },
      steps: [makeStep({ type: "reorderColumns", order: ["Name", "Email"] })],
      note: "Name and Email move in front, followed by Notes and Amount in their old order. No cell is changed.",
    },
    faq: [
      { q: "What happens to columns I don't list?", a: "They follow the listed columns in their current order. Nothing is removed; use \"Drop columns\" for that." },
      { q: "Can I also rename the columns?", a: "Yes. Add \"Rename columns\" in the same run. See the page on renaming columns (/tools/rename-columns-csv)." },
      { q: "Can I tidy the header text too?", a: "Yes, the \"Tidy column headers\" step trims spaces and switches to snake_case, Title Case or lower case. See the page on cleaning headers (/tools/clean-csv-headers)." },
    ],
  },
  {
    slug: "remove-duplicate-emails-csv",
    title: "Remove duplicate email addresses from a CSV or Excel list (free)",
    h1: "Remove duplicate email addresses from a list",
    description:
      "Keep one row per email address in a CSV or Excel contact list, ignoring upper and lower case, and choose whether the first or last row wins. Free, no upload.",
    intro:
      "Mailing lists, CRM exports and sign-up sheets often contain the same address several times, sometimes as Ann@Example.com and ann@example.com. GridRinse matches on the Email column only, ignores capitalization, and shows which rows go before you download.",
    stepName: "Remove duplicate rows",
    howTo: [
      "Choose your file above.",
      "Open the step \"Remove duplicate rows\", pick your email column as the key and turn on ignore case. Choose whether to keep the first or the last row for each address.",
      "Check the highlighted rows in the review, then download.",
    ],
    example: {
      input: {
        columns: ["Email", "Name", "Signed up"],
        rows: [
          ["Ann@Example.com", "Ann Lee", "2024-01-05"],
          ["sam@example.com", "Sam Park", "2024-01-09"],
          ["ann@example.com", "Ann Lee-Smith", "2024-03-12"],
        ],
      },
      steps: [makeStep({ type: "dedupe", keys: ["Email"], ignoreCase: true, keep: "last" })],
      note: "Ann@Example.com and ann@example.com count as one address; the later row (Ann Lee-Smith) is kept.",
    },
    faq: [
      { q: "Are Ann@Example.com and ann@example.com the same?", a: "They are when \"ignore case\" is on, which is what you want for email addresses." },
      { q: "Which row is kept for each address?", a: "Your choice: the first row (default) or the last one, for example when newer rows are more up to date." },
      { q: "Does it check whether an address is valid?", a: "No. It only removes repeated values in the column you pick; it does not validate or contact addresses." },
    ],
    guide: { href: "/guides/dedupe-strategies", label: "Guide: ways to deduplicate a spreadsheet" },
  },
  {
    slug: "remove-duplicates-by-column-csv",
    title: "Remove duplicates based on one column in a CSV or Excel file (free)",
    h1: "Remove duplicates based on one column",
    description:
      "Keep one row per Order ID, SKU, Customer ID or any column you choose in a CSV or Excel file, even when other cells differ. Free, in your browser, no upload.",
    intro:
      "Whole-row duplicate checks miss rows that share an ID but differ elsewhere, such as an order exported twice with a different status. GridRinse compares only the column or columns you pick and shows which rows go before you download.",
    stepName: "Remove duplicate rows",
    howTo: [
      "Choose your file above.",
      "Open the step \"Remove duplicate rows\" and pick the column that identifies a row (Order ID, SKU, Customer ID) as the key. Pick several columns to match on the combination.",
      "Choose whether the first or the last row for each key is kept, check the highlighted rows in the review, then download.",
    ],
    example: {
      input: {
        columns: ["Order ID", "Status", "Total"],
        rows: [
          ["1001", "pending", "25.00"],
          ["1002", "paid", "40.00"],
          ["1001", "paid", "25.00"],
        ],
      },
      steps: [makeStep({ type: "dedupe", keys: ["Order ID"], keep: "last" })],
      note: "Order 1001 appears twice with a different Status; matching on Order ID keeps the later, paid row.",
    },
    faq: [
      { q: "Why does a whole-row check not remove these?", a: "Rows only count as duplicates when every cell matches. If one cell differs, such as Status, pick the key column instead so only that column is compared." },
      { q: "Can I match on more than one column?", a: "Yes. Pick several key columns and rows count as duplicates only when all of them match." },
      { q: "Which row is kept?", a: "Your choice: the first row for each key (default) or the last, for example when later rows are more up to date. Removed rows are listed in the review." },
    ],
    guide: { href: "/guides/dedupe-strategies", label: "Guide: ways to deduplicate a spreadsheet" },
  },
  {
    slug: "remove-duplicates-excel-xlsx",
    title: "Remove duplicates from an Excel .xlsx file without opening Excel (free)",
    h1: "Remove duplicates from an Excel file",
    description:
      "Delete duplicate rows from an .xlsx or .xls spreadsheet in your browser and save the result as a clean .xlsx. No Excel needed, free, and your file is never uploaded.",
    intro:
      "Got an Excel workbook with repeated rows but no Excel at hand, or a file too messy for the built-in Remove Duplicates button? GridRinse reads .xlsx, .xlsm, .xls and .ods files in your browser, removes repeated rows and lets you download the result as .xlsx or CSV.",
    stepName: "Remove duplicate rows",
    howTo: [
      "Choose your Excel file above (if it has several sheets, pick the one to clean).",
      "Leave \"Remove duplicate rows\" on to compare whole rows, or open the step and pick key columns such as Email or Order ID.",
      "Check the highlighted rows in the review, then in \"Download your file\" choose Excel (.xlsx) or CSV.",
    ],
    example: {
      input: {
        columns: ["SKU", "Item", "Qty"],
        rows: [
          ["A-100", "Desk lamp", "4"],
          ["B-200", "Notebook", "12"],
          ["A-100", "Desk lamp", "4"],
        ],
      },
      steps: [makeStep({ type: "dedupe" })],
      note: "The second A-100 row is identical to the first, so it is removed and the first is kept.",
    },
    faq: [
      { q: "Which Excel formats can I open?", a: ".xlsx, .xlsm, .xls and OpenDocument .ods, plus .csv, .tsv and .txt." },
      { q: "Can I save the result as .xlsx?", a: "Yes. In \"Download your file\" choose Excel (.xlsx) or CSV." },
      { q: "Does it only compare whole rows?", a: "By default yes. Open the step and pick key columns to treat rows as duplicates when only those columns match." },
    ],
    guide: { href: "/guides/dedupe-strategies", label: "Guide: ways to deduplicate a spreadsheet" },
  },
  {
    slug: "remove-duplicates-ignore-case-csv",
    title: "Remove duplicates ignoring upper and lower case in CSV or Excel (free)",
    h1: "Remove duplicates, ignoring capital letters",
    description:
      "Delete rows that repeat except for capitalization or stray spaces, such as ACME Corp and Acme Corp, in a CSV or Excel file. Free, in your browser, no upload.",
    intro:
      "Copy-pasted lists often hold the same company or product in different capitals, so a plain duplicate check keeps both. GridRinse can compare rows ignoring upper and lower case and extra spaces, keep the first or last copy, and show which rows go before you download.",
    stepName: "Remove duplicate rows",
    howTo: [
      "Choose your CSV or Excel file above (or try the sample).",
      "Open the step \"Remove duplicate rows\" and turn on ignore case. Extra spaces at the start or end of a cell are ignored by default. Pick key columns if only some columns should be compared.",
      "Choose whether the first or the last copy is kept, check the highlighted rows in the review, then download.",
    ],
    example: {
      input: {
        columns: ["Company", "City"],
        rows: [
          ["Acme Corp", "London"],
          ["Beta Ltd", "Leeds"],
          ["ACME CORP ", "london"],
        ],
      },
      steps: [makeStep({ type: "dedupe", ignoreCase: true })],
      note: "\"ACME CORP \" and \"london\" match the first row apart from capitals and a trailing space, so only the first row is kept.",
    },
    faq: [
      { q: "Is capitalization ignored by default?", a: "No. Turn on ignore case in the Remove duplicate rows step. Extra spaces at the start or end of a cell are ignored by default." },
      { q: "Can I ignore case on only one column?", a: "Pick that column as the key; only key columns are compared, and ignore case applies to them." },
      { q: "Which copy is kept?", a: "Your choice: the first (default) or the last. Removed rows are listed in the review before you download." },
    ],
    guide: { href: "/guides/dedupe-strategies", label: "Guide: ways to deduplicate a spreadsheet" },
  },
  {
    slug: "remove-duplicates-multiple-columns-csv",
    title: "Remove duplicates based on multiple columns in CSV or Excel (free)",
    h1: "Remove duplicates based on several columns",
    description:
      "Remove rows that repeat on a combination of columns, such as First name + Last name + Date, in a CSV or Excel file. Free, in your browser, no upload.",
    intro:
      "Sometimes no single column identifies a row: the same person can appear on different dates, but the same person on the same date is a repeat. GridRinse compares the combination of columns you pick and shows which rows go before you download.",
    stepName: "Remove duplicate rows",
    howTo: [
      "Choose your CSV or Excel file above.",
      "Open the step \"Remove duplicate rows\" and pick every column that together identify a row, for example Name and Date.",
      "Choose whether the first or the last row is kept, check the highlighted rows in the review, then download.",
    ],
    example: {
      input: {
        columns: ["Name", "Date", "Hours"],
        rows: [
          ["Ann Lee", "2026-03-01", "6"],
          ["Ann Lee", "2026-03-02", "5"],
          ["Ann Lee", "2026-03-01", "6.5"],
        ],
      },
      steps: [makeStep({ type: "dedupe", keys: ["Name", "Date"], keep: "first" })],
      note: "Ann Lee on 2026-03-01 appears twice with different Hours, so the first is kept; her 2026-03-02 row stays because the Date differs.",
    },
    faq: [
      { q: "When is a row a duplicate?", a: "Only when every key column you picked matches. Rows that match on just one of them are kept." },
      { q: "How many columns can I pick?", a: "As many as you need; pick them all and it behaves like a whole-row check." },
      { q: "Which row is kept?", a: "Your choice: the first (default) or the last. Removed rows are listed in the review before you download." },
    ],
    guide: { href: "/guides/dedupe-strategies", label: "Guide: ways to deduplicate a spreadsheet" },
  },
  {
    slug: "remove-duplicates-keep-latest-csv",
    title: "Remove duplicates and keep the latest row in CSV or Excel (free)",
    h1: "Remove duplicates, keeping the latest row",
    description:
      "Keep the newest row for each Email, ID or SKU and drop the older repeats in a CSV or Excel file. Free, in your browser, no upload, with a review before download.",
    intro:
      "When the same customer or product appears several times, the most recent row is usually the one you want. GridRinse can keep the last row for each key instead of the first, and lists every removed row before you download. Rows are kept in the order of the file, so put the newest rows last.",
    stepName: "Remove duplicate rows",
    howTo: [
      "Choose your CSV or Excel file above (or try the sample). If the newest rows are not at the bottom, sort the file by date first.",
      "Open the step \"Remove duplicate rows\", pick the column that identifies a record (Email, Customer ID, SKU) as the key, and set the kept row to the last one.",
      "Check the highlighted rows in the review, then download the cleaned file.",
    ],
    example: {
      input: {
        columns: ["Email", "Plan", "Updated"],
        rows: [
          ["ann@example.com", "Free", "2026-01-05"],
          ["sam@example.com", "Pro", "2026-02-10"],
          ["ann@example.com", "Pro", "2026-03-01"],
        ],
      },
      steps: [makeStep({ type: "dedupe", keys: ["Email"], keep: "last" })],
      note: "ann@example.com appears twice; the later row (Pro, 2026-03-01) is kept and the older Free row is removed.",
    },
    faq: [
      { q: "How does it decide which row is the latest?", a: "By position: the last row in the file for each key is kept. It does not read a date column, so sort your file by date first if the newest rows are not at the bottom." },
      { q: "Can I keep the first row instead?", a: "Yes. The first row is the default; switch the step to keep the last row when later rows are more up to date." },
      { q: "Does it work on several columns?", a: "Yes. Pick more than one key column and rows count as duplicates only when all of them match." },
    ],
    guide: { href: "/guides/dedupe-strategies", label: "Guide: ways to deduplicate a spreadsheet" },
  },
  {
    slug: "remove-duplicate-skus-csv",
    title: "Remove duplicate SKUs or product IDs from a CSV or Excel file (free)",
    h1: "Remove duplicate SKUs from a product list",
    description:
      "Keep one row per SKU or product ID in a product export or inventory CSV or Excel file, and choose whether the first or last row wins. Free, no upload.",
    intro:
      "Product exports, inventory sheets and marketplace uploads often list the same SKU twice, which breaks imports. GridRinse matches on the SKU column only, ignoring capitals and stray spaces if you ask it to, and shows which rows go before you download.",
    stepName: "Remove duplicate rows",
    howTo: [
      "Choose your CSV or Excel file above.",
      "Open the step \"Remove duplicate rows\", pick your SKU or product ID column as the key and, if codes vary in capitals, turn on ignore case. Choose whether to keep the first or the last row for each SKU.",
      "Check the highlighted rows in the review, then download.",
    ],
    example: {
      input: {
        columns: ["SKU", "Product", "Price"],
        rows: [
          ["A-100", "Desk lamp", "24.00"],
          ["B-200", "Notebook", "6.50"],
          ["a-100", "Desk lamp", "26.00"],
        ],
      },
      steps: [makeStep({ type: "dedupe", keys: ["SKU"], ignoreCase: true, keep: "last" })],
      note: "A-100 and a-100 count as one SKU; the later row (price 26.00) is kept.",
    },
    faq: [
      { q: "Which row is kept for each SKU?", a: "Your choice: the first row (default) or the last one, for example when later rows hold the newer price." },
      { q: "Are A-100 and a-100 the same SKU?", a: "They are when \"ignore case\" is on. Otherwise they count as different." },
      { q: "Does it change the other columns?", a: "No. It only removes whole rows whose SKU repeats; prices and names in the kept rows stay as they were." },
    ],
    guide: { href: "/guides/dedupe-strategies", label: "Guide: ways to deduplicate a spreadsheet" },
  },
  {
    slug: "remove-duplicate-order-ids-csv",
    title: "Remove duplicate order IDs from an orders CSV or Excel file (free)",
    h1: "Remove duplicate order IDs from an orders export",
    description:
      "Keep one row per order ID in an orders CSV or Excel export, for example after merging two date ranges that overlap. Free, in your browser, no upload.",
    intro:
      "Overlapping date ranges or a file merged twice can leave the same order in your export two times, which double-counts sales. GridRinse matches on the order ID column only and shows which rows go before you download. If your export has one row per line item, an order ID legitimately repeats, so check the review before you accept.",
    stepName: "Remove duplicate rows",
    howTo: [
      "Choose your orders file above (or try the sample).",
      "Open the step \"Remove duplicate rows\" and pick the order ID column as the key. Choose whether to keep the first or the last row for each order.",
      "Check the highlighted rows in the review, then download.",
    ],
    example: {
      input: {
        columns: ["Order ID", "Customer", "Total"],
        rows: [
          ["1001", "Ann Lee", "40.00"],
          ["1002", "Sam Park", "15.50"],
          ["1001", "Ann Lee", "40.00"],
        ],
      },
      steps: [makeStep({ type: "dedupe", keys: ["Order ID"] })],
      note: "Order 1001 appears twice; the repeat is removed so the order is counted once.",
    },
    faq: [
      { q: "My export has one row per product in an order. Will this remove real data?", a: "It can: with one row per line item, the order ID repeats on purpose. Pick the order ID and the product column together as the key, or check the review before you download." },
      { q: "Which row is kept for each order?", a: "Your choice: the first row (default) or the last one." },
      { q: "Can it match whole rows instead?", a: "Yes. Leave the key columns empty to compare whole rows. See the page on removing duplicate rows (/tools/remove-duplicates-csv)." },
    ],
    guide: { href: "/guides/dedupe-strategies", label: "Guide: ways to deduplicate a spreadsheet" },
  },
  {
    slug: "excel-serial-numbers-to-dates-csv",
    title: "Convert Excel serial numbers like 45296 to dates in a CSV (free)",
    h1: "Turn Excel date numbers like 45296 into real dates",
    description:
      "A date column that shows 45296 instead of 2024-01-05? Convert Excel serial date numbers to readable dates across a CSV or Excel column. Free, in your browser.",
    intro:
      "When a date column is exported as plain numbers (45296 instead of 5 January 2024), those are Excel serial day numbers. GridRinse can read them as dates and rewrite the column in the format you choose. You tick the column yourself, so ordinary numbers elsewhere in the file are never touched.",
    stepName: "Standardize dates",
    howTo: [
      "Choose your CSV or Excel file above (or try the sample).",
      "Open the step \"Standardize dates\", tick only the date column, and tick \"Treat plain numbers as Excel date serials\". Pick an output format if YYYY-MM-DD is not what you need.",
      "Check the review of changed cells, then download the cleaned file.",
    ],
    example: {
      input: { columns: ["Order", "Shipped"], rows: [["1001", "45296"], ["1002", "45337"], ["1003", "45473"]] },
      steps: [makeStep({ type: "formatDates", columns: ["Shipped"], excelSerials: true })],
      note: "The Shipped numbers are Excel serial days: 45296 is 2024-01-05, 45337 is 2024-02-15 and 45473 is 2024-06-30.",
    },
    faq: [
      { q: "Why does the date show as a number like 45296?", a: "Excel stores a date as the number of days since 1900 and only displays it as a date through the cell format. When the format is lost in an export, you see the raw number." },
      { q: "Why do I have to tick the column?", a: "A plain number could be an amount or an ID. Serial conversion only runs on the columns you pick, so other numbers stay as they are." },
      { q: "Does a fraction like 45296.5 keep the time?", a: "Yes. The fractional part becomes the time of day (45296.5 is 12:00:00) and is kept when the keep-time option is on." },
    ],
    guide: { href: "/guides/fix-excel-dates", label: "Guide: fix dates Excel got wrong" },
  },
  {
    slug: "convert-dates-to-dd-mm-yyyy-dot-csv",
    title: "Convert dates in a CSV to DD.MM.YYYY, the German format (free)",
    h1: "Convert dates to DD.MM.YYYY (31.01.2024)",
    description:
      "Rewrite every date in a CSV or Excel column as DD.MM.YYYY, like 05.01.2024, the dotted format used in Germany and much of Europe. Free, in your browser.",
    intro:
      "German, Austrian, Swiss and many other European systems expect dates written with dots: 05.01.2024. If your export has ISO dates (2024-01-05) or English ones (Jan 5, 2024), GridRinse rewrites the whole column in the dotted day-first format, and still asks you instead of guessing when a column like 03/04/2024 could be read two ways.",
    stepName: "Standardize dates",
    howTo: [
      "Choose your CSV or Excel file above (or try the sample).",
      "Open the step \"Standardize dates\" and set Output format to 31.01.2024 (DD.MM.YYYY).",
      "If a yellow banner asks \"Day first or month first?\", pick the order your source uses, then check the review and download.",
    ],
    example: {
      input: { columns: ["Order", "Shipped"], rows: [["1001", "2024-01-05"], ["1002", "Feb 15, 2024"], ["1003", "2024-06-30"]] },
      steps: [makeStep({ type: "formatDates", outputFormat: "DD.MM.YYYY" })],
      note: "Every date comes out as DD.MM.YYYY: 05.01.2024, 15.02.2024 and 30.06.2024.",
    },
    faq: [
      { q: "Can I use another separator, like DD-MM-YYYY?", a: "Yes. The output format accepts Y, M and D with - / . , : or spaces, so DD-MM-YYYY or D.M.YYYY work too." },
      { q: "What about 03/04/2024 in the source?", a: "If nothing in the column settles whether it is day-first or month-first, GridRinse flags the column and asks. It never guesses." },
      { q: "Will Excel keep the dots?", a: "The cleaned file holds the text 05.01.2024. Whether Excel shows it as a text or converts it to a date depends on your regional settings when you open the file." },
    ],
    guide: { href: "/guides/fix-excel-dates", label: "Guide: fix dates Excel got wrong" },
  },
  {
    slug: "convert-dates-to-mm-dd-yyyy-csv",
    title: "Convert dates in a CSV to MM/DD/YYYY, the US format (free)",
    h1: "Convert dates to MM/DD/YYYY (01/31/2024)",
    description:
      "Rewrite every date in a CSV or Excel column as MM/DD/YYYY, like 01/05/2024, the month-first format US systems expect. Free, in your browser, no upload.",
    intro:
      "US tools, banks and import screens usually want month-first dates: 01/05/2024. If your export has ISO dates (2024-01-05) or English ones (Feb 15, 2024), GridRinse rewrites the whole column as MM/DD/YYYY, and still asks you instead of guessing when a column like 03/04/2024 could be read two ways.",
    stepName: "Standardize dates",
    howTo: [
      "Choose your CSV or Excel file above (or try the sample).",
      "Open the step \"Standardize dates\" and type MM/DD/YYYY as the output format.",
      "If a yellow banner asks \"Day first or month first?\", pick the order your source uses, then check the review and download.",
    ],
    example: {
      input: { columns: ["Order", "Shipped"], rows: [["1001", "2024-01-05"], ["1002", "Feb 15, 2024"], ["1003", "2024-06-30"]] },
      steps: [makeStep({ type: "formatDates", outputFormat: "MM/DD/YYYY" })],
      note: "Every date comes out as MM/DD/YYYY: 01/05/2024, 02/15/2024 and 06/30/2024.",
    },
    faq: [
      { q: "Can I get M/D/YYYY without leading zeros?", a: "Yes. The output format accepts Y, M and D with - / . , : or spaces, so M/D/YYYY works too." },
      { q: "What about 03/04/2024 in the source?", a: "If nothing in the column settles whether it is day-first or month-first, GridRinse flags the column and asks. It never guesses." },
      { q: "I need the opposite, day first.", a: "See the page on converting MM/DD/YYYY dates to DD/MM/YYYY." },
    ],
    guide: { href: "/guides/fix-excel-dates", label: "Guide: fix dates Excel got wrong" },
  },
  {
    slug: "convert-european-numbers-csv",
    title: "Convert European numbers (1.234,50) to 1234.50 in a CSV (free)",
    h1: "Convert decimal-comma numbers (1.234,50) to 1234.50",
    description:
      "Turn numbers written with a decimal comma, like 1.234,50 or 2 450,75 €, into plain 1234.50 so Excel and import tools can add them up. Free, no upload.",
    intro:
      "Exports from European banks, shops and accounting tools write 1.234,50 with a comma for the decimals. A US-style spreadsheet or importer reads that as text, or worse as a different number. GridRinse reads the columns you choose with a decimal comma and rewrites them as plain numbers with a decimal point.",
    stepName: "Clean numbers",
    howTo: [
      "Choose your CSV or Excel file above (or try the sample).",
      "Open \"Clean numbers\", pick the amount columns and turn on the decimal comma option.",
      "Check the review, then download the cleaned file.",
    ],
    example: {
      input: { columns: ["Invoice", "Amount"], rows: [["A-1", "1.234,50"], ["A-2", "2 450,75 €"], ["A-3", "(45,00)"]] },
      steps: [makeStep({ type: "formatNumbers", columns: ["Amount"], decimalComma: true, decimals: 2 })],
      note: "1.234,50 becomes 1234.50, 2 450,75 € becomes 2450.75 and (45,00) becomes -45.00.",
    },
    faq: [
      { q: "Why is the decimal comma an option and not automatic?", a: "A value like 1,234 is 1.234 in one convention and 1234 in another. You tell GridRinse which one your file uses, so nothing is guessed silently." },
      { q: "Does it remove the euro sign?", a: "Yes. Currency symbols and codes such as € or EUR are removed from the cleaned columns, along with the thousands separators." },
      { q: "Can I keep thousands separators in the output?", a: "The step has a thousands-separator option that adds commas to the cleaned numbers; leave it off for plain numbers." },
    ],
    guide: { href: "/guides/currency-and-number-formats", label: "Guide: currency and number formats" },
  },
  {
    slug: "remove-time-from-dates-csv",
    title: "Remove the time from dates in a CSV or Excel file (free)",
    h1: "Remove the time from a date column (2024-01-05 14:30 to 2024-01-05)",
    description:
      "Strip the time of day from date-time values like 2024-01-05 14:30:00 so the column holds only the date. Works on CSV and Excel files. Free, in your browser.",
    intro:
      "Exports often write a date together with a time (2024-01-05 14:30:00), which breaks grouping by day and makes the same day look like different values. GridRinse rewrites the date column you choose without the time part, in the output format you pick, and leaves every other column alone.",
    stepName: "Standardize dates",
    howTo: [
      "Choose your CSV or Excel file above (or try the sample).",
      "Open the step \"Standardize dates\", tick only the date-time column, and turn off \"Keep times after the date\".",
      "Check the review of changed cells, then download the cleaned file.",
    ],
    example: {
      input: { columns: ["Order", "Placed"], rows: [["1001", "2024-01-05 14:30:00"], ["1002", "2024-02-15T09:05:00"], ["1003", "2024-06-30 23:59"]] },
      steps: [makeStep({ type: "formatDates", columns: ["Placed"], keepTime: false })],
      note: "Each Placed value keeps only its date: 2024-01-05, 2024-02-15 and 2024-06-30.",
    },
    faq: [
      { q: "Does it change the time zone or round the day?", a: "No. The time part is simply dropped, so 2024-06-30 23:59 stays 2024-06-30. No time-zone conversion happens." },
      { q: "Can I keep the time for some columns?", a: "Yes. Only the columns you tick are rewritten, so another date-time column can keep its time." },
      { q: "Can I also change the date format?", a: "Yes, set the output format in the same step, for example DD.MM.YYYY. See the page on converting dates to one format (/tools/fix-dates-csv)." },
    ],
    guide: { href: "/guides/remove-time-from-date-column-csv", label: "Guide: keep only the date from a date-time column" },
  },
  {
    slug: "round-numbers-csv",
    title: "Round numbers to 2 decimal places in a CSV or Excel file (free)",
    h1: "Round the numbers in a CSV to 2 decimal places",
    description:
      "Round prices and amounts like 19.999 or $1,234.5678 to a fixed number of decimals (2 for money) in a CSV or Excel file. Free, runs in your browser, no upload.",
    intro:
      "Exports often carry too many decimals (19.999, 1234.5678) or mixed ones (4.5, 7). GridRinse rewrites the columns you choose with the same number of decimal places, removing currency symbols and thousands separators on the way, so the column reads the same everywhere and imports cleanly.",
    stepName: "Clean numbers",
    howTo: [
      "Choose your CSV or Excel file above (or try the sample).",
      "Open \"Clean numbers\", pick the columns to round and set the number of decimals (2 for money).",
      "Check the review, then download the cleaned file.",
    ],
    example: {
      input: { columns: ["Item", "Price"], rows: [["A", "19.999"], ["B", "4.5"], ["C", "$1,234.5678"], ["D", "7"]] },
      steps: [makeStep({ type: "formatNumbers", columns: ["Price"], decimals: 2 })],
      note: "19.999 becomes 20.00, 4.5 becomes 4.50, $1,234.5678 becomes 1234.57 and 7 becomes 7.00.",
    },
    faq: [
      { q: "Does it change the values or only how they look?", a: "The cleaned file contains the rounded values as text-free plain numbers, so the extra decimals are gone from the file you download. Your original file is not modified." },
      { q: "Can I use a different number of decimals?", a: "Yes. The step lets you set the number of decimal places, from 0 up to 10." },
      { q: "My numbers use a decimal comma.", a: "Turn on the decimal comma option in the same step, or see the page on converting European numbers (/tools/convert-european-numbers-csv)." },
    ],
    guide: { href: "/guides/round-long-decimals-csv-export", label: "Guide: round long decimals before importing" },
  },
  {
    slug: "convert-percentages-to-numbers-csv",
    title: "Convert percentages (12.5%) to numbers or decimals in a CSV (free)",
    h1: "Convert percentages like 12.5% to 12.5 or 0.125",
    description:
      "Turn text percentages such as 12.5% or 50% into plain numbers (12.5) or fractions (0.125) so they sort, sum and import correctly. Free, in your browser.",
    intro:
      "Exports often write percentages as text with a % sign (12.5%, 50%), which importers reject and formulas can't add up. GridRinse rewrites the columns you choose either as plain numbers (12.5) or as fractions (0.125), whichever your import expects, and leaves the other columns alone.",
    stepName: "Clean numbers",
    howTo: [
      "Choose your CSV or Excel file above (or try the sample).",
      "Open \"Clean numbers\", pick the percentage columns and set \"Percentages\" to \"Drop the sign\" or \"As a fraction\".",
      "Check the review, then download the cleaned file.",
    ],
    example: {
      input: { columns: ["Campaign", "Open rate"], rows: [["Spring", "12.5%"], ["Summer", "50%"], ["Autumn", "3%"]] },
      steps: [makeStep({ type: "formatNumbers", columns: ["Open rate"], percent: "fraction" })],
      note: "12.5% becomes 0.125, 50% becomes 0.5 and 3% becomes 0.03. Choose \"Drop the sign\" instead to get 12.5, 50 and 3.",
    },
    faq: [
      { q: "Should I pick a plain number or a fraction?", a: "It depends on where the file goes. 12.5 means 12.5 percent to a person; 0.125 is what a spreadsheet expects in a cell formatted as a percentage. Check your import's example row, then pick the matching option." },
      { q: "Does it also remove $ signs and thousands separators?", a: "Yes, the same step cleans currency symbols and separators in the columns you tick. See the page on removing $ signs and commas (/tools/clean-numbers-csv)." },
      { q: "Can I fix the number of decimals at the same time?", a: "Yes. Set the decimals in the same step. See the page on rounding numbers (/tools/round-numbers-csv)." },
    ],
    guide: { href: "/guides/percentages-import-as-text-or-wrong-value", label: "Guide: percentages that import as text or the wrong value" },
  },
  {
    slug: "csv-headers-to-snake-case",
    title: "Convert CSV column names to snake_case for a database import (free)",
    h1: "Convert CSV column names to snake_case",
    description:
      "Turn headers like Order ID and Ship-To City into order_id and ship_to_city before a database or API import. Free, in your browser, your file is never uploaded.",
    intro:
      "Database and API imports usually want lower-case column names with underscores and no spaces or symbols. GridRinse rewrites every header in snake_case, names blank headers and adds a _2 suffix to clashes, and shows the new header row before you download.",
    stepName: "Tidy column headers",
    howTo: [
      "Choose your file above (or try the sample).",
      "Open the step \"Tidy column headers\" and pick the style snake_case.",
      "Check the new header row in the review, then download.",
    ],
    example: {
      input: { columns: ["Order ID", "Customer E-mail", "Ship-To City", "Total ($)", " Order Date "], rows: [["1001", "ann@example.com", "Austin", "40.00", "2024-01-17"], ["1002", "sam@example.com", "Denver", "15.50", "2024-02-03"]] },
      steps: [makeStep({ type: "normalizeHeaders", style: "snake" })],
      note: "The headers become order_id, customer_e_mail, ship_to_city, total and order_date. Symbols such as - and ($) are dropped; the rows below are not changed.",
    },
    faq: [
      { q: "What happens to symbols and accents in a header?", a: "Anything that is not a letter or a digit becomes a word break, so Ship-To City turns into ship_to_city and a trailing ($) is dropped. Letters with accents are kept." },
      { q: "What if two headers end up with the same name?", a: "The second one gets a _2 suffix, and blank headers get a name like column_4, so every column name is unique." },
      { q: "Do I want lower case with spaces, or Title Case instead?", a: "The same step also offers Title Case and lower case. See the page on cleaning headers (/tools/clean-csv-headers)." },
      { q: "Can I choose my own names?", a: "Yes. Add \"Rename columns\" to type the exact names an import template expects. See the page on renaming columns (/tools/rename-columns-csv)." },
    ],
  },
  {
    slug: "convert-parentheses-negative-numbers-csv",
    title: "Convert (45.00) and 120.00- to negative numbers in a CSV (free)",
    h1: "Turn (45.00) and 120.00- into -45.00 and -120.00",
    description:
      "Free, no account: turn accounting negatives such as (45.00), 120.00- or -$5 into real negative numbers in a CSV or Excel file. Runs in your browser, no upload.",
    intro:
      "Free, no account. Accounting and bank exports often write negatives as (45.00) or with the minus sign at the end (120.00-). Spreadsheets and importers read those as text or as positive numbers, so totals come out wrong. GridRinse rewrites the columns you choose with a normal leading minus and strips currency symbols on the way.",
    stepName: "Clean numbers",
    howTo: [
      "Choose your CSV or Excel file above (or try the sample).",
      "Open \"Clean numbers\" and pick the amount columns.",
      "Check the review: negatives now start with a minus sign. Then download.",
    ],
    example: {
      input: { columns: ["Account", "Balance"], rows: [["Cash", "$1,200.00"], ["Refund", "(45.00)"], ["Overdraft", "120.00-"], ["Fee", "USD 7"]] },
      steps: [makeStep({ type: "formatNumbers", columns: ["Balance"], decimals: 2 })],
      note: "(45.00) becomes -45.00, 120.00- becomes -120.00, $1,200.00 becomes 1200.00 and USD 7 becomes 7.00.",
    },
    faq: [
      { q: "Does it only look at parentheses?", a: "No. It also reads a trailing minus (120.00-), a leading minus, and a minus written as the typographic character, and removes common currency symbols and three-letter codes such as USD or EUR." },
      { q: "What happens to values it cannot read?", a: "They are left unchanged and the review warns how many there were, with up to three examples, so nothing is silently altered." },
      { q: "My numbers use a decimal comma.", a: "Turn on the decimal comma option in the same step, or see the page on converting European numbers (/tools/convert-european-numbers-csv)." },
      { q: "Can I also remove $ signs and thousands separators?", a: "The same step does that. See the page on removing $ signs and commas (/tools/clean-numbers-csv)." },
    ],
  },
  {
    slug: "convert-two-digit-year-dates-csv",
    title: "Convert two-digit year dates (05/01/24) to four digits in a CSV",
    h1: "Turn two-digit year dates like 15/03/24 into full dates",
    description:
      "Free, no account: rewrite dates with a two-digit year, like 15/03/24 or 03/15/99, as full four-digit-year dates across a CSV or Excel column in your browser.",
    intro:
      "Free, no account. Dates written with a two-digit year (15/03/24) are easy to misread: is it 2024 or 1924, and is 03/04/24 March or April? GridRinse reads years 00 to 49 as 20xx and 50 to 99 as 19xx, rewrites the column in the format you choose, and asks instead of guessing when day and month could be swapped. Your file stays in your browser.",
    stepName: "Standardize dates",
    howTo: [
      "Choose your CSV or Excel file above (or try the sample).",
      "\"Standardize dates\" is on by default. If a yellow banner asks \"Day first or month first?\", pick the order your source uses.",
      "Check the review of changed cells, then download the cleaned file.",
    ],
    example: {
      input: { columns: ["Order", "Date"], rows: [["1001", "15/03/24"], ["1002", "31/12/99"], ["1003", "02/07/05"]] },
      steps: [makeStep({ type: "formatDates", order: "DMY" })],
      note: "Years 00 to 49 become 20xx and 50 to 99 become 19xx: 15/03/24 is 2024-03-15, 31/12/99 is 1999-12-31 and 02/07/05 is 2005-07-02.",
    },
    faq: [
      { q: "How does it decide between 2024 and 1924?", a: "Two-digit years from 00 to 49 are read as 2000 to 2049, and 50 to 99 as 1950 to 1999. Check the review of changed cells if your file holds dates outside that range." },
      { q: "What about 03/04/24?", a: "If no value in the column settles day against month (a day above 12), GridRinse flags the column and asks whether it is day-first or month-first. It never guesses." },
      { q: "Can I keep a different output format?", a: "Yes, open the step and type the format you need using Y, M and D, for example DD/MM/YYYY. See the page on converting dates to one format (/tools/fix-dates-csv)." },
    ],
    guide: { href: "/guides/fix-excel-dates", label: "Guide: fix dates Excel got wrong" },
  },
  {
    slug: "remove-line-breaks-csv",
    title: "Remove line breaks from cells in a CSV or Excel file (free)",
    h1: "Remove line breaks inside CSV and Excel cells",
    description:
      "Free, no account: replace the line breaks inside cells with a space so each record sits on one row. Works on CSV and Excel files in your browser, no upload.",
    intro:
      "Free, no account. Addresses, notes and descriptions often contain line breaks inside a cell, and many importers then read one record as two or three broken rows. GridRinse's Find & replace step with a regular expression turns every line break into a space (or nothing), and shows each changed cell before you download.",
    stepName: "Find & replace",
    howTo: [
      "Choose your CSV or Excel file above.",
      "Add the step \"Find & replace\", switch on regex, type \\r?\\n+ in Find and a single space in Replace. Leave the columns empty to apply it to every column, or pick the note and address columns.",
      "Check the highlighted cells in the review, then download.",
    ],
    example: {
      input: { columns: ["Customer", "Address"], rows: [["Maria Lopez", "12 Main St\nApt 4\nAustin"], ["Ethan Clark", "9 Oak Ave\r\nDenver"], ["Ava Chen", "5 Pine Rd"]] },
      steps: [makeStep({ type: "findReplace", find: "[\\r\\n]+", replace: " ", regex: true })],
      note: "Each address now sits on one line: the line breaks became single spaces. Cells without a line break are untouched.",
    },
    faq: [
      { q: "Why do line breaks break an import?", a: "A line break inside a cell is valid when the cell is in quotes, but some importers and older tools split it into a new row. Replacing it with a space keeps one record per row." },
      { q: "Can I replace them with a comma instead of a space?", a: "Yes. Type a comma and a space in the Replace box instead of one space." },
      { q: "Does it also clean extra spaces?", a: "Add \"Trim whitespace\" afterwards to remove doubled and invisible spaces (/tools/trim-spaces-csv)." },
      { q: "What about placeholder text like N/A or NULL?", a: "Free, no account: turn those cells into blanks with the page on replacing N/A and NULL (/tools/replace-na-null-with-blank-csv)." },
      { q: "Can I do other replacements in the same file?", a: "Yes, add more Find & replace steps. See the page on find and replace (/tools/find-replace-csv)." },
    ],
  },
  {
    slug: "replace-na-null-with-blank-csv",
    title: "Replace N/A, #N/A and NULL with blank cells in a CSV (free)",
    h1: "Replace N/A, #N/A, NULL and NaN with blank cells",
    description:
      "Free, no account: turn placeholder text such as N/A, #N/A, NULL and NaN into truly empty cells in a CSV or Excel file. Runs in your browser, no upload.",
    intro:
      "Free, no account. Database exports and formulas leave placeholder text like N/A, #N/A, NULL or NaN in cells that should be empty, and importers then read that text as real data. GridRinse's Find & replace step with a regular expression and \"whole cell only\" turns exactly those cells into blanks, and shows every changed cell before you download.",
    stepName: "Find & replace",
    howTo: [
      "Choose your CSV or Excel file above.",
      "Add the step \"Find & replace\", switch on regex and whole cell, type #?N/A|NULL|NaN in Find and leave Replace empty. Leave the columns empty for every column, or pick some.",
      "Check the highlighted cells in the review, then download.",
    ],
    example: {
      input: { columns: ["Customer", "Phone", "Region"], rows: [["Maria Lopez", "N/A", "West"], ["Ethan Clark", "555-0142", "NULL"], ["Ava Chen", "#N/A", "North"], ["Noah Park", "NaN", "N/A Coast"]] },
      steps: [makeStep({ type: "findReplace", find: "#?N/A|NULL|NaN", replace: "", regex: true, wholeCell: true })],
      note: "Cells that are exactly N/A, #N/A, NULL or NaN (any capitalization) become blank. A real value such as \"N/A Coast\" is left alone because only whole cells match.",
    },
    faq: [
      { q: "Why only whole cells?", a: "With \"whole cell only\" on, a cell is changed only when the entire cell is the placeholder, so a value that merely contains N/A, like \"N/A Coast\", is kept." },
      { q: "Can I use another placeholder, like a dash or TBD?", a: "Yes. Add it to the pattern with a bar, for example #?N/A|NULL|NaN|TBD. For a single placeholder just type it and switch on whole cell. See the page on find and replace (/tools/find-replace-csv)." },
      { q: "Can I fill the blanks with 0 instead?", a: "Yes, type 0 in Replace instead of leaving it empty." },
      { q: "Does it also remove empty rows?", a: "Add \"Remove blank rows\" afterwards to drop rows where every cell is now empty (/tools/remove-blank-rows-csv)." },
    ],
  },
  {
    slug: "remove-currency-symbols-csv",
    title: "Remove currency symbols ($, €, £) from a CSV or Excel column (free)",
    h1: "Remove $, € and £ signs from a column of prices",
    description:
      "Free, no account: strip $, €, £ and codes like USD from a price column in a CSV or Excel file so the cells become plain numbers. Runs in your browser, no upload.",
    intro:
      "Free, no account. A price column with $, € or £ in front of every value is text to most importers and to SUM, so totals show 0 or an error. GridRinse's Clean numbers step removes the currency symbols and thousands separators in the columns you pick, and shows every changed cell before you download.",
    stepName: "Clean numbers",
    howTo: [
      "Choose your CSV or Excel file above (or try the sample).",
      "Add the step \"Clean numbers\" and pick the price or amount columns.",
      "Check the highlighted cells in the review, then download.",
    ],
    example: {
      input: { columns: ["Item", "Price"], rows: [["Desk lamp", "$1,299.00"], ["Cable", "€8.50"], ["Chair", "£240"], ["Stand", "USD 40.00"]] },
      steps: [makeStep({ type: "formatNumbers", columns: ["Price"] })],
      note: "The symbols and the thousands comma are gone, so Price holds plain numbers. Item is not touched.",
    },
    faq: [
      { q: "Which symbols are removed?", a: "Common currency symbols and three-letter codes such as USD or EUR are removed from the columns you pick, along with thousands separators." },
      { q: "Are my values converted to another currency?", a: "No. Only the symbol is removed; the number stays exactly as it was. GridRinse does not convert currencies." },
      { q: "What about European numbers like 1.234,50?", a: "Turn on the decimal comma option in the step. See the page on converting European numbers (/tools/convert-european-numbers-csv)." },
      { q: "Can I also fix negatives like (45.00)?", a: "Yes, the same step turns them into -45.00. See the page on removing $ signs and commas (/tools/clean-numbers-csv) and the one on negative numbers (/tools/convert-parentheses-negative-numbers-csv)." },
    ],
    guide: { href: "/guides/currency-and-number-formats", label: "Guide: currency and number formats" },
  },
  {
    slug: "remove-leading-zeros-csv",
    title: "Remove leading zeros from numbers in a CSV or Excel file (free)",
    h1: "Remove leading zeros from CSV and Excel cells",
    description:
      "Free, no account: strip leading zeros such as 000123 down to 123 in the columns you choose. Works on CSV and Excel files in your browser, with no upload.",
    intro:
      "Free, no account. IDs, account numbers and order numbers often arrive padded with zeros (000123), and the system you import into wants 123. GridRinse's Find & replace step with a regular expression removes the leading zeros, keeps a lone 0 and values like 0.5 intact, and shows each changed cell before you download.",
    stepName: "Find & replace",
    howTo: [
      "Choose your CSV or Excel file above.",
      "Add the step \"Find & replace\", switch on regex, type ^0+(?=\\d) in Find and leave Replace empty. Pick only the ID or number columns so other text is not touched.",
      "Check the highlighted cells in the review, then download.",
    ],
    example: {
      input: { columns: ["Order", "Qty"], rows: [["000123", "007"], ["000045", "10"], ["000900", "0"]] },
      steps: [makeStep({ type: "findReplace", find: "^0+(?=\\d)", replace: "", regex: true, columns: ["Order", "Qty"] })],
      note: "000123 becomes 123, 007 becomes 7, and a single 0 stays 0. Values without leading zeros are untouched.",
    },
    faq: [
      { q: "Does it turn a lone 0 into an empty cell?", a: "No. The pattern only removes zeros that are followed by another digit, so 0 stays 0 and 0.5 stays 0.5." },
      { q: "Can I add leading zeros instead?", a: "No, this page only removes them. GridRinse has no step that pads values with zeros." },
      { q: "Will opening the cleaned CSV in Excel bring the zeros back?", a: "No. Excel drops leading zeros itself when it reads a number, so the cleaned values show as plain numbers." },
      { q: "Should I remove zeros from every column?", a: "Usually not. Pick only the ID or number columns, because the pattern also changes text that starts with zeros, such as 007 in a name." },
      { q: "Do I need to clean $ signs or commas too?", a: "Then see the page on cleaning numbers (/tools/clean-numbers-csv)." },
    ],
  },
  {
    slug: "prepare-csv-for-import-template",
    title: "Match a CSV to an import template: rename, drop and reorder columns",
    h1: "Make a CSV match an import template: rename, drop and reorder columns",
    description:
      "Free, no account: rename columns, drop the ones the template does not use and put the rest in its order, in a CSV or Excel file. Runs in your browser, no upload.",
    intro:
      "Free, no account. An import template wants exact column names in an exact order, and your export has extra columns it does not want. GridRinse renames, drops and reorders columns in one run and shows the new header row before you download.",
    stepName: "Rename columns",
    howTo: [
      "Choose your file above (or try the sample).",
      "Add \"Rename columns\" and type the template's name next to each column, then add \"Drop columns\" for the ones it does not use, then \"Reorder columns\" with the template's order.",
      "Check the new header row in the review, then download.",
    ],
    example: {
      input: { columns: ["Internal ID", "Full Name", "E-mail", "Notes"], rows: [["17", "Ann Lee", "ann@example.com", "vip"], ["18", "Sam Park", "sam@example.com", ""]] },
      steps: [
        makeStep({ type: "renameColumns", map: { "Full Name": "Name", "E-mail": "Email" } }),
        makeStep({ type: "dropColumns", columns: ["Internal ID", "Notes"] }),
        makeStep({ type: "reorderColumns", order: ["Email", "Name"] }),
      ],
      note: "Two columns are renamed, Internal ID and Notes are dropped, and Email now comes before Name. The cells themselves are unchanged.",
    },
    faq: [
      { q: "Does the order of the steps matter?", a: "Yes. Rename first, then drop and reorder using the new names, as in the example." },
      { q: "Is the data in the kept columns changed?", a: "No. Only header names, which columns remain and their order change." },
      { q: "Can I do only one of the three?", a: "Yes. See the page on renaming columns (/tools/rename-columns-csv), on dropping columns (/tools/remove-columns-csv) and on reordering (/tools/reorder-columns-csv)." },
    ],
  },
];

export function getTool(slug: string): ToolPage | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

/** The example's before/after tables, computed by the real engine. */
export function toolExample(t: ToolPage): { before: Table; after: Table } {
  const res = runPipeline(t.example.input, t.example.steps);
  return { before: t.example.input, after: res.table };
}

/** Two small made-up monthly files (different column order) merged by the real engine, with a source column. */
export function mergeToolExample(): { files: Array<{ name: string; table: Table }>; after: Table } {
  const files = [
    { name: "january.csv", table: { columns: ["Month", "Customer", "Amount"], rows: [["Jan", "Maria Lopez", "1234.50"], ["Jan", "Ethan Clark", "45.00"]] } },
    { name: "february.csv", table: { columns: ["Customer", "Amount", "Month"], rows: [["Ava Chen", "310.00", "Feb"]] } },
  ];
  const { table } = mergeTables(files, { looseMatch: true, sourceColumn: "source_file" });
  return { files, after: table };
}
