# Builds the two exam forms (private artifacts) from the advanced-practice engine.
import json, re, sys, pathlib

SRC = pathlib.Path(sys.argv[1])          # תרגול מתקדם - Portal.html
OUT = pathlib.Path(sys.argv[2])          # output folder
LEGEND_URL = ("https://moshezelinger.github.io/powerbi-life-sciences-course/project/claude/"
              "%D7%94%D7%9B%D7%A0%D7%94%20%D7%9C%D7%9E%D7%91%D7%97%D7%9F%20%D7%94%D7%9E%D7%A2%D7%A9%D7%99/"
              "%D7%9E%D7%A7%D7%A8%D7%90%20Portal%20%D7%9C%D7%9E%D7%91%D7%97%D7%9F.pdf")

SPECIES = {
    "PP": ["עכבר הכיס המדברי", "Desert pocket mouse", "*Chaetodipus penicillatus*"],
    "RM": ["עכבר הקציר המערבי", "Western harvest mouse", "*Reithrodontomys megalotis*"],
    "PB": ["עכבר הכיס של ביילי", "Bailey's pocket mouse", "*Chaetodipus baileyi*"],
    "DO": ["חולדת הקנגורו של אורד", "Ord's kangaroo rat", "*Dipodomys ordii*"],
}
ALL_SPECIES = [["`PP`","עכבר הכיס המדברי","Desert pocket mouse","*Chaetodipus penicillatus*"],["`DM`","חולדת הקנגורו של מריאם","Merriam's kangaroo rat","*Dipodomys merriami*"],["`PB`","עכבר הכיס של ביילי","Bailey's pocket mouse","*Chaetodipus baileyi*"],["`OT`","עכבר החגבים הדרומי","Southern grasshopper mouse","*Onychomys torridus*"],["`DO`","חולדת הקנגורו של אורד","Ord's kangaroo rat","*Dipodomys ordii*"],["`PE`","עכבר הקקטוס","Cactus mouse","*Peromyscus eremicus*"],["`RM`","עכבר הקציר המערבי","Western harvest mouse","*Reithrodontomys megalotis*"],["`NA`","חולדת העצים לבנת הגרון","White-throated woodrat","*Neotoma albigula*"]]
MONTH_HE = {1: "ינואר", 2: "פברואר", 9: "ספטמבר"}

# each form has its own colour, so the teacher can tell the forms apart at a glance
FORMS = {
    "A": {"he": "א", "sp": ["PP", "RM"], "m": [2, 9],
          "light": "--lead: #9c452f; --lead-text: #9c452f; --lead-soft: rgba(156, 69, 47, 0.09); --on-lead: #ffffff; --focus: #236d75;",
          "dark": "--lead: #e6a080; --lead-text: #e6a080; --lead-soft: rgba(230, 160, 128, 0.12); --on-lead: #241f1b; --focus: #e3b65b;"},
    "B": {"he": "ב", "sp": ["PB", "DO"], "m": [1, 9],
          "light": "--lead: #236d75; --lead-text: #236d75; --lead-soft: rgba(35, 109, 117, 0.09); --on-lead: #ffffff; --focus: #236d75;",
          "dark": "--lead: #8dc4c7; --lead-text: #8dc4c7; --lead-soft: rgba(141, 196, 199, 0.12); --on-lead: #241f1b; --focus: #e3b65b;"},
}
PRACTICE_LIGHT = "--lead: #0e7c72; --lead-text: #0a5c54; --lead-soft: rgba(14, 124, 114, 0.10); --on-lead: #ffffff; --focus: #0a5c54;"
PRACTICE_DARK = "--lead: #3cc4b4; --lead-text: #3cc4b4; --lead-soft: rgba(60, 196, 180, 0.16); --on-lead: #0e0e0f; --focus: #ffca08;"
# English names stay bold but plain: no grey chip, no monospace; sub-items get room to breathe
EXAM_CSS = (".dl a { font-weight: 700; }\n"
            "code, .ltr { font-family: inherit; font-size: 1em; font-weight: 700; background: none; padding: 0; border-radius: 0; }\n"
            ".t-sub { margin: 8px 0 0; padding-inline-start: 1.3em; display: grid; gap: 8px; line-height: 1.7; }\n"
            ".t-sub li::marker { color: var(--lead-text); }\n"
            "body { border-top: 10px solid var(--lead); }\n")


EXAM_CSS += ".bonus-task > summary { cursor: pointer; font-weight: 700; padding: 6px 0; } .bonus-content { padding-top: 8px; }\n"


EXAM_CSS += ".exam-overview, .graph-routes { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; } .exam-overview { margin: 20px 0; padding: 16px; border: 1px solid var(--rule); border-radius: 12px; background: var(--card); } .exam-overview h2 { font-size: 1.15rem; } .graph-routes { border: 0; padding: 12px 0; min-width: 0; } .graph-route { min-width: 0; border: 1px solid var(--rule); border-radius: 12px; padding: 14px; } .route-label { display: flex; align-items: center; gap: 8px; font-weight: 700; cursor: pointer; } .graph-route:has(input:checked) { border: 2px solid var(--lead); } .task-points { display: inline-block; font-size: .9rem; font-weight: 700; color: var(--lead-text); margin-bottom: 6px; } @media(max-width:650px) { .exam-overview, .graph-routes { grid-template-columns: 1fr; } }\n"


