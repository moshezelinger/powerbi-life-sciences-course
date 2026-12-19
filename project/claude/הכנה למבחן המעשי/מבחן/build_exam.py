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
          "light": "--lead: #4f46b8; --lead-text: #3e3597; --lead-soft: rgba(79, 70, 184, 0.09); --on-lead: #ffffff; --focus: #3e3597;",
          "dark": "--lead: #a5a0f0; --lead-text: #a5a0f0; --lead-soft: rgba(165, 160, 240, 0.16); --on-lead: #0e0e0f; --focus: #ffca08;"},
    "B": {"he": "ב", "sp": ["PB", "DO"], "m": [1, 9],
          "light": "--lead: #b0275e; --lead-text: #8f1d4b; --lead-soft: rgba(176, 39, 94, 0.08); --on-lead: #ffffff; --focus: #8f1d4b;",
          "dark": "--lead: #f29cbf; --lead-text: #f29cbf; --lead-soft: rgba(242, 156, 191, 0.16); --on-lead: #0e0e0f; --focus: #ffca08;"},
}
PRACTICE_LIGHT = "--lead: #0e7c72; --lead-text: #0a5c54; --lead-soft: rgba(14, 124, 114, 0.10); --on-lead: #ffffff; --focus: #0a5c54;"
PRACTICE_DARK = "--lead: #3cc4b4; --lead-text: #3cc4b4; --lead-soft: rgba(60, 196, 180, 0.16); --on-lead: #0e0e0f; --focus: #ffca08;"
# English names stay bold but plain: no grey chip, no monospace; sub-items get room to breathe
EXAM_CSS = (".dl a { font-weight: 700; }\n"
            "code, .ltr { font-family: inherit; font-size: 1em; font-weight: 700; background: none; padding: 0; border-radius: 0; }\n"
            ".t-sub { margin: 8px 0 0; padding-inline-start: 1.3em; display: grid; gap: 8px; line-height: 1.7; }\n"
            ".t-sub li::marker { color: var(--lead-text); }\n"
            "body { border-top: 10px solid var(--lead); }\n")


