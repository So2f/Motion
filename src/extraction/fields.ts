import { normalize } from "@/domain/application";

/** A value read in the email, and whether independent clues agree on it. */
export type Field = { value: string; sure: boolean };

/** Job boards and hiring tools write on behalf of companies: they are never the company. */
const PLATFORMS =
  /^(linkedin|indeed|greenhouse|lever|smartrecruiters|teamtailor|workable|ashby(hq)?|(my)?workday(jobs)?|wttj|welcome ?(to ?the ?jungle|kit)|hellowork|glassdoor|apec|france ?travail|recruitee|icims|taleo|successfactors|jobvite|bamboohr|personio|flatchr|monster|cadremploi|meteojob)$/;
const MAILBOXES =
  /^(gmail|outlook|hotmail|yahoo|icloud|proton(mail)?|orange|free|laposte|live)$/;
const TEAM_WORDS =
  /(^|\s)(l'|the )?([ée]quipe|team|service|recrutement|recruitment|recruiting|careers?|hiring|talents?|acquisition|rh|hr|ressources humaines|human resources|jobs?|emploi|carri[èe]res?|no-?reply|ne pas r[ée]pondre)(?=\s|$)/giu;

/** Comparable form of a company name: "Acme Labs SAS" and "acme-labs" are equal. */
export function companyKey(name: string): string {
  return normalize(name)
    .replace(/\b(sas|sasu|sarl|sa|eurl|inc|ltd|llc|gmbh|group|groupe)\b/g, " ")
    .replace(/&|\b(et|and)\b/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, "");
}

const NAME_END = String.raw`(?=\s*(?:$|[\n!?;:,(]|\.(?:\s|$)|\s-\s|\s(?:a|est|has|is|et vous|et nous|en tant que|and)\s))`;
const COMPANY_PATTERNS = [
  String.raw`\b(?:chez|au sein de|rejoindre|int[ée]r[êe]t (?:que vous portez|port[ée]) [àa]|(?:envoy[ée]e|transmise) [àa])\s+`,
  String.raw`\b(?:at|applying to|sent to|application to|interest in|offer from|update from|interview with)\s+`,
].map(
  // Names start with a capital or a digit, which leaves out "at this time".
  (lead) =>
    new RegExp(
      String.raw`${lead}(?!The |Our |Your )([\p{Lu}\d][^\n!?;:,()]{1,60}?)${NAME_END}`,
      "gu",
    ),
);

export function findCompany(
  from: string,
  subject: string,
  text: string,
): Field | null {
  const { names, domain } = parseSender(from);
  const domainKey = domain ? companyKey(domain) : "";
  const mentioned = COMPANY_PATTERNS.flatMap((pattern) =>
    [subject, text].flatMap((part) =>
      [...part.matchAll(pattern)].map((match) => match[1].trim()),
    ),
  ).filter((name) => !PLATFORMS.test(normalize(name)));

  // The sender's name wins when its domain or the message confirms it.
  const keys = new Set(mentioned.map(companyKey));
  const confirmed = names.find(
    (name) => companyKey(name) === domainKey || keys.has(companyKey(name)),
  );
  if (confirmed) return { value: confirmed, sure: true };

  const mention = mentioned.find((name) => companyKey(name) === domainKey);
  if (mention) return { value: mention, sure: true };

  // The signature often repeats the sender's name.
  const lines = new Set(
    text.split("\n").map((line) => companyKey(line.replace(TEAM_WORDS, " "))),
  );
  const signed = names.find((name) => lines.has(companyKey(name)));
  if (signed) return { value: signed, sure: true };

  const counts = mentioned.filter(
    (name) => companyKey(name) === companyKey(mentioned[0]),
  );
  if (mentioned.length > 0)
    return { value: mentioned[0], sure: counts.length > 1 };
  if (names.length > 0) return { value: names[0], sure: false };
  return null;
}

/** Possible company names in the sender, and the name part of its domain. */
function parseSender(from: string): { names: string[]; domain: string | null } {
  const address = /<?([^\s<>@]+)@([\w.-]+)>?\s*$/.exec(from);
  const label = from
    .replace(/<[^>]*>\s*$/, "")
    .replace(/^"|"$/g, "")
    .trim();
  const domainLabels = (address?.[2] ?? "")
    .toLowerCase()
    .split(".")
    .slice(0, -1);
  const domain =
    domainLabels.findLast(
      (part) => !/^(co|com|org|net|gouv)$/.test(part) && part.length > 1,
    ) ?? "";
  const isCompanyDomain =
    domain !== "" && !PLATFORMS.test(domain) && !MAILBOXES.test(domain);

  const base = label.includes("@")
    ? ""
    : label.replace(/\s+(via|par)\s+.*$/i, "");
  // "Léo (Acme)", "Léo - Acme", "Léo @ Acme", "Léo from Acme", "Léo de chez Acme"
  const parts = base.split(
    /\s*[()|@]\s*|\s+-\s+|\s+(?:from|at|chez|de chez)\s+/i,
  );
  // Only tried along with the full name: "Banque de France" must stay whole.
  const afterDe = /\s(?:de\s+|d')(.+)$/i.exec(base)?.[1];

  const mailbox = normalize(address?.[1] ?? "").split(/[._-]/);
  const isPerson = (name: string) => {
    const words = normalize(name).split(/\s+/);
    return words.length <= 3 && words[0] === mailbox[0];
  };
  const names = [...parts.reverse(), base, afterDe ?? ""]
    .filter((name) => !isPerson(name))
    .map((name) => name.replace(TEAM_WORDS, " ").replace(/\s+/g, " ").trim())
    .map((name) => name.replace(/^(de|d'|of)\s*/i, "").replace(/[\s,:-]+$/, ""))
    .filter((name) => name.length > 1 && !PLATFORMS.test(normalize(name)));
  return {
    names: [...new Set(names)],
    domain: isCompanyDomain ? domain : null,
  };
}

const TITLE = String.raw`(?:«\s*|")?([\p{L}\d.][^\n!?;:,«»"]{1,80}?)`;
const TITLE_END = String.raw`(?=\s*(?:$|[\n!?;:,«»"(]|\.(?:\s|$)|\s-\s|\s(?:chez|au sein|at|a|est|nous|et (?:vous|nous)|in|has|was|is|and|pour lequel)\s|\s(?:le|du|on)\s\d))`;
const of = String.raw`(?:de\s+la\s+|de\s+|d'|:\s*)?`;
const TITLE_PATTERNS = [
  String.raw`\b(?:au|le|du|un) poste\s+${of}${TITLE}${TITLE_END}`,
  String.raw`\bposte\s+(?:de\s+|d'|:\s*)${TITLE}${TITLE_END}`,
  String.raw`(?:à|pour) l'offre\s+(?:d'emploi\s+)?${of}${TITLE}${TITLE_END}`,
  String.raw`en tant que?\s*(?:qu')?${TITLE}${TITLE_END}`,
  // The title cannot contain "the": "the time to interview for the Data Analyst role".
  String.raw`\b(?:the|our)\s+((?:(?!\b(?:the|our)\b)[^\n!?;:,«»"]){2,80}?)\s+(?:position|role|job)\b`,
  String.raw`\bposition of\s+${TITLE}${TITLE_END}`,
  String.raw`\b(?:application|applying|applied|interview|challenge) for\s+(?:the\s+)?${TITLE}${TITLE_END}`,
].map((source) => new RegExp(source, "giu"));

/** Never part of a job title. */
const SENTENCE_WORDS =
  /\b(candidatures?|entretiens?|interviews?|merci|thank|thanks|nous|vous|votre|your|our|notre|this|ce|cette|next steps?)\b/;
/** Can be part of one ("Chef d'équipe"), but in a subject they usually describe the message. */
const SUBJECT_WORDS =
  /\b(applications?|applying|recrutement|reception|confirmation|reponse|suite|process|received|recue|update|steps?|invitation|offer|equipe|team)\b/;

export function findJobTitle(
  subject: string,
  text: string,
  company: string | null,
): Field | null {
  for (const pattern of TITLE_PATTERNS) {
    for (const part of [text, subject]) {
      for (const match of part.matchAll(pattern)) {
        const title = cleanTitle(match[1], company);
        if (title) return { value: title, sure: true };
      }
    }
  }

  // Job boards write the title on its own line, right above the company.
  const key = company && companyKey(company);
  const lines = text.split("\n").filter(Boolean);
  const companyLine = lines.findIndex(
    (line, i) =>
      i > 0 &&
      key &&
      line.includes(" · ") &&
      companyKey(line.split(" · ")[0]) === key,
  );
  const above = cleanTitle(lines[companyLine - 1], company);
  if (above) return { value: above, sure: true };

  // "Votre candidature - Comptable", "Candidature Comptable - Acme", "Comptable at Acme"
  const parts = subject.split(/\s+-\s+|\s*:\s+|\s+(?:at|chez)\s+/);
  // A subject in one piece is a sentence, not a title.
  for (const part of parts.length > 1 ? parts : []) {
    const title = cleanTitle(part.replace(/^candidature\s+/i, ""), company);
    if (title && !SUBJECT_WORDS.test(normalize(title)))
      return {
        value: title,
        sure: /candidature|application|entretien|interview/i.test(subject),
      };
  }
  return null;
}

function cleanTitle(
  raw: string | undefined,
  company: string | null,
): string | null {
  if (!raw) return null;
  const title = raw
    .replace(/\s*[([]?\b[hf]\s*\/\s*[hf]\b(\s*\/\s*[xn]\b)?[)\]]?/gi, "")
    .replace(/\s*\((m\/w\/d|m\/f|f\/m|cdi|cdd|stage|alternance)\)/gi, "")
    .replace(/\s+(position|role|job)$/i, "")
    .replace(/[\s.,:()-]+$/, "")
    .trim();
  if (title.length < 2 || title.split(" ").length > 10) return null;
  if (SENTENCE_WORDS.test(normalize(title))) return null;
  if (company && companyKey(title) === companyKey(company)) return null;
  return title.charAt(0).toUpperCase() + title.slice(1);
}