EXAM_CSS += ".exam-progress { display:flex; align-items:center; gap:10px; margin:12px 0; font-size:.85rem; } .exam-progress progress { flex:1; width:100%; height:14px; accent-color:var(--lead); } .exam-progress span { min-width:3em; text-align:center; }\n"

# Arizona palette; shared surfaces, with a distinct accent for each exam form.
ARIZONA_LIGHT = """
color-scheme: light;
--paper: #f5ebdd; --paper-line: rgba(86, 62, 42, .035); --card: #fffbf5;
--ink: #302820; --ink-2: #51463b; --ink-3: #665747;
--rule: #d7c7b3; --chip: #ecdfcd;
--tape: #e3b65b; --tape-ink: #70501c; --tape-soft: rgba(227,182,91,.18); --on-tape: #302820;
--cactus: #47634c; --cactus-soft: rgba(71,99,76,.09); --turquoise: #236d75; --heading: #9c452f;
--shadow: 0 1px 2px rgba(78,48,25,.05), 0 6px 18px rgba(78,48,25,.05);
"""
ARIZONA_DARK = """
color-scheme: dark;
--paper: #241f1b; --paper-line: rgba(245,235,221,.025); --card: #332b25;
--ink: #f5ebdd; --ink-2: #e0cfbb; --ink-3: #c5b39f;
--rule: #615143; --chip: #44382e;
--tape: #e3b65b; --tape-ink: #e3b65b; --tape-soft: rgba(227,182,91,.13); --on-tape: #302820;
--cactus: #a5c29b; --cactus-soft: rgba(165,194,155,.10); --turquoise: #8dc4c7; --heading: #e6a080;
--shadow: none;
"""
EXAM_CSS += (":root {" + ARIZONA_LIGHT + "}\n"
             '@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {' + ARIZONA_DARK + "} }\n"
             ':root[data-theme="dark"] {' + ARIZONA_DARK + "}\n"
             "h1, h2, h3 { color: var(--heading); }\n"
             "a { color: var(--turquoise); }\n"
             ".task input[type=checkbox], .checks input, .subm input { accent-color: var(--cactus); }\n"
             '.task[data-done="1"] { background: var(--cactus-soft); }\n'
             ".exam-progress progress { accent-color: var(--turquoise); border-radius: 999px; overflow: hidden; }\n"
             ".exam-progress progress::-webkit-progress-bar { background: var(--chip); border-radius: 999px; }\n"
             ".exam-progress progress::-webkit-progress-value { background: var(--turquoise); border-radius: 999px; }\n"
             ".exam-progress progress::-moz-progress-bar { background: var(--turquoise); border-radius: 999px; }\n")


