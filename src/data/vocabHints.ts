export interface VocabHintPair {
  /** Hinweis für Latein → Deutsch (indirekte Denkhilfe ohne Lösungsspoiler) */
  laDe: string;
  /** Hinweis für Deutsch → Latein (indirekte Denkhilfe ohne Buchstaben-, Grammatik- oder Wortstellungs-Spoiler) */
  deLa: string;
}

export const VOCAB_HINTS: Record<string, VocabHintPair> = {
  // Lektion 1 (v1-01 bis v1-33)
  'v1-01': {
    laDe: 'Alltagsort junger Menschen, wenn gerade keine Ferien sind.',
    deLa: 'Im antiken Griechenland bedeutete das Ursprungswort ursprünglich „Muße“ für geistige Beschäftigung.',
  },
  'v1-02': {
    laDe: 'Verweist unmittelbar auf den Standort, an dem man selbst steht.',
    deLa: 'Das Gegenstück zu einem fernen Platz, wenn etwas direkt vor den eigenen Füßen liegt.',
  },
  'v1-03': {
    laDe: 'Eine ruhige Haltung – man verharrt am Platz und geht nicht umher.',
    deLa: 'Verwandt mit der Vorstellung von Ruhe auf einem festen Platz – etwa wie sich Schwebstoffe am Boden absetzen.',
  },
  'v1-04': {
    laDe: 'Jemand Weibliches aus dem engsten Vertrauenskreis.',
    deLa: 'Stammt gedanklich vom selben Kern wie tiefe Zuneigung – nur als weibliche Bezugsperson.',
  },
  'v1-05': {
    laDe: 'Drückt persönliche Zugehörigkeit aus Sicht des Sprechers aus.',
    deLa: 'Zeigt an, dass etwas allein zur sprechenden Person gehört.',
  },
  'v1-06': {
    laDe: 'Stellt eine schlichte Verbindung zwischen einer Person oder Sache und ihrer Eigenschaft her.',
    deLa: 'Verbindet eine einzelne Sache oder Person mit dem, was sie gerade ausmacht.',
  },
  'v1-07': {
    laDe: 'Weibliche Person im Unterricht, die zuhört und dazulernt.',
    deLa: 'Geht gedanklich auf jemanden zurück, der etwas aufnimmt und übt – das weibliche Gegenstück zum Lernenden.',
  },
  'v1-08': {
    laDe: 'Beschreibt eine Eigenschaft, die Vertrauen weckt und Anerkennung verdient.',
    deLa: 'Wer Verlässlichkeit beweist, erhält dieses Urteil – man kennt den Stamm auch aus Finanzbewertungen.',
  },
  'v1-09': {
    laDe: 'Kennt keine Ausnahme und keine Pause in der Zeit.',
    deLa: 'Beschreibt etwas Beständiges, das zu jeder Zeit gilt – etwa wie ein Leitspruch für ewige Treue.',
  },
  'v1-10': {
    laDe: 'Ordnet mehreren Personen oder Dingen gemeinsam einen Zustand zu.',
    deLa: 'Drückt gemeinsames Dasein aus, sobald von mehreren Personen oder Dingen die Rede ist.',
  },
  'v1-11': {
    laDe: 'Verknüpft zwei Gedanken gleichberechtigt miteinander.',
    deLa: 'Das schlichteste Bindewort – man begegnet ihm heute noch in berühmten lateinischen Kürzeln für „und so weiter“.',
  },
  'v1-12': {
    laDe: 'Ein vertrauter Weggefährte, auf den man zählen kann.',
    deLa: 'Geht auf denselben Gedanken von Verbundenheit und Zuneigung zurück wie das entsprechende Verb.',
  },
  'v1-13': {
    laDe: 'Kündigt nach einer Aussage eine Einschränkung oder einen Gegensatz an.',
    deLa: 'Leitet einen klaren Widerspruch oder eine Korrektur ein, nachdem man zuerst etwas anderes gesagt hat.',
  },
  'v1-14': {
    laDe: 'Jemand Männliches, der unterwiesen wird und dazulernt.',
    deLa: 'Steckt gedanklich auch im Begriff für innere Ordnung und Lernbereitschaft.',
  },
  'v1-15': {
    laDe: 'Ein klares Missfallen – beschreibt etwas Mangelhaftes oder Unerfreuliches.',
    deLa: 'Ein abwertendes Urteil über Qualität oder Charakter, wenn etwas misslingt.',
  },
  'v1-16': {
    laDe: 'Zeigt eine helle, unbeschwerte Stimmung an.',
    deLa: 'Beschreibt das Gefühl an einem gelungenen Festtag, an dem jede Sorge verfliegt.',
  },
  'v1-17': {
    laDe: 'Beschreibt eine Handlung, die sich in kurzen Abständen wiederholt.',
    deLa: 'Liegt zwischen „manchmal“ und „jedes Mal“.',
  },
  'v1-18': {
    laDe: 'Reaktion auf einen gelungenen Scherz oder auf große Heiterkeit.',
    deLa: 'Eine hörbare und sichtbare Äußerung der Erheiterung – schon ein leichtes Schmunzeln ist damit verwandt.',
  },
  'v1-19': {
    laDe: 'Möchte den Grund oder die Absicht hinter einem Geschehen erfahren.',
    deLa: 'Sucht in einer Frage nach der Ursache – denk an „Kuriosität“ als Neugier auf Hintergründe.',
  },
  'v1-20': {
    laDe: 'Lenkt den Blick genau auf den gegenwärtigen Augenblick.',
    deLa: 'Grenzt die Gegenwart scharf von Vergangenheit und Zukunft ab.',
  },
  'v1-21': {
    laDe: 'Hebt die Gültigkeit einer Aussage komplett auf.',
    deLa: 'Das grundlegende Wort der Verneinung – taucht in vielen verneinenden Zusammensetzungen wieder auf.',
  },
  'v1-22': {
    laDe: 'Ursprünglich das abgewogene Pensum an Wolle, das jemand an einem Tag bearbeiten musste.',
    deLa: 'Leitet sich vom Zuwiegen einer täglichen Pflicht ab – genau wie ein festgelegtes Arbeitspaket.',
  },
  'v1-23': {
    laDe: 'Hebt beachtliches Ausmaß, Bedeutung oder Eindruckskraft hervor.',
    deLa: 'Beschreibt gewaltige Ausmaße oder besondere Bedeutung – berühmt etwa als Beiname herausragender Herrscher.',
  },
  'v1-24': {
    laDe: 'Zieht aus dem zuvor Gesagten eine naheliegende Schlussfolgerung.',
    deLa: 'Setzt sich gedanklich aus „so“ und einer Verknüpfung zusammen, um eine Folge anzuschließen.',
  },
  'v1-25': {
    laDe: 'Innere Gemütsbewegung, wenn etwas Erwünschtes eintritt.',
    deLa: 'Beschreibt ein stilles oder lebhaftes inneres Hochgefühl – eng verwandt mit dem dazugehörigen Hauptwort für Frohsinn.',
  },
  'v1-26': {
    laDe: 'Betont, dass eine Zeitspanne sich spürbar hinzieht.',
    deLa: 'Bezieht sich auf die Dauer – denk an einen Tag, der gar kein Ende nehmen will.',
  },
  'v1-27': {
    laDe: 'Verlangt Anstrengung, Ausdauer und körperlichen oder geistigen Einsatz.',
    deLa: 'Beschreibt mühevolles Schaffen – steckt gedanklich auch im Ort wissenschaftlicher Versuche.',
  },
  'v1-28': {
    laDe: 'Verrät, dass jemand etwas aus freien Stücken und mit innerer Zustimmung tut.',
    deLa: 'Drückt eine freiwillige Bereitschaft aus – derselbe Gedanke steckt im Begriff der inneren Freiheit oder des Gefallens.',
  },
  'v1-29': {
    laDe: 'Richtet sich an ein Gegenüber, um eine Auskunft zu erhalten.',
    deLa: 'Setzt aus „zwischen“ und „bitten/verlangen“ die Handlung zusammen, jemanden gezielt auszuforschen.',
  },
  'v1-30': {
    laDe: 'Die erwartete Reaktion, nachdem man zuvor angesprochen oder um Auskunft gebeten wurde.',
    deLa: 'Entspricht dem feierlichen „Gegenversprechen“, mit dem man auf eine Frage oder Forderung eingeht.',
  },
  'v1-31': {
    laDe: 'Richtet den Blick auf einen bestimmten Moment in einer Erzählung.',
    deLa: 'Markiert einen konkreten Zeitpunkt in der Vergangenheit oder innerhalb einer Abfolge von Ereignissen.',
  },
  'v1-32': {
    laDe: 'Äußert sich so laut, dass man es noch aus weiter Ferne vernimmt.',
    deLa: 'Wenn ruhiges Sprechen nicht mehr reicht – denk an das Wortfeld von Ausruf und Reklame.',
  },
  'v1-33': {
    laDe: 'Spricht jemandem Anerkennung für eine gute Leistung aus.',
    deLa: 'Drückt Wertschätzung in Worten aus – findet sich bis heute in akademischen Auszeichnungen wieder.',
  },

  // Lektion 2 (v2-01 bis v2-34)
  'v2-01': {
    laDe: 'Erkundigt sich nach einer Sache, einem Ereignis oder einem Inhalt.',
    deLa: 'Stellt eine offene Frage nach Dingen oder Vorgängen – nicht nach einer Person.',
  },
  'v2-02': {
    laDe: 'Tätigkeit einer Person, die anderen Wissen und Einsicht vermittelt.',
    deLa: 'Von dieser Tätigkeit leitet sich auch der höchste akademische Titel für Gelehrte ab.',
  },
  'v2-03': {
    laDe: 'Fragt nach dem genauen Schauplatz eines Geschehens.',
    deLa: 'Suchst du den Ort einer Handlung, führt dieses kurze Fragewort dorthin – verwandt mit dem Begriff der Allgegenwart.',
  },
  'v2-04': {
    laDe: 'Zeigt an, dass ein Zustand früher als erwartet eingetreten ist.',
    deLa: 'Betont, dass etwas im betrachteten Moment tatsächlich bereits Wirklichkeit ist.',
  },
  'v2-05': {
    laDe: 'Blickt gespannt voraus auf jemanden oder etwas, das bald eintreffen soll.',
    deLa: 'Verbindet gedanklich das „Hinausschauen“ mit Aufmerksamkeit auf das Kommende.',
  },
  'v2-06': {
    laDe: 'Bewegung von draußen über eine Schwelle hinweg ins Innere.',
    deLa: 'Beschreibt den Schritt über eine Türschwelle – derselbe Grundgedanke wie beim Eintritt.',
  },
  'v2-07': {
    laDe: 'Freundlicher Wunsch beim Ankommen, jemand möge wohlbehalten sein.',
    deLa: 'Wörtlich ein Wunsch auf Gesundheit und Unversehrtheit zur Begrüßung.',
  },
  'v2-08': {
    laDe: 'Eine Person mit Vorrang und Erfahrung, die andere anleitet.',
    deLa: 'Bedeutet ursprünglich „der Höhere / Anführer“ – dieselbe Idee steckt in einem bekannten Hochschulabschluss.',
  },
  'v2-09': {
    laDe: 'Tiefe, herzliche Zuneigung zu einem Menschen oder einer Sache.',
    deLa: 'Das Grundverb für Zuneigung – bildet die Wurzel für Freundschaft ebenso wie für leidenschaftliche Liebhaber einer Kunst.',
  },
  'v2-10': {
    laDe: 'Zweiteilige Wendung, die erst etwas bejaht und dann noch eine Steigerung hinzufügt.',
    deLa: 'Verknüpft ein „nicht allein“ mit einem „sondern überdies“ zu einer gedanklichen Brücke.',
  },
  'v2-11': {
    laDe: 'Fügt etwas Zusätzliches hinzu oder hebt einen unerwarteten Punkt hervor.',
    deLa: 'Erweitert eine Aussage um ein weiteres Glied – häufig um einen Gedanken zu steigern.',
  },
  'v2-12': {
    laDe: 'Kann zugleich ein Körperteil im Mund und das Mittel der Verständigung meinen.',
    deLa: 'Bezeichnet dasselbe Organ, mit dem man spricht – steckt auch in der Wissenschaft vom Reden.',
  },
  'v2-13': {
    laDe: 'Bezieht sich auf die Kultur und Überlieferung der Landschaft Latium.',
    deLa: 'Ordnet etwas der Muttersprache Roms und ihrer Herkunftsregion zu.',
  },
  'v2-14': {
    laDe: 'Verweist auf die antike Welt von Athen, Sparta und Homer.',
    deLa: 'Bezeichnet das Volk und die Kultur jenseits der Adria, deren Bildung die Römer bewunderten.',
  },
  'v2-15': {
    laDe: 'Besteht bei den Römern ursprünglich aus dem Bast unter der Baumrinde, auf dem man schrieb.',
    deLa: 'Diente den Römern als gebundener oder gerollter Wissensspeicher – derselbe Stamm wie beim freien Handwerk steckt jedoch im Zusammenhang mit Baumrinde.',
  },
  'v2-16': {
    laDe: 'Dient dazu, eine Eigenschaft zu steigern oder zwei Dinge einander gegenüberzustellen.',
    deLa: 'Verbindet entweder die zwei Seiten eines Vergleichs oder verleiht einem Ausruf Nachdruck.',
  },
  'v2-17': {
    laDe: 'Drückt ästhetisches Wohlgefallen an einer Gestalt, einem Bauwerk oder einer Tat aus.',
    deLa: 'Lob für makellose Gestalt und Anmut – die Römer schätzten es bei Kunstwerken ebenso wie bei Menschen.',
  },
  'v2-18': {
    laDe: 'Kleinste sinnvolle Einheit der gesprochenen Rede.',
    deLa: 'Was über die Lippen kommt und Gedanken trägt – steckt auch im Fachbegriff für Tätigkeitswörter.',
  },
  'v2-19': {
    laDe: 'Zeigt an, dass jemand im stillen Kämmerlein oder in Gesellschaft seiner eigenen Gedanken bleibt.',
    deLa: 'Verschmilzt die Begleitung mit der rückbezüglichen Person zu einem einzigen Ausdruck.',
  },
  'v2-20': {
    laDe: 'Stille Arbeit des Geistes, bei der man Pläne wälzt oder Überlegungen anstellt.',
    deLa: 'Bedeutet wörtlich, etwas im Geist hin und her zu bewegen – bekannt aus einem berühmten Philosophensatz über das eigene Sein.',
  },
  'v2-21': {
    laDe: 'Ein junger Mensch männlichen Geschlechts vor dem Erwachsenenalter.',
    deLa: 'Bezeichnet die Jugendzeit des Mannes – steckt im Begriff für kindliches Verhalten.',
  },
  'v2-22': {
    laDe: 'Ein junger Mensch weiblichen Geschlechts.',
    deLa: 'Das weibliche Gegenstück zum Kindes- und Jugendalter.',
  },
  'v2-23': {
    laDe: 'Leitet die Erklärung oder Ursache für ein vorheriges Geschehen ein.',
    deLa: 'Antwortet im Satzbau auf ein „Warum?“ und eröffnet den begründenden Teil.',
  },
  'v2-24': {
    laDe: 'Sucht nach dem Namen oder der Identität einer handelnden Person.',
    deLa: 'Richtet sich in einer Frage gezielt nach einem Menschen, nicht nach einer Sache.',
  },
  'v2-25': {
    laDe: 'Drückt Besitz, Verfügbarkeit oder auch einen inneren Zustand aus.',
    deLa: 'Das allgemeine Verb für Besitzen und Innehaben – unverzichtbar auch in festen Redewendungen über Pläne.',
  },
  'v2-26': {
    laDe: 'Lenkt den Blick bewusst und aufmerksam auf etwas.',
    deLa: 'Meint ein aufmerksames Betrachten – derselbe Gedanke wie beim Zuschauer in der Arena.',
  },
  'v2-27': {
    laDe: 'Ohne dieses Sinnesorgan bliebe die ganze sichtbare Welt verborgen.',
    deLa: 'Das Organ des Sehens – man begegnet dem Wortstamm bei Fachärzten und optischen Geräten.',
  },
  'v2-28': {
    laDe: 'Weist auf den Besitz der direkt angesprochenen einzelnen Person hin.',
    deLa: 'Ordnet etwas allein dem Gegenüber im Gespräch zu.',
  },
  'v2-29': {
    laDe: 'Richtet einen eindringlichen Appell an jemanden, etwas zu bedenken oder nicht zu vergessen.',
    deLa: 'Verbindet Erinnerung und Warnung – davon stammt auch der Begriff für ein Mahnmal.',
  },
  'v2-30': {
    laDe: 'Beschreibt jemanden, der vor Wut kaum noch an sich halten kann.',
    deLa: 'Entspricht dem Zustand heftiger Aufgebrachtheit – steckt auch in einem Fremdwort für schnellen Jähzorn.',
  },
  'v2-31': {
    laDe: 'Gelehrter Fachmann in Rom, der sich besonders um korrekte Sprache und Dichtung kümmerte.',
    deLa: 'Bezeichnet den antiken Experten für Schrift, Laute und den richtigen Aufbau von Sätzen.',
  },
  'v2-32': {
    laDe: 'Löst Schauder, Entsetzen oder ein unbehagliches Sträuben aus.',
    deLa: 'Bezeichnet etwas Furchteinflößendes – im Hintergrund steht die Vorstellung von etwas, bei dem einem die Haare zu Berge stehen.',
  },
  'v2-33': {
    laDe: 'Lässt keine Ausreden und keine Nachlässigkeit durchgehen.',
    deLa: 'Beschreibt unnachgiebige Konsequenz – taucht auch als Beiname für harte Gesetzgeber oder in der Idee unerbittlichen Ernstes auf.',
  },
  'v2-34': {
    laDe: 'Weicht von der Wahrheit ab oder führt in die Irre.',
    deLa: 'Verweist auf Täuschung und Irrtum – steckt auch im Wortfeld von Fälschung.',
  },

  // Lektion 3 (v3-01 bis v3-32)
  'v3-01': {
    laDe: 'Die Stadt an den sieben Hügeln am Tiber.',
    deLa: 'Das unumstrittene Zentrum des gesamten Imperiums.',
  },
  'v3-02': {
    laDe: 'Bezeichnet eine Bewegung quer von einem Rand zum anderen, ohne außen herumzugehen.',
    deLa: 'Drückt sowohl räumliches Durchqueren als auch eine Vermittlung über ein Mittel aus.',
  },
  'v3-03': {
    laDe: 'Verbindet Orte miteinander, damit Reisende vorankommen.',
    deLa: 'Die berühmten gepflasterten Routen der Römer – wie die Appische Verbindung nach Süden.',
  },
  'v3-04': {
    laDe: 'Ruhige Fortbewegung zu Fuß, oft ohne besondere Eile.',
    deLa: 'Meint ein gemächliches Schreiten – im modernen Wortfeld etwa bei mobiler Pflege oder Nachtwandlern erhalten.',
  },
  'v3-05': {
    laDe: 'Weist auf eine große Anzahl einzelner Personen oder Dinge hin.',
    deLa: 'Drückt eine reichliche Menge aus – bekannt als erster Teil zahlreicher Zusammensetzungen für „Vielfalt“.',
  },
  'v3-06': {
    laDe: 'Bezeichnet ein hohes Maß oder eine große Menge im Allgemeinen.',
    deLa: 'Betont das Ausmaß einer Tätigkeit oder eines großen Anteils von etwas.',
  },
  'v3-07': {
    laDe: 'Von Menschenhand errichtetes Bauwerk mit Dach und Wänden.',
    deLa: 'Stammt ursprünglich von der Vorstellung eines Herdes und Hauses – ein Oberbegriff für alle festen Bauten.',
  },
  'v3-08': {
    laDe: 'Nimmt Gestalten, Farben und Vorgänge über das Licht wahr.',
    deLa: 'Die zentrale Sinneswahrnehmung der Augen – steckt auch in Begriffen wie „Evidenz“ für Offensichtliches.',
  },
  'v3-09': {
    laDe: 'Fügt zwei eng zusammengehörige Begriffe fast wie ein festes Paar zusammen.',
    deLa: 'Berühmt aus der römischen Hoheitsformel für Senat und Volk – verknüpft Paare besonders eng.',
  },
  'v3-10': {
    laDe: 'Kann sowohl strahlendes Licht als auch weithin bekannten Glanz einer Person meinen.',
    deLa: 'Verbindet Helligkeit und Ruhm – von einer klaren Stimme bis zum glänzenden Namen.',
  },
  'v3-11': {
    laDe: 'Macht etwas sichtbar oder weist mit der Hand darauf hin.',
    deLa: 'Verwandt mit dem Gedanken einer öffentlichen Darlegung oder eines Vorführens.',
  },
  'v3-12': {
    laDe: 'Ein aufwendiges Ereignis, bei dem viele Menschen gebannt zusehen.',
    deLa: 'Stammt vom aufmerksamen Hinsehen ab – genau das boten Circus und Bühne dem römischen Publikum.',
  },
  'v3-13': {
    laDe: 'Zeigt auf einen anderen Ort in einiger Entfernung vom Sprecher.',
    deLa: 'Das örtliche Gegenstück zu dem Platz, an dem man selbst gerade steht.',
  },
  'v3-14': {
    laDe: 'Künstlerische Figur aus Stein oder Bronze, die auf einem Sockel ruht.',
    deLa: 'Steht unbeweglich und fest aufgestellt auf Plätzen oder in Heiligtümern – derselbe Gedanke wie beim festen Stand.',
  },
  'v3-15': {
    laDe: 'Bezeichnet den erwachsenen männlichen Bürger – oft auch mit dem Gedanken an Tatkraft.',
    deLa: 'Galt den Römern als Inbegriff von Tapferkeit – steckt sogar im Stammwort für „Tugend“.',
  },
  'v3-16': {
    laDe: 'Verwandelt eine gewöhnliche Aussage in eine offene Entscheidungsfrage.',
    deLa: 'Ein winziger Zusatz im Satz, der dem Gegenüber signalisiert, dass auf Ja oder Nein geantwortet werden soll.',
  },
  'v3-17': {
    laDe: 'Unterstreicht eine Aussage als unbezweifelbar und verlässlich.',
    deLa: 'Leitet sich von der Vorstellung der Entschiedenheit und Klarheit ab – wenn kein Zweifel besteht.',
  },
  'v3-18': {
    laDe: 'Politischer, gerichtlicher und wirtschaftlicher Mittelpunkt einer römischen Stadt.',
    deLa: 'Der offene Hauptplatz Roms, an dem Reden gehalten, Geschäfte abgeschlossen und Urteile verkündet wurden.',
  },
  'v3-19': {
    laDe: 'Ordnet eine Person, ein Bauwerk oder eine Sitte der Hauptstadt am Tiber zu.',
    deLa: 'Zugehörig zur Weltmacht rund um den Tiber.',
  },
  'v3-20': {
    laDe: 'Geweihter Bau, in dem Opfer dargebracht und Götter verehrt wurden.',
    deLa: 'Ursprünglich ein abgegrenzter heiliger Bezirk am Himmel oder auf Erden für die Götter.',
  },
  'v3-21': {
    laDe: 'Hebt den hohen Grad einer Eigenschaft oder eines Umstands hervor.',
    deLa: 'Betont das Ausmaß vor einer Eigenschaft, etwa um Bewunderung oder Erstaunen auszudrücken.',
  },
  'v3-22': {
    laDe: 'Männliches unsterbliches Wesen im antiken Glauben, wie etwa Jupiter oder Mars.',
    deLa: 'Bezeichnet einen der himmlischen Mächtigen im antiken Pantheon – steckt etwa im Spruch „Stimme des Volkes, Stimme …“.',
  },
  'v3-32': {
    laDe: 'Weibliche Gottheit im antiken Mythos, wie Minerva oder Venus.',
    deLa: 'Das weibliche Pendant zu den Unsterblichen auf dem Olymp und in den römischen Heiligtümern.',
  },
  'v3-23': {
    laDe: 'Beschreibt entweder eine frühere Zeit oder den Platz an der Spitze einer Bewegung.',
    deLa: 'Blickt zeitlich zurück oder räumlich nach vorne – steckt im Begriff für Vorgänger und Vorfahren.',
  },
  'v3-24': {
    laDe: 'Folgt zeitlich später oder liegt räumlich im Rücken von etwas.',
    deLa: 'Das Gegenteil einer Vorzeitigkeit – man kennt es etwa aus medizinischen oder geschichtlichen Bezeichnungen für die Zeit danach.',
  },
  'v3-25': {
    laDe: 'Schließt alle weiteren Dinge aus und grenzt auf eine einzige Sache ein.',
    deLa: 'Leitet sich von der Vorstellung des Alleinseins her, meint hier aber eine Einschränkung.',
  },
  'v3-26': {
    laDe: 'Weist auf ein Ziel hin, auf das man sich zubewegt oder in dessen Nähe man sich befindet.',
    deLa: 'Zeigt Richtung, Ziel oder unmittelbare Nachbarschaft – etwa in der Wendung für „bis ins Unendliche“.',
  },
  'v3-27': {
    laDe: 'Versammlungsort des römischen Senats am Rande des Hauptplatzes.',
    deLa: 'Das politische Sitzungshaus, in dem die Senatoren über Krieg, Frieden und Gesetze berieten.',
  },
  'v3-28': {
    laDe: 'Bewachter Ort ohne Freiheit für Straftäter und Besiegte.',
    deLa: 'Das finstere Verlies unter der Stadt, aus dem es kein Entkommen gab.',
  },
  'v3-29': {
    laDe: 'Weitläufige Säulenhalle für Handel, Geldgeschäfte und Rechtsprechung.',
    deLa: 'Ursprünglich „königliche Halle“ – prägte später sogar den Grundriss vieler großer Kirchenbauten.',
  },
  'v3-30': {
    laDe: 'Halbrundes Bauwerk mit ansteigenden Sitzreihen für Stücke mit Masken und Musik.',
    deLa: 'Stammt aus dem Griechischen als „Schauplatz“ für Tragödien und Komödien.',
  },
  'v3-31': {
    laDe: 'Riesiges Rundbauwerk mit umlaufenden Tribünen für Arenakämpfe.',
    deLa: 'Wörtlich ein „Doppel-Schauplatz“ – die berühmteste Anlage dieser Art in Rom ist das Kolosseum.',
  },

  // Lektion 4 (v4-01 bis v4-35)
  'v4-01': {
    laDe: 'Zeigt entweder eine Bewegung abwärts oder das Thema an, von dem ein Gespräch handelt.',
    deLa: 'Bezeichnet ein Herabsteigen von oben oder benennt den Gegenstand eines Berichts.',
  },
  'v4-02': {
    laDe: 'Verbindet Begleiter oder bezeichnet das gemeinsame Auftreten.',
    deLa: 'Drückt Gemeinschaft und Begleitung aus – taucht bis heute als Zeichen für „samt / inklusive“ auf.',
  },
  'v4-03': {
    laDe: 'Bezeichnet einen deutlichen Mangel oder die völlige Abwesenheit von etwas.',
    deLa: 'Schließt etwas aus dem Geschehen aus – etwa in der Redewendung für ein „unverzichtbares“ Ding.',
  },
  'v4-04': {
    laDe: 'Erwachsene weibliche Person in der römischen Gesellschaft.',
    deLa: 'Bezeichnet die erwachsene Angehörige des weiblichen Geschlechts – steckt auch in Begriffen für weibliches Wesen.',
  },
  'v4-05': {
    laDe: 'Starkes Glücksgefühl über ein erfreuliches Ereignis.',
    deLa: 'Das passende Hauptwort zu jenem Verb, das innere Heiterkeit und Frohsinn beschreibt.',
  },
  'v4-06': {
    laDe: 'Ereignisse lebendig und zusammenhängend für Zuhörer wiedergeben.',
    deLa: 'Vom einfachen „Bekanntmachen“ abgeleitet – der Fachbegriff für literarisches Berichten greift denselben Stamm auf.',
  },
  'v4-07': {
    laDe: 'Die Gesamtheit der Bürger des Imperiums am Tiber.',
    deLa: 'Benennt die Einwohnerschaft der Hauptstadt als Gruppe.',
  },
  'v4-08': {
    laDe: 'Beschreibt reiche Fülle oder große Reserven, aus denen man schöpfen kann.',
    deLa: 'Meint Reichtum und Fülle – steckt auch in unserer Vorstellung von einer großen Vervielfältigung.',
  },
  'v4-09': {
    laDe: 'Beschreibt das Hervorgehen aus dem Inneren einer Sache oder eines Raumes.',
    deLa: 'Markiert den Ausgangspunkt im Inneren oder das Material, woraus etwas entsteht.',
  },
  'v4-10': {
    laDe: 'Der feste Boden unter unseren Füßen im Unterschied zum Meer oder Himmel.',
    deLa: 'Bezeichnet den Erdboden ebenso wie ganze Länder – davon leiten sich Ausdrücke für Landschaft und Untergrund ab.',
  },
  'v4-11': {
    laDe: 'Gehört zu jemand anderem oder kommt aus der Ferne und wirkt unvertraut.',
    deLa: 'Leitet sich vom Gedanken des „Anderen“ ab – was nicht zu uns gehört, sondern jemand anderem zusteht.',
  },
  'v4-12': {
    laDe: 'Auseinandersetzung mit Waffen oder Fäusten.',
    deLa: 'Geht auf die geballte Faust zurück – ein erbittertes Ringen um den Sieg.',
  },
  'v4-13': {
    laDe: 'Jemandem gewaltsam das Leben nehmen.',
    deLa: 'Bedeutet eine tödliche Tat – im Hintergrund steht derselbe Gedanke wie im Begriff für tödlichen Schaden.',
  },
  'v4-14': {
    laDe: 'Weckt Wohlwollen, Zuspruch und angenehme Empfindung.',
    deLa: 'Wer Beifall findet und Zustimmung erntet, löst diese Wirkung aus – wie bei einer höflichen Zustimmung.',
  },
  'v4-15': {
    laDe: 'Gerade erst entstanden, frisch oder bislang unbekannt.',
    deLa: 'Beschreibt das Frische und Unverbrauchte – steckt etwa in Begriffen für Erneuerung.',
  },
  'v4-16': {
    laDe: 'Verweist auf eine weitere Person oder Sache aus einer größeren Auswahl.',
    deLa: 'Meint einen beliebigen Weiteren neben dem ersten – verwandt mit dem Gedanken des Andersseins.',
  },
  'v4-17': {
    laDe: 'Stellt zwei unterschiedliche Glieder einer Gruppe einander gegenüber.',
    deLa: 'Wiederholt dasselbe Wort für „weiterer“, um auf zwei verschiedene Seiten hinzuweisen.',
  },
  'v4-18': {
    laDe: 'Handliche Stich- und Hiebwaffe der römischen Legionäre und Arenakämpfer.',
    deLa: 'Gab sowohl einer berühmten Kämpfergruppe als auch einer langblättrigen Gartenblume den Namen.',
  },
  'v4-19': {
    laDe: 'Markiert den allerletzten Schritt am Ende einer längeren Reihe.',
    deLa: 'Steht gedanklich mit dem „Hintersten“ und „Spätesten“ in Verbindung, wenn etwas zum Abschluss kommt.',
  },
  'v4-20': {
    laDe: 'Jemanden im Wettstreit hinter sich lassen oder bezwingen.',
    deLa: 'Bedeutet wörtlich „darüber hinausgelangen“ – der Gedanke des Übertreffens und Überlegenseins.',
  },
  'v4-21': {
    laDe: 'Führt eine Bedingung ein, unter der etwas geschieht.',
    deLa: 'Knüpft eine Folge an eine Voraussetzung – das schlichteste Bedingungswort.',
  },
  'v4-22': {
    laDe: 'Zeigt an, dass eine Tätigkeit ordentlich, geschickt oder erfolgreich ausgeführt wird.',
    deLa: 'Beurteilt eine Handlungsweise positiv – man kennt es etwa aus einem freundlichen Segenswunsch.',
  },
  'v4-23': {
    laDe: 'Die gesamte Spanne von der Geburt bis zum Tod.',
    deLa: 'Bezeichnet das Dasein eines Lebewesens – steckt auch in lebenswichtigen Nährstoffen.',
  },
  'v4-24': {
    laDe: 'Jemandem großzügig etwas überlassen, ohne eine Gegenleistung zu erwarten.',
    deLa: 'Meint ein freigebiges Überreichen – verwandt mit dem Wort für eine Gabe oder Spende.',
  },
  'v4-25': {
    laDe: 'Drückt Einsatz zugunsten einer Person, anstelle von jemandem oder als Ausgleich aus.',
    deLa: 'Zeigt Einsatzbereitschaft für eine Sache oder eine Stellvertretung – oft gehört in „… und Contra“.',
  },
  'v4-26': {
    laDe: 'Ordnet etwas genau der jeweils handelnden Person im Satz zu.',
    deLa: 'Rückbezügliche Zugehörigkeit zur handelnden dritten Person.',
  },
  'v4-27': {
    laDe: 'Beschreibt den Ausgangspunkt einer Entfernung oder die handelnde Person hinter einem Geschehen.',
    deLa: 'Zeigt Trennung, Herkunft oder den Urheber einer Handlung an.',
  },
  'v4-28': {
    laDe: 'Steht für einen Vorrang im Rang, einen Grund für ein Gefühl oder einen räumlichen Vorsprung.',
    deLa: 'Blickt auf einen Vorrang oder einen inneren Beweggrund wie in „… Angst“.',
  },
  'v4-29': {
    laDe: 'Fügt an eine Aussage eine verneinende Fortsetzung an.',
    deLa: 'Verbindet eine Verneinung unmittelbar mit einem anknüpfenden Gedanken.',
  },
  'v4-30': {
    laDe: 'Person, die im Krieg überwältigt und ihrer Freiheit beraubt wurde.',
    deLa: 'Leitet sich vom Verb für Ergreifen und Fangen her.',
  },
  'v4-31': {
    laDe: 'Berühmter römischer Familienname, der später zum Titel des Alleinherrschers wurde.',
    deLa: 'Ursprünglich der Beiname eines großen Feldherrn und Schriftstellers – daraus entstand später der deutsche Herrschertitel.',
  },
  'v4-32': {
    laDe: 'Feines Maschenwerk zum Einfangen – auch auf die Kampfbahn übertragen.',
    deLa: 'Benennt ein kleines Geflecht aus Fäden – ein bestimmter Kämpfer in der Arena trug es als Hauptwaffe.',
  },
  'v4-33': {
    laDe: 'Gefährliches, ungezähmtes Geschöpf aus fernen Ländern.',
    deLa: 'Wildes Tier, das im Amphitheater für Schauder sorgte – das Wort lebt in kaum veränderter Form fort.',
  },
  'v4-34': {
    laDe: 'Kämpfer, der vor großem Publikum in der Arena um Ehre und Leben rang.',
    deLa: 'Benannt nach seiner blanken Stichwaffe.',
  },
  'v4-35': {
    laDe: 'Leicht bewaffneter Arenakämpfer ohne Helm, dafür mit Dreizack und Wurfgerät.',
    deLa: 'Trägt im Namen jenes Geflecht aus Fäden, mit dem er seinen Gegner einzufangen versuchte.',
  },

  // Lektion 5 (v5-01 bis v5-44)
  'v5-01': {
    laDe: 'Bezeichnet die sprechende Person als Empfänger oder Betroffenen.',
    deLa: 'Wenn jemand etwas schenkt oder gefällt, empfängt es die eigene Person in diesem Fall.',
  },
  'v5-02': {
    laDe: 'Bezeichnet das Gegenüber im Gespräch als Empfänger.',
    deLa: 'Trifft zu, wenn man einer direkt angesprochenen einzelnen Person etwas mitteilt oder gibt.',
  },
  'v5-03': {
    laDe: 'Die handelnde Person wendet eine Handlung oder Gabe auf sich selbst zurück.',
    deLa: 'Drückt aus, dass eine Handlung zum Handelnden selbst als Empfänger zurückkehrt.',
  },
  'v5-04': {
    laDe: 'Macht den Sprecher zum unmittelbaren Ziel einer Handlung.',
    deLa: 'Trifft zu, wenn eine andere Person mich ansieht, ruft oder lobt.',
  },
  'v5-05': {
    laDe: 'Macht das Gegenüber zum unmittelbaren Ziel einer Handlung.',
    deLa: 'Wird gebraucht, wenn ich jemanden direkt ansehe oder ermahne.',
  },
  'v5-06': {
    laDe: 'Richtet die Handlung wieder auf die handelnde Person selbst.',
    deLa: 'Rückbezug auf die handelnde dritte Person als direktes Ziel ihrer eigenen Tat.',
  },
  'v5-07': {
    laDe: 'Bereitet einem Zuhörer oder Zuschauer großes Vergnügen.',
    deLa: 'Meint ein angenehmes Entzücken – verwandt mit der Vorstellung von Genuss und köstlicher Freude.',
  },
  'v5-08': {
    laDe: 'Erwartet von den Zuhörern ausdrücklich ein zustimmendes „Ja!“.',
    deLa: 'Eine scheinbar zweifelnde Frage, die aber mit Sicherheit Zustimmung herauslocken will.',
  },
  'v5-09': {
    laDe: 'Stellt die eigene Person als Urheber der Aussage in den Vordergrund.',
    deLa: 'Die erste Person schlechthin – kennt man auch aus Begriffen für Selbstbezogenheit.',
  },
  'v5-10': {
    laDe: 'Spricht ein einziges Gegenüber unmittelbar als handelnde Person an.',
    deLa: 'Die direkte Anrede an eine einzelne Person im Gespräch.',
  },
  'v5-11': {
    laDe: 'Bewohner der alten Polis-Staaten wie Athen, Korinth oder Sparta.',
    deLa: 'Das Volk der Dichter und Philosophen im östlichen Mittelmeerraum.',
  },
  'v5-12': {
    laDe: 'Bestätigt eine Art und Weise oder bekräftigt eine Frage.',
    deLa: 'Drückt aus, dass sich etwas genau auf diese bestimmte Weise verhält.',
  },
  'v5-13': {
    laDe: 'Wird gern mitten in die wörtliche Rede einer Person eingeschoben.',
    deLa: 'Kurzer Einschub in der Erzählung, um anzuzeigen, wer gerade spricht.',
  },
  'v5-14': {
    laDe: 'Erwartet eher ein klares „Nein!“ oder drückt zweifelnde Ungläubigkeit aus.',
    deLa: 'Leitet eine skeptische Frage ein, bei der man die Antwort kaum glauben mag.',
  },
  'v5-15': {
    laDe: 'Weist auf den gemeinsamen Besitz mehrerer angesprochener Personen hin.',
    deLa: 'Ordnet etwas einer ganzen angesprochenen Gruppe zu.',
  },
  'v5-16': {
    laDe: 'Reiht eine weitere Person oder Sache an etwas bereits Genanntes an.',
    deLa: 'Berühmt aus einem legendären Ausruf der Enttäuschung über einen nahen Vertrauten.',
  },
  'v5-17': {
    laDe: 'Bezeichnet die eigene Gruppe als Empfänger einer Gabe oder eines Gefallens.',
    deLa: 'Trifft zu, wenn eine Gruppe von Sprechern gemeinsam etwas bekommt oder etwas für sie getan wird.',
  },
  'v5-18': {
    laDe: 'Bezeichnet eine angesprochene Gruppe als Empfänger.',
    deLa: 'Wird gebraucht, wenn einer ganzen Gruppe von Zuhörern etwas mitgeteilt oder geschenkt wird.',
  },
  'v5-19': {
    laDe: 'Drückt gemeinsamen Besitz der eigenen Gruppe aus.',
    deLa: 'Gehört der ganzen eigenen Gemeinschaft – steckt etwa im antiken Namen für das Mittelmeer.',
  },
  'v5-20': {
    laDe: 'Markiert eine feste Position im Inneren oder oben an der Oberfläche eines Ortes.',
    deLa: 'Antwortet bei einer Ortsangabe auf einen ruhenden Aufenthalt ohne Ortswechsel.',
  },
  'v5-21': {
    laDe: 'Sitz der Gedanken, Stimmungen, Wünsche und des Mutes.',
    deLa: 'Das innere Wesen und Streben des Menschen – steht hinter der Vorstellung von Einmütigkeit.',
  },
  'v5-22': {
    laDe: 'Wörtlich etwas im eigenen Geist bei sich tragen.',
    deLa: 'Kombiniert den Sitz der Gedanken mit dem Verb für Besitzen, um eine Absicht auszudrücken.',
  },
  'v5-23': {
    laDe: 'Die eigene Gruppe entweder als Handelnde oder als Ziel der Handlung.',
    deLa: 'Umfasst den Sprecher gemeinsam mit anderen als handelnde oder betroffene Gruppe.',
  },
  'v5-24': {
    laDe: 'Eine Gruppe von Zuhörern als Handelnde oder Ziel einer Handlung.',
    deLa: 'Spricht mehrere Personen zugleich direkt an.',
  },
  'v5-25': {
    laDe: 'Sucht eine einzelne Person aus der eigenen Gruppe heraus.',
    deLa: 'Fragt nach einem bestimmten Mitglied aus unserer Mitte.',
  },
  'v5-26': {
    laDe: 'Sucht eine einzelne Person aus der angesprochenen Gruppe heraus.',
    deLa: 'Fragt nach einem bestimmten Mitglied aus den Reihen der Zuhörer.',
  },
  'v5-27': {
    laDe: 'Drückt die Begleitung durch die eigene Gruppe aus.',
    deLa: 'Verbindet die eigene Gruppe mit dem Begleitwort zu einer einzigen Wendung.',
  },
  'v5-28': {
    laDe: 'Drückt die Begleitung durch eine angesprochene Gruppe aus.',
    deLa: 'Verbindet die angesprochene Gruppe mit dem Begleitwort zu einer einzigen Wendung.',
  },
  'v5-29': {
    laDe: 'Beschreibt eine zielgerichtete Bewegung bis ins Innere eines Ortes oder feindlich auf einen Gegner zu.',
    deLa: 'Zeigt bei Ortsangaben die Bewegung zu einem Ziel hin oder eine feindliche Richtung an.',
  },
  'v5-30': {
    laDe: 'Sich nicht vom Ort rühren und weiterhin dort verweilen.',
    deLa: 'Wer nicht weggeht, verharrt – bekannt etwa als Ausdruck für etwas Dauerhaftes oder einen bleibenden Rest.',
  },
  'v5-31': {
    laDe: 'Sich sputen und rasch aufbrechen, weil die Zeit drängt.',
    deLa: 'Steht für geschäftige Hast und Dringlichkeit, wenn man keine Zeit verlieren darf.',
  },
  'v5-32': {
    laDe: 'Lebensnotwendiges Element in Flüssen, Brunnen und Thermen.',
    deLa: 'Ohne dieses Nass wären weder die großen Bäder noch die Leitungen Roms denkbar.',
  },
  'v5-33': {
    laDe: 'Noch ein weiteres Mal, nachdem etwas schon einmal geschehen ist.',
    deLa: 'Zeigt eine Wiederholung an – verwandt mit dem Gedanken eines erneuten Weges.',
  },
  'v5-34': {
    laDe: 'Weist etwas so entschieden wie nur möglich zurück.',
    deLa: 'Wörtlich „im allergeringsten Maße“ – dient dadurch als kräftige Verneinung.',
  },
  'v5-35': {
    laDe: 'Gibt an, dass keine Regel oder kein Hindernis entgegensteht.',
    deLa: 'Drückt Erlaubnis oder Machbarkeit aus – bekannt etwa aus dem Begriff für eine behördliche Genehmigung.',
  },
  'v5-36': {
    laDe: 'Freie Zeit ohne Pflichten, in der man sich erholen oder lesen kann.',
    deLa: 'Das Gegenstück zu anstrengender Staats- und Geschäftsarbeit – die geschätzte Zeit der Entspannung.',
  },
  'v5-37': {
    laDe: 'Bewegung, die abwärts in die Tiefe oder an den Fuß einer Mauer führt.',
    deLa: 'Beschreibt die Richtung nach unten hin oder das Daruntertreten.',
  },
  'v5-38': {
    laDe: 'Ruhige Lage tief unten im Schatten eines höheren Objekts.',
    deLa: 'Bezeichnet einen festen Platz unterhalb von etwas anderem.',
  },
  'v5-39': {
    laDe: 'Jemandem plötzlich großen Schrecken einjagen.',
    deLa: 'Löst Furcht und Panik aus – der gemeinsame Grundgedanke hinter großen Schreckensherrschaften.',
  },
  'v5-40': {
    laDe: 'Prächtige öffentliche Badeanlagen Roms mit Schwimmbecken, Hallen und Gärten.',
    deLa: 'Stammt vom griechischen Wort für Hitze ab – der beliebteste Treffpunkt der Römer zur Körperpflege.',
  },
  'v5-41': {
    laDe: 'Erfrischender Raum in der Badeanlage für den kühlen Abschluss.',
    deLa: 'Leitet sich vom Wort für Kühle ab – der letzte Halt nach den heißen Räumen.',
  },
  'v5-42': {
    laDe: 'Dampfiger Raum mit heißem Wasserbecken in der römischen Badeanlage.',
    deLa: 'Steckt gedanklich die Hitze darin – genau wie bei einem modernen Wärmemaß.',
  },
  'v5-43': {
    laDe: 'Offener Hof für Ringen, Ballspiele und körperliches Training.',
    deLa: 'Ein sportlicher Übungsplatz der Antike, benannt nach dem Ringkampf.',
  },
  'v5-44': {
    laDe: 'Stiller Raum voller Schriftrollen zum Lesen und Nachschlagen.',
    deLa: 'Verbindet zwei griechische Wörter für „Buch“ und „Aufbewahrungsort“.',
  },

  // Lektion 6 (v6-01 bis v6-28)
  'v6-01': {
    laDe: 'Weiblicher Nachkomme der Eltern.',
    deLa: 'Das weibliche Kind innerhalb der Familie.',
  },
  'v6-02': {
    laDe: 'Drückt aus, dass etwas entgegen aller Erwartung oder Hindernisse eintritt.',
    deLa: 'Setzt einem vorherigen Einwand ein klares Beharren entgegen.',
  },
  'v6-03': {
    laDe: 'Die kleinste Anzahl, bei der bereits ein Paar entsteht.',
    deLa: 'Bildet ein Paar – steckt etwa im Namen eines bekannten musikalischen Zweier-Ensembles.',
  },
  'v6-04': {
    laDe: 'Männlicher Nachkomme der Eltern.',
    deLa: 'Der männliche Erbe innerhalb einer Familie.',
  },
  'v6-05': {
    laDe: 'Gering an Größe, Umfang oder Bedeutung.',
    deLa: 'Beschreibt zierliche Ausmaße oder eine bescheidene Menge.',
  },
  'v6-06': {
    laDe: 'Nur ein kurzer Zeitabstand nach einem vorausgegangenen Ereignis.',
    deLa: 'Verbindet ein geringes Maß mit der Vorstellung des Danach.',
  },
  'v6-07': {
    laDe: 'Markiert, dass ein Ereignis zeitlich auf einen gewissen Abstand folgt.',
    deLa: 'Drückt eine zeitliche Abfolge nach einem anderen Moment aus.',
  },
  'v6-08': {
    laDe: 'Den Abstand zwischen sich und einem Ziel nach und nach verringern.',
    deLa: 'Verbindet das „Heran“ mit dem Gedanken der Nähe.',
  },
  'v6-09': {
    laDe: 'Die jungen Familienmitglieder – wörtlich eigentlich „die Freien“ im Haus im Gegensatz zu den Unfreien.',
    deLa: 'Benennt den Nachwuchs des Haushalts mit einem Wort, das eigentlich von Freiheit stammt.',
  },
  'v6-10': {
    laDe: 'Stellt zwei Seiten ruhig einander gegenüber, ohne unbedingt scharf zu widersprechen.',
    deLa: 'Schafft einen sanften Kontrast oder eine weiterführende Gegenüberstellung im Satz.',
  },
  'v6-11': {
    laDe: 'Führt die Handlung Schritt für Schritt zum nächsten Punkt weiter.',
    deLa: 'Verbindet „von da“ mit einem ruhigen Übergang zum folgenden Ereignis.',
  },
  'v6-12': {
    laDe: 'Etwas anheben und von einem Platz an einen anderen schaffen.',
    deLa: 'Steckt im Transportwesen ebenso wie in einem mobilen Musik- oder Computergerät.',
  },
  'v6-13': {
    laDe: 'Zeitspanne von zwölf Monaten oder ein voller Kreislauf der vier großen Wetterabschnitte.',
    deLa: 'Ein voller Kreislauf der Monate – begegnet uns in der Datumsformel „im Jahre des Herrn“.',
  },
  'v6-14': {
    laDe: 'Befestigte Siedlung mit Mauern, Toren und Häusern.',
    deLa: 'Meint bei den Römern zunächst jede kleinere befestigte Ortschaft außerhalb der Hauptstadt.',
  },
  'v6-15': {
    laDe: 'Etwas Stein auf Stein errichten, bis ein Bauwerk entsteht.',
    deLa: 'Setzt das Wort für Haus und jenes für Machen zu einem einzigen Bau-Verb zusammen.',
  },
  'v6-16': {
    laDe: 'Die oberste Macht über ein Land und seine Bewohner ausüben.',
    deLa: 'Gehört zum Wortfeld von Krone, Reich und Königtum.',
  },
  'v6-17': {
    laDe: 'Über die nötige Kraft, Fähigkeit oder Gelegenheit verfügen.',
    deLa: 'Drückt Vermögen und Macht aus – steckt im Begriff für Potenzial und Möglichkeit.',
  },
  'v6-18': {
    laDe: 'Halbes Dutzend – entspricht den Beinen eines Insekts.',
    deLa: 'Die Zahl auf der höchsten Seite eines normalen Spielwürfels.',
  },
  'v6-19': {
    laDe: 'Ein volles Dutzend – etwa die Anzahl der Monate im Jahr.',
    deLa: 'Setzt sich gedanklich aus „zwei“ und „zehn“ zusammen.',
  },
  'v6-20': {
    laDe: 'Richtet sich an die Gesamtheit der himmlischen Mächte.',
    deLa: 'Bezeichnet die höheren Wesen als Empfänger eines Gebets oder Opfers.',
  },
  'v6-21': {
    laDe: 'Die himmlischen Bewohner des antiken Pantheons in ihrer Gesamtheit.',
    deLa: 'Die verkürzte Mehrzahl des Wortes für himmlische Wesen.',
  },
  'v6-22': {
    laDe: 'Empfindet Anerkennung für eine Wohltat oder wird selbst als wohltuend empfunden.',
    deLa: 'Umfasst Dankbarkeit auf der einen und Willkommenheit auf der anderen Seite.',
  },
  'v6-23': {
    laDe: 'Das allgemeinste Wort für Dasein und Vorhandensein.',
    deLa: 'Die Ausgangsform des wichtigsten Seinsverbs überhaupt – beschreibt das schlichte Dasein an sich.',
  },
  'v6-24': {
    laDe: 'Beistand in einer schwierigen Lage oder Not.',
    deLa: 'Rettende Unterstützung – die Römer kannten so auch ihre Truppen von Verbündeten.',
  },
  'v6-25': {
    laDe: 'Nicht gerade niemand, aber auch längst nicht alle.',
    deLa: 'Wörtlich „nicht keine“ – verneint also die Leere, um eine kleine Zahl übrig zu lassen.',
  },
  'v6-26': {
    laDe: 'Beeindruckt durch außergewöhnliche Pracht, Würde und Aufwand.',
    deLa: 'Verbindet gedanklich „groß“ und „machen“ – ein Bauwerk oder Fest von höchstem Glanz.',
  },
  'v6-27': {
    laDe: 'Führt quer von einer Seite einer Grenze, eines Flusses oder Gebirges zur anderen.',
    deLa: 'Drückt das Hinübergehen aus – bekannt als Vorsatz in vielen Begriffen für Austausch und Übergang.',
  },
  'v6-28': {
    laDe: 'Einen schwer befestigten Platz nach hartem Kampf vollständig einnehmen.',
    deLa: 'Verbindet das „Heraus- und Zuendebringen“ mit dem Kämpfen bis zum Fall der Festung.',
  },

  // Lektion 7 (v7-01 bis v7-29)
  'v7-01': {
    laDe: 'Sich von woanders her dem eigenen Standort nähern und eintreffen.',
    deLa: 'Das Ziel ist erreicht, wenn man angelangt ist – steckt etwa im Gedanken eines feierlichen Advents.',
  },
  'v7-02': {
    laDe: 'An einem Ort ein Zuhause haben und dort sein Leben verbringen.',
    deLa: 'Meint ein dauerhaftes Ansässigsein – findet sich im Wortfeld von Lebensraum und Gewohnheit.',
  },
  'v7-03': {
    laDe: 'Kann Vergleiche einleiten, Beispiele anführen oder auf ein Ziel hinführen.',
    deLa: 'Ein äußerst vielseitiges kurzes Bindewort für Vergleiche und Absichten.',
  },
  'v7-04': {
    laDe: 'Bezeichnet die unmittelbare Nähe zu Personen, in deren Haus oder Schriften.',
    deLa: 'Drückt aus, dass man zu Gast bei jemandem ist oder eine Stelle in den Werken eines Autors meint.',
  },
  'v7-05': {
    laDe: 'Ursprünglich einzelne Dinge einsammeln, dann mit den Augen geschriebene Zeichen erfassen.',
    deLa: 'Bedeutet zugleich „auflesen“ und „Schriftzeichen entziffern“ – steckt auch in „Lektüre“.',
  },
  'v7-06': {
    laDe: 'Reiflich überlegtes Vorhaben oder kluge Empfehlung einer Beratung.',
    deLa: 'Ergebnis gemeinsamen Nachdenkens – lebt auch in Bezeichnungen für Ratsversammlungen fort.',
  },
  'v7-07': {
    laDe: 'Rasch mit der Hand zugreifen oder einen Entschluss innerlich aufgreifen.',
    deLa: 'Meint ein beherztes Zugreifen – der Stamm taucht auch im Begriff für Fassungsvermögen auf.',
  },
  'v7-08': {
    laDe: 'Überbringt in großer Eile Neuigkeiten – oder die Meldung selbst.',
    deLa: 'Kann sowohl den Läufer mit der Meldung als auch die überbrachte Kunde bezeichnen.',
  },
  'v7-09': {
    laDe: 'Alle Bürger eines Gemeinwesens zusammengenommen.',
    deLa: 'Bezeichnet eine große Gemeinschaft von Menschen – bekannt aus Ausdrücken für Beliebtheit.',
  },
  'v7-10': {
    laDe: 'Jemanden mit einem Auftrag auf den Weg bringen oder eine Botschaft abfertigen.',
    deLa: 'Meint ein Entsenden in die Ferne – steckt auch im Wort für eine übertragene Aufgabe.',
  },
  'v7-11': {
    laDe: 'Gedanken klar in Worten äußern oder jemandem einen Namen geben.',
    deLa: 'Das gewöhnliche Verb für Aussprechen – taucht im Wortfeld von „Diktat“ auf.',
  },
  'v7-12': {
    laDe: 'Alles Notwendige im Voraus zurechtlegen oder beschaffen.',
    deLa: 'Sorgt dafür, dass man für kommende Aufgaben gerüstet ist.',
  },
  'v7-13': {
    laDe: 'Laute, Stimmen oder eine Nachricht mit den Ohren aufnehmen.',
    deLa: 'Die Wahrnehmung über das Gehör – verwandt mit einer Versammlung von Zuhörern.',
  },
  'v7-14': {
    laDe: 'Erklärt im Nachhinein den Grund für eine gerade gemachte Behauptung.',
    deLa: 'Schiebt eine Begründung nach, warum etwas so ist, wie zuvor geschildert.',
  },
  'v7-15': {
    laDe: 'Zwei Vorgänge laufen gleichzeitig nebeneinander ab.',
    deLa: 'Verbindet zwei Handlungen, die genau in derselben Zeitspanne geschehen.',
  },
  'v7-16': {
    laDe: 'Tritt völlig unerwartet und ohne jede Vorwarnung ein.',
    deLa: 'Beschreibt etwas Unerwartetes, das wie aus dem Nichts hereinbricht.',
  },
  'v7-17': {
    laDe: 'Etwas oder jemanden mit Gewalt und Blitzschnelligkeit an sich reißen.',
    deLa: 'Meint ein hastiges, gewaltsames Fortreißen – steckt im Begriff für reißende Schnelligkeit.',
  },
  'v7-18': {
    laDe: 'Beschreibt die Rückkehr in die eigenen vier Wände.',
    deLa: 'Zeigt die Richtung zurück in das eigene Heim an.',
  },
  'v7-19': {
    laDe: 'Ausrüstung für Angriff und Verteidigung im Feld.',
    deLa: 'Alles, was ein Kämpfer im Gefecht in den Händen oder am Körper trägt.',
  },
  'v7-20': {
    laDe: 'Jemandem tatkräftig unter die Arme greifen.',
    deLa: 'Bedeutet wörtlich „herbeieilen und Beistand leisten“ – der Kern des Wortes steckt auch im „Adjutanten“.',
  },
  'v7-21': {
    laDe: 'Einen Ort, eine Aufgabe oder Menschen hinter sich lassen und fortgehen.',
    deLa: 'Beschreibt das Zurücklassen beim Aufbruch – verwandt mit der Vorstellung eines Überbleibsels.',
  },
  'v7-22': {
    laDe: 'Verortet das Geschehen in der Geborgenheit des eigenen Heims.',
    deLa: 'Zeigt an, dass man nicht unterwegs ist, sondern im eigenen Haus verweilt.',
  },
  'v7-23': {
    laDe: 'Verstoß gegen Gesetz, Recht und Billigkeit.',
    deLa: 'Setzt aus einer Verneinung und dem Begriff für Recht ein Wort für Unbill zusammen.',
  },
  'v7-24': {
    laDe: 'Schwierigkeiten, Lasten oder Schmerz geduldig auf sich nehmen.',
    deLa: 'Meint ein standhaftes Aushalten – daraus entstand der Begriff für Duldung und Nachsicht.',
  },
  'v7-25': {
    laDe: 'Bewaffneter Großkonflikt zwischen ganzen Völkern.',
    deLa: 'Im Altlatein noch „duellum“ (Zweikampf) – entwickelte sich zum festen Wort für den Waffengang zweier Mächte.',
  },
  'v7-26': {
    laDe: 'Feste Wendung für das langwierige Austragen eines großen Waffengangs.',
    deLa: 'Verbindet den Namen des bewaffneten Konflikts mit einem Verb des Ausführens und Tragens.',
  },
  'v7-27': {
    laDe: 'In der Mitte von zwei Grenzen, Orten oder Menschen.',
    deLa: 'Stellt eine Beziehung zwischen mehreren Punkten her – lebt in vielen Zusammensetzungen für „Zwischen-“ fort.',
  },
  'v7-28': {
    laDe: 'Alle Kräfte auf ein Ziel richten – sei es in schnellem Lauf oder im Gefecht.',
    deLa: 'Wörtlich „alle Sehnen anspannen“, um rasch voranzukommen oder den Gegner niederzuringen.',
  },
  'v7-29': {
    laDe: 'Lässt keinerlei Wahl, weil ein zwingender Umstand vorliegt.',
    deLa: 'Drückt einen unausweichlichen Zwang aus – unentbehrlich, wenn etwas nicht anders geht.',
  },

  // Lektion 8 (v8-01 bis v8-22)
  'v8-01': {
    laDe: 'Die erste ungerade Zahl nach der Eins.',
    deLa: 'Anzahl der Ecken einer bekannten geometrischen Grundform.',
  },
  'v8-02': {
    laDe: 'Ein Zwölftel des lichten römischen Tages.',
    deLa: 'Maßeinheit der Zeit, die den Tageslauf in zwölf Abschnitte teilt.',
  },
  'v8-03': {
    laDe: 'Das allgemeinste Tätigkeitswort für praktisches Handeln und Herstellen.',
    deLa: 'Wenn man etwas in die Tat umsetzt oder anfertigt – steckt im Begriff für eine herstellende Fabrik.',
  },
  'v8-04': {
    laDe: 'Schließt gleich beide Möglichkeiten nacheinander vollständig aus.',
    deLa: 'Doppelt verneinendes Paar, das eine Wahl zwischen zwei Dingen komplett ablehnt.',
  },
  'v8-05': {
    laDe: 'Ruhezustand bei Nacht mit geschlossenen Augen.',
    deLa: 'Was man in der Nacht tut, um neue Kräfte zu sammeln – davon stammt auch ein ruhiger Schlafsaal.',
  },
  'v8-06': {
    laDe: 'Ohne jede Gesellschaft, ganz auf sich gestellt.',
    deLa: 'Beschreibt völlige Einsamkeit – bekannt auch aus einem Musikstück für eine einzelne Stimme.',
  },
  'v8-07': {
    laDe: 'Zählwort für ein Paar.',
    deLa: 'Die kleinste Mehrzahl – steckt etwa im Begriff für ein Gefecht zwischen genau zwei Personen.',
  },
  'v8-08': {
    laDe: 'Steht ganz für sich allein an erster Stelle beim Zählen.',
    deLa: 'Drückt Einheit und Einmaligkeit aus – man begegnet dem Kern in der Idee von Einheitlichkeit.',
  },
  'v8-09': {
    laDe: 'Steht ganz vorne in einer Reihe, in der Zeit oder im Rang.',
    deLa: 'Bezeichnet den Spitzenplatz vor allen anderen – denk an das Wort für „vorrangig“.',
  },
  'v8-10': {
    laDe: 'Befestigter Stützpunkt eines römischen Heeres mit Wall, Graben und Zelten.',
    deLa: 'Militärisches Quartier im Feld – steckt noch heute in englischen Ortsnamen auf „-chester“ oder „-caster“.',
  },
  'v8-11': {
    laDe: 'Sich nicht zurückdrängen lassen, sondern fest stehen bleiben.',
    deLa: 'Verbindet ein „Zurück-“ mit dem festen Stehenbleiben gegen jeden Druck.',
  },
  'v8-12': {
    laDe: 'Zwei Gegner oder eine Handlung zusammenbringen – etwa ein Gefecht eröffnen oder eine Untat verüben.',
    deLa: 'Fügt ein „Zusammen-“ an das Schicken, um das Anfangen oder Begehen einer Tat zu beschreiben.',
  },
  'v8-13': {
    laDe: 'Führt die einzige Ausnahme an, unter der eine Aussage nicht gilt.',
    deLa: 'Verbindet Verneinung und Bedingung zu einer einzigen Ausnahmeklausel.',
  },
  'v8-14': {
    laDe: 'Sich einem Befehl oder Willen willig unterordnen.',
    deLa: 'Bedeutet ursprünglich „sich bereithalten / erscheinen“, woraus sich das Befolgen einer Weisung entwickelte.',
  },
  'v8-15': {
    laDe: 'Unfreier Hausdiener oder Feldarbeiter ohne eigene Bürgerrechte.',
    deLa: 'Stand im römischen Haushalt ganz unten – davon leitet sich später das Wort für unfreiwilligen Dienst ab.',
  },
  'v8-16': {
    laDe: 'Zeigt an, dass ein früherer Zustand inzwischen aufgehört hat.',
    deLa: 'Kombiniert die einfache Verneinung mit dem Wort für „bereits“.',
  },
  'v8-17': {
    laDe: 'Verantwortung für ein Versagen oder einen begangenen Fehler.',
    deLa: 'Berühmt aus dem lateinischen Schuldbekenntnis, wenn man einen eigenen Fehler eingesteht.',
  },
  'v8-18': {
    laDe: 'Drückt das völlige Fehlen einer Person oder Sache aus.',
    deLa: 'Setzt die Verneinung gedanklich vor „irgendeiner“, um die Zahl auf null zu senken.',
  },
  'v8-19': {
    laDe: 'Einzelner Vorfall oder ein Vorbild, an dem sich andere orientieren können.',
    deLa: 'Dient zur Veranschaulichung oder als nachahmenswertes Muster.',
  },
  'v8-20': {
    laDe: 'Steigert eine Aussage bis an die äußerste Grenze.',
    deLa: 'Die höchste Stufe von Größe und Stärke, wenn es darum geht, etwas besonders hervorzuheben.',
  },
  'v8-21': {
    laDe: 'Umfasste in Rom neben Eltern und Kindern auch alle Angehörigen des Hauses.',
    deLa: 'Bezeichnet den gesamten Hausverband unter dem Dach des Hausvaters.',
  },
  'v8-22': {
    laDe: 'Jemanden mit Entschiedenheit aus Haus, Stadt oder Land hinausstoßen.',
    deLa: 'Verbindet das „Hinaus-“ mit einer kräftigen Stoßbewegung.',
  },

  // Lektion 9 (v9-01 bis v9-28)
  'v9-01': {
    laDe: 'Fragt gezielt nach der Person, auf die sich eine Handlung richtet.',
    deLa: 'Erkundigt sich nicht nach dem Handelnden, sondern nach dem Betroffenen einer Tat.',
  },
  'v9-02': {
    laDe: 'Gefühl der Beklemmung angesichts einer drohenden Gefahr.',
    deLa: 'Beschreibt scheue Angst – denk an das Wortfeld von Zaghaftigkeit und Schüchternheit.',
  },
  'v9-03': {
    laDe: 'Keltische Stämme aus dem Gebiet des heutigen Frankreich und Oberitaliens.',
    deLa: 'Gefürchtete nördliche Nachbarn Roms, die in der Frühzeit sogar das Kapitol bedrohten.',
  },
  'v9-04': {
    laDe: 'Breiter Strom von Süßwasser, der zum Meer zieht.',
    deLa: 'Leitet sich von der unaufhörlichen Strömung des Wassers ab.',
  },
  'v9-05': {
    laDe: 'Angehöriger einer römischen Legion in voller Rüstung.',
    deLa: 'Bezeichnet den einfachen Fußkämpfer – derselbe Grundgedanke steckt in Streitkräften und Bürgerwehren.',
  },
  'v9-06': {
    laDe: 'Sich vor einer Übermacht in höchster Eile in Sicherheit bringen.',
    deLa: 'Beschreibt das rasche Entkommen – davon stammt auch die Bezeichnung für einen sicheren Zufluchtsort.',
  },
  'v9-07': {
    laDe: 'Einen Platz oder ein Gebiet vor allen anderen in Besitz nehmen.',
    deLa: 'Meint das Besetzen oder Einnehmen eines freien Raumes – steckt in Begriffen für fremde Inbesitznahme.',
  },
  'v9-08': {
    laDe: 'Etwas restlos vernichten, auslöschen oder in Trümmer legen.',
    deLa: 'Ursprünglich das Auswischen von Wachs auf einer Schreibtafel, dann das völlige Auslöschen einer Stadt.',
  },
  'v9-09': {
    laDe: 'Eine befestigte Stadt von allen Seiten angreifen und berennen.',
    deLa: 'Verbindet das „Gegen-“ mit dem Kampf gegen Stadtmauern und Tore.',
  },
  'v9-10': {
    laDe: 'Eine belagerte Festung nach langem Ringen endgültig bezwingen.',
    deLa: 'Steigert das Kämpfen bis zum erfolgreichen Einzug in die besiegte Stadt.',
  },
  'v9-11': {
    laDe: 'Die finstere Hälfte des Tages, wenn die Sterne am Himmel stehen.',
    deLa: 'Die Zeit zwischen Sonnenuntergang und Morgengrauen – steckt auch in Begriffen für nächtliche Musik oder Tiere.',
  },
  'v9-12': {
    laDe: 'Eine feste Entscheidung treffen oder eine Ordnung verlässlich festlegen.',
    deLa: 'Meint wörtlich „fest hinstellen“ – etwa eine Regel oder einen gemeinsamen Plan.',
  },
  'v9-13': {
    laDe: 'So leise und unauffällig, dass niemand etwas bemerkt.',
    deLa: 'Beschreibt verborgenes Handeln im Schutz der Dunkelheit.',
  },
  'v9-14': {
    laDe: 'Sich Schritt für Schritt aufwärts bewegen – auf einen Hügel, eine Mauer oder Treppe.',
    deLa: 'Setzt eine Bewegung aufwärts zu einem höheren Punkt zusammen.',
  },
  'v9-15': {
    laDe: 'Das irdische Wesen mit Vernunft und Sprache – wörtlich als Geschöpf der Erde gedacht.',
    deLa: 'Bezeichnet den Sterblichen ganz allgemein – verwandt mit dem Gedanken von Menschlichkeit und Güte.',
  },
  'v9-16': {
    laDe: 'Wachsamer Vierbeiner, der sonst beim leisesten Geräusch anschlägt.',
    deLa: 'Bekannt aus dem alten römischen Mosaikspruch am Hauseingang: „Hüte dich vor dem …!“.',
  },
  'v9-17': {
    laDe: 'Himmelskönigin der Römer, deren heilige Vögel auf dem Kapitol lebten.',
    deLa: 'Gattin des höchsten Gottes Jupiter und Beschützerin der Stadt Rom.',
  },
  'v9-18': {
    laDe: 'Allein den Göttern vorbehalten und unantastbar.',
    deLa: 'Steht in engster Verbindung zum Göttlichen – bildet auch den Wortkern für geweihte Räume und Handlungen.',
  },
  'v9-19': {
    laDe: 'Stellt einen deutlichen Widerspruch zwischen Erwartung und Wirklichkeit her.',
    deLa: 'Leitet ein Zugeständnis ein, obwohl die Handlung im Hauptsatz eigentlich dagegen spricht.',
  },
  'v9-20': {
    laDe: 'Ohne etwas auskommen müssen oder von einer Last verschont sein.',
    deLa: 'Drückt ein Fehlen oder Verschontbleiben aus – man kennt den Gedanken auch aus dem Wort für Entbehrung oder Karenzzeit.',
  },
  'v9-21': {
    laDe: 'Klang, den ein Mensch oder Tier aus der Kehle hervorbringt.',
    deLa: 'Trägt Worte und Gefühle durch den Raum – verwandt mit unserer Bezeichnung für Selbstlaute.',
  },
  'v9-22': {
    laDe: 'Lauter Tumult vieler Stimmen oder aufgeregtes Rufen.',
    deLa: 'Das passende Hauptwort zu jenem Verb, das lautes Rufen beschreibt.',
  },
  'v9-23': {
    laDe: 'Ohne einen einzigen Augenblick zu zögern.',
    deLa: 'Meint ein Handeln noch auf der Stelle, wo man gerade steht – verwandt mit der Idee des Stehens.',
  },
  'v9-24': {
    laDe: 'Alle weiteren Personen oder Dinge, die nach den zuerst genannten noch übrig sind.',
    deLa: 'Tritt am häufigsten im bekannten Ausdruck für „und die übrigen Dinge“ auf.',
  },
  'v9-25': {
    laDe: 'Vor dem Untergang schützen, behüten oder sicher am Leben halten.',
    deLa: 'Bedeutet schützendes Behüten – ein Gedanke, der auch in Haltbarmachung und Vorbehalten steckt.',
  },
  'v9-26': {
    laDe: 'Hohes Ansehen bei Mitmenschen und Nachwelt durch große Taten.',
    deLa: 'Der strahlende Nachruhm eines Helden oder Retters – steckt auch im Namen des Glanzes um Heiligenbilder.',
  },
  'v9-27': {
    laDe: 'Bezeichnung, an der man einen Menschen, eine Stadt oder ein Geschlecht erkennt.',
    deLa: 'Womit jeder Mensch bei seiner Benennung gerufen wird – steckt auch im Wort für Namensgebung.',
  },
  'v9-28': {
    laDe: 'Etwas Angebotenes an sich nehmen oder willkommen heißen.',
    deLa: 'Verbindet das „Zu-sich-Nehmen“ mit dem Empfang einer Nachricht, eines Gastes oder eines Geschenks.',
  },
};
