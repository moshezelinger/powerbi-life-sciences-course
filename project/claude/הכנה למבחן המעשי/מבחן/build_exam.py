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

FORMS = {
    "A": {"he": "א", "sp": ["PP", "RM"], "m": [2, 9]},
    "B": {"he": "ב", "sp": ["PB", "DO"], "m": [1, 9]},
}


def config(form):
    F = FORMS[form]; he = F["he"]; s1, s2 = F["sp"]; m1, m2 = F["m"]
    n1, n2 = SPECIES[s1][0], SPECIES[s2][0]
    w1, w2 = MONTH_HE[m1], MONTH_HE[m2]
    file = f"`EX_{form}_Portal_{{{{name}}}}.pbix`"
    chart_title = f"מספר הלכידות של {n1} ושל {n2}, {w1} מול {w2}, 2016 עד 2026"
    x_title = f"חודש ({m1} = {w1}, {m2} = {w2})"
    return {
        "mode": "exam", "form": form, "formHe": he,
        "fileId": f"exam-2-{form}-portal", "storageKey": f"pbi-exam2-{form}-portal-v1",
        "jsonMarker": f"EXAM2_{form}_PORTAL_ANSWERS_JSON",
        "badge": f"מבחן, טור {he}",
        "eyebrow": "מבחן מעשי ב-Power BI",
        "title": "מבחן: האם העונה משפיעה על המכרסמים?",
        "lede": "שאלת חקר אחת ועמוד דוח אחד. המבחן מבוסס על הפעולות שתרגלתם. סמנו כל הנחיה לאחר שסיימתם אותה, כדי לעקוב אחר ההתקדמות שלכם.",
        "meta": [["קובץ", file], ["נתונים", "`Portal_rodents_2016_2026.csv` (בלי `_update`)"]],
        "nav": [["brief", "הנתונים"], ["pq", "הכנת הנתונים"], ["rq", "הדוח"], ["titles", "כותרות"], ["bonus", "בונוס"], ["shot2", "צילום הדוח"], ["qs", "שאלות"], ["check", "בדיקה"], ["submit", "הגשה"]],
        "scoring": {
            "rows": [["חלק 1: הכנת הנתונים ב-Power Query", "15"],
                     ["חלק 2: עמוד הדוח (Slicer, גרף, כרטיס וטבלה)", "35"],
                     ["חלק 2: כותרות, שמות וצבעים", "15"],
                     ["שני צילומי מסך ושם הקובץ", "5"],
                     ["חלק 3: שאלות 1 ו-2", "10"],
                     ["חלק 3: שאלה 3", "20"],
                     ["בונוס: עיצוב שמקל לקרוא", "5"]],
            "note": "ניקוד הבסיס הוא 100 נקודות, ומהן 50 על עמוד הדוח. הבונוס מוסיף עד 5 נקודות. הציון המרבי הוא 100.",
        },
        "rubricHere": [
            ["הכנת הנתונים", "ארבע עמודות בלבד (3); אין ערכים שליליים בעמודה \"סבב\" (3); אין שורות בלי מין (3); סוג נתונים מתאים לכל עמודה (2); שמות בעברית לארבע העמודות (2); שמות המינים המלאים במקום שני הקודים, ושאר הקודים לא שונו (2)", 15],
            ["עמוד הדוח", "מסנן (Slicer) של החודש עם שני החודשים, והוא משפיע על הגרף, הכרטיס והטבלה (6); גרף עמודות מקובץ: חודש בציר X, מספר לכידות בציר Y, מין במקרא, ורק שני המינים (12); כרטיס עם שני ערכים נכונים (8); טבלה עם שורה לכל חודש וערכים נכונים (9)", 35],
            ["כותרות, שמות וצבעים", "כותרת לכל רכיב בדוח, בדיוק כמו בהנחיה (5); כותרות הצירים והמקרא (4); שמות הערכים בכרטיס והעמודות בטבלה (3); כל מין בצבע אחר, ושני הצבעים שונים מברירת המחדל (3)", 15],
            ["צילומי מסך", "שם הקובץ האישי (2); צילום מלא של Power Query אחרי הכנת הנתונים, ובו כל Applied Steps, וצילום מלא של הדוח, ובשניהם רואים את שם הקובץ (3)", 5],
        ],
        "brief": {
            "kicker": f"Portal: מכרסמים במדבר אריזונה, טור {he}",
            "intro": [
                "פעם בחודש חוקרי Portal מציבים מלכודות ב-24 חלקות, במשך שני לילות. זה סבב לכידה. כל חיה שנלכדת נרשמת בשורה, עם קוד המין שלה. בקובץ לכידות מ-2016 עד 2026.",
                "במבחן בודקים אם מין מסוים נלכד יותר בחורף או בקיץ. כדי שההשוואה תהיה הוגנת, בודקים גם כמה סבבי לכידה נערכו בכל חודש.",
                "המבחן בנוי משלושה חלקים: מכינים את הנתונים, בונים עמוד דוח אחד ועונים על שלוש שאלות. ההנחיות מפרטות מה נדרש בכל חלק. לביצוע הפעולות היעזרו במה שתרגלתם.",
                "כדאי לקרוא את כל הדף לפני שמתחילים. אם אתם מתקשים בהנחיה מסוימת, אפשר להמשיך להנחיה שאינה תלויה בה ולחזור אליה בהמשך. בסוף הדף יש רשימת בדיקה שעוזרת לוודא שלא שכחתם כלום.",
            ],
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
                "שמרו את הקובץ בשם " + file + ". ודאו ששם הקובץ נראה בכל צילום מסך.",
                "צילום מסך מלא: כל החלון, לא חלק ממנו.",
            ],
        },
        "sections": [
            {"id": "pq", "title": "חלק 1: הכנת הנתונים ב-Power Query (15 נקודות)",
             "sub": "עושים את כל הצעדים ב-Power Query, לפני שבונים את הדוח. סמנו כל צעד שסיימתם.",
             "tasks": [
                 {"id": "pq-1", "t": "טענו את `Portal_rodents_2016_2026.csv` ופתחו אותו ב-Power Query."},
                 {"id": "pq-2", "t": "השאירו רק ארבע עמודות: `recordID`, `month`, `period` ו-`species`. את כל השאר מחקו.", "e": "בטבלה 4 עמודות."},
                 {"id": "pq-3", "t": "הסירו את השורות שבהן הערך בעמודה `period` שלילי. שורות אלה נרשמו מחוץ לסבבי הלכידה הקבועים."},
                 {"id": "pq-4", "t": "הסירו את השורות שבהן התא בעמודה `species` ריק. בשורות אלה לא נלכדה אף חיה.", "e": "אחרי שני צעדי הניקוי נשארות 14,492 שורות."},
                 {"id": "pq-5", "t": "בדקו שסוג הנתונים מתאים לכל עמודה."},
                 {"id": "pq-6", "t": "שנו את שמות העמודות: `recordID` ל\"מזהה לכידה\", `month` ל\"חודש\", `period` ל\"סבב\" ו-`species` ל\"מין\"."},
                 {"id": "pq-7", "t": f"בעמודה \"מין\" החליפו את הקוד `{s1}` ב\"{n1}\" ואת הקוד `{s2}` ב\"{n2}\". שאר הקודים נשארים כמו שהם."},
                 {"id": "pq-8", "t": "צילום מסך 1: צלמו את כל חלון Power Query. ודאו שבצילום נראים הטבלה, כל שלבי העבודה ברשימת Applied Steps ושם הקובץ."},
             ]},
            {"id": "rq", "title": "חלק 2: עמוד הדוח (50 נקודות)",
             "rq": {"label": "שאלת החקר",
                    "question": f"האם העונה משפיעה על מספר הלכידות של {n1} ({s1}) ושל {n2} ({s2})? השוו בין {w1} ({m1}) ל{w2} ({m2}), כשכל חודש כולל את כל השנים ואת כל החלקות יחד. האם ההשפעה זהה בשני המינים?",
                    "names": {"head": ["קוד", "שם בעברית", "שם באנגלית", "שם מדעי"], "rows": [[f"`{s}`"] + SPECIES[s] for s in F["sp"]]},
                    "page": "עונה",
                    "showTitle": "מה צריך להופיע בעמוד הדוח (35 נקודות). את הכותרות כתבו בדיוק כמו כאן.",
                    "ordered": True,
                    "show": [
                        f"צרו מסנן (Slicer) לעמודה \"חודש\" וסמנו בו רק את החודשים {m1} ו-{m2}. בחירת החודשים במסנן צריכה להשפיע על הגרף, הכרטיס והטבלה. כותרת: \"בחירת חודשים\".",
                        f"צרו גרף עמודות מקובץ (Clustered column chart): \"חודש\" בציר X, מספר הלכידות בציר Y ו\"מין\" במקרא. הציגו בגרף רק את שני המינים של שאלת החקר. הכרטיס והטבלה צריכים לכלול את כל המינים.",
                        f"כתבו לגרף את הכותרות האלה. כותרת: \"{chart_title}\". כותרת ציר X: \"{x_title}\". כותרת ציר Y: \"מספר לכידות\". כותרת המקרא: \"מין\".",
                        "צרו כרטיס אחד המציג שני ערכים עבור שני החודשים שנבחרו יחד: מספר סבבי הלכידה מתוך העמודה \"סבב\", ומספר הלכידות של כל המינים מתוך העמודה \"מזהה לכידה\". שמות הערכים: \"סבבי לכידה\" ו\"לכידות, כל המינים\". כותרת: \"מאמץ הדגימה בחודשים שנבחרו\". אם הכרטיס שלכם מקבל רק ערך אחד, השתמשו ב-Multi-row card.",
                        "צרו טבלה ובה שורה נפרדת לכל אחד משני החודשים שנבחרו. בכל שורה הציגו את החודש, את מספר סבבי הלכידה ואת מספר הלכידות של כל המינים באותו חודש. כותרות העמודות: \"חודש\", \"סבבי לכידה\" ו\"לכידות, כל המינים\". כותרת: \"סבבי לכידה ולכידות בכל חודש, כל המינים\".",
                    ]}},
            {"id": "titles", "title": "חלק 2: כותרות, שמות וצבעים (15 מתוך 50 נקודות)",
             "sub": "קורא שלא מכיר את הנתונים צריך להבין מה מוצג, בלי לשאול. העתיקו את הכותרות והשמות בדיוק לפי ההנחיות בחלק 2. הטבלה שלהלן מציגה דוגמאות להחלפת השמות האוטומטיים.",
             "intro": [
                 "העתיקו לכל רכיב בדוח את הכותרת המדויקת שניתנה לו בחלק 2.",
                 "העתיקו גם את כותרות הצירים והמקרא, את שמות הערכים בכרטיס ואת שמות העמודות בטבלה, בדיוק לפי ההנחיות בחלק 2.",
                 "כל מין בגרף בצבע משלו, ושני הצבעים שונים מהצבעים ש-Power BI בוחר מעצמו.",
                 "ודאו ששני המינים של שאלת החקר מופיעים בשמותיהם המלאים בעברית, כפי שניתנו בחלק 1, הנחיה 7.",
             ],
             "table": {"head": ["מה Power BI כותב מעצמו", "מה כותבים במקום"],
                       "rows": [["`Count of מזהה לכידה by חודש and מין`", chart_title],
                                ["כותרת ציר Y בגרף", "מספר לכידות"],
                                ["השם האוטומטי של חישוב מספר סבבי הלכידה", "סבבי לכידה"],
                                [f"`{s1}`", n1]]}},
            {"id": "bonus", "badge": "בונוס", "badgeCls": "bonus", "title": "עיצוב שמקל לקרוא (עד 5 נקודות)",
             "sub": "הבונוס נותן נקודות על עיצוב שעוזר לקורא, גם לקורא שמתקשה לראות. הבונוס אינו חובה. אפשר לקבל עד 5 נקודות על שלושת פריטי העיצוב הבאים.",
             "intro": [
                 "קו גבול סביב כל רכיב בעמוד הדוח (1).",
                 "הערך של כל עמודה בגרף כתוב מעליה (2).",
                 "הערכים בכרטיס, בטבלה ומעל העמודות גדולים מספיק כדי לקרוא אותם בלי להתקרב למסך (2).",
             ]},
            {"id": "shot2", "title": "צילום מסך 2: עמוד הדוח",
             "sub": "מצלמים בסוף חלק 2, אחרי הכותרות, הצבעים והבונוס אם בחרתם לעשות אותו.",
             "tasks": [{"id": "shot-2", "t": f"צילום מסך 2: צלמו את כל חלון Power BI כשעמוד הדוח מוצג ובמסנן מסומנים רק החודשים {m1} ו-{m2}. ודאו ששם הקובץ נראה בצילום."}]},
            {"id": "qs", "title": "חלק 3: שאלות (30 נקודות)", "sub": "ענו כאן בדף. התשובות נשמרות אוטומטית בדפדפן ומופיעות בסיכום להגשה שבתחתית הדף.",
             "qs": [
                 {"id": f"{form}.Q1", "type": "choice", "pts": 5,
                  "q": "בכרטיס ובטבלה מופיע מספר סבבי הלכידה. איזה חישוב של העמודה \"סבב\" נותן אותו?",
                  "options": [
                      {"id": "A", "text": "Count (Distinct): כל סבב נספר פעם אחת, אף שהוא מופיע בהרבה שורות."},
                      {"id": "B", "text": "Count: כל שורה של סבב נספרת, כי כל שורה בקובץ היא סבב נפרד."},
                      {"id": "C", "text": "Sum: מספרי הסבבים מתחברים, וכך מתקבל מספר הסבבים בכל חודש."},
                      {"id": "D", "text": "Average: הממוצע של מספרי הסבבים הוא מספר הסבבים שנערכו בחודש."}]},
                 {"id": f"{form}.Q2", "type": "choice", "pts": 5,
                  "q": f"ב{w1} וב{w2} נערכו 10 סבבי לכידה בכל חודש. איך משווים נכון את מספר הלכידות בין שני החודשים?",
                  "options": [
                      {"id": "A", "text": "סופרים את הלכידות (Count) ומשווים ישירות, כי מספר סבבי הלכידה בשני החודשים שווה."},
                      {"id": "B", "text": "מחברים את מזהי הלכידה (Sum), כי הסכום גדל ככל שיש יותר לכידות בחודש."},
                      {"id": "C", "text": "מחשבים ממוצע של מזהי הלכידה (Average), כי חודשים שונים תמיד צריך למצע."},
                      {"id": "D", "text": "מחלקים את מספר הלכידות במספר החודש, כי חודש מאוחר יותר בשנה מקבל יותר."}]},
                 {"id": f"{form}.Q3", "type": "open", "pts": 20,
                  "q": "ענו על שאלת החקר במילים שלכם, ב-3 עד 5 משפטים, לפי מה שרואים בדוח.",
                  "criteria": [
                      "לכל מין בנפרד: האם יש השפעה, ובאיזו עונה הוא נלכד יותר.",
                      "מספרים מהדוח: מספר הלכידות של כל מין בכל אחד משני החודשים.",
                      "ציינו פי כמה השתנה מספר הלכידות בכל מין בין שני החודשים. השוו בין המינים וציינו באיזה מהם ההשפעה חזקה יותר, כלומר אצל מי מספר הלכידות השתנה פי יותר, בלי קשר לכיוון.",
                      "למה ההשוואה הוגנת: כמה סבבי לכידה נערכו בכל חודש.",
                      "בססו את התשובה על הנתונים המוצגים בדוח. הימנעו מהסברים ביולוגיים שאינם נתמכים בנתונים אלה."]},
             ]},
        ],
        "checklistNote": "לפני ההגשה עברו על הרשימה וסמנו כל שורה שבדקתם. כך תדעו שלא דילגתם על אף חלק.",
        "checklist": [
            "חלק 1: ביצעתי את כל שבעת צעדי ההכנה, ונשארו 14,492 שורות.",
            "חלק 1: צילמתי את Power Query עם כל הצעדים ועם שם הקובץ (צילום מסך 1).",
            f"חלק 2: בעמוד הדוח יש מסנן (Slicer), גרף עמודות, כרטיס וטבלה, ובמסנן מסומנים רק {m1} ו-{m2}.",
            "חלק 2: כתבתי את כל הכותרות, כותרות הצירים, המקרא, שמות הערכים בכרטיס ושמות העמודות בטבלה, בדיוק כמו בהנחיה.",
            "חלק 2: כל מין בגרף בצבע משלו, שונה מהצבעים ש-Power BI בחר.",
            "בונוס (לא חובה): קווי גבול, ערכים מעל העמודות וערכים גדולים.",
            "חלק 2: צילמתי את כל עמוד הדוח עם שם הקובץ, אחרי העיצוב (צילום מסך 2).",
            "חלק 3: עניתי על שאלות 1, 2 ו-3.",
            "שמרתי את הקובץ בשם " + file + ".",
            "העתקתי את הסיכום והדבקתי אותו במטלה.",
        ],
        "submit": [
            "העלו את הקובץ " + file + ".",
            "העלו את צילום מסך 1: Power Query אחרי הכנת הנתונים.",
            f"העלו את צילום מסך 2: עמוד הדוח, כשבמסנן מסומנים {m1} ו-{m2}.",
            "העתיקו את הסיכום שלמטה והדביקו אותו בתיבת הטקסט של המטלה.",
        ],
        "summaryTitle": f"מבחן מעשי Portal, טור {he}",
        "bank": [],
        "foot": ["התשובות נשמרות רק בדפדפן הזה. אל תנקו את הדפדפן לפני שהעתקתם את הסיכום."],
    }