def config(form):
    F = FORMS[form]; he = F["he"]; s1, s2 = F["sp"]; m1, m2 = F["m"]
    n1, n2 = SPECIES[s1][0], SPECIES[s2][0]
    w1, w2 = MONTH_HE[m1], MONTH_HE[m2]
    file = f"`EX_{form}_Portal_{{{{name}}}}.pbix`"
    docx = f"`EX_{form}_Portal_{{{{name}}}}.docx`"
    chart_titles = [f"לכידות של {name}, {w1} מול {w2}, 2016 עד 2026" for name in (n1, n2)]
    x_title = f"חודש ({m1} = {w1}, {m2} = {w2})"
    check_table = "בדקו אם משהו השתנה בטבלה."
    return {
        "mode": "exam", "form": form, "formHe": he,
        "fileId": f"exam-2-{form}-portal", "storageKey": f"pbi-exam2-{form}-portal-v1",
        "jsonMarker": f"EXAM2_{form}_PORTAL_ANSWERS_JSON",
        "badge": f"מבחן, טור {he}",
        "eyebrow": "מבחן מעשי ב-Power BI",
        "title": "כיצד עונות השנה משפיעות על פעילות המכרסמים השונים בשמורת פורטל?",
        "lede": "שאלת חקר אחת ובניית דוח. המבחן מבוסס על הפעולות שתרגלתם. סמנו כל הנחיה לאחר שסיימתם אותה, כדי לעקוב אחר ההתקדמות שלכם.",
        "overview": {"required": ["ניקוי הנתונים ב-Power Query.", "בניית דוח עם מסנן חודש, כרטיס וגרף.", "מענה על שתי השאלות.", "הגשת מסמך Word עם הצילומים והסיכום."],
                     "optional": ["בניית מטריצה לפי חודש ומין.", "בניית שני גרפים במקום גרף אחד.", "עיצוב שמקל על הקריאה."]},
        "meta": [],
        "nav": [["brief", "הנתונים"], ["pq", "הכנת הנתונים"], ["rq", "הדוח"], ["titles", "כותרות"], ["bonus", "עיצוב"], ["shots", "צילומי הדוח"], ["qs", "שאלות"], ["submit", "הגשה"]],
        "scoring": None,
        "brief": {
            "kicker": f"Portal: מכרסמים במדבר אריזונה, טור {he}",
            "data": {"text": "מאגר הנתונים Portal_rodents_2016_2026.xlsx, להורדה", "href": "https://raw.githubusercontent.com/moshezelinger/powerbi-life-sciences-course/main/project/claude/%D7%94%D7%9B%D7%A0%D7%94%20%D7%9C%D7%9E%D7%91%D7%97%D7%9F%20%D7%94%D7%9E%D7%A2%D7%A9%D7%99/Portal_rodents_2016_2026.xlsx", "file": "Portal_rodents_2016_2026.xlsx"},
            "download": {"text": "המקרא המלא של הנתונים, להורדה (PDF)", "href": LEGEND_URL},
            "legend": [
                {"id": "legend-cols", "title": "מקרא: ארבע העמודות שנשארות", "open": True,
                 "head": ["עמודה בקובץ", "שם בעברית", "מה יש בה"],
                 "rows": [["`recordID`", "מזהה לכידה", "מספר מזהה שונה לכל שורה בקובץ. לאחר הניקוי, כל שורה מייצגת לכידה אחת."],
                          ["`month`", "חודש", "החודש שבו נערך סבב הלכידה, מ-1 (ינואר) עד 12 (דצמבר)."],
                          ["`period`", "סבב", "מספר סבב הלכידה. בכל סבב נלכדות הרבה חיות, ולכן אותו מספר מופיע בהרבה שורות. מספר שלילי: השורה נרשמה מחוץ לסבבים הקבועים."],
                          ["`species`", "מין", "קוד של שתי אותיות. תא ריק: הציבו מלכודות ולא נלכדה אף חיה."]]},
                {"id": "legend-months", "title": "מקרא: החודשים",
                 "note": "באריזונה החורף בדצמבר עד פברואר, והקיץ ביוני עד ספטמבר.",
                 "head": ["מספר", "חודש", "מספר", "חודש"],
                 "rows": [["1", "ינואר", "7", "יולי"], ["2", "פברואר", "8", "אוגוסט"], ["3", "מרץ", "9", "ספטמבר"], ["4", "אפריל", "10", "אוקטובר"], ["5", "מאי", "11", "נובמבר"], ["6", "יוני", "12", "דצמבר"]]},
                {"id": "legend-species", "title": "מקרא: המינים הנפוצים",
                 "note": "בקובץ מופיע הקוד. `NA` הוא קוד של מין, ולא תא ריק.",
                 "head": ["קוד", "שם בעברית", "שם באנגלית", "שם מדעי"],
                 "rows": ALL_SPECIES},
                {"id": "legend-rules", "title": "מקרא: כללי החוקרים לניקוי",
                 "head": ["כלל"],
                 "rows": [["שורה עם סבב שלילי לא נכנסת לניתוח."], ["שורה בלי קוד מין אינה לכידה, ולא נספרת."]]},
            ],
            "general": [
                "עבודה עצמית בלבד. דוחות זהים לא ייבדקו.",
                {"t": "שמרו את קובץ ה-Word ואת קובץ Power BI לפי התבניות הבאות (נקודה מסעיף שמות הקבצים):",
                 "s": ["קובץ Power BI: " + file + ".", "קובץ Word: " + docx + ".",
                       "במסמך Word הדביקו את צילום Power Query ואת צילומי כל התצוגות שלכם. בסוף הדביקו את הסיכום של פרק 3."]},
                {"t": "בכל צילום מסך צלמו את כל החלון, ולא רק חלק ממנו.",
                 "s": ["ודאו ששם קובץ Power BI נראה בצילום.", "חשוב לוודא שאין חלקים מוסתרים, למשל חלון אחר שמכסה חלק מהמסך."]},
            ],
        },
        "sections": [
            {"id": "pq", "title": "פרק 1: הכנת הנתונים ב-Power Query (15 נקודות)",
             "sub": "עושים את כל הצעדים ב-Power Query, לפני שבונים את הדוח.",
             "tasks": [
                 {"id": "pq-1", "t": "טענו את `Portal_rodents_2016_2026.xlsx` ופתחו אותו ב-Power Query."},
                 {"id": "pq-2", "pts": 3, "t": "השאירו רק ארבע עמודות: `recordID`, `month`, `period` ו-`species`. מחקו את כל השאר.", "s": [check_table]},
                 {"id": "pq-3", "pts": 3, "t": "הסירו את השורות שבהן הערך בעמודה `period` שלילי.", "s": [check_table]},
                 {"id": "pq-4", "pts": 3, "t": "הסירו את השורות שבהן התא בעמודה `species` ריק.", "s": [check_table]},
                 {"id": "pq-5", "pts": 2, "t": "שנו את סוג הנתונים של ארבע העמודות ל-`Text`.",
                  "s": ["`recordID` ו-`period`: אלה מספרים מזהים, ולא כמויות. לא מחברים אותם ולא מחשבים להם ממוצע.",
                        "חשוב: משנים את `period` ל-`Text` רק אחרי שהסרתם את הערכים השליליים שבה. כל עוד העמודה מספרית, קל לסנן את מה שקטן מ-0.",
                        "`month`: נשווה רק שני חודשים, ולא נציג את כל החודשים לפי הסדר.",
                        "`species`: קודים של מינים."]},
                 {"id": "pq-6", "pts": 2, "t": "תנו לכל אחת מארבע העמודות שם בעברית.", "s": ["השמות נמצאים במקרא העמודות."]},
                 {"id": "pq-7", "pts": 2, "t": f"בעמודת המין שימו שם בעברית לכל אחד משני קודי המינים של שאלת החקר: `{s1}` ו-`{s2}`.",
                  "s": ["השמות נמצאים במקרא המינים.", "שאר הקודים נשארים כמו שהם."]},
                 {"id": "pq-8", "t": "צילום מסך 1: צלמו את כל חלון Power Query (2 נקודות מסעיף הצילומים).",
                  "s": ["ודאו שבצילום נראים הטבלה, כל שלבי העבודה ברשימת Applied Steps ושם הקובץ.",
                        "הדביקו את הצילום במסמך ה-Word."]},
             ]},
            {"id": "rq", "title": "פרק 2: עמוד הדוח (50 נקודות)",
             "sub": "חובה: מסנן חודש, כרטיס וגרף אחד. המטריצה והגרף הנוסף הם בונוס. מסננים מין בגרף בלבד; הכרטיס כולל את כל סבבי הדיגום בחודשים שנבחרו.",
             "rq": {"label": "הנחיה מרכזית",
                    "question": f"השוו בין {w1} ל{w2}, כשכל חודש כולל את כל השנים ואת כל החלקות יחד. האם ההשפעה זהה בשני המינים?",
                    "names": {"head": ["קוד", "שם בעברית", "שם באנגלית", "שם מדעי"], "rows": [[f"`{s}`"] + SPECIES[s] for s in F["sp"]]},
                    "page": "עונה", "show": []},
             "tasks": [
                 {"id": "rq-q", "pts": 5, "t": f"כתבו בראש העמוד: \"האם העונה משפיעה על מספר הלכידות של {n1} ושל {n2}?\""},
                 {"id": "rq-1", "pts": 6, "t": f"צרו מסנן חודש ובחרו רק {m1} ו-{m2}.",
                  "s": ["כותרת: \"בחירת חודשים\". המסנן ישפיע על כל הרכיבים שתבנו בעמוד."]},
                 {"id": "rq-4", "pts": 8, "t": "צרו כרטיס עם ערך אחד: כמות סבבי דיגום כוללת.",
                  "s": ["הוסיפו את העמודה \"סבב\" ובחרו חישוב מתאים לספירת סבבים.",
                        "שם הערך: \"כמות סבבי דיגום כוללת\". כותרת: \"סבבי הדיגום בחודשים שנבחרו\".",
                        "בחרו כל חודש בנפרד ובדקו שהערך מתעדכן. החזירו את הבחירה לשני החודשים."]},
                 {"id": "rq-5", "accordion": True, "optional": True, "t": "בונוס: מטריצה לפי חודש ומין (5 נקודות)",
                  "table": {"head": ["אזור", "מה מציגים"], "rows": [["Rows", "חודש"], ["Columns", "מין"], ["Values", "מספר לכידות"]]},
                  "s": [f"סננו במטריצה בלבד את {n1} ואת {n2}. בחרו חישוב מתאים לספירת הלכידות.",
                        "נדרש סינון נפרד לרכיבים: במטריצה שני מינים, בגרף המין המתאים, ובכרטיס אין סינון מין.",
                        "כותרת: \"לכידות לפי חודש ומין\"."]},
                 {"id": "rq-2", "pts": 21, "t": "בנו גרף עמודות מקובץ ובחרו אחת משתי האפשרויות.",
                  "s": ["חודש בציר X ומספר לכידות בציר Y. אין צורך במקרא.",
                        f"בגרף הראשון סננו את {n1}, ברמת הגרף בלבד.",
                        "הציגו ערך מעל כל עמודה וסדרו את החודש המוקדם לפני המאוחר."],
                  "routes": [
                      {"value": "single", "label": "גרף אחד בכל לשונית (חובה)", "s": [f"הכפילו את לשונית הדוח. תנו ללשונית אחת את השם \"{n1}\" ולשנייה את השם \"{n2}\".", "בכל לשונית הציגו את החיה המתאימה."]},
                      {"value": "double", "label": "שני גרפים (+5 נקודות בונוס)", "accordionTitle": "הנחיות לבונוס שני גרפים",
                       "s": ["צרו גרף נפרד לכל מין, עם סינון נפרד לכל גרף ברמת הגרף בלבד וכותרת מתאימה."]},
                  ]},
                 {"id": "rq-3", "t": "כתבו כותרות שמתאימות למין המוצג בגרף.",
                  "s": [f"כשמוצג {n1}: \"{chart_titles[0]}\".", f"כשמוצג {n2}: \"{chart_titles[1]}\".",
                        f"ציר X: \"{x_title}\". ציר Y: \"מספר לכידות\".",
                        "ציר Y מתחיל באפס. התאימו את כותרת הגרף למין המוצג בכל לשונית."]},
                 {"id": "rq-6", "t": "אם יש רווחים גדולים בין העמודות, בדקו שהעמודה \"חודש\" היא מסוג Text."},
                 {"id": "rq-check", "t": "לפני הצילום, בטלו בחירה בעמודות הגרף או בתאי מטריצה, אם הוספתם. השאירו את שני החודשים במסנן."},
             ]},
            {"id": "titles", "title": "פרק 2: כותרות ושמות (10 מתוך 50 נקודות)",
             "tasks": [
                 {"id": "titles-1", "pts": 7, "t": "ודאו שכותרות הצירים ושם הערך בכרטיס תואמים להנחיות."},
                 {"id": "titles-3", "pts": 3, "t": "ודאו שכותרת הגרף מציינת את שם המין המוצג בו."},
             ]},
            {"id": "bonus", "title": "עיצוב (בונוס)",
             "tasks": [
                 {"id": "bonus-design", "accordion": True, "t": "עיצוב שמקל על הקריאה (5 נקודות)",
                  "s": ["הוסיפו קו גבול סביב כל רכיב בדוח (נקודה אחת).",
                        "יישרו את רכיבי הדוח ושמרו על מרווחים אחידים ביניהם (2 נקודות).",
                        "הגדילו את גודל הכתב של הערכים בכרטיס ומעל העמודות, וגם במטריצה אם הוספתם אותה (2 נקודות)."]},
             ]},
            {"id": "shots", "title": "צילומי הדוח",
             "tasks": [
                 {"id": "shot-2", "pts": 2, "t": "תעדו את כל התצוגות שלכם במסך מלא."},
             ]},
            {"id": "qs", "title": "פרק 3: שאלות (30 נקודות)", "sub": "ענו כאן בדף. התשובות נשמרות אוטומטית בדפדפן ומופיעות בסיכום שבתחתית הדף.",
             "qs": [
                 {"id": f"{form}.Q1", "type": "choice", "pts": 8,
                  "q": "בכרטיס מופיע מספר סבבי הדיגום. איזה חישוב של העמודה \"סבב\" נותן אותו?",
                  "options": [
                      {"id": "A", "text": "Count (Distinct): כל סבב נספר פעם אחת, אף שהוא מופיע בהרבה שורות."},
                      {"id": "B", "text": "Count: כל שורה של סבב נספרת, כי כל שורה בקובץ היא סבב נפרד."},
                      {"id": "C", "text": "Sum: מספרי הסבבים מתחברים, וכך מתקבל מספר הסבבים בכל חודש."},
                      {"id": "D", "text": "Average: הממוצע של מספרי הסבבים הוא מספר הסבבים שנערכו בחודש."}]},
                 {"id": f"{form}.Q3", "type": "open", "pts": 22,
                  "q": "ענו על שאלת החקר במילים שלכם, ב-3 עד 5 משפטים, לפי מה שרואים בדוח.",
                  "criteria": ["תארו בצורה מפורטת את הנתונים והמשמעות שלהם באופן תיאורי, בלי להציע סיבות והשערות."]},
             ],
             "tasksAfter": [{"id": "qs-word", "t": "בסיום, לחצו על \"העתקת הסיכום\" בתחתית הדף והדביקו את הסיכום בסוף מסמך ה-Word."}]},
        ],
        "checklistNote": "לפני ההגשה עברו על הרשימה וסמנו כל שורה שבדקתם. כך תדעו שלא דילגתם על אף חלק.",
        "checklist": [
            "פרק 1: ביצעתי את כל שבעת צעדי ההכנה.",
            "פרק 1: צילמתי את כל חלון Power Query עם Applied Steps ועם שם הקובץ (צילום מסך 1).",
            f"פרק 2: בעמוד הדוח יש מסנן, כרטיס וגרף, ובמסנן מסומנים רק {m1} ו-{m2}.",
            "פרק 2: כתבתי את כל הכותרות והשמות בדיוק כמו בהנחיות.",
            "פרק 2: בדקתי את שני המינים, בגרף אחד או בשני גרפים.",
            "בונוס (לא חובה): מטריצה, גרף נוסף ועיצוב שמקל על הקריאה.",
            "תיעדתי את כל התצוגות שלי במסך מלא.",
            "פרק 3: עניתי על שאלות 1 ו-2.",
            "שמרתי את קובץ Power BI בשם " + file + ".",
            "במסמך Word יש צילום של Power Query, צילומי כל התצוגות ובסוף הסיכום.",
        ],
        "submit": [
            {"t": "העלו את המסמך " + docx + ".",
             "s": ["צילום של Power Query וצילומי כל התצוגות.", "בסוף המסמך: הסיכום שלמטה."]},
        ],
        "summaryTitle": f"מבחן מעשי Portal, טור {he}",
        "bank": [],
        "foot": ["התשובות נשמרות רק בדפדפן הזה. אל תנקו את הדפדפן לפני שהעתקתם את הסיכום למסמך ה-Word."],
    }


