/* Svensk text för startsidan Gud med oss. Bibelcitat ur 1917 års kyrkobibel. */
{
const P=s=>`article:has(button[data-site=${s}])`;
const plate=(s,h,r,p,b)=>[[P(s)+' h2',h],[P(s)+' .refs',r],[P(s)+' .txt > p:not(.refs)',p],[`button[data-site=${s}]`,b]];
const row=(n,th,cells)=>[[`tbody tr:nth-child(${n}) th`,th],...cells.map((c,k)=>[`tbody tr:nth-child(${n}) td:nth-of-type(${k+1})`,c])];
window.STORY_SV={
title:'Gud med oss',
dataL:{'Tabernacle':'Tabernaklet','Solomon’s':'Salomos','Herod’s':'Herodes','Ezekiel’s':'Hesekiels'},
html:[
 ['#about h3','Om sidan'],
 ['#about .ab1','Välkommen till ”Gud med oss”. Syftet med den här sidan är att göra människor nyfikna på Jesus och på Bibelns berättelser, och att de själva ska öppna Bibeln.'],
 ['#about .ab2','Sidan är gjord av Henrik Nilsson (<a href="https://www.facebook.com/henrik76nilsson" target="_blank" rel="noopener">Facebook</a>) med hjälp av en AI-agent. Jag har bett agenten att sammanfatta delar av Bibeln och beskriva hur de pekar på Jesus. Jag har också bett agenten att visualisera tabernaklet och templen, och det i dem som pekar på Jesus.'],
 ['#about .ab3','Det agenten gör är att sammanfatta befintlig kunskap från internet och Bibeln. Jag uppmuntrar dig att själv kontrollera att informationen på sidan stämmer genom att läsa i Bibeln.'],
 ['#about .sign','Var välsignad!<br>Henrik'],
 ['h1','Gud med oss'],
 ['.sub','”man skall giva honom namnet Emmanuel» (det betyder Gud med oss)” (Matt 1:23).'],
 ['.lead','Hela Bibeln berättar en enda historia: om Gud som kommer för att bo mitt ibland sitt folk och gör dem till sina barn. Följ den från lustgården i Eden till det nya Jerusalem, och gå genom tabernaklet och templen där han bodde.'],
 ['h3:nth-of-type(1)','Bibelns berättelse'],
 ['#choose .wrap > p.note::0','Från lustgården i Första Mosebok till staden i Uppenbarelseboken, i sju delar. Varje del följer Gud Fadern som för sina barn hem, och hur kristna läser den som en hänvisning till Kristus.'],
 ...plate('genesis','I begynnelsen','1 Mos 1 – 2 Mos 12','Från skapelsen, syndafallet, floden och Babel till Abraham, Isak, Jakob och Josef, och Mose vid den brinnande busken, på en karta över den forna Främre Orienten. Följ Gud Fadern som kallar en familj tillbaka till sig, tills han säger om slavar i Egypten: ”Israel är min förstfödde son”.','Börja från början'),
 ...plate('wilderness','Ökenvandringen','2 Mos 12–40 · 4 Mos 13–14 · Jos 5','Från påskanatten till Sinai, där tabernaklet restes, och vidare till Jordan. Följ vägen station för station genom två uttåg: Israel fördes ut ur Egypten på en natt, och Egypten fördes ut ur Israel under fyrtio år, medan slavar lärde sig att lita på Gud som sin Fader.','Följ vandringen'),
 ...plate('kings','In i landet','Josua – Malaki, och åren före Jesus','Jeriko, domarna, Rut, Samuel, David och löftet ”han skall vara min son”, Salomos tempel, det delade riket, Elia, fångenskapen i Assyrien och Babel, hemkomsten och den långa väntan på att tiden skulle bli fullbordad.','Följ riket'),
 ...plate('jesus','Jesu liv','Matteus · Markus · Lukas · Johannes','Från Betlehem till vägen upp mot Jerusalem, på en karta över Galileen och Judeen: dopet, öknen, Kana, brunnen i Sykar, bergspredikan, livets bröd, förklaringen på berget. Varje station visar Sonen tillsammans med sin Fader, och hur han uppfyller tabernaklet, templet och uttåget.','Följ hans liv'),
 ...plate('passion','Den sista veckan','Matt 21–28 · Mark 11–16 · Luk 19–24 · Joh 12–20','Dag för dag på en karta över Jerusalem under påsken: Betania, palmsöndagen, templet, övre salen, Getsemane, förhören, Golgata och den tomma graven. Se var påskalammet, förlåten och nådastolen möter korset och uppståndelsen.','Gå genom veckan'),
 ...plate('acts','Till alla folk','Apostlagärningarna · breven · Hebreerbrevet','Från himmelsfärden och pingsten genom Paulus resor till Rom och templets fall år 70, på en karta över Medelhavet. Barnaskapets Ande gör slavar till söner och döttrar, och Guds tempel blir ett folk.','Följ apostlarna'),
 ...plate('revelation','Uppenbarelseboken','Upp 1–22','Johannes på Patmos, den uppståndne Kristus bland ljusstakarna, breven till de sju församlingarna i Asien, tronen och Lammet, Babylons fall och det nya Jerusalem — en stad utan tempel, där Gud bor med sina barn och de får se hans ansikte.','Läs de sista kapitlen'),
 ['h3:nth-of-type(2)','Där Gud bodde'],
 ['#choose .wrap > p.note::1','Gå genom tabernaklet och tre tempel i 3D, byggda efter måtten i 2 Mosebok, Kungaböckerna, Krönikeböckerna, Hesekiel och Mishna. ”Och de skola göra åt mig en helgedom, för att jag må bo mitt ibland dem” (2 Mos 25:8).'],
 ...plate('tabernacle','Tabernaklet','2 Mos 25–30, 35–40','Uppenbarelsetältet i öknen: förgården av linne, kopparaltaret och tvättfatet, de förgyllda bräderna under fyra täcken, arken bakom förlåten. Se Mose resa det del för del, och se eldstoden om natten.','Gå in i tabernaklet'),
 ...plate('temple','Salomos tempel','1 Kung 6–8 · 2 Krön 3–7','Huset av ceder och guld i Jerusalem: kopparaltaret och det gjutna havet, Jakin och Boas, de tio ljusstakarna och de stora keruberna över arken. Se invigningsdagen, från processionen till elden från himlen.','Gå in i templet'),
 ...plate('herod','Herodes tempel','Mishna Middot · Josefus · evangelierna och Apostlagärningarna','Templet som Jesus kände: Hedningarnas förgård under pelargångarna, varningsbarriären, Kvinnornas förgård, de femton trappstegen och huset med guldfasad och två förlåtar framför ett tomt allra heligaste. Fyll gårdarna med påskpilgrimer.','Gå in i Herodes tempel'),
 ...plate('ezekiel','Hesekiels tempel','Hes 40–48','Templet i Hesekiels syn, uppmätt port för port med en sex alnar lång mätstång: den yttre och inre förgården, altaret i avsatser, huset smyckat med keruber med två ansikten. Följ synen när härligheten återvänder, östra porten stängs och en flod flyter ut från tröskeln.','Gå in i Hesekiels tempel'),
 ['h3:nth-of-type(3)','Sida vid sida'],
 ['#choose .wrap > p.note::2','Varje hus följde mönstret från det föregående: en förgård, ett altare, ett heligt och ett allra heligaste. Måtten anges i alnar (Hesekiels aln är en handsbredd längre).'],
 ['thead th:nth-child(2)','Tabernaklet'],['thead th:nth-child(3)','Salomos tempel'],['thead th:nth-child(4)','Herodes tempel'],['thead th:nth-child(5)','Hesekiels tempel'],
 ...row(1,'Byggt av',['Mose, med Besalel och Oholiab<small>2 Mos 35:30–36:1</small>','Salomo, med hantverkare från Tyrus<small>1 Kung 5–7</small>','Herodes den store, som byggde om det andra templet<small>Josefus, Antiquitates 15.380–425</small>','Aldrig byggt: sett i en syn<small>Hes 40:1–4</small>']),
 ...row(2,'När',['I öknen, andra året efter uttåget<small>2 Mos 40:17</small>','Sju års arbete, klart Salomos elfte år<small>1 Kung 6:37–38</small>','Påbörjat omkring 20 f.Kr.; förstört år 70<small>Joh 2:20</small>','Det 25:e året av fångenskapen, omkring 573 f.Kr.<small>Hes 40:1</small>']),
 ...row(3,'Det heliga',['20 × 10 × 10<small>vanlig tolkning av 2 Mos 26</small>','40 × 20 × 30<small>1 Kung 6:2, 17</small>','40 × 20 × 40<small>Middot 4:6–7</small>','40 × 20<small>Hes 41:2</small>']),
 ...row(4,'Det allra heligaste',['En kub med sidan 10','En kub med sidan 20<small>1 Kung 6:20</small>','20 i kvadrat, och tomt<small>Josefus, Judiska kriget 5.219</small>','20 i kvadrat<small>Hes 41:4</small>']),
 ...row(5,'Keruber',['Två av drivet guld på nådastolen<small>2 Mos 25:18–20</small>','Därtill två av olivträ, tio alnar höga<small>1 Kung 6:23–28</small>','Inga: arken var borta','Utskurna på väggarna, var och en med två ansikten<small>Hes 41:18–20</small>']),
 ...row(6,'Ljusstakar',['En, med sju lampor<small>2 Mos 25:31–37</small>','Tio<small>1 Kung 7:49</small>','En, avbildad på Titusbågen','Ingen nämns']),
 ...row(7,'Bord',['Ett skådebrödsbord<small>2 Mos 25:23–30</small>','Tio i Krönikeböckerna; ett i Kungaböckerna<small>2 Krön 4:8; 1 Kung 7:48</small>','Ett skådebrödsbord','Ett altarbord av trä<small>Hes 41:22</small>']),
 ...row(8,'Brännofferaltaret',['5 × 5 × 3<small>2 Mos 27:1</small>','20 × 20 × 10<small>2 Krön 4:1</small>','32 i kvadrat vid basen, med en ramp<small>Middot 3:1</small>','I avsatser, en härd på 12 alnar, trappa mot öster<small>Hes 43:13–17</small>']),
 ...row(9,'Vatten',['Ett tvättfat av koppar<small>2 Mos 30:17–21</small>','Det gjutna havet och tio bäcken<small>1 Kung 7:23–39</small>','Ett tvättfat med tolv kranar<small>Mishna Joma 3:10</small>','En flod som flyter ut från tröskeln<small>Hes 47:1–12</small>']),
 ...row(10,'Härligheten',['Molnskyn övertäckte tältet och härligheten uppfyllde det<small>2 Mos 40:34–35</small>','Molnskyn uppfyllde huset<small>1 Kung 8:10–11</small>','Inget härlighetsmoln omtalas','Härligheten återvänder från öster och uppfyller huset<small>Hes 43:1–5</small>']),
 ['h3:nth-of-type(4)','Pekar på Kristus'],
 ['#choose .wrap > p.note::3','Kristna har länge läst de här husen som bilder av Jesus. Nya testamentet kallar själv helgedomen ”en avbild och en skugga av den himmelska” (Hebr 8:5) och lagen ”en skugga av det tillkommande goda” (Hebr 10:1). Det säger att Ordet ”tog sin boning ibland oss” — ordagrant slog upp sitt tält (Joh 1:14), att Jesus talade om ”sin kropps tempel” (Joh 2:21) och att förlåten är ”genom sitt kött” (Hebr 10:20). I det nya Jerusalem finns inget tempel, ”ty Herren Gud, den Allsmäktige, är dess tempel, han och Lammet” (Upp 21:22).'],
 ['#choose .wrap > p.note::4','I varje rundtur lägger knappen <b>Pekar på Kristus</b> till de här läsningarna på korten — den scharlakansröda ”masken” i förhängena och Psalm 22, nådastolen, den sönderrivna förlåten, floden med levande vatten. Var och en är markerad antingen som en koppling som Nya testamentet gör, eller som en traditionell kristen läsning. Judisk tradition läser texterna på andra sätt.']
]
};
}
