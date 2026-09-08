export interface HelpIllustration {
    readonly label: string;
    readonly path: string;
    readonly sprite?: boolean;
}

const portrait = (role: string, label: string): HelpIllustration => ({
    label, path: `assets/characters/animated/${role}-sheet-v1.png`, sprite: true,
});

export const helpIllustrations: readonly (readonly HelpIllustration[])[] = [
    [portrait("leviathan", "Lewiatan"), { label: "Wrota", path: "assets/world/gate.png" },
        portrait("penitent", "Pokutnik"), portrait("siege-engine", "Machina oblężnicza"),
        portrait("crusader", "Krzyżowiec"), portrait("templar", "Templariusz"),
        portrait("priest", "Kapłan"), portrait("exorcist", "Egzorcysta"),
        portrait("paladin", "Paladyn"), portrait("longbowman", "Łucznik"), portrait("gabriel", "Sir Gabriel")],
    [{ label: "Dusze → poziom", path: "assets/world/soul.png" },
        { label: "Gluttony", path: "assets/world/gluttony-ascendant.png" },
        { label: "Abyss", path: "assets/world/abyss-awakens.png" },
        { label: "Hellspawn", path: "assets/world/hellspawn-awakens.png" }],
    ["crimson-dominion", "abyssal-dominion", "infernal-brood"].map((id) => ({
        label: id.split("-").map((word) => word[0]!.toUpperCase() + word.slice(1)).join(" "),
        path: `assets/corruption/${id}.png`,
    })),
    [{ label: "Gate Draft · 3 / 6 / 9 / 12 min", path: "assets/world/gate.png" }],
];

export const howToPlaySlides = [
    {
        title: "Broń Wrót i Lewiatana",
        paragraphs: [
            "Sterujesz ruchem Lewiatana — ataki wykonują się automatycznie. Pilnuj jego życia i życia Wrót: utrata któregokolwiek kończy run. Pokonaj Sir Gabriela, by zwyciężyć.",
            "Na Wrota: Pokutnicy i Machiny oblężnicze. Pokutnik zaatakuje cię, gdy podejdziesz blisko; machina zawsze celuje we Wrota, lecz jej uderzenie może zranić też ciebie w pobliżu.",
            "Na Lewiatana: Krzyżowcy, Templariusze, Kapłani, Egzorcyści i Paladyni.",
            "Łucznicy: ostrzeliwują Lewiatana, gdy jest w pobliżu; gdy się oddalisz, obierają za cel Wrota.",
        ],
    },
    {
        title: "Zbieraj dusze, rozwijaj umiejętności",
        paragraphs: [
            "Zbieraj dusze pozostawione przez pokonanych wrogów. Wypełnienie paska dusz daje nowy poziom: gra się zatrzymuje, a ty wybierasz jedną z maksymalnie trzech kart umiejętności.",
            "Rozwijaj ścieżki Gluttony, Abyss i Hellspawn: zdobywaj nowe moce, podnoś ich rangi i łącz ścieżki w hybrydy. Kolejne wybory kształtują twój build Lewiatana.",
        ],
    },
    {
        title: "Corruption: przejmij arenę",
        paragraphs: [
            "Pokonani wrogowie pozostawiają Corruption, które pokrywa arenę i otwiera osobną drogę rozwoju.",
            "Przy 5% pokrycia wybierz jedną specjalizację: Crimson Dominion, Abyssal Dominion albo Infernal Brood. Przy 20%, 40% i 70% jej kolejne moce odblokowują się automatycznie.",
            "Ten rozwój jest niezależny od dusz. Samo pokrycie areny nie kończy runu zwycięstwem.",
        ],
    },
    {
        title: "Wzmacniaj Wrota",
        paragraphs: [
            "Przy 3:00, 6:00, 9:00 i 12:00 gra zatrzymuje się na Gate Draft: wybierasz jedną z trzech kart fortyfikacji.",
            "Odblokuj nową fortyfikację albo podnieś rangę posiadanej, maksymalnie do III. Rozwój Wrót jest niezależny od umiejętności Lewiatana i nie kosztuje dusz.",
            "Przycisk Synergie pokazuje odkryte składniki i receptury. Karty zapowiadają aktywację poznanych synergii, a wynik podaje ich wkład: przyciągnięcia Paszczy Otchłani, wyklucia Żywej Artylerii, premię Głodu Ruiny, obrażenia i faktycznie dodaną osłonę.",
            "Pierwsze osiągnięcie 90% Corruption trwale nadaje obecnym i później zdobytym fortyfikacjom efekty Ascended.",
        ],
    },
] as const;

export const aboutGameParagraphs = [
    "Ludzkość zaatakowała piekło. Jej krucjata wkroczyła na infernalną arenę, by zniszczyć Wrota Piekła. Tym razem to piekło musi przetrwać.",
    "Hell Must Survive to gra akcji typu survivors-like z obroną Wrót. Wcielasz się w Lewiatana, walczysz z narastającymi falami ludzi i budujesz swoją potęgę przez umiejętności, Corruption oraz fortyfikacje. Sterujesz ruchem, a ataki wykonują się automatycznie. Przetrwaj około 15-minutowy run i pokonaj Sir Gabriela, chroniąc własne życie oraz Wrota.",
] as const;