def config(form):
    F = FORMS[form]; he = F["he"]; s1, s2 = F["sp"]; m1, m2 = F["m"]
    n1, n2 = SPECIES[s1][0], SPECIES[s2][0]
    w1, w2 = MONTH_HE[m1], MONTH_HE[m2]
    file = f"`EX_{form}_Portal_{{{{name}}}}.pbix`"
    docx = f"`EX_{form}_Portal_{{{{name}}}}.docx`"
    chart_title = f"מספר הלכידות של {n1} ושל {n2}, {w1} מול {w2}, 2016 עד 2026"
    x_title = f"חודש ({m1} = {w1}, {m2} = {w2})"
    check_table = "בדקו אם משהו השתנה בטבלה."
    return {
        "mode": "exam", "form": form, "formHe": he,
        "fileId": f"exam-2-{form}-portal", "storageKey": f"pbi-exam2-{form}-portal-v1",
        "jsonMarker": f"EXAM2_{form}_PORTAL_ANSWERS_JSON",
        "badge": f"מבחן, טור {he}",
        "eyebrow": "מבחן מעשי ב-Power BI",
        "title": "כיצד עונות השנה משפיעות על פעילות המכרסמים השונים בשמורת פורטל?",
        "lede": "שאלת חקר אחת ועמוד דוח אחד. המבחן מבוסס על הפעולות שתרגלתם. סמנו כל הנחיה לאחר שסיימתם אותה, כדי לעקוב אחר ההתקדמות שלכם.",
        "meta": [],
        "nav": [["brief", "הנתונים"], ["pq", "הכנת הנתונים"], ["rq", "הדוח"], ["titles", "כותרות"], ["bonus", "בונוס"], ["shots", "צילומי הדוח"], ["qs", "שאלות"], ["submit", "הגשה"]],
        "scoring": {
            "rows": [["פרק 1: הכנת הנתונים ב-Power Query", "15"],
                     ["פרק 2: עמוד הדוח (מסנן, גרף, כרטיס וטבלה)", "35"],
                     ["פרק 2: כותרות, שמות וצבעים", "15"],
                     ["צילומי מסך ושמות הקבצים", "5"],
                     ["פרק 3: שאלות 1 ו-2", "10"],
                     ["פרק 3: שאלה 3", "20"],
                     ["בונוס: עיצוב שמקל לקרוא", "5"]],
            "note": "ניקוד הבסיס הוא 100 נקודות, ומהן 50 על עמוד הדוח. הבונוס מוסיף עד 5 נקודות. הציון המרבי הוא 100.",
        },
        "rubricHere": [
            ["הכנת הנתונים", "ארבע עמודות בלבד (3); אין ערכים שליליים בעמודה \"סבב\" (3); אין שורות בלי מין (3); סוג נתונים מתאים לכל עמודה (2); שמות העמודות בעברית לפי המקרא (2); שני המינים בשמות המלאים, ושאר הקודים לא שונו (2)", 15],
            ["עמוד הדוח", "מסנן של החודש עם שני החודשים, והוא משפיע על הגרף, הכרטיס והטבלה (6); גרף עמודות מקובץ: חודש בציר X, מספר לכידות בציר Y, מין במקרא, ורק שני המינים (12); כרטיס עם שני ערכים נכונים (8); טבלה עם שורה לכל חודש וערכים נכונים (9)", 35],
            ["כותרות, שמות וצבעים", "כותרת לכל רכיב בדוח ושאלת החקר בתיבת טקסט, בדיוק כמו בהנחיה (5); כותרות הצירים והמקרא (4); שמות הערכים בכרטיס והעמודות בטבלה (3); כל מין בצבע אחר, ושני הצבעים שונים מברירת המחדל (3)", 15],
            ["צילומי מסך", "שמות הקבצים האישיים (1); צילום מסך 1: כל חלון Power Query, עם Applied Steps ושם הקובץ (1); צילום מסך 2: כל עמוד הדוח עם שם הקובץ (1); צילומי מסך 3 עד 6: הגרף והטבלה לכל מין בכל חודש (2)", 5],
        ],
        "brief": {
            "kicker": f"Portal: מכרסמים במדבר אריזונה, טור {he}",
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
                {"t": "שמרו את קובץ ה-Word ואת קובץ Power BI לפי התבניות הבאות:",
                 "s": ["קובץ Power BI: " + file + ".", "קובץ Word: " + docx + ".",
                       "בקובץ ה-Word הדביקו את צילומי המסך לפי המספר שלהם, מצילום מסך 1 עד צילום מסך 6, ובסופו את הסיכום של פרק 3."]},
                {"t": "בכל צילום מסך צלמו את כל החלון, ולא רק חלק ממנו.",
                 "s": ["ודאו ששם קובץ Power BI נראה בצילום.", "חשוב לוודא שאין חלקים מוסתרים, למשל חלון אחר שמכסה חלק מהמסך."]},
            ],
        },
        "sections": [
            {"id": "pq", "title": "פרק 1: הכנת הנתונים ב-Power Query (15 נקודות)",
             "sub": "עושים את כל הצעדים ב-Power Query, לפני שבונים את הדוח.",
             "tasks": [
                 {"id": "pq-1", "t": "טענו את `Portal_rodents_2016_2026.xlsx` ופתחו אותו ב-Power Query."},
                 {"id": "pq-2", "t": "השאירו רק ארבע עמודות: `recordID`, `month`, `period` ו-`species`. מחקו את כל השאר.", "s": [check_table]},
                 {"id": "pq-3", "t": "הסירו את השורות שבהן הערך בעמודה `period` שלילי.", "s": [check_table]},
                 {"id": "pq-4", "t": "הסירו את השורות שבהן התא בעמודה `species` ריק.", "s": [check_table]},
                 {"id": "pq-5", "t": "שנו את סוג הנתונים של ארבע העמודות ל-`Text`.",
                  "s": ["`recordID` ו-`period`: אלה מספרים מזהים, ולא כמויות. לא מחברים אותם ולא מחשבים להם ממוצע.",
                        "חשוב: משנים את `period` ל-`Text` רק אחרי שהסרתם את הערכים השליליים שבה. כל עוד העמודה מספרית, קל לסנן את מה שקטן מ-0.",
                        "`month`: נשווה רק שני חודשים, ולא נציג את כל החודשים לפי הסדר.",
                        "`species`: קודים של מינים."]},
                 {"id": "pq-6", "t": "תנו לכל אחת מארבע העמודות שם בעברית.", "s": ["השמות נמצאים במקרא העמודות."]},
                 {"id": "pq-7", "t": f"בעמודת המין שימו שם בעברית לכל אחד משני קודי המינים של שאלת החקר: `{s1}` ו-`{s2}`.",
                  "s": ["השמות נמצאים במקרא המינים.", "שאר הקודים נשארים כמו שהם."]},
                 {"id": "pq-8", "t": "צילום מסך 1: צלמו את כל חלון Power Query.",
                  "s": ["ודאו שבצילום נראים הטבלה, כל שלבי העבודה ברשימת Applied Steps ושם הקובץ.",
                        "הדביקו את הצילום במסמך ה-Word."]},
             ]},
            {"id": "rq", "title": "פרק 2: עמוד הדוח (50 נקודות)",
             "sub": "מה צריך להופיע בעמוד הדוח (35 נקודות). כתבו את הכותרות בדיוק כמו כאן. בניית גרף מתבססת על בנייה של טבלה וכרטיס, שמציגים את המספרים עצמם. אחר כך מוסיפים מסנן ובודקים שהמספרים השתנו כמצופה. כלל אחד מלווה את כל הפרק: הטבלה והכרטיס בודקים כמה דגמו, ולכן סופרים בהם את כל המינים יחד. הגרף משווה בין שני המינים.",
             "rq": {"label": "הנחיה מרכזית",
                    "question": f"השוו בין {w1} ל{w2}, כשכל חודש כולל את כל השנים ואת כל החלקות יחד. האם ההשפעה זהה בשני המינים?",
                    "names": {"head": ["קוד", "שם בעברית", "שם באנגלית", "שם מדעי"], "rows": [[f"`{s}`"] + SPECIES[s] for s in F["sp"]]},
                    "page": "עונה", "show": []},
             "tasks": [
                 {"id": "rq-q", "t": f"העתיקו לעמוד הדוח, בתיבת טקסט, את שאלת החקר הזאת: \"האם העונה משפיעה על מספר הלכידות של {n1} ושל {n2}?\"",
                  "s": ["כדי שמי שקורא את הדוח יידע על איזו שאלה הוא עונה, אנו כותבים אותה בראש העמוד."]},
                 {"id": "rq-5", "t": "צרו טבלה עם שורה לכל חודש, ותנו לעמודות שלה את השמות האלה:",
                  "s": ["כדי לדעת אם מותר להשוות בין החודשים, עלינו לבדוק קודם כמה סבבי דיגום נערכו בכל חודש וכמה לכידות היו בהם.",
                        "\"חודש\", \"סבבי דיגום\" ו\"לכידות, כל המינים יחד\".",
                        "לא מוסיפים לטבלה את העמודה \"מין\". הטבלה סופרת את הלכידות של כל המינים יחד, ואת המינים משווים בגרף.",
                        "בשלב הזה מופיעים בטבלה כל החודשים. זה בסדר: את שני החודשים בוחרים בהמשך, במסנן.",
                        "כותרת: \"כל הלכידות לפי חודשים וסבבים\"."]},
                 {"id": "rq-4", "t": "צרו כרטיס עם שני ערכים, ותנו להם את השמות האלה: \"סבבי דיגום\" ו\"לכידות, כל המינים יחד\".",
                  "s": ["כדי לראות במבט אחד כמה דגמו בסך הכול, אנו מסכמים בכרטיס את שני הנתונים של הטבלה.",
                        "בחרו לכל ערך עמודה וחישוב מתאימים.",
                        "כותרת: \"מאמץ הדגימה בחודשים שנבחרו\"."]},
                 {"id": "rq-1", "t": "צרו מסנן לעמודה \"חודש\".",
                  "s": ["כדי להשוות רק בין שני החודשים של שאלת החקר, עלינו לסנן את כל העמוד לפי חודש.",
                        f"סמנו בו רק את {m1} ו-{m2}.",
                        "בדקו: בטבלה נשארות שתי שורות, והכרטיס מסכם רק את שני החודשים.",
                        "כותרת: \"בחירת חודשים\"."]},
                 {"id": "rq-2", "t": "צרו גרף עמודות מקובץ (Clustered column chart).",
                  "s": ["כדי לענות על שאלת החקר, עלינו להשוות את מספר הלכידות של כל מין בין שני החודשים.",
                        "ציר X: \"חודש\". ציר Y: מספר הלכידות. מקרא: \"מין\".",
                        "השאירו בגרף רק את שני המינים של שאלת החקר. סננו אותם בגרף בלבד, כדי שהטבלה והכרטיס ימשיכו לספור את כל המינים."]},
                 {"id": "rq-3", "t": "כתבו לגרף את הכותרות.",
                  "s": ["כדי שהקורא יבין את הגרף בלי הסבר נוסף, כל ציר מקבל שם שאומר מה הוא מראה.",
                        f"כותרת: \"{chart_title}\".", f"ציר X: \"{x_title}\".", "ציר Y: \"מספר לכידות\".", "מקרא: \"מין\"."]},
                 {"id": "rq-6", "t": "אם בגרף יש רווחים גדולים בין העמודות, בדקו שסוג הנתונים של העמודה \"חודש\" הוא `Text`, כמו בפרק 1."},
             ]},
            {"id": "titles", "title": "פרק 2: כותרות, שמות וצבעים (15 מתוך 50 נקודות)",
             "sub": "הטבלה מראה דוגמאות להחלפה.",
             "tasks": [
                 {"id": "titles-1", "t": "ודאו שכל הכותרות והשמות בעמוד הדוח כתובים בדיוק לפי ההנחיות שבפרק 2."},
                 {"id": "titles-2", "t": "התאימו צבע לכל מין בגרף, שונה מהצבעים ש-Power BI בוחר מעצמו."},
                 {"id": "titles-3", "t": "ודאו ששני המינים מופיעים בשמות המלאים בעברית."},
             ],
             "table": {"head": ["מה Power BI כותב מעצמו", "מה כותבים במקום"],
                       "rows": [["`Count of מזהה לכידה by חודש and מין`", chart_title],
                                ["כותרת ציר Y בגרף", "מספר לכידות"],
                                ["השם האוטומטי של חישוב מספר סבבי הדיגום", "סבבי דיגום"],
                                [f"`{s1}`", n1]]}},
            {"id": "bonus", "badge": "בונוס", "badgeCls": "bonus", "title": "עיצוב שמקל לקרוא (עד 5 נקודות)",
             "sub": "הבונוס אינו חובה.",
             "tasks": [
                 {"id": "bonus-1", "t": "הוסיפו קו גבול סביב כל רכיב בעמוד הדוח (נקודה אחת)."},
                 {"id": "bonus-2", "t": "הציגו מעל כל עמודה בגרף את הערך שלה (2 נקודות)."},
                 {"id": "bonus-3", "t": "הגדילו את הערכים בכרטיס, בטבלה ומעל העמודות, כך שאפשר לקרוא אותם בלי להתקרב למסך (2 נקודות)."},
             ]},
            {"id": "shots", "title": "צילומי מסך של עמוד הדוח",
             "sub": "מצלמים בסוף פרק 2, אחרי הכותרות, הצבעים והבונוס. כל צילום נכנס למסמך ה-Word לפי המספר שלו.",
             "tasks": [
                 {"id": "shot-2", "t": "צילום מסך 2: כל עמוד הדוח.",
                  "s": [f"במסנן מסומנים רק {m1} ו-{m2}.", "צלמו את כל חלון Power BI, כך ששם הקובץ נראה."]},
                 {"id": "shot-3-6", "t": "צילומי מסך 3 עד 6: הגרף והטבלה לכל מין בכל חודש.",
                  "s": ["במסנן סמנו חודש אחד בלבד.",
                        "בגרף לחצו על העמודה של המין. הטבלה תציג רק את המין הזה.",
                        "צלמו את כל חלון Power BI, כך שהגרף והטבלה נראים במלואם.",
                        f"צילום מסך 3: {n1}, {w1} ({m1}).",
                        f"צילום מסך 4: {n1}, {w2} ({m2}).",
                        f"צילום מסך 5: {n2}, {w1} ({m1}).",
                        f"צילום מסך 6: {n2}, {w2} ({m2})."]},
                 {"id": "shot-back", "t": f"בסיום החזירו את המסנן ל-{m1} ו-{m2}, ולחצו בגרף על אזור ריק כדי לבטל את בחירת המין."},
             ]},
            {"id": "qs", "title": "פרק 3: שאלות (30 נקודות)", "sub": "ענו כאן בדף. התשובות נשמרות אוטומטית בדפדפן ומופיעות בסיכום שבתחתית הדף.",
             "qs": [
                 {"id": f"{form}.Q1", "type": "choice", "pts": 5,
                  "q": "בכרטיס ובטבלה מופיע מספר סבבי הדיגום. איזה חישוב של העמודה \"סבב\" נותן אותו?",
                  "options": [
                      {"id": "A", "text": "Count (Distinct): כל סבב נספר פעם אחת, אף שהוא מופיע בהרבה שורות."},
                      {"id": "B", "text": "Count: כל שורה של סבב נספרת, כי כל שורה בקובץ היא סבב נפרד."},
                      {"id": "C", "text": "Sum: מספרי הסבבים מתחברים, וכך מתקבל מספר הסבבים בכל חודש."},
                      {"id": "D", "text": "Average: הממוצע של מספרי הסבבים הוא מספר הסבבים שנערכו בחודש."}]},
                 {"id": f"{form}.Q2", "type": "choice", "pts": 5,
                  "q": f"ב{w1} וב{w2} נערכו 10 סבבי דיגום בכל חודש. איך משווים נכון את מספר הלכידות בין שני החודשים?",
                  "options": [
                      {"id": "A", "text": "סופרים את הלכידות (Count) ומשווים ישירות, כי מספר סבבי הדיגום בשני החודשים שווה."},
                      {"id": "B", "text": "מחברים את מזהי הלכידה (Sum), כי הסכום גדל ככל שיש יותר לכידות בחודש."},
                      {"id": "C", "text": "מחשבים ממוצע של מזהי הלכידה (Average), כי חודשים שונים תמיד צריך למצע."},
                      {"id": "D", "text": "מחלקים את מספר הלכידות במספר החודש, כי חודש מאוחר יותר בשנה מקבל יותר."}]},
                 {"id": f"{form}.Q3", "type": "open", "pts": 20,
                  "q": "ענו על שאלת החקר במילים שלכם, ב-3 עד 5 משפטים, לפי מה שרואים בדוח.",
                  "criteria": [
                      "לכל מין בנפרד: האם יש השפעה, ובאיזו עונה הוא נלכד יותר.",
                      "מספרים מהדוח: מספר הלכידות של כל מין בכל אחד משני החודשים.",
                      "ציינו פי כמה השתנה מספר הלכידות בכל מין בין שני החודשים. השוו בין המינים וציינו באיזה מהם ההשפעה חזקה יותר, כלומר אצל מי מספר הלכידות השתנה פי יותר, בלי קשר לכיוון.",
                      "למה ההשוואה הוגנת: כמה סבבי דיגום נערכו בכל חודש.",
                      "תארו רק את הנתונים שבדוח, בלי סיבות, השערות או מסקנות."]},
             ],
             "tasksAfter": [{"id": "qs-word", "t": "בסיום, לחצו על \"העתקת הסיכום\" בתחתית הדף והדביקו את הסיכום בסוף מסמך ה-Word."}]},
        ],
        "checklistNote": "לפני ההגשה עברו על הרשימה וסמנו כל שורה שבדקתם. כך תדעו שלא דילגתם על אף חלק.",
        "checklist": [
            "פרק 1: ביצעתי את כל שבעת צעדי ההכנה.",
            "פרק 1: צילמתי את כל חלון Power Query עם Applied Steps ועם שם הקובץ (צילום מסך 1).",
            f"פרק 2: בעמוד הדוח יש מסנן, גרף עמודות, כרטיס וטבלה, ובמסנן מסומנים רק {m1} ו-{m2}.",
            "פרק 2: כתבתי את כל הכותרות והשמות בדיוק כמו בהנחיות.",
            "פרק 2: כל מין בגרף בצבע משלו, שונה מהצבעים ש-Power BI בחר.",
            "בונוס (לא חובה): קווי גבול, ערכים מעל העמודות וערכים גדולים.",
            "צילמתי את עמוד הדוח (צילום מסך 2) ואת הגרף והטבלה לכל מין בכל חודש (צילומי מסך 3 עד 6).",
            "פרק 3: עניתי על שאלות 1, 2 ו-3.",
            "שמרתי את קובץ Power BI בשם " + file + ".",
            "במסמך ה-Word יש את צילומי מסך 1 עד 6 לפי הסדר, ובסוף את הסיכום.",
        ],
        "submit": [
            {"t": "העלו את המסמך " + docx + ".",
             "s": ["צילומי מסך 1 עד 6, לפי הסדר.", "בסוף המסמך: הסיכום שלמטה."]},
        ],
        "summaryTitle": f"מבחן מעשי Portal, טור {he}",
        "bank": [],
        "foot": ["התשובות נשמרות רק בדפדפן הזה. אל תנקו את הדפדפן לפני שהעתקתם את הסיכום למסמך ה-Word."],
    }


