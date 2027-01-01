
## nativ.js (110 Zeilen)
Athletes Place: Brücke zur richtigen App (Android und iPhone). Im Browser ist NAT aus und nichts ändert sich Arbeit, die erst nach dem ersten Bild drankommt. Jeder Teil läuft für sich, damit Tippen dazwischen ankommt
- global: NAT natP natC startL nachStart ruheL startAb natGps natAus natEin b64 natTeil() natSich()

## data.js (357 Zeilen)
athletesplace Pro: Übungen, Sportarten, Lebensmittel, Gerichte. Übung: id|Name|Muster|Hauptmuskeln|Nebenmuskeln|Ausstattung (eins davon reicht)|belastete Gelenke|Merkmale
- global: XR XD EX MU EQ LIM ALG ALGT DIETS DIST LIFT SPORT FR F FI ML

## more.js (262 Zeilen)
athletesplace Pro: erweiterter Übungskatalog. Gleiches Format wie in data.js. Zusätzliche Merkmale: h Stärkungsübung für eine schmerzende Stelle, n nur auf eigene Wahl im Plan
- global: XR2 HOW CUE howOf

## moves.js (424 Zeilen)
athletesplace Pro: Ausführung. Bewegte Figur (Seitenansicht) aus zwei Haltungen und eine klare Anleitung für jede Übung. Haltung: Kopf, Schulter, Ellbogen, Hand, Hüfte, Knie, Fuß als x,y in einem Feld von 200 × 150. Boden bei y=138
- global: PO FIG FM FOF figOf fig() GD guide

## engine.js (3095 Zeilen)
athletesplace Pro: Daten, Planung, Auswertung, GPS. Die Oberfläche steht in app.js und pro.js. ab Halbmarathon ist "3:00" Stunden:Minuten, darunter Minuten:Sekunden
- global: $ esc num de p2 key dt add today diff wd mon WD nF nice punkt1 tagVon hms parseT uid sp0 S0 sportOf SPO KT db U user sample assets dl mode W C FD PP FT S L rev bump LS q clean put() del() apply() loc saveS age gentle cap hasEq allowed isFav pool subst() bw own e1 best liftG curLift() stgK arbMax() END riegel spKey farOf oldGuess tempoF startOf() curEnd() isDone weekN curBW curOf musSets musT kmN gname longest prog real() wkNo isB avOf wt hash active slots keysOf demands() allot() schm rnd GUT EIN GRU KUNST gymWeek() warm fitT() LEG stufe nextKg() paceS formT() endPace() easyP easyPace weich lastN stdC stdK stand() zielW hauptG nachW() volume() GEH gehS endur() WC WCr WL bisK bisW bisL bisMo week week0() tageW() base() baseD feel() nfS() planned() upcoming weekPlan setsT lastEx vol prs() compare() lastRun IPF ISF TECH SUP PAIN lvD foodOk mealOk kc nutri() ES dayMeals() weekMeals() shop GEAR OWN COM ready names me who loadNames() cput() cdel() board rate rad dist res rpts match() effort() file gpx() frames() X Gy Ru LIB loadOf kcalOf wkLoad loadState() score() track() advise()

## care.js (1087 Zeilen)
athletesplace Pro: Schmerz, Krankheit, nicht geschaffte Trainings, Stärkung und Supplemente. Reine Logik, Oberfläche in careui.js. Zone: n Name, d mit Artikel, j belastete Gelenke (wie in data.js), m Muskeln, no Übungen ab Stärke 4, p6 Muster ab Stärke 6, b Bein oder Rücken trägt das Gewicht,
- global: NOG ZN SRC actP plv PF wkM noP near2 hitX LIEG STUE ARMW ruhX painBlock akut seeDoc painTxt nachP UPS BES RUE hitS easyOf entA() entS painS() IL SY SYR judge() ilI isIll needDoc illStart pauseT illOn rampN ramp illS() adjS() lack() restW catchUp() freeDay() missed rehaOk painH rehaList rehaOn RC RCr rehaDays() rehaEx() rehaIn() rehaSes isT u18 ohneZ minor calmM nurArzt SX pea kofSpaet suppL suppK bwZiel()

## plans.js (821 Zeilen)
athletesplace Pro: Planbibliothek. [Name, Kategorie, Beschreibung, Einheiten, {l Erfahrung 1–3, sp Sportart, eq Ausstattung, w Wochen}] Ausdauer-Einheiten mit sub und D steigern sich über die Wochen und richten sich nach deinem Stand.
- global: E_ Sp RL BKL SL P_ AT ATS ATX LCAT lvN libFit()

