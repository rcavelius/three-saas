import Link from "next/link";
import { isValidElement, type ReactNode } from "react";

export type GuideCategory = "cleaning" | "dates-numbers" | "privacy";

export const GUIDE_CATEGORIES: { id: GuideCategory; label: string }[] = [
  { id: "cleaning", label: "Cleaning guides" },
  { id: "dates-numbers", label: "Dates & numbers" },
  { id: "privacy", label: "Privacy & help" },
];

export interface Guide {
  slug: string;
  category: GuideCategory;
  title: string;
  summary: string;
  body: ReactNode;
}

export const GUIDES: Guide[] = [
  {
    slug: "round-long-decimals-csv-export",
    category: "dates-numbers",
    title: "Export has 19.999 or 1234.5678? Round long decimals to 2 places before importing",
    summary: "Why exports carry too many or mixed decimals, how to set one fixed number of decimal places for money columns, and what to check before you import the file.",
    body: (
      <>
        <p>
          <strong>Try it on your file, free, no account:</strong> <Link href="/tools/round-numbers-csv">round the numbers in a CSV to 2 decimal places</Link> or{" "}
          <Link href="/tools/clean-numbers-csv">clean currency and number formats in a CSV</Link>. Both run in your browser and show every change before you download.
        </p>
        <p>
          Prices and amounts in exports often come with too many decimals (<code>19.999</code>, <code>1234.5678</code>) or with mixed ones (<code>4.5</code>, <code>7</code>). An
          accounting or shop import can reject those, and a column that reads <code>4.5</code> in one row and <code>4.50</code> in the next is hard to compare by eye.
        </p>
        <h2>1. Pick the columns, not the whole file</h2>
        <p>
          Round only money columns. An ID, a phone number or a quantity should not be touched. In the <em>Clean numbers</em> step you choose the columns it applies to.
        </p>
        <h2>2. Set the number of decimals</h2>
        <p>
          The step writes every value with the same number of decimal places, from 0 to 10. Use 2 for money. <code>19.999</code> becomes <code>20.00</code>, <code>4.5</code>{" "}
          becomes <code>4.50</code> and <code>7</code> becomes <code>7.00</code>. Currency symbols and thousands separators are removed on the way, so{" "}
          <code>$1,234.5678</code> becomes <code>1234.57</code>.
        </p>
        <h2>3. Check before you download</h2>
        <p>
          Open the review and compare a few rows before and after. Rounding is final in the file you download, so keep your original export if you may need the extra digits
          later; GridRinse does not modify the original. If your numbers use a decimal comma, tick that option first (see{" "}
          <Link href="/guides/decimal-comma-numbers-excel-csv">decimal-comma exports</Link>).
        </p>
        <h2>4. Related</h2>
        <p>
          More on formats: <Link href="/guides/currency-and-number-formats">currency and number formats</Link>. If sums still return 0, see{" "}
          <Link href="/guides/bank-export-wont-sum-in-budget-spreadsheet">bank exports that will not sum</Link>.
        </p>
        <p>
          <Link href="/">Open the cleaner</Link>
        </p>
      </>
    ),
  },
  {
    slug: "decimal-comma-numbers-excel-csv",
    category: "dates-numbers",
    title: "1.234,50 shows as text or the wrong number in Excel? Fix decimal-comma exports",
    summary: "Why European exports with a decimal comma (1.234,50) break sums and imports, how the decimal-comma option converts them to 1234.50, and what to check first.",
    body: (
      <>
        <p>
          <strong>Try it on your file, free, no account:</strong> <Link href="/tools/convert-european-numbers-csv">convert decimal-comma numbers (1.234,50) to 1234.50</Link> or{" "}
          <Link href="/tools/clean-numbers-csv">clean currency and number formats in a CSV</Link>. Both run in your browser and show every change before you download.
        </p>
        <p>
          An export from a European bank, shop or accounting tool writes <code>1.234,50</code>: the dot separates thousands and the comma marks the decimals. A spreadsheet set
          to US settings reads that as text, so SUM returns 0, or it reads <code>1,234</code> as one thousand two hundred thirty-four when you meant 1.234.
        </p>
        <h2>1. Why it is not guessed</h2>
        <p>
          A value like <code>1,234</code> is 1.234 in one convention and 1234 in the other. GridRinse does not guess: you tick <em>Input uses a decimal comma</em> in the number
          step, and then every value in the chosen columns is read that way.
        </p>
        <h2>2. What the step does</h2>
        <p>
          It removes currency symbols and codes such as € or EUR, spaces used as thousands separators, and dots used as thousands separators, then writes a plain number with a
          decimal point. Accounting negatives like <code>(45,00)</code> become <code>-45.00</code>. Values it cannot read are left unchanged and counted in a warning.
        </p>
        <h2>3. Check before you download</h2>
        <p>
          Open the review and compare a few rows before and after, especially amounts under 1,000 such as <code>12,5</code>. Only run the option on columns that really use a
          decimal comma; a column that already uses a decimal point should be left out.
        </p>
        <h2>4. Related</h2>
        <p>
          Dates from the same exports often need fixing too: <Link href="/guides/fix-excel-dates">fixing Excel dates</Link>. More on formats:{" "}
          <Link href="/guides/currency-and-number-formats">currency and number formats</Link>. Ready-made layouts for the cleaned data are in the{" "}
          <Link href="/templates">spreadsheet templates</Link>.
        </p>
        <p>
          <Link href="/">Open the cleaner</Link>
        </p>
      </>
    ),
  },
  {
    slug: "percentages-import-as-text-or-wrong-value",
    category: "dates-numbers",
    title: "Percentages import as text, or 50% becomes 50 instead of 0.5? Fix the % column first",
    summary: "Why a column of 12.5% values breaks sums and imports, when to drop the sign (12.5) and when to use a fraction (0.125), and how to check the result before you download.",
    body: (
      <>
        <p>
          <strong>Try it on your file, free, no account:</strong> <Link href="/tools/convert-percentages-to-numbers-csv">convert percentages like 12.5% to numbers or decimals</Link> or{" "}
          <Link href="/tools/clean-numbers-csv">clean currency and number formats in a CSV</Link>. Both run in your browser and show every change before you download.
        </p>
        <p>
          A CSV export often writes a rate as text with a percent sign: <code>12.5%</code>, <code>50%</code>. An importer may reject the sign, and a formula cannot add up text.
          The opposite surprise also happens: you drop the sign, import <code>50</code> into a cell formatted as a percentage, and it shows 5000%.
        </p>
        <h2>1. Decide what the destination expects</h2>
        <p>
          <code>12.5</code> means 12.5 percent to a person. <code>0.125</code> is what a spreadsheet cell formatted as a percentage stores for the same value. Look at an example
          row in the import template or documentation for the place the file is going, and pick the matching style. If you only need the data to sort and sum, either works as
          long as the whole column uses the same one.
        </p>
        <h2>2. What the step does</h2>
        <p>
          In the <em>Clean numbers</em> step, the <em>Percentages</em> setting has three choices: keep the % sign, drop the sign, or write a fraction. With a fraction,{" "}
          <code>12.5%</code> becomes <code>0.125</code>, <code>50%</code> becomes <code>0.5</code> and <code>3%</code> becomes <code>0.03</code>. Dropping the sign gives{" "}
          <code>12.5</code>, <code>50</code> and <code>3</code>. You choose the columns, so other columns are left alone.
        </p>
        <h2>3. Check before you download</h2>
        <p>
          Open the review and compare a few rows before and after. Only apply the option to columns that really hold percentages. Values without a % sign are not treated as
          percentages, so check that a column does not mix <code>50%</code> with a bare <code>0.5</code> for the same kind of value. If the numbers use a decimal comma, see{" "}
          <Link href="/guides/decimal-comma-numbers-excel-csv">decimal-comma exports</Link>.
        </p>
        <h2>4. Related</h2>
        <p>
          Fix the number of decimals in the same step: <Link href="/guides/round-long-decimals-csv-export">rounding long decimals</Link>. More on formats:{" "}
          <Link href="/guides/currency-and-number-formats">currency and number formats</Link>.
        </p>
        <p>
          <Link href="/">Open the cleaner</Link>
        </p>
      </>
    ),
  },
  {
    slug: "bank-export-wont-sum-in-budget-spreadsheet",
    category: "dates-numbers",
    title: "Bank export won\u2019t add up in your budget spreadsheet? Fix amounts that are really text",
    summary: "Why pasted bank transactions show a total of 0 or sort in the wrong order, how to turn $1,234.50 and (45.00) into real numbers first, and where to paste them.",
    body: (
      <>
        <p>
          <strong>Try it on your file, free, no account:</strong> <Link href="/tools/clean-numbers-csv">clean currency and number formats in a CSV</Link> or, for bank negatives like <code>(45.00)</code> only,{" "}
          <Link href="/tools/convert-parentheses-negative-numbers-csv">convert parentheses negatives to real negatives</Link>, then paste the result into a
          ready-made layout from the <Link href="/templates">budget spreadsheet templates</Link>. The cleaner runs in your browser and shows every change before you download.
        </p>
        <p>
          You paste a month of bank or card transactions into a budget spreadsheet and the total says 0, or the biggest expense sorts below the smallest. The sheet is not
          broken: the amounts arrived as text.
        </p>
        <h2>1. How to spot it</h2>
        <p>
          Text amounts usually sit on the left of the cell, can show a small green warning triangle in Excel, and are skipped by SUM. Common causes are a currency symbol
          (<code>$45.00</code>), a thousands separator (<code>1,234.50</code>), a negative written as <code>(45.00)</code> or <code>45.00-</code>, or a space that came along
          with the export.
        </p>
        <h2>2. Clean the amounts before you paste</h2>
        <p>
          The number step removes currency symbols and codes, thousands separators and accounting negatives, and turns <code>(45.00)</code> into <code>-45.00</code>. Values
          it cannot read are left unchanged and counted in a warning, so nothing becomes a wrong number silently. If your bank uses a decimal comma, tick{" "}
          <em>Input uses a decimal comma</em>. More detail: <Link href="/guides/currency-and-number-formats">currency and number formats</Link>.
        </p>
        <h2>3. Dates the same way</h2>
        <p>
          Transaction dates often come as text too, and a budget that groups by month needs real dates. See{" "}
          <Link href="/tools/fix-dates-csv">fix dates in a CSV</Link> and <Link href="/guides/fix-excel-dates">fixing Excel dates</Link>.
        </p>
        <h2>4. Where to paste them</h2>
        <p>
          The <Link href="/templates/annual-budget-planner">2027 budget planner</Link> has a Transactions sheet with date, description, category and amount. It expects amounts
          entered as positive numbers, because the category decides whether money is coming in or going out; so check which sign your bank uses for spending before you paste.
          Templates are made with AI assistance and are a one-time purchase.
        </p>
        <p>
          <Link href="/">Open the cleaner</Link>
        </p>
      </>
    ),
  },
  {
    slug: "leading-zeros-disappear-csv",
    category: "cleaning",
    title: "Leading zeros disappearing from zip codes and IDs in a CSV? How to keep them",
    summary: "Why 02134 turns into 2134 when a CSV is opened in Excel, what to check before you save, and how to clean a file without changing ID-like values.",
    body: (
      <>
        <p>
          <strong>Try it on your file, free, no account:</strong> <Link href="/tools/trim-spaces-csv">remove extra spaces from CSV and Excel cells</Link> and{" "}
          <Link href="/tools/csv-to-excel">convert a CSV to Excel</Link>. Both run in your browser and show every change before you download. Need a ready layout for the
          cleaned data? See the <Link href="/templates">spreadsheet templates</Link>.
        </p>
        <p>
          A zip code like 02134, a phone number, or an order ID such as 000417 arrives in your export correctly, and then shows up as 2134 or 417 after you open and save it.
          The zeros were lost on the way, not in the export.
        </p>
        <h2>1. Where the zeros go</h2>
        <p>
          A CSV file is plain text, so the zeros are in the file. When Excel opens a CSV by double-clicking it, it guesses that a column of digits is a number, and numbers have
          no leading zeros. Save the file again and the shortened value is what gets written. Long numbers can suffer too, because Excel shows only 15 significant digits.
        </p>
        <h2>2. Check the file before you save it from Excel</h2>
        <p>
          Open the CSV in a plain text editor. If the zeros are there, the export is fine and the damage would come from opening and re-saving it in Excel. If you have to use
          Excel, import the file through the text import option and mark those columns as Text instead of double-clicking it.
        </p>
        <h2>3. How GridRinse treats these values</h2>
        <p>
          GridRinse reads every cell of a CSV as text, so 02134 stays 02134 while you trim spaces, remove duplicates or rename columns. When it writes an Excel file, values with
          leading zeros are stored as text, and the &ldquo;Clean numbers&rdquo; suggestion skips a column when any of its values starts with a zero followed by a digit, because
          that looks like an ID. A CSV you download is written back as the same text. Your original file is never changed; you download a new copy.
        </p>
        <h2>4. Cells that merely look different</h2>
        <p>
          If the zeros are present but a lookup still fails, one side often has a stray space. See{" "}
          <Link href="/guides/vlookup-not-matching-spaces">hidden spaces that break VLOOKUP</Link>. For numbers that really are numbers, such as prices, see{" "}
          <Link href="/guides/currency-and-number-formats">currency and number formats</Link>.
        </p>
        <h2>5. Zeros that are already gone</h2>
        <p>
          There is no step that pads values back to a fixed length, and GridRinse cannot know whether 417 used to be 000417. Re-export the file from the source system, or
          use Excel&rsquo;s own TEXT function in a helper column if you know the length.
        </p>
        <p>
          <Link href="/">Open the cleaner</Link>
        </p>
      </>
    ),
  },
  {
    slug: "vlookup-not-matching-spaces",
    category: "cleaning",
    title: "VLOOKUP or MATCH not finding a value that is there? Check for hidden spaces",
    summary: "Why two cells that look identical do not match in a lookup or a join, and how to remove leading, trailing, doubled and invisible spaces from a CSV or Excel export.",
    body: (
      <>
        <p>
          <strong>Try it on your file, free, no account:</strong> <Link href="/tools/trim-spaces-csv">remove extra spaces from CSV and Excel cells</Link>, then{" "}
          <Link href="/tools/remove-duplicates-csv">remove duplicate rows</Link>. Both run in your browser and show every changed cell before you download.
        </p>
        <p>
          You search for &ldquo;Ann Lee&rdquo; and the lookup says it is not found, although you can see it right there. Almost always the two cells differ by a character you
          cannot see.
        </p>
        <h2>1. The usual culprits</h2>
        <ul>
          <li>A space at the start or end of the value (&ldquo;Ann Lee &rdquo;).</li>
          <li>Two spaces in a row inside the value.</li>
          <li>A non-breaking space, common when text is copied from a web page or a PDF. It looks like a space but is a different character.</li>
          <li>A zero-width space or byte order mark, which takes up no room at all.</li>
        </ul>
        <h2>2. What the Trim whitespace step does</h2>
        <p>
          It removes leading and trailing spaces, turns two or more spaces in a row into one, converts non-breaking and other unusual space characters into a normal space, and
          deletes zero-width characters. Single spaces between words stay. You can limit it to the columns you use as lookup keys.
        </p>
        <h2>3. Clean both sides of the lookup</h2>
        <p>
          Trim the list you search in <em>and</em> the list you search with. If only one side is cleaned, the values can still disagree. The same goes for IDs, email addresses
          and SKUs used to match two exports.
        </p>
        <h2>4. Things trimming does not fix</h2>
        <p>
          Different capitalisation, different spellings, or a number stored as text on one side and a real number on the other are separate problems. For numbers see{" "}
          <Link href="/guides/currency-and-number-formats">currency and number formats</Link>, and for rows that still look repeated see{" "}
          <Link href="/guides/duplicates-not-removed">why remove duplicates misses rows that look identical</Link>.
        </p>
        <h2>Then finish the job</h2>
        <p>
          Your original file is never changed; you download a new copy. If you build reports from the cleaned data, the{" "}
          <Link href="/templates">spreadsheet templates</Link> give you a ready layout to paste it into.
        </p>
        <h2>Related guides</h2>
        <ul>
          <li>
            <Link href="/guides/leading-zeros-disappear-csv">Leading zeros that disappear</Link>: another reason keys fail to match.
          </li>
          <li>
            <Link href="/guides/dedupe-strategies">Removing duplicates without losing rows</Link>: repeated keys also make lookups return the wrong row.
          </li>
        </ul>
        <p>
          <Link href="/">Open the cleaner</Link>
        </p>
      </>
    ),
  },
  {
    slug: "fix-excel-dates",
    category: "dates-numbers",
    title: "Fixing dates that Excel mangled",
    summary: "Why 03/04/2024 is two different days, how Excel turns dates into numbers like 45296, and how to get one clean format back.",
    body: (
      <>
        <p>
          <strong>Try it on your file, free, no account:</strong> <Link href="/tools/fix-dates-csv">convert dates in a CSV to one format</Link> or, when the source writes day first,{" "}
          <Link href="/tools/convert-dd-mm-yyyy-to-yyyy-mm-dd-csv">convert DD/MM/YYYY to YYYY-MM-DD</Link>. Need the other direction? Write dates as{" "}
          <Link href="/tools/convert-dates-to-mm-dd-yyyy-csv">US MM/DD/YYYY</Link> or <Link href="/tools/convert-dates-to-dd-mm-yyyy-dot-csv">European DD.MM.YYYY</Link>. Years written as 15/03/24?{" "}
          <Link href="/tools/convert-two-digit-year-dates-csv">Expand two-digit years to four digits</Link>. All run in
          your browser and show every changed cell before you download.
        </p>
        <p>
          Dates are the most common thing that goes wrong when a spreadsheet moves between people, apps and countries. Almost every broken date falls into one of four
          patterns, and each has a safe fix.
        </p>
        <h2>1. Day/month or month/day?</h2>
        <p>
          <code>03/04/2024</code> is 3 April in the UK and most of Europe and March 4 in the US. Nothing in the text says which. A tool that silently picks one will be wrong
          for half the world, and the error is invisible: every value still looks like a valid date.
        </p>
        <p>The only reliable evidence is inside the column itself:</p>
        <ul>
          <li>
            If any value has a first number above 12 (<code>25/04/2024</code>), the column is day-first.
          </li>
          <li>
            If any value has a second number above 12 (<code>04/25/2024</code>), it is month-first.
          </li>
          <li>If both happen in one column, two sources were pasted together and each part needs its own fix.</li>
          <li>If neither happens, the data cannot tell you. Ask whoever exported it, or check a row you know (an order you remember, a public holiday).</li>
        </ul>
        <p>
          GridRinse follows exactly these rules. When a column is undecidable it leaves it untouched and asks you to choose <strong>DMY</strong> or <strong>MDY</strong>
          for that column, instead of guessing.
        </p>
        <h2>2. Dates that turned into numbers</h2>
        <p>
          Excel stores a date as the number of days since 30 December 1899, so <code>45296</code> is 5 January 2024. If a date column loses its formatting (copying values,
          some CSV exports, a database import) you see the raw number. Excel also keeps a famous bug from Lotus 1-2-3: it believes 1900 was a leap year, so serials before
          1 March 1900 are off by one.
        </p>
        <p>
          To fix them, choose the column explicitly in <em>Standardize dates</em> and tick <em>Treat plain numbers as Excel date serials</em>. It is off by default because a
          column of quantities or IDs would otherwise turn into dates. A fractional part is the time of day: <code>45296.5</code> is noon. There is a page just for this:{" "}
          <Link href="/tools/excel-serial-numbers-to-dates-csv">convert Excel serial numbers to dates</Link>.
        </p>
        <h2>3. The same date written five ways</h2>
        <p>
          Data typed by hand or merged from several systems mixes <code>2024-01-05</code>, <code>Jan 5, 2024</code>, <code>5 Jan 2024</code> and <code>1/5/2024</code>.
          Unambiguous forms (ISO and those with a month name) can be read safely in any column. Pick one output format for everything.
          <code>YYYY-MM-DD</code> is the best choice for data you will process further: it sorts correctly as text and every tool reads it.
        </p>
        <h2>4. Excel re-formats dates when it opens your CSV</h2>
        <p>
          Opening a CSV by double-clicking lets Excel re-interpret dates using your computer&rsquo;s regional settings, and saving writes them back in that new form. To avoid
          it, import the CSV with <em>Data → From Text/CSV</em> and set the column type to Text, or download the cleaned file as XLSX instead of CSV.
        </p>
        <h2>Checklist</h2>
        <ol>
          <li>Load the file and look at each date column in the Original tab.</li>
          <li>Let the date step detect columns; answer DMY or MDY for any flagged column.</li>
          <li>Check the warning count: values that could not be read are listed and left unchanged.</li>
          <li>Download as XLSX if the file will be opened in Excel.</li>
        </ol>
        <h2>Related guides</h2>
        <ul>
          <li>
            <Link href="/guides/excel-date-shows-number-45296">Why a date shows as 45296</Link>: the same problem seen from the Excel side.
          </li>
          <li>
            <Link href="/guides/remove-time-from-date-column-csv">Removing the time from a date column</Link>: for dates that carry a stray time.
          </li>
        </ul>
        <p>
          <strong><Link href="/tools/fix-dates-csv">Try this fix on your file: convert the dates to one format</Link></strong> &mdash; free, no account, your file is never uploaded.
        </p>
      </>
    ),
  },
  {
    slug: "excel-date-shows-number-45296",
    category: "dates-numbers",
    title: "Excel date showing as a number like 45296? How to turn it back into a date",
    summary: "Why a date column suddenly shows five-digit numbers after a copy, export or CSV import, how to read them as real dates, and when a number is not a date at all.",
    body: (
      <>
        <p>
          <strong>Try it on your file, free, no account:</strong> <Link href="/tools/fix-dates-csv">convert dates in a CSV to one format</Link>, or, for day-first columns,{" "}
          <Link href="/tools/convert-dd-mm-yyyy-to-yyyy-mm-dd-csv">convert DD/MM/YYYY to YYYY-MM-DD</Link>. To write the dates as{" "}
          <Link href="/tools/convert-dates-to-mm-dd-yyyy-csv">US MM/DD/YYYY</Link> or <Link href="/tools/convert-dates-to-dd-mm-yyyy-dot-csv">European DD.MM.YYYY</Link> instead, use those
          tools. All run in your browser and show every changed cell before you download. Need a ready layout for the result? See the <Link href="/templates">spreadsheet templates</Link>.
        </p>
        <p>
          You open a file and the Date column reads <code>45296</code>, <code>45297</code>, <code>45298</code>. Nothing is corrupted. Those numbers are the dates, just
          without their date formatting.
        </p>
        <h2>1. What the number means</h2>
        <p>
          Excel stores a date as the count of days since 30 December 1899, so <code>45296</code> is 5 January 2024 and <code>45297</code> is the next day. A fraction is the
          time of day: <code>45296.5</code> is 5 January 2024 at 12:00. The formatting (the part that shows it as a date) is separate from the number, and it is the
          formatting that gets lost.
        </p>
        <h2>2. Why it happens</h2>
        <ul>
          <li>You pasted values only (Paste Special → Values), which drops the cell format.</li>
          <li>A database or reporting tool wrote the raw serial number into a CSV.</li>
          <li>The column was formatted as General or Number before the data arrived.</li>
        </ul>
        <h2>3. The fix inside Excel</h2>
        <p>
          Select the column, open <em>Format Cells</em>, and choose a Date format. That works when the cells hold real numbers. If the numbers sit in a CSV that other
          systems will import, a displayed date is not enough: the file still contains <code>45296</code>. Rewrite the values as text dates such as{" "}
          <code>2024-01-05</code>.
        </p>
        <h2>4. The fix in GridRinse</h2>
        <ol>
          <li>Load the CSV or Excel file.</li>
          <li>Open the <em>Standardize dates</em> step and choose the date column explicitly.</li>
          <li>
            Tick <em>Treat plain numbers as Excel date serials (45296 = 2024-01-05)</em>. This is only offered for columns you pick yourself.
          </li>
          <li>Keep the output format as YYYY-MM-DD, or type another one, then check the review and download.</li>
        </ol>
        <p>A value with a time part, such as <code>45296.5</code>, comes out as <code>2024-01-05 12:00:00</code>.</p>
        <h2>5. When a number is not a date</h2>
        <p>
          Order numbers, quantities and IDs are numbers too, and <code>45296</code> could just as well be an order number. That is why the option is off by default and
          never applied to automatically detected columns. Turn it on only for a column you know holds dates, such as one titled Date, Created or Due.
        </p>
        <h2>6. A quick sanity check</h2>
        <p>
          Dates from 2020 to 2030 are roughly 43800 to 47800. If your column shows numbers in that range and the header says Date, it is almost certainly serial dates.
          Mixed columns are handled value by value: text dates in the same column are still read as dates, and values that cannot be read are listed as warnings and left
          unchanged. For text dates that could be day-first or month-first, see <Link href="/guides/fix-excel-dates">fixing dates Excel got wrong</Link>.
        </p>
        <p>
          <Link href="/tools/fix-dates-csv">Open the date tool</Link>
        </p>
      </>
    ),
  },
  {
    slug: "remove-time-from-date-column-csv",
    category: "dates-numbers",
    title: "Date column with a time attached (2024-01-05 14:30:00)? How to keep only the date",
    summary: "Why date-time values break grouping and pivot tables by day, and how to strip the time from a CSV or Excel date column without touching the date itself.",
    body: (
      <>
        <p>
          <strong>Try it on your file, free, no account:</strong> <Link href="/tools/remove-time-from-dates-csv">remove the time from a date column</Link>. To also change the
          date style at the same time, use <Link href="/tools/fix-dates-csv">convert dates in a CSV to one format</Link>. Both run in your browser and show every changed
          cell before you download.
        </p>
        <p>
          Many exports write a date together with the time it happened: <code>2024-01-05 14:30:00</code>, or the ISO form <code>2024-02-15T09:05:00</code>. That is
          useful for a log, and a nuisance when you want one row per day.
        </p>
        <h2>1. Why the time causes trouble</h2>
        <ul>
          <li>
            A pivot table or <code>COUNTIF</code> by day sees <code>2024-01-05 14:30:00</code> and <code>2024-01-05 09:12:00</code> as two different values, so one day
            splits into many groups.
          </li>
          <li>A lookup of a plain date such as <code>2024-01-05</code> finds nothing, because the text is not identical.</li>
          <li>An import into another system that expects a date only may reject the whole file, or silently drop the rows.</li>
        </ul>
        <h2>2. The fix inside Excel</h2>
        <p>
          If the cells are real Excel dates, <code>=INT(A2)</code> removes the time part (the fraction of a day) and you can format the result as a date. If the cells are
          text, which is common in CSV exports, <code>INT</code> does not work and you need <code>=LEFT(A2,10)</code> or a split on the space. Both are formulas you have
          to fill down and then paste back as values.
        </p>
        <h2>3. The fix in GridRinse</h2>
        <ol>
          <li>Load the CSV or Excel file.</li>
          <li>Open the <em>Standardize dates</em> step and tick only the date-time column.</li>
          <li>
            Turn off <em>Keep times after the date</em>. It is on by default, so the time is normally kept.
          </li>
          <li>Pick the output format you need (YYYY-MM-DD is the safest for further processing), check the review and download.</li>
        </ol>
        <p>
          For example, <code>2024-01-05 14:30:00</code>, <code>2024-02-15T09:05:00</code> and <code>2024-06-30 23:59</code> become <code>2024-01-05</code>,{" "}
          <code>2024-02-15</code> and <code>2024-06-30</code>.
        </p>
        <h2>4. What it does not do</h2>
        <p>
          The time is simply dropped: nothing is converted between time zones and nothing is rounded, so <code>2024-06-30 23:59</code> stays on 30 June. If your export is in
          UTC and you need the local day, that needs a separate decision from you before any cleaning. Only the columns you tick are rewritten, so another column can
          keep its time.
        </p>
        <h2>5. If the column shows numbers instead</h2>
        <p>
          A column of five-digit numbers like <code>45296.5</code> is a date with a time that lost its formatting. See{" "}
          <Link href="/guides/excel-date-shows-number-45296">Excel date showing as a number</Link>. For text dates where day and month could be swapped, read{" "}
          <Link href="/guides/fix-excel-dates">fixing dates that Excel mangled</Link> first.
        </p>
        <p>
          <Link href="/tools/remove-time-from-dates-csv">Open the remove-time tool</Link>
        </p>
      </>
    ),
  },
  {
    slug: "dedupe-strategies",
    category: "cleaning",
    title: "Removing duplicates without losing the rows you need",
    summary: "Exact duplicates, duplicates by key, keeping the newest record, and the near-duplicates that whitespace and capital letters hide.",
    body: (
      <>
        <p>
          <strong>Try it on your file, free, no account:</strong> <Link href="/tools/remove-duplicates-csv">remove duplicate rows from a CSV</Link> or{" "}
          <Link href="/tools/remove-duplicates-by-column-csv">remove duplicates by a key column</Link>. Both run in your browser and list every removed row. Working with
          an Excel file? See <Link href="/tools/remove-duplicates-excel-xlsx">remove duplicates in an .xlsx without Excel</Link>. Capitals and stray spaces hiding
          duplicates? Try <Link href="/tools/remove-duplicates-ignore-case-csv">remove duplicates ignoring case and spaces</Link>.
        </p>
        <p>
          &ldquo;Remove duplicates&rdquo; sounds like one operation, but it is really a decision: <em>which</em> columns decide that two rows are the same, and{" "}
          <em>which</em> of them to keep. Getting either wrong silently deletes real data.
        </p>
        <h2>Exact duplicates</h2>
        <p>
          The safe default: a row is removed only if every cell matches an earlier row. This catches the classic export accident where the same block of rows was pasted
          twice. It will never remove two different orders from the same customer.
        </p>
        <h2>Duplicates by key</h2>
        <p>
          Often a row is the &ldquo;same&rdquo; record if one or two columns match, e.g. the email address in a contact list, or the order ID in an orders export. Choose
          those columns in <em>Compare by</em>. Be careful with keys that are not truly unique: deduplicating an orders file by customer email keeps only one order per
          customer.
        </p>
        <h2>Keep first or keep last?</h2>
        <ul>
          <li>
            <strong>Keep first</strong> when the file is in the order things happened and the first record is the original (sign-ups, first contact).
          </li>
          <li>
            <strong>Keep last</strong> when later rows are updates of earlier ones, e.g. a CRM export appended to over time, so the last row has the newest phone number.
          </li>
        </ul>
        <p>The kept row stays where it was in the file; rows are not re-sorted.</p>
        <h2>Near-duplicates</h2>
        <p>
          <code>NOAH.SMITH@example.com</code> and <code>noah.smith@example.com </code> (with a trailing space) are the same person but not equal text. Turn on{" "}
          <em>Ignore upper/lower case</em> and <em>Ignore extra spaces</em> for the comparison. The kept row keeps its original text; run <em>Trim whitespace</em> first if
          you also want the output tidied.
        </p>
        <p>
          Spelling variants (&ldquo;Jon&rdquo; vs &ldquo;John&rdquo;) are not duplicates by any rule a tool can apply safely. Treat those by hand.
        </p>
        <p>
          Duplicates still showing after a check? See <Link href="/guides/duplicates-not-removed">why remove duplicates misses rows that look identical</Link>.
        </p>
        <h2>Always look before you download</h2>
        <p>
          GridRinse lists every removed row in the <em>Removed rows</em> tab with its original row number and the step that removed it. Glance through it before
          downloading; if something there should stay, change the key columns or switch the step off.
        </p>
        <h2>Related guides</h2>
        <ul>
          <li>
            <Link href="/guides/clean-contacts-export-for-import">Cleaning a contacts export for import</Link>: deduping by email is the usual first step before an import.
          </li>
          <li>
            <Link href="/guides/merge-csv-files">Merging CSV files</Link>: duplicates often appear right after files are combined.
          </li>
        </ul>
        <p>
          <strong><Link href="/tools/remove-duplicates-csv">Try this fix on your file: remove the duplicate rows</Link></strong> &mdash; free, no account, your file is never uploaded.
        </p>
      </>
    ),
  },
  {
    slug: "duplicates-not-removed",
    category: "cleaning",
    title: "Why remove duplicates misses rows that look identical",
    summary: "Two rows look the same but survive a duplicate check. The usual causes are stray spaces, capital letters and a key that is too narrow or too wide, and each has a quick fix.",
    body: (
      <>
        <p>
          <strong>Try it on your file, free, no account:</strong> <Link href="/tools/remove-duplicates-ignore-case-csv">remove duplicates ignoring case and spaces</Link> or{" "}
          <Link href="/tools/remove-duplicates-multiple-columns-csv">remove duplicates on several columns</Link>. Both run in your browser and list every removed row before you download.
        </p>
        <p>
          You ran a duplicate check, yet two rows that look the same are still there. A tool compares text exactly, so a difference you cannot see still counts. These are
          the usual causes, in the order worth checking.
        </p>
        <h2>1. A stray space at the start or end</h2>
        <p>
          <code>ann@example.com</code> and <code>ann@example.com </code> look identical on screen. GridRinse ignores extra spaces at the start or end of a cell by default when
          comparing, and the <Link href="/tools/trim-spaces-csv">trim spaces tool</Link> also cleans them out of the file itself.
        </p>
        <h2>2. Different capital letters</h2>
        <p>
          <code>Ann@Example.com</code> is a different text from <code>ann@example.com</code> unless you turn on <em>Ignore upper/lower case</em> in the Remove duplicate rows step.
          Capitals are not ignored by default.
        </p>
        <h2>3. The key is too wide</h2>
        <p>
          With every column compared, two rows that differ in one cell, such as a newer phone number, are not duplicates. Pick only the columns that identify the record, for
          example with the <Link href="/tools/remove-duplicates-by-column-csv">key column tool</Link>.
        </p>
        <h2>4. The key is too narrow</h2>
        <p>
          The opposite mistake: a single column that repeats legitimately, such as a customer who really placed two orders, removes good rows. When no single column identifies
          a row, compare a combination (for example name and date) with the{" "}
          <Link href="/tools/remove-duplicates-multiple-columns-csv">multiple column tool</Link>.
        </p>
        <h2>Check what was removed</h2>
        <p>
          Every removed row is listed in the review with its original row number, so you can see whether the check did what you meant before you download. Spelling variants such
          as &ldquo;Jon&rdquo; and &ldquo;John&rdquo; are not treated as duplicates. For the full set of options, read{" "}
          <Link href="/guides/dedupe-strategies">removing duplicates without losing the rows you need</Link>, and for contact lists see the{" "}
          <Link href="/guides/clean-contacts-export-for-import">contacts export guide</Link>. If a Name column needs splitting first, see{" "}
          <Link href="/guides/split-full-name-column">splitting a full name column</Link>.
        </p>
        <p>
          <Link href="/">Open the cleaner</Link>
        </p>
      </>
    ),
  },
  {
    slug: "split-full-name-column",
    category: "cleaning",
    title: "Splitting a full name column into first and last name",
    summary: "How to split one Name column at a comma or space, what happens to values with extra parts, and how to join the pieces back together.",
    body: (
      <>
        <p>
          <strong>Try it on your file, free, no account:</strong> <Link href="/tools/split-column-csv">split a column in a CSV</Link> or{" "}
          <Link href="/tools/combine-columns-csv">combine columns into one</Link>. Both run in your browser and show every change before you download.
        </p>
        <p>
          An import template wants First and Last in separate columns, but your export has one Name column. The Split a column step cuts each value at a separator you type and
          puts the pieces into new columns that you name.
        </p>
        <h2>1. Pick the separator the data really uses</h2>
        <p>
          &ldquo;Lee, Ann&rdquo; is split with a comma and a space (<code>, </code>) and named <em>Last</em>, <em>First</em> in that order. &ldquo;Ann Lee&rdquo; is split with a
          single space and named <em>First</em>, <em>Last</em>. The separator can be up to 20 characters, and pieces are trimmed of spaces at the start and end.
        </p>
        <h2>2. Names with extra parts</h2>
        <p>
          &ldquo;Mary Ann Lee&rdquo; split on a space gives three pieces. If you named only two columns, the extra pieces are kept together in the last one
          (<em>Ann Lee</em>) and the review warns you how many values had more pieces than columns. Name as many columns as the longest value needs, or check those rows by hand.
        </p>
        <h2>3. Values with fewer parts</h2>
        <p>
          A value with no separator, such as a single word, fills the first new column and leaves the others empty. GridRinse does not guess which part is a first or last name,
          so look over the rows where a new column is empty.
        </p>
        <h2>4. Keep the original or not</h2>
        <p>
          By default the original column is replaced by the new ones, in the same position. Turn on the option to keep the original next to them if you want to compare.
        </p>
        <h2>Joining them back</h2>
        <p>
          To go the other way, the merge step joins columns in the order you pick with the separator you choose, and can skip empty parts so there is no trailing space. After
          splitting, a quick pass to <Link href="/tools/trim-spaces-csv">trim spaces</Link>, <Link href="/guides/blank-rows-in-exports">drop blank spacer rows</Link> and a check for look-alike rows (see{" "}
          <Link href="/guides/duplicates-not-removed">why remove duplicates misses rows that look identical</Link>) makes the list ready for import.
        </p>
        <p>
          <Link href="/">Open the cleaner</Link>
        </p>
      </>
    ),
  },
  {
    slug: "blank-rows-in-exports",
    category: "cleaning",
    title: "Blank rows in a CSV export: why they appear and how to remove them",
    summary: "What counts as a blank row, why some look empty but are not, and how to drop spacer rows and unwanted columns before an import.",
    body: (
      <>
        <p>
          <strong>Try it on your file, free, no account:</strong> <Link href="/tools/remove-blank-rows-csv">remove empty rows from a CSV or Excel export</Link> or{" "}
          <Link href="/tools/remove-columns-csv">delete the columns you do not need</Link>. Both run in your browser, your file is never uploaded, and every change is shown before you download.
        </p>
        <p>
          Reports and exports often leave empty rows between sections, at the end of the sheet, or where a filtered row used to be. Importers then stop early, count rows that are
          not there, or complain about a missing required field.
        </p>
        <h2>1. What counts as a blank row</h2>
        <p>
          A row is removed only when every cell in it is empty or contains only spaces. A row with a single value, even just a lone &ldquo;0&rdquo;, is kept, so a row that is only
          partly filled in is never deleted.
        </p>
        <h2>2. Rows that look empty but are not</h2>
        <p>
          Some exports fill empty cells with non-breaking spaces or zero-width characters that you cannot see. These are treated as blank too, so the row is still removed. A row
          that holds a visible dash or &ldquo;N/A&rdquo; is real data to the cleaner and stays; use <Link href="/tools/replace-na-null-with-blank-csv">replace N/A and NULL with blank</Link> (or{" "}
          <Link href="/tools/find-replace-csv">find and replace</Link>) to turn those placeholders into empty cells first if you want such rows to go.
        </p>
        <h2>3. Check the removed rows</h2>
        <p>
          The review lists which rows were removed, so you can confirm that only spacers went. Your original file is never changed; you download a new copy.
        </p>
        <h2>4. Columns you do not need</h2>
        <p>
          The same exports often carry columns such as internal IDs or notes. The Drop columns step removes the ones you tick. There is no automatic &ldquo;remove all empty
          columns&rdquo; step, so pick them by name.
        </p>
        <h2>Then finish the job</h2>
        <p>
          After the spacers are gone, <Link href="/tools/trim-spaces-csv">trim stray spaces</Link> and look for repeated rows (see{" "}
          <Link href="/guides/duplicates-not-removed">why remove duplicates misses rows that look identical</Link>). For a contact list, the guide to{" "}
          <Link href="/guides/split-full-name-column">splitting a full name column</Link> covers the next common fix. For the whole routine in order, see the{" "}
          <Link href="/guides/csv-cleanup-checklist">CSV cleanup checklist</Link>. For a lookup that still fails, see{" "}
          <Link href="/guides/vlookup-not-matching-spaces">hidden spaces that break VLOOKUP</Link>.
        </p>
        <p>
          <strong>Related fixes:</strong> <Link href="/guides/batch-clean-exports">clean several exports in one pass</Link> and{" "}
          <Link href="/guides/clean-shopify-orders-export">clean a Shopify orders export</Link>.
        </p>
        <p>
          <strong><Link href="/tools/remove-blank-rows-csv">Try this fix on your file: remove the empty rows</Link></strong> &mdash; free, no account, your file is never uploaded.
        </p>
      </>
    ),
  },
  {
    slug: "currency-and-number-formats",
    category: "dates-numbers",
    title: "Turning “$1,234.50” and “(45.00)” into numbers",
    summary: "Currency symbols, thousands separators, accounting negatives, percentages and the decimal comma.",
    body: (
      <>
        <p>
          <strong>Try it on your file, free, no account:</strong> <Link href="/tools/clean-numbers-csv">clean currency and number formats in a CSV</Link>, <Link href="/tools/find-replace-csv">find and replace text in a CSV</Link>, or just <Link href="/tools/remove-currency-symbols-csv">remove currency symbols from a CSV</Link>. They run in your browser and show every change before you download.
        </p>
        <p>
          Numbers exported from accounting tools, shops and banks are formatted for people, not for formulas. A cell that shows <code>$1,234.50</code> is text to most
          tools, so sums ignore it and sorting puts <code>$9</code> after <code>$10</code>.
        </p>
        <h2>What the number step removes</h2>
        <ul>
          <li>
            Currency symbols and codes: <code>$ € £ ¥ ₹</code>, <code>USD</code>, <code>EUR</code> and others.
          </li>
          <li>
            Thousands separators: commas, apostrophes (<code>1&apos;234.50</code>) and spaces, including the non-breaking spaces French and German exports use.
          </li>
          <li>
            Accounting negatives: <code>(45.00)</code> and the trailing minus <code>45.00-</code> both become <code>-45.00</code>. Only have those negatives to fix? Use{" "}
            <Link href="/tools/convert-parentheses-negative-numbers-csv">convert parentheses and trailing-minus negatives to real negatives</Link>, free, no account.
          </li>
        </ul>
        <p>
          Grouping is checked strictly: <code>1,5</code> is not read as 15 or as 1.5 unless you say the file uses a decimal comma. Values that cannot be read are left
          unchanged and counted in a warning, so nothing becomes a wrong number silently.
        </p>
        <h2>Decimal comma files</h2>
        <p>
          Much of Europe writes one thousand two hundred and thirty-four point five as <code>1.234,5</code>. Tick <em>Input uses a decimal comma</em> and the step reads it
          correctly. Output always uses a decimal point, which is what databases and most software expect.
        </p>
        <h2>Percentages</h2>
        <p>
          Choose whether <code>12.5%</code> stays as it is, becomes <code>12.5</code>, or becomes the fraction <code>0.125</code> (what spreadsheet formulas use).
        </p>
        <h2>Rounding</h2>
        <p>
          With <em>Decimals</em> set, values are rounded half away from zero on the digits themselves, not through floating point, so <code>1.005</code> becomes{" "}
          <code>1.01</code> and long IDs are never altered. Leave it at <em>Keep as written</em> to only strip formatting.
        </p>
        <h2>Leave IDs alone</h2>
        <p>
          ZIP codes, phone numbers and account numbers look numeric but are identifiers: <code>02134</code> must keep its leading zero. The cleaner only suggests columns
          that carry formatting such as currency symbols and never suggests columns with leading zeros. When you download XLSX, values with leading zeros stay text.
        </p>
        <p>
          <Link href="/">Open the cleaner</Link>
        </p>
      </>
    ),
  },
  {
    slug: "merge-csv-files",
    category: "cleaning",
    title: "Merging monthly exports into one table",
    summary: "Stacking files whose columns do not quite match, and keeping track of which row came from where.",
    body: (
      <>
        <p>
          <strong>Try it on your file, free, no account:</strong> <Link href="/tools/merge-csv-files">merge CSV files into one table</Link> or <Link href="/tools/trim-spaces-csv">remove extra spaces from CSV cells</Link>. Both run in your browser and show every change before you download.
        </p>
        <p>
          Twelve monthly exports rarely have identical columns. Someone renamed <code>Email</code> to <code>E-mail</code> in March, a new <code>Region</code> column
          appeared in June. Copy-pasting them under each other shifts data into the wrong columns without any error.
        </p>
        <h2>Line columns up by name, not by position</h2>
        <p>
          GridRinse merges by header name. The result has every column that appears in any file; rows from a file without that column get an empty cell, and a warning
          says which files were missing which columns.
        </p>
        <h2>Small differences in headers</h2>
        <p>
          With <em>Match headers that differ only in case or punctuation</em> on, <code>E-mail</code>, <code>email</code> and <code>EMAIL </code> become one column. Real
          renames (<code>Full Name</code> vs <code>Name</code>) need you: open <em>Column matching</em> and point each source column at the right target, or choose{" "}
          <em>leave out</em>.
        </p>
        <h2>Keep the source</h2>
        <p>
          Tick <em>Add a column with the source file name</em> so every row remembers which file it came from. It is invaluable when one month turns out to be wrong.
        </p>
        <h2>Clean after merging</h2>
        <p>
          The cleaning steps run on the merged table, so duplicates <em>across</em> files (the same order in the January and February exports) are found too. To clean
          files separately with the same steps instead, choose <em>Batch</em>.
        </p>
        <p>
          <Link href="/">Open the cleaner</Link>
        </p>
      </>
    ),
  },
  {
    slug: "merge-excel-sheets-different-columns",
    category: "cleaning",
    title: "Merging Excel workbooks when the columns or sheets do not match",
    summary: "Combining .xlsx files with several sheets or renamed columns without shifting data, and what the merge warnings mean.",
    body: (
      <>
        <p>
          <strong>Try it on your file, free, no account:</strong> <Link href="/tools/merge-excel-files">merge Excel files into one sheet</Link> or <Link href="/tools/merge-csv-files">merge CSV files</Link>. Both run in your browser and show every change before you download.
        </p>
        <p>
          Merging workbooks goes wrong in two quiet ways: the file has several sheets and you grabbed the wrong one, or a column was renamed and its data ends up in a
          different column than you expect. Neither raises an error in Excel; both show up later as totals that do not add up.
        </p>
        <h2>One sheet per file</h2>
        <p>
          Each file you add uses one sheet. When a workbook has more than one, a sheet picker appears in that file&rsquo;s settings. To combine several sheets of the same
          workbook, add the file once per sheet and pick a different sheet each time.
        </p>
        <h2>Columns are matched by name</h2>
        <p>
          The merged table has every column that appears in any file. Rows from a file that lacks a column get an empty cell there, and the warnings list which files
          lacked which columns. If a column you expected to be filled is empty for one file, that file&rsquo;s header is spelled differently.
        </p>
        <h2>When two columns want the same place</h2>
        <p>
          If two columns in one file are matched to the same target (for example <code>E-mail</code> and <code>Email</code> with loose matching on), only the first is
          kept and a warning names the one that was left out. Open <em>Column matching</em> to point each column where you want it, or choose <em>leave out</em>.
        </p>
        <h2>Check before you trust it</h2>
        <ul>
          <li>Read the warnings: they name files and columns.</li>
          <li>Tick <em>Add a column with the source file name</em> so odd rows can be traced back.</li>
          <li>Compare row counts per file with the totals in your originals.</li>
        </ul>
        <p>
          Merging is done in your browser; the files are not uploaded. Three files at once are free; the $5 day pass and Pro cover 20 files, and Business covers 100.
        </p>
        <p>
          <Link href="/tools/merge-excel-files">Merge Excel files</Link> &middot; <Link href="/tools/merge-csv-files">Merge CSV files</Link> &middot;{" "}
          <Link href="/guides/merge-csv-files">Guide: merging monthly exports</Link>
        </p>
        <p>
          After merging, tidy the combined table: <Link href="/tools/remove-duplicates-csv">remove duplicate rows</Link> that appear in more than one file, or{" "}
          <Link href="/tools/rename-columns-csv">rename columns</Link> so mismatched headers line up next time.
        </p>
      </>
    ),
  },
  {
    slug: "csv-encoding-excel",
    category: "cleaning",
    title: "Why Excel shows “Ã©” instead of “é” in your CSV",
    summary: "What UTF-8, Windows-1252 and the byte order mark are, why Excel guesses wrong, and how to export a CSV that opens correctly everywhere.",
    body: (
      <>
        <p>
          <strong>Try it on your file, free, no account:</strong> <Link href="/#start">drop your CSV here to see it with the accents fixed</Link>, or{" "}
          <Link href="/tools/csv-to-excel">convert your CSV to Excel (XLSX)</Link>, which has no encoding question at all, or{" "}
          <Link href="/tools/excel-to-csv">export an Excel sheet to a clean CSV</Link>. All of it runs in your browser, so the file is never uploaded.
        </p>
        <p>
          A CSV file is just text, and text on disk is bytes. The file does not say which <em>encoding</em> turns those bytes back into letters, so every program has to
          guess. When it guesses wrong, accented letters and symbols turn into pairs of strange characters.
        </p>
        <h2>The two encodings you will meet</h2>
        <ul>
          <li>
            <strong>UTF-8</strong> can store every character in every language. <code>é</code> is two bytes. Most web apps, databases and exports use it today.
          </li>
          <li>
            <strong>Windows-1252</strong> (often called &ldquo;ANSI&rdquo;) stores one byte per character and only knows Western European letters. Older Excel versions and
            many accounting tools still save CSVs this way.
          </li>
        </ul>
        <p>
          <code>Ã©</code> is what the two UTF-8 bytes of <code>é</code> look like when a program reads them as Windows-1252. The data is not damaged; it is being read with
          the wrong key.
        </p>
        <h2>Why Excel gets it wrong</h2>
        <p>
          When you double-click a CSV, Excel on Windows assumes your system&rsquo;s legacy encoding unless the file starts with a <em>byte order mark</em> (BOM), three
          invisible bytes that say &ldquo;this is UTF-8&rdquo;. Many exporters leave the BOM out, so Excel guesses Windows-1252 and the accents break.
        </p>
        <h2>The fix</h2>
        <ol>
          <li><Link href="/#start">Open the file in GridRinse</Link> (free, no account). It tries strict UTF-8 first and falls back to Windows-1252 when the bytes are not valid UTF-8, and tells you which one it used.</li>
          <li>Clean it as usual.</li>
          <li>
            Download as CSV with <em>Excel-friendly (UTF-8 BOM)</em> ticked (the default). Excel then opens accents correctly, and other tools ignore the BOM. If a system
            you upload to rejects the BOM, untick it, or download XLSX, which has no encoding question at all.
          </li>
        </ol>
        <h2>Separators are a related trap</h2>
        <p>
          In countries that write decimals with a comma, Excel expects semicolons between columns. If everything lands in column A, export with the <em>semicolon</em>{" "}
          separator, or use XLSX. If the numbers themselves are the problem, see{" "}
          <Link href="/guides/decimal-comma-numbers-excel-csv">decimal-comma exports</Link> (or{" "}
          <Link href="/tools/convert-european-numbers-csv">convert European numbers in a CSV</Link>) and{" "}
          <Link href="/guides/round-long-decimals-csv-export">rounding long decimals to 2 places</Link>.
        </p>
        <h2>Related guides</h2>
        <ul>
          <li>
            <Link href="/guides/leading-zeros-disappear-csv">IDs and zip codes that lose their leading zeros</Link>: a CSV opened in Excel is also where leading zeros vanish.
          </li>
          <li>
            <Link href="/guides/blank-rows-in-exports">Blank rows in exports</Link>: empty lines often arrive in the same files.
          </li>
        </ul>
        <p>
          <strong><Link href="/#start">Try this fix on your file: drop it in and see the accents fixed</Link></strong> &mdash; free, no account, your file is never uploaded.
        </p>
      </>
    ),
  },
  {
    slug: "batch-clean-exports",
    category: "cleaning",
    title: "Cleaning a folder of exports the same way, every month",
    summary: "Apply one set of cleaning steps to many files at once, download them as a ZIP, and save the steps as a workflow for next time.",
    body: (
      <>
        <p>
          <strong>Try it on your file, free, no account:</strong> <Link href="/tools/trim-spaces-csv">remove extra spaces from CSV and Excel cells</Link> or <Link href="/tools/remove-blank-rows-csv">remove blank rows from a CSV</Link>. Both run in your browser and show every change before you download.
        </p>
        <p>
          Monthly exports from the same system usually have the same problems: stray spaces, a blank line at the end, dates in a local format. Fixing each file by hand is
          slow and easy to get slightly different every time. Batch cleaning applies exactly the same steps to every file.
        </p>
        <h2>1. Load the files together</h2>
        <p>
          Drop several CSV or Excel files on the cleaner (the free plan takes 3 at once; paid plans take more). Choose <em>Batch: clean each file separately</em>. Merge
          is the other option, for stacking files into one table.
        </p>
        <h2>2. Build the steps on one file</h2>
        <p>
          Pick any file to preview. Every change is highlighted, removed rows are listed with the reason, and the batch table above the preview shows rows in and out for every
          file, so you can spot a file that behaves differently before downloading.
        </p>
        <h2>3. Download a ZIP</h2>
        <p>
          <em>All files → ZIP of CSVs</em> (or of XLSX) builds one archive in your browser with a cleaned file per input, named after the original with{" "}
          <code>-clean</code> added. Nothing is uploaded to build it. If you prefer one workbook, <em>All files → one XLSX</em> puts each file on its own sheet.
        </p>
        <h2>4. Save the steps as a workflow</h2>
        <p>
          Give the steps a name and save them. Next month, load the new exports and apply the workflow in one click. Workflows are lists of steps, not data. You can export
          one as a JSON file to share it with a colleague, or (on Pro and Business) save it to your account so it follows you between computers and, on Business, your
          team.
        </p>
        <h2>What a workflow contains</h2>
        <p>
          The settings you typed into steps are stored as typed: column names, find &amp; replace text, separators. Keep find &amp; replace values short and generic
          (<code>N/A</code>, <code>-</code>); they are limited to 1 KB so a workflow never becomes a place where data is stored.
        </p>
        <p>
          <Link href="/">Open the cleaner</Link>
        </p>
        <p>
          Good first steps to save in a workflow: <Link href="/tools/remove-duplicates-csv">remove duplicate rows</Link>, <Link href="/tools/fix-dates-csv">fix dates</Link> and the{" "}
          <Link href="/guides/csv-cleanup-checklist">CSV cleanup checklist</Link>. For the numbers afterwards, see the <Link href="/templates">spreadsheet templates</Link>.
        </p>
      </>
    ),
  },
  {
    slug: "csv-cleanup-checklist",
    category: "cleaning",
    title: "A practical CSV cleanup checklist",
    summary: "Eight checks to run on any export before you import, share or analyse it: spaces, blanks, duplicates, dates, numbers, headers, encoding and a final review.",
    body: (
      <>
        <p>
          <strong>Try it on your file, free, no account:</strong> <Link href="/tools/trim-spaces-csv">remove extra spaces from CSV cells</Link> or <Link href="/tools/remove-duplicates-csv">remove duplicate rows from a CSV</Link>. Both run in your browser and show every change before you download.
        </p>
        <p>
          Most broken imports and wrong totals come from the same short list of problems. Run through these checks in order on any CSV or Excel export before it goes
          anywhere else. Each one takes seconds once you know what to look for.
        </p>
        <h2>1. Extra spaces</h2>
        <p>
          A trailing space makes <code>Maria Lopez </code> a different value from <code>Maria Lopez</code>, so lookups miss and duplicates hide. Trim leading and trailing
          spaces and collapse double spaces inside text.
        </p>
        <h2>2. Blank rows</h2>
        <p>Exports often end with an empty line, or have blank rows between sections. Remove rows where every cell is empty; they count as records in many tools.</p>
        <h2>3. Duplicate rows</h2>
        <p>
          Decide what &ldquo;the same&rdquo; means: every cell identical, or one key column such as an email or order ID. Then decide which copy to keep. Our{" "}
          <Link href="/guides/dedupe-strategies">duplicates guide</Link> covers the choices.
        </p>
        <h2>4. Dates</h2>
        <p>
          Look for mixed formats in one column (<code>Jan 17, 2024</code> next to <code>1/15/2024</code>) and for columns that could be day-first or month-first. Convert to
          one format, usually <code>YYYY-MM-DD</code>, and settle ambiguous columns by hand. See <Link href="/guides/fix-excel-dates">fixing dates</Link>.
        </p>
        <h2>5. Numbers stored as text</h2>
        <p>
          Currency symbols, thousands separators and accounting negatives like <code>(45.00)</code> stop formulas from adding things up. Turn them into plain numbers such
          as <code>-45.00</code>. See <Link href="/guides/currency-and-number-formats">number formats</Link>.
        </p>
        <h2>6. Headers</h2>
        <p>
          Check that there is exactly one header row, that no two columns share a name, and that the names match what the importing system expects. If a database or API wants
          lower-case names with underscores, the <Link href="/tools/csv-headers-to-snake-case">snake_case header converter</Link> (free, no account) does it and shows the new header row first.
        </p>
        <h2>7. Encoding</h2>
        <p>
          If accented letters show up as <code>Ã©</code>, the file was read with the wrong character encoding. Save it as UTF-8. See{" "}
          <Link href="/guides/csv-encoding-excel">the encoding guide</Link>.
        </p>
        <h2>8. Review before you export</h2>
        <p>
          Compare row counts before and after, and look at what changed. Every removed row should have a reason you agree with. GridRinse highlights each changed cell and lists
          removed rows, so this step is a quick read rather than a hunt.
        </p>
        <p>
          <Link href="/how-it-works">Run the checklist on your own file</Link>: the default steps cover checks 1 to 5, in your browser.
        </p>
      </>
    ),
  },
  {
    slug: "clean-shopify-orders-export",
    category: "cleaning",
    title: "How to clean a Shopify orders export (CSV)",
    summary: "Shopify's orders CSV has one row per line item, stray spaces and text-formatted amounts. Here is how to tidy it for a spreadsheet, accountant or import without losing rows.",
    body: (
      <>
        <p>
          <strong>Try it on your file, free, no account:</strong> <Link href="/tools/trim-spaces-csv">remove extra spaces from a CSV</Link> or <Link href="/tools/clean-numbers-csv">clean currency and number formats</Link>. Both run in your browser and show every change before you download.
        </p>
        <p>
          A Shopify orders export opens fine, but it is not ready for totals or an import. The most common surprise: an order with three products appears on three rows, so
          a careless &ldquo;remove duplicates&rdquo; can delete real data. This guide walks through a safe order of steps. It all runs in your browser, so customer names and
          emails are never uploaded.
        </p>
        <h2>1. Know what one row means</h2>
        <p>
          In an orders export, each row is a line item, and the order-level columns (such as the order name and email) repeat on every line of the same order. Before you
          dedupe, decide whether you want to count orders or line items.
        </p>
        <h2>2. Trim stray spaces first</h2>
        <p>
          Customer-typed fields like names, addresses and notes often carry leading or trailing spaces, or non-breaking spaces copied from other apps. Use the{" "}
          <Link href="/tools/trim-spaces-csv">trim spaces tool</Link> so that matching and lookups work. Shipping addresses with a line break inside the cell can split one order across broken rows; see how to <Link href="/tools/remove-line-breaks-csv">remove line breaks inside CSV cells</Link>.
        </p>
        <h2>3. Remove duplicates carefully</h2>
        <ul>
          <li>Comparing whole rows only removes rows that are identical in every column, so separate line items of one order are kept.</li>
          <li>Comparing by a single key such as the order name would keep only one line per order. Use that only when you want one row per order.</li>
        </ul>
        <p>
          The <Link href="/tools/remove-duplicates-csv">duplicate remover</Link> lets you choose between whole rows and key columns, and lists every row it removes so you
          can check. More options are in the <Link href="/guides/dedupe-strategies">duplicates guide</Link>.
        </p>
        <h2>4. Turn amounts into real numbers</h2>
        <p>
          If amounts arrive with currency symbols or thousands separators, spreadsheets treat them as text and will not sum them. The{" "}
          <Link href="/tools/clean-numbers-csv">number cleaner</Link> strips those and turns <code>(45.00)</code> into <code>-45.00</code>. See also{" "}
          <Link href="/guides/currency-and-number-formats">currency and number formats</Link>.
        </p>
        <h2>5. Standardize the dates</h2>
        <p>
          Put every date in one format with the <Link href="/tools/fix-dates-csv">date fixer</Link>. If a column could be day-first or month-first, GridRinse flags it for
          you to decide rather than guessing. Check the result on a few rows you know.
        </p>
        <h2>6. Drop columns you do not need</h2>
        <p>
          Exports contain dozens of columns. Remove the ones your accountant or import does not need with the{" "}
          <Link href="/tools/remove-columns-csv">column remover</Link>, which also reduces how much personal data you pass around.
        </p>
        <h2>7. Save the steps for next month</h2>
        <p>
          The same steps work on every new export. You can save them in your browser for free; Pro adds saving them to your account and cleaning up to 20 files at once.{" "}
          <Link href="/">Open the cleaner</Link> to try it on your own file.
        </p>
      </>
    ),
  },
  {
    slug: "line-breaks-inside-csv-cells",
    category: "cleaning",
    title: "Line breaks inside CSV cells: why one record splits into several rows",
    summary: "Addresses and notes with a line break inside the cell can turn one record into broken rows on import. Here is how to replace them with a space and check the result.",
    body: (
      <>
        <p>
          <strong>Try it on your file, free, no account:</strong> <Link href="/tools/remove-line-breaks-csv">remove line breaks inside CSV and Excel cells</Link> or{" "}
          <Link href="/tools/trim-spaces-csv">trim stray spaces</Link>. Both run in your browser, your file is never uploaded, and every change is shown before you download.
        </p>
        <p>
          Free-text fields such as shipping addresses, notes and descriptions often contain a line break typed by the person who filled in the form. A CSV can legally hold
          that break when the cell is in quotes, but some importers and older tools read it as the start of a new row, so one record arrives as two or three broken rows.
        </p>
        <h2>1. Spot the problem</h2>
        <p>
          Signs are rows that hold only a fragment such as an apartment number, a row count that does not match your records, or an import error about a missing required
          field on a row you never created.
        </p>
        <h2>2. Replace the breaks with a space</h2>
        <p>
          In GridRinse, add a Find &amp; replace step, switch on regex, type <code>\r?\n+</code> in Find and a single space in Replace. Leave the columns empty to apply it to
          every column, or pick just the address and note columns. Use a comma and a space instead if you prefer addresses on one line separated by commas.
        </p>
        <h2>3. Review the changed cells</h2>
        <p>
          The review highlights each changed cell, so you can confirm that only free-text fields were touched. Your original file is never changed; you download a new copy.
        </p>
        <h2>4. Then trim and check</h2>
        <p>
          Replacing a break can leave a doubled space, so run the <Link href="/tools/trim-spaces-csv">trim spaces tool</Link> afterwards. If placeholders such as N/A remain,{" "}
          <Link href="/tools/replace-na-null-with-blank-csv">turn them into blank cells</Link>, and remove any leftover empty rows with the{" "}
          <Link href="/guides/blank-rows-in-exports">blank rows guide</Link>. For a full order of steps see the{" "}
          <Link href="/guides/csv-cleanup-checklist">CSV cleanup checklist</Link>, or the guide to{" "}
          <Link href="/guides/clean-shopify-orders-export">cleaning a Shopify orders export</Link>, where addresses often carry breaks.
        </p>
        <p>
          <strong><Link href="/tools/remove-line-breaks-csv">Try this fix on your file: remove the line breaks</Link></strong> &mdash; free, no account, your file is never uploaded.
        </p>
      </>
    ),
  },
  {
    slug: "clean-contacts-export-for-import",
    category: "cleaning",
    title: "How to clean a contacts export before importing it (CRM or mailing list)",
    summary: "Contact exports from a CRM, form tool or old mailing list repeat people, use odd column names and carry stray spaces. Here is a safe order of steps to get one tidy file ready for import.",
    body: (
      <>
        <p>
          <strong>Try it on your file, free, no account:</strong> <Link href="/tools/remove-duplicate-emails-csv">remove duplicate emails from a CSV</Link> or{" "}
          <Link href="/tools/rename-columns-csv">rename columns to match your import template</Link>, or <Link href="/tools/prepare-csv-for-import-template">prepare a CSV for an import template</Link>. They run in your browser, so the list is never uploaded.
        </p>
        <p>
          Before you import contacts into a CRM or email tool, the file usually needs a tidy-up: the same person appears twice, column names do not match the import
          template, and names carry stray spaces. This guide gives an order that avoids losing good rows. Everything runs in your browser, so the list is never uploaded.
        </p>
        <h2>1. Trim stray spaces first</h2>
        <p>
          A trailing space makes <code>ann@example.com </code> a different value from <code>ann@example.com</code>, so duplicates slip through. Run the{" "}
          <Link href="/tools/trim-spaces-csv">trim spaces tool</Link> before anything else.
        </p>
        <h2>2. Remove repeated email addresses</h2>
        <p>
          Pick the email column as the key and turn on ignore case, so <code>Ann@Example.com</code> and <code>ann@example.com</code> count as one person. Choose whether the first
          or the last row wins; the last is handy when newer rows are more up to date. The{" "}
          <Link href="/tools/remove-duplicate-emails-csv">duplicate email remover</Link> shows which rows go before you download. It does not check whether an address is valid.
        </p>
        <h2>3. Match the import template</h2>
        <p>
          Import templates expect exact column names in a set order. Rename the columns and move the required ones to the front with the{" "}
          <Link href="/tools/rename-columns-csv">rename and reorder columns tool</Link>. Only headers and column order change; the cells stay as they are. If the target wants snake_case names such as <code>first_name</code>, the{" "}
          <Link href="/tools/csv-headers-to-snake-case">snake_case header tool</Link> is free, no account.
        </p>
        <h2>4. Drop columns you do not need</h2>
        <p>
          Removing unneeded columns with the <Link href="/tools/remove-columns-csv">column remover</Link> also means less personal data travels with the file.
        </p>
        <h2>5. Check before you import</h2>
        <p>
          Open the cleaned file and look at a few rows you know. For wider options on duplicates, see the <Link href="/guides/dedupe-strategies">duplicates guide</Link>.
        </p>
        <h2>Repeat it next time</h2>
        <p>
          The same steps work on every new export. You can save them in your browser for free; Pro adds saving them to your account and cleaning up to 20 files at once.{" "}
          <Link href="/">Open the cleaner</Link> and try it on your own file.
        </p>
      </>
    ),
  },
  {
    slug: "browser-privacy",
    category: "privacy",
    title: "How browser-based privacy works",
    summary: "What it means that GridRinse cleans files in your browser, what is and is not sent to our server, and how to check it yourself.",
    body: (
      <>
        <p>
          <strong>Try it on your file, free, no account:</strong> <Link href="/tools/csv-to-excel">convert a CSV to Excel</Link> or <Link href="/tools/trim-spaces-csv">remove extra spaces from CSV cells</Link>. Both run in your browser and show every change before you download.
        </p>
        <p>
          Most online file tools upload your file to their server, process it there, and send a result back. GridRinse works differently: the cleaning code is downloaded to
          your browser once, and your file is read and cleaned on your own computer.
        </p>
        <h2>What happens when you choose a file</h2>
        <ul>
          <li>Your browser reads the file from your disk into memory. It is not sent anywhere.</li>
          <li>The cleaning steps run in a background thread of the page (a Web Worker), on your device.</li>
          <li>The cleaned file is built in your browser and saved straight to your downloads.</li>
        </ul>
        <h2>What is sent to our server</h2>
        <p>
          Anonymous usage counts, for example that a file was cleaned, how many files and steps were used, and which download format was chosen. These never contain file
          names, column names or cell values. If you have an account, we also store your email, your plan and any workflows you save to it. A workflow is the list of
          steps, not your data.
        </p>
        <h2>What the browser itself enforces</h2>
        <p>
          The site sends a Content-Security-Policy that only allows the page to talk to gridrinse.com. Even a bug in our code could not quietly send your data to another
          server: the browser would block the request.
        </p>
        <h2>How to check it yourself</h2>
        <ol>
          <li>Open your browser&apos;s developer tools (F12) and go to the Network tab.</li>
          <li>Load a file in the cleaner, change some steps, and download the result.</li>
          <li>Look at the requests: you will see the page&apos;s own scripts and small usage events, and no request that carries your file.</li>
        </ol>
        <h2>What this means for you</h2>
        <p>
          You can clean customer lists, bank exports and other sensitive files without handing them to a third party. Closing the tab clears the file from memory; nothing is
          kept. See the <Link href="/privacy">privacy policy</Link> for the full details.
        </p>
        <p>
          Two cleanups that suit sensitive files and need no account: <Link href="/tools/remove-columns-csv">remove the columns you do not need from a CSV</Link> before you share it,
          and <Link href="/tools/remove-duplicate-emails-csv">remove duplicate email addresses from a contact list</Link>. Both run in your browser, so the file is not uploaded.
        </p>
      </>
    ),
  },
];