PATCHES = [
    ('    p.appendChild(hd);', '    p.appendChild(hd); p.appendChild(sectionProgress(sec));'),
    ('    save();\n  }\n  function renderQuestion(q, n) {', '    save(); updateProgress();\n  }\n  function renderQuestion(q, n) {'),
    ('      var li = el("li", "task");', '      var li = el("li", "task"); li.dataset.optional = t.optional || t.accordion ? "1" : "0";'),
    ('    h.appendChild(vs);', '    var progress = el("div", "exam-progress"), pct = el("span", null, "0%"), bar = document.createElement("progress"); pct.id = "progressPct"; pct.setAttribute("aria-live", "polite"); bar.id = "examProgress"; bar.max = 100; bar.value = 0; bar.setAttribute("aria-label", "התקדמות בסעיפי החובה"); progress.appendChild(bar); progress.appendChild(pct); h.appendChild(progress); h.appendChild(vs);'),
    ('  function refreshSummary() {',
     '  function updateProgress() { var inputs = Array.prototype.filter.call(document.querySelectorAll(".task > input[type=checkbox]"), function (cb) { return cb.parentElement.dataset.optional !== "1" && !(cb.id === "cb-shot-3" && state.chartRoute === "double"); }); var done = inputs.filter(function (cb) { return cb.checked; }).length; var percent = inputs.length ? Math.round(100 * done / inputs.length) : 0; var bar = document.getElementById("examProgress"), label = document.getElementById("progressPct"); if (bar) bar.value = percent; if (label) label.textContent = percent + "%"; updateSectionProgress(); }\n  function sectionProgress(sec) { var wrap = el("div", "exam-progress section-progress"), bar = document.createElement("progress"), label = el("span", null, "0%"); wrap.id = "progress-" + sec.id; bar.max = 100; bar.value = 0; bar.setAttribute("aria-label", "התקדמות: " + sec.title); label.setAttribute("aria-live", "polite"); wrap.appendChild(bar); wrap.appendChild(label); return wrap; }\n  function updateSectionProgress() { C.sections.forEach(function (sec) { var host = document.getElementById(sec.id), wrap = document.getElementById("progress-" + sec.id); if (!host || !wrap) return; var inputs = Array.prototype.filter.call(host.querySelectorAll(".task > input[type=checkbox]"), function (cb) { return (sec.id === "bonus" || cb.parentElement.dataset.optional !== "1") && !(cb.id === "cb-shot-3" && state.chartRoute === "double"); }); var total = inputs.length, done = inputs.filter(function (cb) { return cb.checked; }).length; (sec.qs || []).forEach(function (q) { total++; if (String(state.ans[q.id] || "").trim()) done++; }); var value = total ? Math.round(100 * done / total) : 0; wrap.querySelector("progress").value = value; wrap.querySelector("span").textContent = value + "%"; }); }\n  function refreshSummary() { updateProgress();'),
    ('    h.appendChild(para("lede", C.lede));',
     '    h.appendChild(para("lede", C.lede));\n'
     '    if (C.overview) { var ov = el("div", "exam-overview"); [["חובה", C.overview.required], ["בונוס: 3 משימות × 5 נקודות = 15 נקודות", C.overview.optional]].forEach(function (group) { var col = el("div"); col.appendChild(el("h2", null, group[0])); var ul = el("ul"); group[1].forEach(function (t) { ul.appendChild(el("li", null, t)); }); col.appendChild(ul); ov.appendChild(col); }); h.appendChild(ov); }'),
    ("הסיכום הועתק. הדביקו אותו במטלה במודל.", "הסיכום הועתק. הדביקו אותו בסוף מסמך ה-Word."),
    ("pairs.forEach(function (pair) {\n        var box", "pairs.forEach(function (pair) {\n        if (!pair[1] || !pair[1].length) return;\n        var box"),
    ('body.appendChild(el("span", "t-num", "משימה " + (i + 1)));', 'if (PRACTICE) body.appendChild(el("span", "t-num", "משימה " + (i + 1)));'),
    ('gb.appendChild(el("h3", null, "בכל הקובץ"));', 'gb.appendChild(el("h3", null, PRACTICE ? "בכל הקובץ" : "הנחיות הגשה"));'),
    ("איך נבדקים הקובץ וצילומי המסך בדף הזה (30 נקודות)", "שיטת הניקוד"),
    # the score split has two cells a row: part and points
    ('tbl.innerHTML = "<thead><tr><th>חלק</th><th>מה נבדק</th><th>נקודות</th></tr></thead>";',
     'tbl.innerHTML = "<thead><tr><th>פרק</th><th>נקודות</th></tr></thead>";'),
    # every instruction is numbered and has a checkbox: general rules and the submission list too
    ('var ul = el("ul"); C.brief.general.forEach(function (x) { var li = el("li"); li.appendChild(rich(x)); ul.appendChild(li); }); gb.appendChild(ul);',
     'gb.appendChild(renderTasks(C.brief.general.map(function (x, k) { return typeof x === "string" ? { id: "gen-" + (k + 1), t: x } : { id: "gen-" + (k + 1), t: x.t, s: x.s }; })));'),
    ('var ul = el("ul", "plain-list"); C.submit.forEach(function (x) { var li = el("li"); li.appendChild(rich(x)); ul.appendChild(li); }); s.appendChild(ul);',
     's.appendChild(renderTasks(C.submit.map(function (x, k) { return typeof x === "string" ? { id: "sub-" + (k + 1), t: x } : { id: "sub-" + (k + 1), t: x.t, s: x.s }; })));'),
    ('cb.setAttribute("aria-label", "סיימתי את משימה " + (i + 1));',
     'cb.setAttribute("aria-label", (PRACTICE ? "סיימתי את משימה " : "סיימתי את הנחיה ") + (i + 1));'),
    ('data-mode="practice"', 'data-mode="exam"'),
    # the exam has no pre-submission checklist
    ('    g[0].push({ t: "בדיקה לפני הגשה: סימנתי "', '    if (PRACTICE) g[0].push({ t: "בדיקה לפני הגשה: סימנתי "'),
    # a task can carry short sub-items, one action each
    ('      body.appendChild(para("t-goal", t.t));\n',
     '      var taskRoot = body; if (t.accordion) { var ad = el("details", "bonus-task"), sm = el("summary"), content = el("div", "bonus-content"); sm.appendChild(rich(t.t)); ad.appendChild(sm); ad.appendChild(content); body.appendChild(ad); body = content; } else body.appendChild(para("t-goal", t.t));\n'
     '      if (t.pts != null) body.appendChild(el("span", "task-points", t.pts + " נקודות"));\n'
     '      if (t.why) body.appendChild(para(null, t.why));\n'
     '      if (t.table) { var tw = el("div", "legend-wrap legend"), tt = document.createElement("table"), thd = document.createElement("thead"), thr = document.createElement("tr"), tbd = document.createElement("tbody"); t.table.head.forEach(function (h) { thr.appendChild(el("th", null, h)); }); thd.appendChild(thr); tt.appendChild(thd); t.table.rows.forEach(function (r) { var tr = document.createElement("tr"); r.forEach(function (c) { var td = document.createElement("td"); td.setAttribute("dir", "auto"); td.appendChild(rich(c)); tr.appendChild(td); }); tbd.appendChild(tr); }); tt.appendChild(tbd); tw.appendChild(tt); body.appendChild(tw); }\n'
     '      if (t.s) { var sl = el("ul", "t-sub"); t.s.forEach(function (x) { var li = el("li"); li.appendChild(rich(x)); sl.appendChild(li); }); body.appendChild(sl); }\n'
     '      if (t.routes) { var routes = el("fieldset", "graph-routes"); routes.appendChild(el("legend", null, "בחרו אפשרות אחת")); var routeRows = []; t.routes.forEach(function (route) { var card = el("div", "graph-route"), label = el("label", "route-label"), radio = document.createElement("input"); radio.type = "radio"; radio.name = "chart-route"; radio.value = route.value; radio.checked = state.chartRoute === route.value; label.appendChild(radio); label.appendChild(el("span", null, route.label)); card.appendChild(label); var host = card, detail = null; if (route.accordionTitle) { detail = el("details", "bonus-task"); detail.open = radio.checked; detail.appendChild(el("summary", null, route.accordionTitle)); host = el("div", "bonus-content"); detail.appendChild(host); card.appendChild(detail); } var ul = el("ul", "t-sub"); route.s.forEach(function (text) { var li = el("li"); li.appendChild(rich(text)); ul.appendChild(li); }); host.appendChild(ul); routeRows.push({ radio: radio, detail: detail }); radio.addEventListener("change", function () { state.chartRoute = route.value; save(); updateProgress(); routeRows.forEach(function (row) { if (row.detail) row.detail.open = row.radio.checked; }); }); routes.appendChild(card); }); body.appendChild(routes); }\n'),
    ('      li.appendChild(body); ol.appendChild(li);', '      li.appendChild(taskRoot); ol.appendChild(li);'),
    # part 3 ends with an instruction after the questions
    ('    if (PRACTICE && sec.qs && sec.qs.length) {',
     '    if (sec.tasksAfter) p.appendChild(renderTasks(sec.tasksAfter));\n    if (PRACTICE && sec.qs && sec.qs.length) {'),
    ('nb.appendChild(el("p", "small", "השם משמש בדוגמה לשם קובץ Power BI. לא צריך להעתיק סיכום תשובות."));',
     'nb.appendChild(el("p", "small", PRACTICE ? "השם משמש בדוגמה לשם קובץ Power BI. לא צריך להעתיק סיכום תשובות." : "כתבו את השם, והוא יופיע בשם הקובץ ובסיכום שמגישים."));'),
    ('if (C.brief.intro) { var it = el("div", "intro"); C.brief.intro.forEach(function (t) { it.appendChild(para(null, t)); }); p.appendChild(it); }\n    if (C.brief.build)',
     'if (C.brief.intro) { var it = el("div", "intro"); C.brief.intro.forEach(function (t) { it.appendChild(para(null, t)); }); p.appendChild(it); }\n'
     '    [C.brief.data, C.brief.download].forEach(function (d) { if (!d) return; var dl = el("p", "dl"); var da = el("a", null, d.text); da.href = d.href; if (d.file) { da.setAttribute("download", d.file); } else { da.target = "_blank"; da.rel = "noopener"; } dl.appendChild(da); p.appendChild(dl); });\n'
     '    if (C.brief.build)'),
    ('p.appendChild(el("h2", null, "בדיקה לסיום התרגול"));',
     'p.appendChild(el("h2", null, PRACTICE ? "בדיקה לסיום התרגול" : "בדיקה לפני הגשה"));'),
    ('    app.appendChild(checklistPanel());\n    app.appendChild(footer());',
     '    if (PRACTICE) app.appendChild(checklistPanel());\n    if (!PRACTICE) app.appendChild(submitPanel());\n    app.appendChild(footer());'),
    ('    applyView();\n    // Each research section',
     '    applyView();\n    if (!PRACTICE) refreshSummary();\n    // Each research section'),
    ('    if (sec.intro) { var it = el("div", "intro"); sec.intro.forEach(function (t) { it.appendChild(para(null, t)); }); p.appendChild(it); }\n    if (sec.rq) {',
     '    if (sec.intro) { var it = el("div", "intro"); var il = el("ul", "plain-list"); sec.intro.forEach(function (t) { var li = el("li"); li.appendChild(rich(t)); il.appendChild(li); }); it.appendChild(il); p.appendChild(it); }\n'
     '    if (sec.table) { var tw = el("div", "legend-wrap legend"), tt = document.createElement("table"), thr = document.createElement("tr"); sec.table.head.forEach(function (h) { thr.appendChild(el("th", null, h)); }); var tth = document.createElement("thead"); tth.appendChild(thr); tt.appendChild(tth); var ttb = document.createElement("tbody"); sec.table.rows.forEach(function (r) { var tr = document.createElement("tr"); r.forEach(function (c) { var td = document.createElement("td"); td.setAttribute("dir", "auto"); td.appendChild(rich(c)); tr.appendChild(td); }); ttb.appendChild(tr); }); tt.appendChild(ttb); tw.appendChild(tt); p.appendChild(tw); }\n'
     '    if (sec.rq) {'),
]