## split.js (678 Zeilen)
Athletes Place: Splits. Für jede Sportart mit Ziel wählt man, wie sich die Woche aufteilt. Freie Tage dürfen frei bleiben Kraft: Kürzel|Name|Text|Stufe|Tage (Titel=Muskeln)
- global: MG mgS SPLG SUBN SPLE SPLA AN AG agOf spKeyD spName spList spDay spGet() spPlatz spEig spBudget() spPick() spWahl() spTage() spNorm MW spVok spTipp spWort EXA spEinM spSatz EXN exText spTyp spFrei spWtag spZeilen() spMin spTitel spMerk spMerkR spLies() spLesen() short0

## ground.js (542 Zeilen)
athletesplace Pro: Fotos. Welches Bild zu welcher Sportart und Übung gehört, Ausschnitt, Auswahl und Korn. Vorschau und Ausschnittwerte stehen in bild.js Alle Fotos mit der Bildmitte in % von links. Die Herkunft steht in BILDN (bild.js)
- global: mkC _noise noise() PHX PH kEx spB fSp FEST imS fotoL fwR fwM fwG fwN fwT fotoW pick pickH fsrc phSrc fPos fDa fImg pImg FOTO gr fotoU fillG() paint fotoLook() alsB MT MOF mOf lastSp

## app.js (2660 Zeilen)
athletesplace Pro: Community, Eintragen, Technik, Ausrüstung. Home, Plan, Statistik, Essen und Einrichtung stehen in pro.js. V = Ansichten, SH = Fenster von unten, A = Aktionen (data-act).
- global: ext view sheet shAll lastFile E comTimer P ic msg popo say sayZ okPic av ago bk seg opt kamP fFile fld sel stars cls stat cmpH POSTS feedP liked comms storyBy inbox unread inRow url blobs media post() myStats() sync0() wkv RK val fmt EU BL lc ranked() rkRows V streak rateL cmt mine routesV() SH Weg FOK taste klick stelle fokM fokS fokZ fokK openS() closeS draw() drawMap() ro io Sofort render() nachR same go() keep keepE G idb mput mget locals() up() ctx cerr busyB() box newL eatAdd setG react newPost A sure busy tagL tagN offenE tagNeu() boot()
- V: community gruppe technik kaufen
- SH: add lib compose comments pmenu person people inbox story rate newgroup newgym newroute newdish coach
- A: set close inbox com calday sel mon lnt nach free edit result skip unmove rpe cancel dellog savelog sharew shstat more moref fol auto uselib edlib newplan edplan edadd edrm edex edsave parse ask prof like comment delcm send publish delp story nexts sound follow group join leave addgroup chat delchat st rate pick cdel addgym adddish addroute gear offers check sharev delc ics

## training.js (670 Zeilen)
Athletes Place: Training mitschreiben. Unten sitzt immer derselbe große Knopf für den nächsten Satz, darüber Gewicht, Wiederholungen und Pause. Ein Satz ist geschafft, wenn er abgehakt ist (ok 1). Getippte Wiederholungen zählen beim Speichern auch ohne Haken (ok 2), nur vorgestellte Werte nicht (ok 0)
- global: sOk sZ kT lKg lWd lSz lFolge lGr lOpt lNext() lZahl sKurz lPruef() dauer() dauT durH lAc lTon lVib lWl lWn lHand lStumm lWeck() lPause() lWach() lUhr() lStp lSch lSatzN lPanH() lPanU() lRow lEx() lDat lRpe lName lErs lDau lSetz lNeu lWarm lAb lT lRueck lH lWahl
- V: log
- SH: lueb lang ende quit
- A: tick lst lfeld lrz lrw lauf addset rmset rmex ltau lwarm lalle lwie ldat ldur lrpe lende