PATCHES = [
    ("pairs.forEach(function (pair) {\n        var box", "pairs.forEach(function (pair) {\n        if (!pair[1] || !pair[1].length) return;\n        var box"),
    ('body.appendChild(el("span", "t-num", "משימה " + (i + 1)));', 'body.appendChild(el("span", "t-num", (PRACTICE ? "משימה " : "הנחיה ") + (i + 1)));'),
    ("איך נבדקים הקובץ וצילומי המסך בדף הזה (30 נקודות)", "איך נבדקים הקובץ וצילומי המסך (70 נקודות)"),
    # the score split has two cells a row: part and points
    ('tbl.innerHTML = "<thead><tr><th>חלק</th><th>מה נבדק</th><th>נקודות</th></tr></thead>";',
     'tbl.innerHTML = "<thead><tr><th>חלק</th><th>נקודות</th></tr></thead>";'),
    # every instruction is numbered and has a checkbox: general rules and the submission list too
    ('var ul = el("ul"); C.brief.general.forEach(function (x) { var li = el("li"); li.appendChild(rich(x)); ul.appendChild(li); }); gb.appendChild(ul);',
     'gb.appendChild(renderTasks(C.brief.general.map(function (x, k) { return { id: "gen-" + (k + 1), t: x }; })));'),
    ('var ul = el("ul", "plain-list"); C.submit.forEach(function (x) { var li = el("li"); li.appendChild(rich(x)); ul.appendChild(li); }); s.appendChild(ul);',
     's.appendChild(renderTasks(C.submit.map(function (x, k) { return { id: "sub-" + (k + 1), t: x }; })));'),
    ('cb.setAttribute("aria-label", "סיימתי את משימה " + (i + 1));',
     'cb.setAttribute("aria-label", (PRACTICE ? "סיימתי את משימה " : "סיימתי את הנחיה ") + (i + 1));'),
    # exam colour: indigo, as in the earlier exams
    ("--lead: #0e7c72; --lead-text: #0a5c54; --lead-soft: rgba(14, 124, 114, 0.10); --on-lead: #ffffff; --focus: #0a5c54;",
     "--lead: #4f46b8; --lead-text: #3e3597; --lead-soft: rgba(79, 70, 184, 0.09); --on-lead: #ffffff; --focus: #3e3597;"),
    ("--lead: #3cc4b4; --lead-text: #3cc4b4; --lead-soft: rgba(60, 196, 180, 0.16); --on-lead: #0e0e0f; --focus: #ffca08;",
     "--lead: #a5a0f0; --lead-text: #a5a0f0; --lead-soft: rgba(165, 160, 240, 0.16); --on-lead: #0e0e0f; --focus: #ffca08;"),
    ('data-mode="practice"', 'data-mode="exam"'),
    ('nb.appendChild(el("p", "small", "השם משמש בדוגמה לשם קובץ Power BI. לא צריך להעתיק סיכום תשובות."));',
     'nb.appendChild(el("p", "small", PRACTICE ? "השם משמש בדוגמה לשם קובץ Power BI. לא צריך להעתיק סיכום תשובות." : "כתבו את השם, והוא יופיע בשם הקובץ ובסיכום שמגישים."));'),
    ('if (C.brief.intro) { var it = el("div", "intro"); C.brief.intro.forEach(function (t) { it.appendChild(para(null, t)); }); p.appendChild(it); }\n    if (C.brief.build)',
     'if (C.brief.intro) { var it = el("div", "intro"); C.brief.intro.forEach(function (t) { it.appendChild(para(null, t)); }); p.appendChild(it); }\n'
     '    if (C.brief.download) { var dl = el("p", "dl"); var da = el("a", null, C.brief.download.text); da.href = C.brief.download.href; da.target = "_blank"; da.rel = "noopener"; dl.appendChild(da); p.appendChild(dl); }\n'
     '    if (C.brief.build)'),
    ('p.appendChild(el("h2", null, "בדיקה לסיום התרגול"));',
     'p.appendChild(el("h2", null, PRACTICE ? "בדיקה לסיום התרגול" : "בדיקה לפני הגשה"));'),
    ('    app.appendChild(checklistPanel());\n    app.appendChild(footer());',
     '    app.appendChild(checklistPanel());\n    if (!PRACTICE) app.appendChild(submitPanel());\n    app.appendChild(footer());'),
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
    # drop the practice tabs and their CSS
    html = re.sub(r'<style id="practice-tabs-css">.*?</style>\n', '', html, flags=re.S)
    html = re.sub(r'<div class="practice-tabs-wrap">.*?</div>\n', '', html, flags=re.S)
    he = FORMS[form]["he"]
    title = f"מבחן Portal 2, טור {he}"
    html = re.sub(r'<!-- תרגול מתקדם Portal.*?-->', f'<!-- {title}: שאלת חקר אחת על העונה, נבנה מ-build_exam.py מתוך מנוע התרגול המתקדם. המספרים נבדקו מול Portal_rodents_2016_2026.csv. -->', html, count=1, flags=re.S)
    html = html.replace("<title>תרגול מתקדם Portal</title>",
                        f"<title>{title}</title>\n<meta name=\"claude:search\" content=\"דף מבחן מעשי ב-Power BI על נתוני מכרסמים. הנבחן מכין את הנתונים ב-Power Query לפי צעדים, בונה עמוד דוח עם Slicer, גרף עמודות, כרטיס וטבלה, עונה על שלוש שאלות ומעתיק סיכום להגשה. עיצוב כרטיסים בעברית מימין לשמאל.\">")
    lines = html.split("\n")
    i = next(k for k, l in enumerate(lines) if l.startswith("var CONFIG = "))
    cfg = config(form)
    for sec in cfg["sections"]:
        if sec.get("rq"):
            rq = sec["rq"]
            sec["sub"] = rq.pop("showTitle")
            sec["tasks"] = [{"id": f"rq-{k+1}", "t": t} for k, t in enumerate(rq.pop("show"))]
            rq["show"] = []
        elif sec["id"] in ("titles", "bonus"):
            sec["tasks"] = [{"id": f"{sec['id']}-{k+1}", "t": t} for k, t in enumerate(sec.pop("intro"))]
    lines[i] = "var CONFIG = " + json.dumps(cfg, ensure_ascii=False) + ";"
    html = "\n".join(lines)
    # a tiny style for the download link
    html = html.replace("</style>\n</head>", ".dl a { font-weight: 700; }\n</style>\n</head>", 1)
    (OUT / f"exam_{form}.html").write_text(html, encoding="utf-8")


OUT.mkdir(parents=True, exist_ok=True)
for f in FORMS:
    build(f)
print("ok")