def build(form):
    html = SRC.read_text(encoding="utf-8")
    for old, new in PATCHES:
        n = html.count(old)
        if n < 1:
            raise SystemExit("patch not found: " + old[:70])
        html = html.replace(old, new)
    for old, key in ((PRACTICE_LIGHT, "light"), (PRACTICE_DARK, "dark")):
        if old not in html:
            raise SystemExit("colour not found: " + key)
        html = html.replace(old, FORMS[form][key])
    # drop the practice tabs and their CSS
    html = re.sub(r'<style id="practice-tabs-css">.*?</style>\n', '', html, flags=re.S)
    html = re.sub(r'<div class="practice-tabs-wrap">.*?</div>\n', '', html, flags=re.S)
    he = FORMS[form]["he"]
    title = f"מבחן Portal 2, טור {he}"
    html = re.sub(r'<!-- תרגול מתקדם Portal.*?-->', f'<!-- {title}: שאלת חקר אחת על העונה, נבנה מ-build_exam.py מתוך מנוע התרגול המתקדם. המספרים נבדקו מול Portal_rodents_2016_2026.csv. -->', html, count=1, flags=re.S)
    html = html.replace("<title>תרגול מתקדם Portal</title>",
                        f"<title>{title}</title>\n<meta name=\"claude:search\" content=\"דף מבחן מעשי ב-Power BI על נתוני מכרסמים. הנבחן מכין את הנתונים ב-Power Query לפי צעדים, בונה עמוד דוח עם מסנן, שני גרפי עמודות, כרטיס ומטריצה, מצלם את הדוח לפי הנחיות, עונה על שתי שאלות ומעתיק סיכום למסמך Word. עיצוב כרטיסים בעברית מימין לשמאל.\">")
    lines = html.split("\n")
    i = next(k for k, l in enumerate(lines) if l.startswith("var CONFIG = "))
    cfg = config(form)
    lines[i] = "var CONFIG = " + json.dumps(cfg, ensure_ascii=False) + ";"
    html = "\n".join(lines)
    html = html.replace("</style>\n</head>", EXAM_CSS + "</style>\n</head>", 1)
    (OUT / f"exam_{form}.html").write_text(html, encoding="utf-8")


OUT.mkdir(parents=True, exist_ok=True)
for f in FORMS:
    build(f)
print("ok")