## careui.js (1478 Zeilen)
athletesplace Pro: Oberfläche für Schmerz, Krankheit, Essen, Supplemente, Übungskatalog und Plan-Editor. Klickpunkte auf der Körperkarte: Zone, x, y (Bild 100 × 232), Seite der Person
- global: plus step exT PN DOT SD bodyMap() spark rhRow rhCard() askBox telB tagE helpC illLine() illWhen illNot lackC exFind EQF howB exRows pkList pkUI unitS estU painC painG illSrc ESN ESW mahlS essW essT rund50 essZ achteT essA mealCard essM essWS kaufH essC essR suppV() suppD essO essP careHome() pkRe savR setPain() setAdj easyW aiJ A_mv logAdd()
- V: koerper krank uebungen editor essen
- SH: pain stark ex pick edex edunit edtext nope supp mahl eat fotos
- A: how meal mtausch mzmehr mznein zahlen ek eatm eat eatz eatd uneat eatback cpshop stp reha rehaall fav supp nocut suppd pside pflag painset painend painok painck kopfst painask sy syask illset illfree illback illdone illnew illab illok illask pkf lmore pkmore edpick picked exlog eopen edclose edmv eumv eudup eut eus lackr lackja lackweg nopemv nopedrop nopetired skipall mknach fotosav

## track.js (1173 Zeilen)
athletesplace Pro: Gerätefoto, Import aus Uhren und Apps, Strava, Fitnessdaten, Sicherung. Tageswerte monatsweise speichern
- global: FK fitAll avgN fitPut() TYP typOf mkW csvP() MON dateP() secP numL EXM NID exId csvW() bodyCsv() fitP() tcxP() gpxW() appleP() zipL() zipS() strT strB readF() nrm same2 impShow() impR aiZ shrink() stravaGo() fitLine() fitTip() fitHome
- V: daten
- SH: scan scanr imp
- A: scanlog strava fitman impgo backup

## pro.js (1904 Zeilen)
athletesplace Pro: Marke, Grafiken, Home, Plan, Profil, Statistik, Essen, Einrichtung. Ergänzt V, SH und A aus app.js. ---------- Logo: ein „a“ aus Laufbahn-Oval und Zielgerade
- global: FIELD LC exSel LG LP mark stad stadP() lanes() lane tagL0 gsort plates() PC art() meta gnum slide hero heroes sesRow met tier bibN radar() el pa mir FRONT BACK body() loadCh yearT() traj() tog lvlF eqF limF FAR farSel farF foodF bodyF readB readO sportsF zMin zTeile zTag zZeile timesF wochK mvTage libList zQ zqHat zqNeu obSich placeB mv metF plWert() mCmp zEntw() zFb zFeier zMehr tg sp parseH cdT countdown() capU sf scrub copyT NAV PAR
- V: home plan plaene zeiten ueber fertig ich profil statistik onb plaetze platz
- SH: ses goal gview zfin
- A: platz mini cap favsp nofoto gearsp zauf day3 zraus zkop gall allsp lvl eq lim alg diet nofood abw ubs reonb feel start gc gprio addg gda tri gcur gneu delg sport ostep oend oskip zq oeq odau ofix day avail body shbib

## insta.js (417 Zeilen)
athletesplace Pro: Fotos zuerst. Startseite mit Wochen-Stories, Profil mit Raster und der Vollbild-Feed „Für dich“. ---------- Wochen-Stories
- global: short wVal weekD dayS dayC svT svI svDays svShow() svX wPost TILES tileH upB covN pbs vids reelK myLk reelI() reel0 rbg reelV reelU() reelN() lkV burst tap ueb0
- V: home ich uebungen
- SH: cover vmenu
- A: svo svn svx svs svd cov rasm rclk rson hidv unlk

## social.js (269 Zeilen)
athletesplace Pro: eigenes Profil wie eine Bühne. Marken bleiben, Zwischenzeiten laufen 24 Stunden, die Vitrine hebt sie auf. ---------- Farben
- global: TH theme thN thGo sync() fans marks pins live tile vit pers0 ich0 zz zzL zzShow() zzX cov0 fol0 readP ren0
- V: ich
- SH: farben mark neu leute person
- A: th story zz zzx zzn zzp zzd zzl nopic cov follow

## bild.js (244 Zeilen)
athletesplace Pro: Bilddaten zu den Fotos in f/ und s/. Jedes Bild liegt groß (name.webp) und klein (name-k.webp) vor Bildmitte in % von oben, sonst 30
- global: PHY PHH FKLEIN FVK FVOR BILDN

## foto.js (399 Zeilen)
Athletes Place: Fotowand. Sportbilder posten, ansehen und Respekt geben. ---------- Vollbild
- global: LOOK WF hidP wandA wandL ratio wImg wTile wandV() com1 wz wOpen wvShow() look() wDraw() wPrev toB opn0 wTo svn0 wNum ren1 neu0 add0 hom0
- V: community home
- SH: wmenu foto neu add
- A: wlook wrm wmore wsend wo wn wx wr wby whid wpin wdel wpub svn

