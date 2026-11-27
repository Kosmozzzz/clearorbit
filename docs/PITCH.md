# 3-minute pitch / Prezentarea de 3 minute

About 370 words in English and 400 in Romanian, close to 3 minutes: time yourself and cut if needed. Practise with a timer, change any sentence to your own words, and say only what you can explain. [Brackets] are things to do, not to say.

## English

[0:00 — point at the title]
Good morning. My name is Cosmin Marandici, and my project is ClearOrbit.

[0:10 — the problem]
Our phones, maps and weather forecasts depend on satellites. But orbit is filling up: more than forty thousand tracked objects, and about a million fragments of one to ten centimetres that mostly cannot be tracked.

[0:35 — the question]
To avoid collisions, operators must find every pair of objects that will pass close to each other. The number of pairs grows with the square of the catalogue. For a million objects, that is about five hundred billion pairs. So my question was: which method keeps this manageable without missing a single close approach?

[1:00 — the method; point at section 03]
The project compares methods that share one definition of a close approach, so their answers can be checked pair by pair against brute force. The method it proposes is a spatial hash grid: at every time step, objects go into small cubes, and only neighbours are compared. The hypotheses and decision rules were written down before each experiment.

[1:25 — results; point at section 04]
The grid found exactly the same close approaches as brute force, with over ninety-nine point eight percent fewer checks. A better version, on pre-allocated arrays, was thirteen and a half times faster at two thousand objects. The project then tested real data: over fifteen thousand active satellites. All methods found the same pairs. The classical filter removed only about fifty-seven percent of the checks there.

[1:55 — honesty]
The grid does not always win. At two hundred and fifty objects, a simpler method, sweep and prune, was faster.

[2:10 — economics; point at section 05]
For a seven-day screening, three times a day, a million objects would cost about one million dollars a year in cloud computing with brute force, and about eight hundred with the grid. This is a lower bound, partly extrapolated. Official warnings from EU SST are free, so ClearOrbit is a tool for research and teaching, not a replacement.

[2:35 — the product; show the laptop]
The website has four tools, one for each UN solution: planning deorbit, planning clean-up, screening for collisions, and space law. It runs in English, Romanian and Russian.

[2:50 — limits and AI]
The real-data test is one snapshot, without debris or position uncertainty, so it gives no collision warnings. An AI assistant helped with the code, the text and the experiment plans; this is documented in the project. Thank you. I am ready for your questions.

## Română

[0:00 — arată titlul]
Bună ziua. Mă numesc Cosmin Marandici, iar proiectul meu se numește ClearOrbit.

[0:10 — problema]
Telefoanele, hărțile și prognozele meteo depind de sateliți. Dar orbita se umple: peste patruzeci de mii de obiecte urmărite și aproximativ un milion de fragmente de unu până la zece centimetri, care în mare parte nu pot fi urmărite.

[0:35 — întrebarea]
Ca să evite coliziunile, operatorii trebuie să găsească fiecare pereche de obiecte care vor trece aproape unul de altul. Numărul de perechi crește cu pătratul catalogului. La un milion de obiecte sunt aproximativ cinci sute de miliarde de perechi. Întrebarea mea a fost: ce metodă face față acestui volum fără să rateze nicio apropiere?

[1:00 — metoda; arată secțiunea 03]
Proiectul compară metode care folosesc aceeași definiție a unei apropieri periculoase, așa că rezultatele se pot verifica pereche cu pereche față de forța brută. Metoda propusă este o grilă spațială cu tabel de dispersie: la fiecare pas de timp, obiectele sunt puse în cuburi mici și se compară numai vecinii. Ipotezele și regulile de decizie au fost scrise înaintea fiecărui experiment.

[1:25 — rezultatele; arată secțiunea 04]
Grila a găsit exact aceleași apropieri ca forța brută, cu peste nouăzeci și nouă virgulă opt la sută mai puține verificări. O variantă mai bună, pe tablouri alocate o singură dată, a fost de treisprezece ori și jumătate mai rapidă la două mii de obiecte. Apoi proiectul a testat date reale: peste cincisprezece mii de sateliți activi. Toate metodele au găsit aceleași perechi. Acolo filtrul clasic a eliminat doar vreo cincizeci și șapte la sută din verificări.

[1:55 — onestitate]
Grila nu câștigă mereu. La două sute cincizeci de obiecte, o metodă mai simplă, „sweep and prune”, a fost mai rapidă.

[2:10 — economia; arată secțiunea 05]
Pentru o analiză pe șapte zile, repetată de trei ori pe zi, un milion de obiecte ar costa cu forța brută aproximativ un milion de dolari pe an în cloud, iar cu grila aproximativ opt sute. Este o limită inferioară, parțial extrapolată. Avertizările oficiale EU SST sunt gratuite, așa că ClearOrbit este un instrument de cercetare și învățare, nu un înlocuitor.

[2:35 — produsul; arată laptopul]
Site-ul are patru instrumente, câte unul pentru fiecare soluție ONU: scoaterea de pe orbită, curățarea, detectarea coliziunilor și dreptul spațial. Funcționează în engleză, română și rusă.

[2:50 — limite și IA]
Testul pe date reale folosește o singură copie, fără deșeuri și fără incertitudinea poziției, deci nu dă avertizări de coliziune. Un asistent de inteligență artificială a ajutat la cod, la text și la planurile experimentelor; lucrul acesta este documentat în proiect. Vă mulțumesc. Sunt gata pentru întrebări.

## If asked "what did you do yourself?" / „Ce ai făcut tu?”

Answer truthfully, from your logbook. Do not memorise a sentence that is not true. / Răspunde sincer, din jurnalul de laborator. Nu memora o frază care nu este adevărată.