/** Slug of the first /tools/ page a guide links to (the page its "Try it on your file" line points at). */
export function guideToolSlug(g: Guide): string | undefined {
  const walk = (n: ReactNode): string | undefined => {
    if (Array.isArray(n)) {
      for (const c of n) {
        const r = walk(c);
        if (r) return r;
      }
      return undefined;
    }
    if (!isValidElement(n)) return undefined;
    const props = n.props as { href?: unknown; children?: ReactNode };
    if (typeof props.href === "string" && props.href.startsWith("/tools/")) return props.href.slice("/tools/".length).split(/[?#]/)[0];
    return walk(props.children);
  };
  return walk(g.body);
}

/** Distinct /tools/ slugs a guide links to, in order of appearance. */
export function guideToolSlugs(g: Guide): string[] {
  const out: string[] = [];
  const walk = (n: ReactNode): void => {
    if (Array.isArray(n)) {
      n.forEach(walk);
      return;
    }
    if (!isValidElement(n)) return;
    const props = n.props as { href?: unknown; children?: ReactNode };
    if (typeof props.href === "string" && props.href.startsWith("/tools/")) {
      const s = props.href.slice("/tools/".length).split(/[?#]/)[0] ?? "";
      if (!out.includes(s)) out.push(s);
    }
    walk(props.children);
  };
  walk(g.body);
  return out;
}

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