## orte.js (539 Zeilen)
Athletes Place: Sportorte. Lage aus der amtlichen Karte (basemap.de, BKG), Zeiten und Preise aus den genannten Quellen, Stand Dezember 2026
- global: KS ORTE

## tracker.js (916 Zeilen)
Athletes Place: Live-Tracker. Startet mit jeder Sportart draußen, zeichnet per GPS auf der Karte mit und wertet am Ende aus Einstieg: jede Sportart draußen startet sofort im Tracker
- global: trk trkGo() trL trAus()
- A: trrpe trro trai trweg

## live.js (879 Zeilen)
Athletes Place: Sport in ganz Europa. Zwei Wege zum selben Ziel: 1. Als eigene Website (an=true) lädt die Karte Straßen und Sportorte live für den Ausschnitt, den man ansieht.
- global: kLive
- A: kmehrs kwahl

## karte.js (1516 Zeilen)
Athletes Place: eine Karte für alles. Sportorte, Bewertungen, Fotos, Routen, GPS Alle Orte: mitgelieferte, eigene und alte Gyms mit Punkt. Änderungen aus der Community liegen als s_<id> darüber
- global: KA kX kY kLo kLa K kIm kHit kS kM kP kW kH kUpT kres kPx kGeo okN kClean oM orte() ort fotos kF kList kRou saison zt feier offen() offT kDpr kRed kSp kSpr kKr spArt kZa spZahl kMe0 kTw spText spStadt kGr kGrup() kImg() kO KSs kDraw() kLim kQ kGo kZoom() kAn kFly() kHin kFit() kTap() kInit() draw1 kMe kWid kWeg kNo kOrt() kGoN kNoB kDist kListe() karteV com2 pKm kBar() APOS SITE schritt gW gL gpsSec gpsT gStart() gEnd kGpx kAuf com0 kklein hN addr0 dicht() ho3
- V: community home
- SH: kneu khier ort ortb route ksuch rspeich gpsno
- A: natein gpsan com kz kmehr kreg kort krou kloc kaus kneuort kset korthier kalle kosp kweg kfw kinfo ksu kq kzei kweg1 kfertig gps gpause gstop gverw gtrain krsp addroute

## neu.js (450 Zeilen)
Athletes Place: mehrere Trainings am Tag, neue Erkenntnisse als Vorschlag, Ziele-Sammlung ---------- Bilder stehen fest (FEST in ground.js), eine Auswahl gibt es nicht mehr
- global: isOwn hideB ses0 RAT tagLage() mehrO() mehrK ho4 pla0 avK NEWS0 nOk NEWS nLive nWahl nMust nNeu nCard ho5 zE ZI ZG stT goal0
- V: bilder home plan
- SH: ses mehr neues ideen idee goal
- A: tagz zg zrand znimm nw nfrei nloe zplan zweg

## studio.js (1765 Zeilen)
Athletes Place: Studio. Fotos und Videos aufnehmen und bearbeiten, alles auf dem Gerät ---------- Aufnehmen und wohin damit
- global: Studio kR camB kPV cSet cPre comp0 foto0 wPrev0 wStift
- V: length
- SH: kamera wohin compose foto
- A: kwo kwed kced wedit ksav

## welten.js (570 Zeilen)
Athletes Place: Zielwelten. Jedes Ziel lebt als Aufstieg oder als Schwarm, der Fortschritt bewegt die Szene Startseite: Ziele als Welten zum Wischen
- global: Welten zwK draw2 opn2 ho6 gvi0 zwVor() fer0
- V: home fertig
- SH: gview
- A: gwelt

## mehrlast.js (108 Zeilen)
Athletes Place: mehr gemacht als geplant? Die App bietet an, den Rest der Woche anzupassen. Ohne Ja ändert sich nichts. w ist das eingetragene Training. Ergebnis: Mehrminuten und die konkreten Änderungen mit vorher und nachher
- global: mehrLast() beschr mlC fer1 ho7 entK pla1
- V: fertig home plan
- A: mlja mlnein mlweg

## galerie.js (53 Zeilen)
Athletes Place: Bilder direkt aus der Galerie. Profilbild und Titelbild werden danach nur noch zurechtgeschoben
- global: klein

