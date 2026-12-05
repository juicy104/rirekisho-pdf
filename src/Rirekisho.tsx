import type { Resume, ResumeEntry } from "./types";

type HistoryRow =
  | { kind: "education"; text: string }
  | { kind: "experience"; text: string }
  | { kind: "entry"; entry: ResumeEntry }
  | { kind: "end"; text: string }
  | { kind: "empty" };

const PAGE1_HISTORY_ROWS = 16;
const PAGE2_HISTORY_ROWS = 6;
const LICENSE_ROWS = 6;

function formatJapaneseDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${date.getFullYear()}年 ${date.getMonth() + 1}月 ${date.getDate()}日`;
}

function getDateParts(value: string): { year: string; month: string; day: string } | undefined {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return {
    year: String(date.getFullYear()),
    month: String(date.getMonth() + 1),
    day: String(date.getDate()),
  };
}

function formatBirthday(value: string): { year: string; month: string; day: string } {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return { year: value, month: "", day: "" };
  return {
    year: String(date.getFullYear()),
    month: String(date.getMonth() + 1),
    day: String(date.getDate()),
  };
}

function splitPostalCode(value: string): { postalCode?: string; address: string } {
  const trimmed = value.trim();
  const match = trimmed.match(/^(〒?\s*\d{3}-?\d{4})\s*(.*)$/s);
  if (!match) return { address: value };
  return { postalCode: match[1], address: match[2] };
}

function isSameAsCurrent(value: string): boolean {
  return value.trim() === "同上";
}

function compactInlineSpaces(value: string): string {
  return value.replace(/ /g, "\u2005");
}

function padRows(rows: HistoryRow[], count: number): HistoryRow[] {
  if (rows.length >= count) return rows.slice(0, count);
  return [...rows, ...Array.from<HistoryRow>({ length: count - rows.length }).fill({ kind: "empty" })];
}

function HistoryTable({ rows, minRows, heading }: { rows: HistoryRow[]; minRows: number; heading: string }) {
  return (
    <table>
      <thead>
        <tr>
          <th>年</th>
          <td>月</td>
          <td>{heading}</td>
        </tr>
      </thead>
      <tbody>
        {padRows(rows, minRows).map((row, index) => {
          if (row.kind === "education" || row.kind === "experience") {
            return (
              <tr key={index} className={row.kind}>
                <th />
                <td />
                <td>{row.text}</td>
              </tr>
            );
          }

          if (row.kind === "end") {
            return (
              <tr key={index} className="end-of-content">
                <th />
                <td />
                <td>{row.text}</td>
              </tr>
            );
          }

          if (row.kind === "entry") {
            return (
              <tr key={index}>
                <th>{row.entry.year}</th>
                <td>{row.entry.month}</td>
                <td>{compactInlineSpaces(row.entry.text)}</td>
              </tr>
            );
          }

          return (
            <tr key={index} className="empty">
              <th />
              <td />
              <td />
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function ContactAddress({
  label,
  kana,
  address,
  emptyComment,
}: {
  label: string;
  kana: string;
  address: string;
  emptyComment?: string;
}) {
  const effectiveAddress = emptyComment && isSameAsCurrent(address) ? "" : address;
  const addressParts = splitPostalCode(effectiveAddress);

  return (
    <div className="contact-information-address">
      <div className="ruby flex">
        <div className="label">ふりがな</div>
        <div className="input">{kana}</div>
      </div>
      <div className="address flex">
        <div className="label">{label}</div>
        <div className="input">
          {effectiveAddress ? (
            <>
              {addressParts.postalCode ? <div className="postal-code">{addressParts.postalCode}</div> : null}
              <pre>{addressParts.address}</pre>
            </>
          ) : emptyComment ? (
            <>
              <div className="postal-code">〒</div>
              <div className="comment">{emptyComment}</div>
              <pre />
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function ContactEtc({ phone, email }: { phone: string; email: string }) {
  return (
    <div className="contact-information-etc">
      <div className="tel flex">
        <div className="label">電話</div>
        <div className="input">{phone}</div>
      </div>
      <div className="email flex">
        <div className="label">Email</div>
        <div className="input">{email}</div>
      </div>
    </div>
  );
}

function ContactSubEtc({ phone, email }: { phone: string; email: string }) {
  return <ContactEtc phone={isSameAsCurrent(phone) ? "" : phone} email={isSameAsCurrent(email) ? "" : email} />;
}

export function Rirekisho({ resume }: { resume: Resume }) {
  const createdAt = getDateParts(resume.createdAt);
  const birthday = formatBirthday(resume.birthDate);
  const historyRows: HistoryRow[] = [
    { kind: "education", text: "学歴" },
    ...resume.education.map((entry) => ({ kind: "entry" as const, entry })),
    { kind: "empty" },
    { kind: "experience", text: "職歴" },
    ...resume.workExperience.map((entry) => ({ kind: "entry" as const, entry })),
    { kind: "end", text: "以上" },
  ];
  const page1HistoryRows = historyRows.slice(0, PAGE1_HISTORY_ROWS);
  const page2HistoryRows = historyRows.slice(PAGE1_HISTORY_ROWS);
  const licenseRows: HistoryRow[] = [
    ...resume.licenses.map((entry) => ({ kind: "entry" as const, entry })),
    { kind: "end", text: "以上" },
  ];

  return (
    <main className="document">
      <section id="floating-preview-page-01" className="doc-paper preview rirekisho page">
        <div className="flex">
          <div className="rirekisho-box1">
            <div className="rirekisho-header">
              <div className="title">履歴書</div>
              <div className="date">
                {createdAt ? (
                  <>
                    <span className="year">{createdAt.year}</span>年
                    <span className="month">{createdAt.month}</span>月
                    <span className="day">{createdAt.day}</span>日
                  </>
                ) : (
                  <span>{formatJapaneseDate(resume.createdAt)}</span>
                )}{" "}
                現在
              </div>
            </div>
            <div className="rirekisho-profile">
              <div className="ruby flex">
                <div className="label">ふりがな</div>
                <div className="input">{resume.kana}</div>
              </div>
              <div className="name flex">
                <div className="label">名前</div>
                <div className="input">{resume.name}</div>
              </div>
              <div className="etc flex">
                <div className="birthday">
                  <span className="year">{birthday.year}</span>年 <span className="month">{birthday.month}</span>月{" "}
                  <span className="day">{birthday.day}</span>日生（満 <span className="age">{resume.age}</span> 歳）
                </div>
                <div className="gender">
                  <span className={resume.gender === "男" ? "male preview-is-checked" : "male"}>男</span>
                  <span>・</span>
                  <span className={resume.gender === "女" ? "female preview-is-checked" : "female"}>女</span>
                </div>
              </div>
            </div>
          </div>
          <div className="rirekisho-photo">
            <div>
              {resume.photoPath && (
                <img
                  src={resume.photoPath}
                  alt="証明写真"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              )}
            </div>
          </div>
        </div>

        <div className="rirekisho-box2">
          <div className="contact-information contact-main flex">
            <ContactAddress label="現住所" kana={resume.addressKana} address={resume.address} />
            <ContactEtc phone={resume.phone} email={resume.email} />
          </div>
          <div className="contact-information contact-sub flex">
            <ContactAddress
              label="連絡先"
              kana={resume.contactAddressKana}
              address={resume.contactAddress}
              emptyComment="(現住所以外に連絡を希望する場合のみ入力)"
            />
            <ContactSubEtc phone={resume.contactPhone} email={resume.contactEmail} />
          </div>
        </div>

        <div className="rirekisho-table rirekisho-history-1">
          <HistoryTable rows={page1HistoryRows} minRows={PAGE1_HISTORY_ROWS} heading="学歴・職歴" />
        </div>
      </section>

      <section id="floating-preview-page-02" className="doc-paper preview rirekisho page">
        <div className="rirekisho-table rirekisho-history-2">
          <HistoryTable rows={page2HistoryRows} minRows={PAGE2_HISTORY_ROWS} heading="学歴・職歴" />
        </div>
        <div className="rirekisho-table rirekisho-skill">
          <HistoryTable rows={licenseRows} minRows={LICENSE_ROWS} heading="免許・資格" />
        </div>
        <div className="rirekisho-pr rirekisho-motivation">
          <div className="rirekisho-jis-pr-reason">
            <div className="label">志望動機・特技・アピールポイントなど</div>
            <div className="input">
              <pre>{resume.motivation}</pre>
            </div>
          </div>
        </div>
        <div className="rirekisho-hope rirekisho-request">
          <div className="label">本人希望欄（特に給料・職種・勤務時間・勤務地・その他について希望があれば記入）</div>
          <div className="input">
            <pre>{resume.requests}</pre>
          </div>
        </div>
      </section>
    </main>
  );
}