PATCHES = [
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
     '      body.appendChild(para("t-goal", t.t));\n      if (t.s) { var sl = el("ul", "t-sub"); t.s.forEach(function (x) { var li = el("li"); li.appendChild(rich(x)); sl.appendChild(li); }); body.appendChild(sl); }\n'),
    # part 3 ends with an instruction after the questions
    ('    if (PRACTICE && sec.qs && sec.qs.length) {',
     '    if (sec.tasksAfter) p.appendChild(renderTasks(sec.tasksAfter));\n    if (PRACTICE && sec.qs && sec.qs.length) {'),
    ('nb.appendChild(el("p", "small", "השם משמש בדוגמה לשם קובץ Power BI. לא צריך להעתיק סיכום תשובות."));',
     'nb.appendChild(el("p", "small", PRACTICE ? "השם משמש בדוגמה לשם קובץ Power BI. לא צריך להעתיק סיכום תשובות." : "כתבו את השם, והוא יופיע בשם הקובץ ובסיכום שמגישים."));'),
    ('if (C.brief.intro) { var it = el("div", "intro"); C.brief.intro.forEach(function (t) { it.appendChild(para(null, t)); }); p.appendChild(it); }\n    if (C.brief.build)',
     'if (C.brief.intro) { var it = el("div", "intro"); C.brief.intro.forEach(function (t) { it.appendChild(para(null, t)); }); p.appendChild(it); }\n'
     '    if (C.brief.download) { var dl = el("p", "dl"); var da = el("a", null, C.brief.download.text); da.href = C.brief.download.href; da.target = "_blank"; da.rel = "noopener"; dl.appendChild(da); p.appendChild(dl); }\n'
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
                        f"<title>{title}</title>\n<meta name=\"claude:search\" content=\"דף מבחן מעשי ב-Power BI על נתוני מכרסמים. הנבחן מכין את הנתונים ב-Power Query לפי צעדים, בונה עמוד דוח עם מסנן, גרף עמודות, כרטיס וטבלה, מצלם את הדוח לפי הנחיות, עונה על שלוש שאלות ומעתיק סיכום למסמך Word. עיצוב כרטיסים בעברית מימין לשמאל.\">")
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