## trackui.js (74 Zeilen)
Athletes Place: Tracker in Ergebnis, Statistik und Karte einhängen
- global: fer2 sta0 draw3 rsp0
- V: fertig statistik
- SH: rspeich

## rang.js (658 Zeilen)
Athletes Place: Ranglisten für jede Sportart. Disziplin: Schlüssel|Name|Art|Grenze|Quelle. Arten: z Zeit (weniger ist besser), s gehaltene Zeit, kg, km, hm, m Meter, cm, n Anzahl:Einheit, l Anzahl, weniger ist besser, g Klettergrad
- global: RLG slg rlF wen dau kmL GRK GRB GRV UIAA grL grI autoB() meinB() mySp mySt0 rV() zF rF gepr inR eigR eigB meinT rangL() kannG rGo rangV() zeitP() cmpL() fer3 pla3
- V: fertig platz
- SH: best
- A: rldis rlgo bestsp bestweg

## teilen.js (1982 Zeilen)
Athletes Place: Ziele überall groß, GPS-Start auf der Startseite, Bilder zum Teilen je nach Sportart ---------- Ziele groß: Startseite direkt unter der Woche, Profil und Einrichten
- global: zwAll tl_ho7 tl_ich7 tl_add7 Teil tl_opn8 tl_drw8 tl_fer8
- V: home ich fertig
- SH: gps add tbild
- A: gpsa tbild tbw tbf tbs tbteil tbsav tbapp

## splitui.js (174 Zeilen)
Athletes Place: Split wählen, Empfehlung für alle Sportarten zusammen, eigener Split Einstiege: Plan, Zeiten, nach der Einrichtung
- global: spWk spDs spBar spMix SPB spVor spSetz
- V: split plaene
- SH: splitw spliteig
- A: spalle spn spnimm speig sptage

## form.js (290 Zeilen)
Athletes Place: Dein Tag. Tagesform im Vergleich zum eigenen Schnitt, Tagesablauf, Gewohnheiten und Jahresziele Tagesablauf aus Aufstehzeit, Training und Schlafziel
- global: fmD fmZ FQ fitD fmTeile() fmWert fmStand() ring hhmm mmO ablauf() GWV gwAn gwS gwZ
- V: tagesform home
- SH: checkin gwneu
- A: cisl ciq cisave gwt gwadd gwweg

## jahr.js (956 Zeilen)
Athletes Place: Dein Jahr. Rückblick zum Durchtippen und Teilen, dazu das ganze Jahr auf einer Seite
- global: Jahr jaK
- V: jahr statistik home
- A: jahr wrx wrn wrp wrt wrs wrpo jy

## netzdaten.js (3 Zeilen)
Adresse des Servers. Der Schlüssel ist öffentlich, geschützt sind die Daten durch die Regeln auf dem Server
- global: SB

## netz.js (1787 Zeilen)
Athletes Place: Konto, Folgen, Beiträge, Chats und Gruppen auf der eigenen Website. Ohne Serveradresse bleibt alles wie vorher
- global: 
- V: chats chat leute person konto regeln meldungen gruppe community profil
- SH: konto kname pwneu kweg wolke teil pmehr melde beitrag persmenu nmenu neuchat newgroup gset ginfo gdazu folgl comments inbox
- A: regeln ktneu ktan ktname ktpw ktpwneu ktraus ktweg ktah wolkehol folg follow anja annein mito comment kwegk like fol blk unblk aushid meld teilr teill teilu einlad dm chauf cpost csend nneu ncopy nweg calt cja cnein addgroup grein gdaz glink gkick gleave gsetz gloe melda mtun

## inst.js (276 Zeilen)
Athletes Place: eigenständige App aus dem Browser. Startbildschirm, Vollbild, ohne Empfang nutzbar
- global: 
- V: home onb profil
- SH: app einsp
- A: appja appadr appweg

## start.js (7 Zeilen)
athletesplace Pro: Start, wenn alle Teile geladen sind. Eigene Aufgabe, damit der Browser nach dem Lesen des Programms kurz Luft holt
- global: 

## tests/soz_fehler.py, tests/sozf.py
Konten und Community bei Störungen: Mail-Link, offline, langsam, 401/429/500, zwei Fenster, feindliche Daten, zweites Gerät, viel Inhalt. Ungesendetes liegt in `ap-aus`, Entwürfe in `ap-entw`, letzter Stand in `ap-st`, offene Sicherung in `ap-wd`
